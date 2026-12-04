import { expect, test } from '@playwright/test';

test.describe('E2E — Flujos de Usuario Academia Vigotsky', () => {
  test('Recorrido completo: Home -> Catálogo -> Detalle -> Pre-Matrícula Olimpiada -> 09-OK', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Capacitación Docente, Preparación COAR');

    // Rechazar cookies no esenciales para limpiar viewport en el recorrido
    const cookieBanner = page.getByTestId('cookie-banner');
    await expect(cookieBanner).toBeVisible();
    await cookieBanner.getByRole('button', { name: 'Rechazar no esenciales' }).click();
    await expect(cookieBanner).toBeHidden();

    // Ir al catálogo y filtrar
    await page.goto('/cursos');
    await expect(page.getByTestId('courses-count')).toContainText('Mostrando 9 de 9 programas');
    await page.getByRole('button', { name: 'Escolares y COAR' }).click();
    await expect(page.getByTestId('courses-count')).toContainText('Mostrando 1 de 9 programas');

    // Abrir detalle del programa COAR
    await page.getByRole('link', { name: /Ver temario y cert\./i }).first().click();
    await expect(page).toHaveURL(/\/cursos\/preparacion-integral-coar/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('COAR');

    // Pre-matrícula Olimpiada con menor + apoderado
    await page.goto('/inscripcion?tipo=olimpiada');
    await expect(page.getByTestId('guardian-block')).toBeVisible();
    await page.fill('#participant-name', 'Lucía Fernanda Soto');
    await page.fill('#participant-dni', '76543210');
    await page.fill('#participant-phone', '927111222');
    await page.fill('#guardian-name', 'Jorge Soto Ramos');
    await page.fill('#guardian-dni', '40998877');
    await page.locator('input[type="checkbox"]').first().check();
    await page.getByRole('button', { name: /Registrar Código y Abrir WhatsApp Oficial/i }).click();

    await expect(page.getByTestId('registration-receipt')).toBeVisible();
    await expect(page.getByTestId('receipt-code')).toHaveText(/#OLI-2027-\d{4}/);
    const waHref = await page.getByTestId('receipt-wa-link').getAttribute('href');
    expect(waHref).toContain('https://wa.me/51927145041');
    expect(waHref).not.toContain('76543210');
  });

  test('Mini-Simulacro completo 5 preguntas -> 10A-R y puntaje inmediato', async ({ page }) => {
    await page.goto('/simulacros?modo=coar');
    await expect(page.getByText('PREGUNTA 1 DE 5')).toBeVisible();

    for (let i = 0; i < 4; i++) {
      await page.locator('input[type="radio"]').first().check();
      await page.getByRole('button', { name: /Siguiente pregunta/i }).click();
    }
    await page.locator('input[type="radio"]').first().check();
    await page.getByRole('button', { name: /Ver mi puntaje y solucionario/i }).click();

    await expect(page.getByTestId('simulacro-result')).toBeVisible();
    await expect(page.getByText(/Puntaje Obtenido:/)).toBeVisible();
  });

  test('Libro de Reclamaciones registro exitoso genera Constancia Oficial y Consulta Anónima + PDF', async ({ page }) => {
    await page.goto('/libro-de-reclamaciones');
    await page.getByPlaceholder('Nombres y Apellidos*').fill('Carlos Mendoza Vega');
    await page.getByPlaceholder('N.° Doc*').fill('41203344');
    await page.getByPlaceholder('Domicilio actual*').fill('Jr. 28 de Julio 180, Huamanga');
    await page.getByPlaceholder('Teléfono*').fill('999212454');
    await page.getByPlaceholder('Correo para copia PDF*').fill('carlos@example.com');
    await page.getByPlaceholder('Descripción curso/servicio*').fill('Curso Quechua Chanka EIB');
    await page.getByPlaceholder(/Detalle de los hechos/i).fill('Consulta sobre reprogramación de clase en vivo.');
    await page.getByPlaceholder(/Pedido concreto del consumidor/i).fill('Confirmación de horario actualizado.');

    const pdfBtn = page.getByRole('button', { name: /Descargar Reporte PDF \(Anexo I\)/i });
    await expect(pdfBtn).toBeDisabled();

    await page.getByRole('button', { name: /Registrar Hoja y Generar Constancia PDF/i }).click();

    await expect(page.getByText('CONSTANCIA OFICIAL GENERADA')).toBeVisible();
    await expect(page.getByText(/Registrado • Fecha límite legal:/i)).toBeVisible();
    await expect(pdfBtn).toBeEnabled();

    const createdCode = (await page.getByTestId('claim-code').textContent())?.trim() || '';
    expect(createdCode).toMatch(/^LR-\d{4}-\d{6}$/);

    // Tab 2: Consulta anónima por código + DNI
    await page.getByRole('button', { name: /2\. Consultar Estado/i }).click();
    await page.getByLabel('Número de Hoja').fill(createdCode);
    await page.getByLabel('DNI, CE o correo registrado').fill('41203344');
    await page.getByTestId('claim-lookup-form').getByRole('button', { name: /Consultar Estado/i }).click();

    const lookupResult = page.getByTestId('lookup-result');
    await expect(lookupResult).toBeVisible();
    await expect(lookupResult).toContainText(createdCode);
    await expect(page.getByRole('button', { name: /Descargar Reporte PDF Oficial/i })).toBeVisible();
  });

  test('Panel Admin protege rutas con sesión real, login valida credenciales y ruta 404 responde noindex', async ({ page }) => {
    // Acceso no autenticado a /admin/cursos debe redirigir al login
    await page.goto('/admin/cursos');
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Ingreso al Panel Administrativo');

    const robotsMeta = await page.locator('meta[name="robots"]').getAttribute('content');
    expect(robotsMeta).toContain('noindex');

    // Envío vacío muestra alerta de validación sin dar acceso
    await page.getByRole('button', { name: /Ingresar al Panel/i }).click();
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/login/);

    await page.goto('/ruta-que-no-existe');
    await expect(page.getByRole('heading', { name: /404 — Programa o página no disponible/i })).toBeVisible();
  });

  test('Sprint 3 — Descargas reales de PDFs en Recursos y Privacidad sin window.print', async ({ page }) => {
    await page.goto('/recursos/bases-olimpiada-2027');
    const basesHref = await page.locator('a[download]').first().getAttribute('href');
    expect(basesHref).toBe('/recursos/bases-olimpiada-2027.pdf');

    await page.goto('/privacidad');
    const authHref = await page.locator('a[download]').first().getAttribute('href');
    expect(authHref).toBe('/recursos/autorizacion-menores-vigotsky.pdf');
  });

  test('Sprint 2 — Pre-UNSCH Área II, JSON-LD SEO/GEO y preservación de datos en tabs /inscripcion', async ({ page }) => {
    await page.goto('/');
    const homeLd = await page.locator('script[data-vigotsky-seo="true"]').textContent();
    expect(homeLd).toContain('"@type":"EducationalOrganization"');

    await page.goto('/cursos/nombramiento-ebr-2027');
    await page.waitForFunction(() =>
      document.querySelector('script[data-vigotsky-seo="true"]')?.textContent?.includes('"@type":"Course"'),
    );
    const courseLd = await page.locator('script[data-vigotsky-seo="true"]').first().textContent();
    expect(courseLd).toContain('"@type":"Course"');
    expect(courseLd).toContain('"priceCurrency":"PEN"');

    await page.goto('/pre-unsch');
    await page.getByRole('link', { name: /Pre-matricularme en Área II →/i }).click();
    await expect(page).toHaveURL(/\/inscripcion\?tipo=ciclo&slug=ciclo-preuniversitario-unsch&area=II/);
    await expect(page.locator('#select-area')).toHaveValue('II');

    await page.fill('#participant-name', 'Valeria Gómez Cruz');
    await page.getByRole('tab', { name: /2\. Olimpiada Regional 2027/i }).click();
    await expect(page.locator('#participant-name')).toHaveValue('Valeria Gómez Cruz');
  });
});
