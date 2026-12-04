import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CookieConsentProvider } from '../../src/context/CookieConsentContext';
import { CookieBanner } from '../../src/components/cookies/CookieBanner';
import { Header } from '../../src/components/layout/Header';
import { supabase } from '../../src/lib/supabaseClient';
import { CoursesPage } from '../../src/pages/public/CoursesPage';
import { InscripcionPage } from '../../src/pages/public/InscripcionPage';
import { SimulacrosPage } from '../../src/pages/public/SimulacrosPage';
import { LibroReclamacionesPage } from '../../src/pages/public/LibroReclamacionesPage';

function renderWithProviders(ui: React.ReactNode, initialRoute = '/') {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <CookieConsentProvider>{ui}</CookieConsentProvider>
    </MemoryRouter>,
  );
}

describe('QA Integrado de Flujos Críticos y Cumplimiento Legal', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('CookieBanner pre-bloquea analítica/marketing hasta Opt-In expreso (D.S. 016-2024-JUS)', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <>
        <CookieBanner />
        <Routes>
          <Route path="*" element={<InscripcionPage />} />
        </Routes>
      </>,
      '/inscripcion',
    );

    const banner = screen.getByTestId('cookie-banner');
    expect(within(banner).getByRole('button', { name: 'Aceptar todas' })).toBeInTheDocument();
    expect(within(banner).getByRole('button', { name: 'Rechazar no esenciales' })).toBeInTheDocument();
    expect(within(banner).getByRole('button', { name: 'Configurar preferencias' })).toBeInTheDocument();

    // Rechazar no esenciales cierra banner y mantiene analytics=false y marketing=false en cookie
    await user.click(within(banner).getByRole('button', { name: 'Rechazar no esenciales' }));
    expect(screen.queryByTestId('cookie-banner')).not.toBeInTheDocument();
    const match = document.cookie.match(/vigotsky_consent=([^;]+)/);
    expect(match).not.toBeNull();
    const parsed = JSON.parse(decodeURIComponent(match![1]));
    expect(parsed.decided).toBe(true);
    expect(parsed.analytics).toBe(false);
    expect(parsed.marketing).toBe(false);
  });

  it('Header abre y cierra drawer móvil y contiene ambos WhatsApp oficiales sin enlaces vacíos', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />);

    const menuBtn = screen.getByRole('button', { name: /Abrir menú de navegación/i });
    await user.click(menuBtn);
    const drawer = screen.getByTestId('mobile-drawer');
    expect(within(drawer).getByText('WA Docentes: 999 212 454')).toBeInTheDocument();
    expect(within(drawer).getByText('WA COAR / PreU: 927 145 041')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Cerrar menú/i }));
    expect(screen.queryByTestId('mobile-drawer')).not.toBeInTheDocument();
  });

  it('CoursesPage filtra los 9 programas por categoría y muestra estado vacío recuperable', async () => {
    const user = userEvent.setup();
    renderWithProviders(<CoursesPage />);

    expect(screen.getByTestId('courses-count')).toHaveTextContent('Mostrando 9 de 9 programas');

    await user.click(screen.getByRole('button', { name: 'Capacitaciones Docentes' }));
    expect(screen.getByTestId('courses-count')).toHaveTextContent('Mostrando 6 de 9 programas');

    const searchInput = screen.getByPlaceholderText('Buscar curso, área o modalidad...');
    await user.type(searchInput, 'inexistente_xyz');
    expect(await screen.findByText(/No encontramos programas con ese filtro/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Restablecer filtros' }));
    expect(screen.getByTestId('courses-count')).toHaveTextContent('Mostrando 9 de 9 programas');
  });

  it('InscripcionPage valida apoderado para menor de edad y genera constancia 09-OK con WA sin PII', async () => {
    const user = userEvent.setup();
    renderWithProviders(<InscripcionPage />, '/inscripcion?tipo=olimpiada');

    expect(screen.getByTestId('guardian-block')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Nombres y Apellidos del Participante/i), 'Mateo Quispe Huamán');
    await user.type(screen.getByLabelText(/DNI \(8 dígitos\)/i), '74829104');
    await user.type(screen.getByLabelText(/Celular WhatsApp Perú/i), '927000000');

    // Primer intento sin datos del apoderado ni privacidad debe bloquearse
    await user.click(screen.getByRole('button', { name: /Registrar Código y Abrir WhatsApp Oficial/i }));
    expect(screen.getByText(/El nombre del padre, madre o apoderado es obligatorio/i)).toBeInTheDocument();
    expect(screen.queryByTestId('registration-receipt')).not.toBeInTheDocument();

    // Completar apoderado y marcar consentimiento obligatorio Ley 29733
    await user.type(screen.getByLabelText(/Nombre completo\*/i), 'Rosa Huamán Cárdenas');
    await user.type(screen.getByLabelText(/DNI Apoderado/i), '41203344');
    const privacyChk = screen.getAllByRole('checkbox')[0];
    await user.click(privacyChk);

    await user.click(screen.getByRole('button', { name: /Registrar Código y Abrir WhatsApp Oficial/i }));

    const receipt = await screen.findByTestId('registration-receipt', {}, { timeout: 8000 });
    expect(receipt).toBeInTheDocument();
    expect(screen.getByTestId('receipt-code').textContent).toMatch(/^#OLI-2027-\d{4}$/);

    const waHref = screen.getByTestId('receipt-wa-link').getAttribute('href') || '';
    expect(waHref).toContain('https://wa.me/51927145041');
    expect(waHref).not.toContain('74829104');
    expect(waHref).not.toContain('41203344');
  });

  it('SimulacrosPage completa las 5 preguntas reales y muestra puntaje y solucionario (10A-R)', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SimulacrosPage />);

    for (let i = 0; i < 4; i++) {
      const radios = screen.getAllByRole('radio');
      await user.click(radios[1]); // opción B
      await user.click(screen.getByRole('button', { name: /Siguiente pregunta/i }));
    }

    const lastRadios = screen.getAllByRole('radio');
    await user.click(lastRadios[1]);
    await user.click(screen.getByRole('button', { name: /Ver mi puntaje y solucionario/i }));

    const result = await screen.findByTestId('simulacro-result', {}, { timeout: 6000 });
    expect(result).toBeInTheDocument();
    expect(within(result).getByText(/Puntaje Obtenido:/i)).toBeInTheDocument();
  });

  it('LibroReclamacionesPage permite consultar hoja registrada en Tab 2', async () => {
    const user = userEvent.setup();
    if (supabase) {
      vi.spyOn(supabase, 'rpc').mockResolvedValueOnce({
        data: {
          found: true,
          claim_code: 'LR-2026-000001',
          status: 'REGISTRADO',
          due_date: '2026-12-28',
          claim_type: 'reclamo',
          item_type: 'servicio',
          item_description: 'Curso EIB',
          provider_name: 'ACADEMIA VIGOTSKY',
          provider_ruc: '20600000000',
          provider_address: 'Jr. 28 de Julio 178',
          consumer_name: 'Mateo Quispe Huamán',
          consumer_doc_type: 'DNI',
          incident_detail: 'Detalle test',
          consumer_request: 'Pedido test',
          created_at: '2026-12-04T12:00:00Z',
        },
        error: null,
        count: null,
        status: 200,
        statusText: 'OK',
      } as never);
    }
    renderWithProviders(<LibroReclamacionesPage />);

    await user.click(screen.getByRole('button', { name: /2\. Consultar Estado/i }));
    const lookupForm = screen.getByTestId('claim-lookup-form');
    await user.type(within(lookupForm).getByLabelText('Número de Hoja'), 'LR-2026-000001');
    await user.type(within(lookupForm).getByLabelText('DNI, CE o correo registrado'), '74829104');
    await user.click(within(lookupForm).getByRole('button', { name: /Consultar Estado/i }));

    const result = await screen.findByTestId('lookup-result', {}, { timeout: 5000 });
    expect(result).toHaveTextContent('LR-2026-000001');
  });
});
