import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { CookieConsentProvider } from './context/CookieConsentContext';
import { SiteDataProvider } from './context/SiteDataContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { HomePage } from './pages/public/HomePage';

const CoursesPage = lazy(() => import('./pages/public/CoursesPage').then((m) => ({ default: m.CoursesPage })));
const CourseDetailPage = lazy(() =>
  import('./pages/public/CourseDetailPage').then((m) => ({ default: m.CourseDetailPage })),
);
const InscripcionPage = lazy(() =>
  import('./pages/public/InscripcionPage').then((m) => ({ default: m.InscripcionPage })),
);
const SimulacrosPage = lazy(() =>
  import('./pages/public/SimulacrosPage').then((m) => ({ default: m.SimulacrosPage })),
);
const LibroReclamacionesPage = lazy(() =>
  import('./pages/public/LibroReclamacionesPage').then((m) => ({ default: m.LibroReclamacionesPage })),
);
const LegalPage = lazy(() => import('./pages/public/LegalPage').then((m) => ({ default: m.LegalPage })));
const BasesOlimpiadaPage = lazy(() =>
  import('./pages/public/RecursosPages').then((m) => ({ default: m.BasesOlimpiadaPage })),
);
const TemarioUnschPage = lazy(() =>
  import('./pages/public/RecursosPages').then((m) => ({ default: m.TemarioUnschPage })),
);
const ClassroomGuidePage = lazy(() =>
  import('./pages/public/ClassroomAnd404Page').then((m) => ({ default: m.ClassroomGuidePage })),
);
const NotFoundPage = lazy(() =>
  import('./pages/public/ClassroomAnd404Page').then((m) => ({ default: m.NotFoundPage })),
);
const CapacitacionesPage = lazy(() =>
  import('./pages/public/LineLandings').then((m) => ({ default: m.CapacitacionesPage })),
);
const EscolaresCoarPage = lazy(() =>
  import('./pages/public/LineLandings').then((m) => ({ default: m.EscolaresCoarPage })),
);
const PreUnschPage = lazy(() => import('./pages/public/LineLandings').then((m) => ({ default: m.PreUnschPage })));
const PlanaDocentePage = lazy(() =>
  import('./pages/public/LineLandings').then((m) => ({ default: m.PlanaDocentePage })),
);
const IngresantesPage = lazy(() => import('./pages/public/LineLandings').then((m) => ({ default: m.IngresantesPage })));

const AdminLoginPage = lazy(() => import('./pages/admin/AdminPages').then((m) => ({ default: m.AdminLoginPage })));
const AdminLayout = lazy(() => import('./pages/admin/AdminPages').then((m) => ({ default: m.AdminLayout })));
const AdminCursosListPage = lazy(() =>
  import('./pages/admin/AdminPages').then((m) => ({ default: m.AdminCursosListPage })),
);
const AdminCursoFormPage = lazy(() =>
  import('./pages/admin/AdminPages').then((m) => ({ default: m.AdminCursoFormPage })),
);
const AdminInscripcionesPage = lazy(() =>
  import('./pages/admin/AdminPages').then((m) => ({ default: m.AdminInscripcionesPage })),
);
const AdminLeadsPage = lazy(() => import('./pages/admin/AdminPages').then((m) => ({ default: m.AdminLeadsPage })));
const AdminReclamacionesPage = lazy(() =>
  import('./pages/admin/AdminPages').then((m) => ({ default: m.AdminReclamacionesPage })),
);
const AdminConfigPage = lazy(() => import('./pages/admin/AdminPages').then((m) => ({ default: m.AdminConfigPage })));

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, search]);
  return null;
}

function RouteFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center text-xs font-bold text-[#0B3D91]">
      Cargando módulo Vigotsky...
    </div>
  );
}

export function App() {
  return (
    <CookieConsentProvider>
      <SiteDataProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/capacitaciones" element={<CapacitacionesPage />} />
                <Route path="/escolares-coar" element={<EscolaresCoarPage />} />
                <Route path="/pre-unsch" element={<PreUnschPage />} />
                <Route path="/cursos" element={<CoursesPage />} />
                <Route path="/cursos/:slug" element={<CourseDetailPage />} />
                <Route path="/plana-docente" element={<PlanaDocentePage />} />
                <Route path="/ingresantes" element={<IngresantesPage />} />
                <Route path="/inscripcion" element={<InscripcionPage />} />
                <Route path="/simulacros" element={<SimulacrosPage />} />
                <Route path="/recursos/bases-olimpiada-2027" element={<BasesOlimpiadaPage />} />
                <Route path="/recursos/temario-unsch" element={<TemarioUnschPage />} />
                <Route path="/aula-classroom" element={<ClassroomGuidePage />} />
                <Route path="/libro-de-reclamaciones" element={<LibroReclamacionesPage />} />
                <Route path="/terminos" element={<LegalPage />} />
                <Route path="/privacidad" element={<LegalPage />} />
                <Route path="/cookies" element={<LegalPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminCursosListPage />} />
                <Route path="cursos" element={<AdminCursosListPage />} />
                <Route path="cursos/nuevo" element={<AdminCursoFormPage />} />
                <Route path="cursos/:id" element={<AdminCursoFormPage />} />
                <Route path="inscripciones" element={<AdminInscripcionesPage />} />
                <Route path="leads" element={<AdminLeadsPage />} />
                <Route path="reclamaciones" element={<AdminReclamacionesPage />} />
                <Route path="configuracion" element={<AdminConfigPage />} />
                <Route path="*" element={<Navigate to="/admin/cursos" replace />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </SiteDataProvider>
    </CookieConsentProvider>
  );
}

export default App;
