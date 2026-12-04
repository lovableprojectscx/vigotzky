import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CookieConsentProvider } from '../../src/context/CookieConsentContext';
import { SiteDataProvider } from '../../src/context/SiteDataContext';
import { supabase } from '../../src/lib/supabaseClient';
import { AdminLayout, AdminLoginPage } from '../../src/pages/admin/AdminPages';
import { InscripcionPage } from '../../src/pages/public/InscripcionPage';
import { LegalPage } from '../../src/pages/public/LegalPage';
import { LibroReclamacionesPage } from '../../src/pages/public/LibroReclamacionesPage';

function renderSprint3(ui: React.ReactNode, initialRoute = '/') {
  return render(
    <CookieConsentProvider>
      <SiteDataProvider>
        <MemoryRouter initialEntries={[initialRoute]}>{ui}</MemoryRouter>
      </SiteDataProvider>
    </CookieConsentProvider>,
  );
}

describe('Sprint 3 QA Integrado — Hardening Errores, Libro Reclamaciones, Admin Auth Guard y PDFs', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('InscripcionPage muestra errors.guardian_phone y alerta visible (registration-error) si falla RPC', async () => {
    const user = userEvent.setup();
    renderSprint3(<InscripcionPage />, '/inscripcion?tipo=olimpiada');

    await user.type(screen.getByLabelText(/Nombres y Apellidos del Participante/i), 'Rosa Quispe');
    await user.type(screen.getByLabelText(/DNI \(8 dígitos\)/i), '75112233');
    await user.type(screen.getByLabelText(/Celular WhatsApp Perú/i), '999111222');
    await user.type(screen.getByLabelText(/Nombre completo\*/i), 'Pedro Quispe');
    await user.type(screen.getByLabelText(/DNI Apoderado/i), '40112233');
    await user.type(screen.getByLabelText(/Celular Apoderado/i), '1234');
    await user.click(screen.getAllByRole('checkbox')[0]);
    await user.click(screen.getByRole('button', { name: /Registrar Código y Abrir WhatsApp Oficial/i }));

    expect(screen.getByText(/Celular del apoderado inválido/i)).toBeInTheDocument();

    if (supabase) {
      vi.spyOn(supabase, 'rpc').mockResolvedValueOnce({
        data: null,
        error: { message: 'INVALID_CAMPUS', details: '', hint: '', code: 'P0001' },
        count: null,
        status: 400,
        statusText: 'Bad Request',
      } as never);
    }

    const guardPhone = screen.getByLabelText(/Celular Apoderado/i);
    await user.clear(guardPhone);
    await user.type(guardPhone, '999444555');
    await user.click(screen.getByRole('button', { name: /Registrar Código y Abrir WhatsApp Oficial/i }));

    if (supabase) {
      await waitFor(() => {
        expect(screen.getByTestId('registration-error')).toBeInTheDocument();
      });
      expect(screen.queryByTestId('registration-receipt')).not.toBeInTheDocument();
    }
  }, 10000);

  it('LibroReclamacionesPage renderiza todos los errores Zod, datos proveedor dinámicos y activa PDF al enviar', async () => {
    const user = userEvent.setup();
    renderSprint3(<LibroReclamacionesPage />, '/libro-de-reclamaciones');

    expect(screen.getByText(/Razón Social:/i)).toBeInTheDocument();
    expect(screen.getByText(/RUC:/i)).toBeInTheDocument();

    const pdfButton = screen.getByRole('button', { name: /Descargar Reporte PDF \(Anexo I\)/i });
    expect(pdfButton).toBeDisabled();

    // Envío vacío debe renderizar mensajes de validación de nombre, correo, detalle y pedido
    await user.click(screen.getByRole('button', { name: /Registrar Hoja y Generar Constancia PDF/i }));
    expect(screen.getByText(/Ingresa tus nombres y apellidos/i)).toBeInTheDocument();
    expect(screen.getByText(/Correo electrónico inválido/i)).toBeInTheDocument();
    expect(screen.getByText(/Detalla los hechos/i)).toBeInTheDocument();
    expect(screen.getByText(/Indica tu pedido concreto/i)).toBeInTheDocument();

    if (supabase) {
      vi.spyOn(supabase, 'rpc').mockResolvedValueOnce({
        data: {
          id: 'claim-uuid-1',
          claim_code: 'LR-2026-000099',
          due_date: '2026-12-28',
          provider_name: 'CORPORACION EDUCATIVA VIGOTSKY S.A.C.',
          provider_ruc: '20600000000',
          provider_address: 'Jr. Asamblea N° 180, Ayacucho',
          created_at: '2026-12-04T12:00:00Z',
        },
        error: null,
        count: null,
        status: 200,
        statusText: 'OK',
      } as never);
    }

    await user.type(screen.getByPlaceholderText('Nombres y Apellidos*'), 'Ana Torre Huamán');
    await user.type(screen.getByPlaceholderText('N.° Doc*'), '42334455');
    await user.type(screen.getByPlaceholderText('Domicilio actual*'), 'Av. Mariscal Cáceres 420');
    await user.type(screen.getByPlaceholderText('Teléfono*'), '999333444');
    await user.type(screen.getByPlaceholderText('Correo para copia PDF*'), 'ana@example.com');
    await user.type(screen.getByPlaceholderText('Descripción curso/servicio*'), 'Preparación Pre UNSCH');
    await user.type(screen.getByPlaceholderText(/Detalle de los hechos/i), 'Solicito confirmación de entrega de material impreso.');
    await user.type(screen.getByPlaceholderText(/Pedido concreto del consumidor/i), 'Envío de calendario de entrega en secretaría.');
    await user.click(screen.getByRole('button', { name: /Registrar Hoja y Generar Constancia PDF/i }));

    await waitFor(() => {
      expect(screen.getByText('CONSTANCIA OFICIAL GENERADA')).toBeInTheDocument();
    });
    expect(pdfButton).toBeEnabled();
  }, 12000);

  it('AdminLayout bloquea acceso anónimo redirigiendo a /admin/login y AdminLoginPage valida envío vacío y toggle password', async () => {
    const user = userEvent.setup();
    render(
      <CookieConsentProvider>
        <SiteDataProvider>
          <MemoryRouter initialEntries={['/admin/cursos']}>
            <Routes>
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route path="cursos" element={<div>SECRETO ADMIN</div>} />
              </Route>
            </Routes>
          </MemoryRouter>
        </SiteDataProvider>
      </CookieConsentProvider>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Ingreso al Panel Administrativo/i })).toBeInTheDocument();
    });
    expect(screen.queryByText('SECRETO ADMIN')).not.toBeInTheDocument();

    const pwdInput = screen.getByLabelText(/Contraseña/i) as HTMLInputElement;
    expect(pwdInput.type).toBe('password');
    await user.click(screen.getByRole('button', { name: 'Mostrar' }));
    expect(pwdInput.type).toBe('text');

    await user.click(screen.getByRole('button', { name: /Ingresar al Panel/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Ingresa tu correo institucional/i);
  });

  it('LegalPage expone descarga real del PDF de autorización para menores en /privacidad', () => {
    renderSprint3(<LegalPage />, '/privacidad');
    const link = screen.getByRole('link', { name: /Descargar Formato de Autorización PDF/i });
    expect(link).toHaveAttribute('href', '/recursos/autorizacion-menores-vigotsky.pdf');
    expect(link).toHaveAttribute('download');
  });
});
