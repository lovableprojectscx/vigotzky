import { expect, test } from '@playwright/test';

const KEY_ROUTES = [
  '/',
  '/capacitaciones',
  '/escolares-coar',
  '/pre-unsch',
  '/cursos',
  '/cursos?q=quechua',
  '/cursos/nombramiento-ebr-2027',
  '/inscripcion',
  '/simulacros',
  '/libro-de-reclamaciones',
  '/privacidad',
  '/terminos',
  '/cookies',
  '/recursos/bases-olimpiada-2027',
  '/recursos/temario-unsch',
  '/plana-docente',
  '/ingresantes',
  '/aula-classroom',
  '/admin/login',
];

test.describe('UX Integrada — Experiencia de Usuario, Accesibilidad, Responsive y Cero Errores', () => {
  for (const route of KEY_ROUTES) {
    test(`Experiencia UX sin desbordes, imágenes rotas ni errores en ${route}`, async ({ page }) => {
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];
      const failedRequests: string[] = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });
      page.on('pageerror', (err) => pageErrors.push(String(err)));
      page.on('response', (res) => {
        if (res.status() >= 400 && !res.url().includes('fonts.googleapis')) {
          failedRequests.push(`${res.status()} ${res.url()}`);
        }
      });

      await page.goto(route, { waitUntil: 'networkidle' });

      // 1. Exactamente un H1 visible (jerarquía semántica SEO/Accesibilidad)
      const h1Count = await page.locator('h1').count();
      expect(h1Count, `Ruta ${route} debe tener exactamente un <h1>`).toBe(1);
      await expect(page.locator('h1').first()).toBeVisible();

      // 2. Cero desbordamiento horizontal en Desktop (1440px) y Móvil (390px)
      const overflow = await page.evaluate(() => {
        const doc = document.documentElement;
        return doc.scrollWidth > window.innerWidth + 1;
      });
      expect(overflow, `Desborde horizontal detectado en ${route}`).toBe(false);

      // 3. Desplazar por cada imagen visible y validar carga real (naturalWidth > 0)
      const imgCount = await page.locator('img').count();
      for (let i = 0; i < imgCount; i++) {
        const imgLoc = page.locator('img').nth(i);
        if (await imgLoc.isVisible()) {
          await imgLoc.scrollIntoViewIfNeeded();
        }
      }
      await page.waitForLoadState('networkidle');
      await page.evaluate(async () => {
        const visibleImgs = Array.from(document.querySelectorAll('img')).filter((img) => img.offsetParent !== null);
        await Promise.all(
          visibleImgs.map((img) =>
            img.naturalWidth > 0
              ? Promise.resolve()
              : new Promise((resolve) => {
                  img.addEventListener('load', resolve, { once: true });
                  img.addEventListener('error', resolve, { once: true });
                  setTimeout(resolve, 3000);
                }),
          ),
        );
        window.scrollTo(0, 0);
      });
      const brokenImages = await page.evaluate(() => {
        const visibleImgs = Array.from(document.querySelectorAll('img')).filter((img) => img.offsetParent !== null);
        return visibleImgs
          .filter((img) => !img.complete || img.naturalWidth === 0)
          .map((img) => img.getAttribute('src'));
      });
      expect(brokenImages, `Imágenes rotas en ${route}: ${brokenImages.join(', ')}`).toEqual([]);

      // 4. Sin enlaces vacíos href="#" o href=""
      const badLinks = await page.evaluate(() => {
        const links = Array.from(document.querySelectorAll('a'));
        return links
          .filter((a) => {
            const href = a.getAttribute('href');
            return !href || href.trim() === '' || href.trim() === '#';
          })
          .map((a) => a.textContent?.trim());
      });
      expect(badLinks, `Enlaces vacíos o '#' en ${route}`).toEqual([]);

      // 5. Touch target >= 44px en botones y CTAs visibles principales
      const smallButtons = await page.evaluate(() => {
        const els = Array.from(document.querySelectorAll('button, a[class*="rounded"]'));
        return els
          .filter((el) => {
            const rect = el.getBoundingClientRect();
            const style = window.getComputedStyle(el);
            if (style.display === 'none' || style.visibility === 'hidden' || rect.width === 0) return false;
            return rect.height < 42;
          })
          .map((el) => `${el.tagName}:${el.textContent?.trim().slice(0, 25)}(${Math.round(el.getBoundingClientRect().height)}px)`);
      });
      expect(smallButtons, `Botones menores a 42px en ${route}: ${smallButtons.join(', ')}`).toEqual([]);

      // 6. Cero errores de JS/console o recursos 404 en tiempo de ejecución
      expect(failedRequests, `Recursos HTTP >=400 en ${route}`).toEqual([]);
      expect(consoleErrors, `console.error en ${route}`).toEqual([]);
      expect(pageErrors, `pageerror en ${route}`).toEqual([]);
    });
  }

  test('Consentimiento de cookies bloquea trackers antes de aceptar y persiste al recargar', async ({ page }) => {
    await page.goto('/inscripcion');
    const preEvents = await page.evaluate(() => (window as unknown as { __vigotskyTrackedEvents?: unknown[] }).__vigotskyTrackedEvents || []);
    expect(preEvents.length).toBe(0);

    // Disparar modal y guardar analítica opt-in
    const banner = page.getByTestId('cookie-banner');
    await expect(banner).toBeVisible();
    await banner.getByRole('button', { name: 'Configurar preferencias' }).click();
    const modal = page.getByTestId('cookie-modal');
    await expect(modal).toBeVisible();
    await modal.getByLabel('Activar Analítica GA4').check();
    await modal.getByRole('button', { name: 'Guardar preferencias' }).click();
    await expect(modal).toBeHidden();

    // Al recargar, banner no reaparece y el consentimiento sigue activo en la cookie
    await page.reload();
    await expect(page.getByTestId('cookie-banner')).toBeHidden();
    const rawCookie = await page.evaluate(() => document.cookie);
    expect(rawCookie).toContain('vigotsky_consent=');
    const decoded = decodeURIComponent(rawCookie.split('vigotsky_consent=')[1].split(';')[0]);
    expect(decoded).toContain('"analytics":true');
    expect(decoded).toContain('"marketing":false');
  });
});
