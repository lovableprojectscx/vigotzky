import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { CookieConsentProvider } from '../../src/context/CookieConsentContext';
import { SiteDataProvider } from '../../src/context/SiteDataContext';
import { CourseDetailPage } from '../../src/pages/public/CourseDetailPage';
import { InscripcionPage } from '../../src/pages/public/InscripcionPage';
import { PreUnschPage } from '../../src/pages/public/LineLandings';
import { SimulacrosPage } from '../../src/pages/public/SimulacrosPage';

function renderSprint2(ui: React.ReactNode, initialRoute = '/') {
  return render(
    <CookieConsentProvider>
      <SiteDataProvider>
        <MemoryRouter initialEntries={[initialRoute]}>{ui}</MemoryRouter>
      </SiteDataProvider>
    </CookieConsentProvider>,
  );
}

describe('Sprint 2 QA Integrado — SEO, Turnstile, Áreas UNSCH y Preservación de Estado', () => {
  it('InscripcionPage preserva datos personales al cambiar entre tabs y muestra Turnstile activo', async () => {
    const user = userEvent.setup();
    renderSprint2(<InscripcionPage />, '/inscripcion');

    expect(screen.getByTestId('turnstile-widget')).toBeInTheDocument();

    const nameInput = screen.getByLabelText(/Nombres y Apellidos del Participante/i) as HTMLInputElement;
    const dniInput = screen.getByLabelText(/DNI \(8 dígitos\)/i) as HTMLInputElement;

    await user.type(nameInput, 'Diego Paredes');
    await user.type(dniInput, '74829104');

    // Cambiar de tab a Olimpiada y volver a Simulacro: los inputs deben mantenerse intactos
    await user.click(screen.getByRole('tab', { name: /2\. Olimpiada Regional 2027/i }));
    expect(nameInput.value).toBe('Diego Paredes');
    expect(dniInput.value).toBe('74829104');
    expect(screen.getByTestId('guardian-block')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /3\. Simulacro Presencial Gratis/i }));
    expect(nameInput.value).toBe('Diego Paredes');
    expect(dniInput.value).toBe('74829104');
  });

  it('PreUnschPage expone las 3 tarjetas de Área I, II y III con rutas contextuales exactas', () => {
    renderSprint2(<PreUnschPage />, '/pre-unsch');

    expect(screen.getByRole('link', { name: /Pre-matricularme en Área I →/i })).toHaveAttribute(
      'href',
      '/inscripcion?tipo=ciclo&slug=ciclo-preuniversitario-unsch&area=I',
    );
    expect(screen.getByRole('link', { name: /Pre-matricularme en Área II →/i })).toHaveAttribute(
      'href',
      '/inscripcion?tipo=ciclo&slug=ciclo-preuniversitario-unsch&area=II',
    );
    expect(screen.getByRole('link', { name: /Pre-matricularme en Área III →/i })).toHaveAttribute(
      'href',
      '/inscripcion?tipo=ciclo&slug=ciclo-preuniversitario-unsch&area=III',
    );
  });

  it('CourseDetailPage inyecta JSON-LD Course y mantiene acordeón funcional de módulos', async () => {
    const user = userEvent.setup();
    renderSprint2(
      <Routes>
        <Route path="/cursos/:slug" element={<CourseDetailPage />} />
      </Routes>,
      '/cursos/nombramiento-ebr-2027',
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Nombramiento y Ascenso EBR 2027');
    const jsonLdNode = document.querySelector('script[data-vigotsky-seo="true"]');
    expect(jsonLdNode).not.toBeNull();
    expect(jsonLdNode?.textContent).toContain('"@type":"Course"');

    // Módulo 2 inicia cerrado y se expande al hacer clic
    const mod2Btn = screen.getByRole('button', { name: /MÓDULO 02/i });
    expect(mod2Btn).toHaveAttribute('aria-expanded', 'false');
    await user.click(mod2Btn);
    expect(mod2Btn).toHaveAttribute('aria-expanded', 'true');
  });

  it('SimulacrosPage exige confirmación +18 y privacidad para desbloquear PDF en 10A-R', async () => {
    const user = userEvent.setup();
    renderSprint2(<SimulacrosPage />, '/simulacros');

    for (let i = 0; i < 4; i++) {
      await user.click(screen.getAllByRole('radio')[1]);
      await user.click(screen.getByRole('button', { name: /Siguiente pregunta/i }));
    }
    await user.click(screen.getAllByRole('radio')[1]);
    await user.click(screen.getByRole('button', { name: /Ver mi puntaje y solucionario/i }));

    const resultPanel = await screen.findByTestId('simulacro-result');
    expect(within(resultPanel).getByText(/Puntaje Obtenido:/i)).toBeInTheDocument();

    const unlockBtn = screen.getByRole('button', { name: /Recibir Banco PDF Comentado/i });
    expect(unlockBtn).toBeDisabled();

    await user.type(screen.getByPlaceholderText(/Tu WhatsApp: 9XXXXXXXX/i), '999212454');
    await user.click(screen.getByLabelText(/Confirmo tener 18 años o más/i));
    expect(unlockBtn).toBeDisabled(); // aún falta privacidad Ley 29733

    await user.click(screen.getByLabelText(/Acepto Política de Privacidad/i));
    expect(unlockBtn).toBeEnabled();

    await user.click(unlockBtn);
    expect(await screen.findByText(/¡PDF habilitado!/i)).toBeInTheDocument();
  });
});
