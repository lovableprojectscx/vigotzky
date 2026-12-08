import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  FileDown,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { TurnstileWidget } from '../../components/security/TurnstileWidget';
import { SeoHead } from '../../components/seo/SeoHead';
import { useSiteData } from '../../context/SiteDataContext';
import { getTodayLimaIso, PERU_HOLIDAYS_2026_2027, remainingBusinessDays } from '../../lib/dates-peru';
import { supabase } from '../../lib/supabaseClient';
import {
  buildLeadsCsv,
  buildRegistrationsCsv,
  deleteAdminCourse,
  getActiveAdminProfile,
  isAdminSessionExpired,
  listAdminCourses,
  listAdminLeads,
  listAdminReclamaciones,
  listAdminRegistrations,
  listAdminSlots,
  markClaimInProcess,
  respondClaimFormal,
  saveAdminCourse,
  sendAdminPasswordReset,
  signInAdmin,
  signOutAdmin,
  toggleCourseVisibility,
  touchAdminActivity,
  updateDirectorSiteSettings,
  updateRegistrationStatus,
  uploadCourseBannerFile,
  type AdminCourseRecord,
  type AdminLeadRow,
  type AdminProfile,
  type AdminReclamacionRow,
  type AdminRegistrationRow,
} from '../../services/adminService';

function downloadCsvFile(csvContent: string, filename: string) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ========================= 13A · ADMIN LOGIN ========================= */
export function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    if (!supabase) return;
    if (window.location.hash.includes('type=recovery')) {
      setRecoveryMode(true);
    }
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true);
      }
    });
    return () => {
      data.subscription.unsubscribe();
    };
  }, []);

  const handleUpdateRecoveredPassword = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    if (!supabase || newPassword.length < 8) {
      setErrorMsg('La nueva contraseña debe tener al menos 8 caracteres.');
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setLoading(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setRecoveryMode(false);
    setNewPassword('');
    setInfoMsg('Contraseña actualizada correctamente. Ya puedes iniciar sesión.');
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    if (!email.trim() || !password) {
      setErrorMsg('Ingresa tu correo institucional y contraseña.');
      return;
    }
    if (!turnstileToken) {
      setErrorMsg('Completa la verificación anti-bots.');
      return;
    }
    setLoading(true);
    try {
      await signInAdmin(email, password);
      navigate('/admin/cursos');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error iniciando sesión.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    if (!email.trim()) {
      setErrorMsg('Escribe primero tu correo autorizado para enviarte el enlace de recuperación.');
      return;
    }
    try {
      await sendAdminPasswordReset(email);
      setInfoMsg('Enlace de recuperación enviado si el correo pertenece a los 2 slots autorizados.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo enviar el enlace.');
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#051638] p-6">
      <SeoHead
        title="Acceso Privado Admin | Academia Vigotsky"
        description="Área privada administrativa de Academia Vigotsky."
        canonicalPath="/admin/login"
        noindex
      />
      <img src="/assets/logo_vigotsky_dark.webp" alt="Vigotsky" className="mb-6 h-12 w-auto" />
      {recoveryMode ? (
        <form onSubmit={handleUpdateRecoveredPassword} className="w-full max-w-md space-y-4 rounded-2xl bg-white p-8 shadow-2xl">
          <h1 className="font-display text-2xl font-black text-[#051638]">Actualizar Contraseña Admin</h1>
          {errorMsg && <div role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-bold text-[#E11D48]">{errorMsg}</div>}
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Nueva contraseña (mín. 8 caracteres)"
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#0052FF] text-sm font-extrabold text-white disabled:opacity-60"
          >
            {loading ? 'Guardando...' : 'Guardar Nueva Contraseña →'}
          </button>
        </form>
      ) : (
      <form onSubmit={handleLogin} className="w-full max-w-md space-y-4 rounded-2xl bg-white p-8 shadow-2xl">
        <span className="inline-block rounded-full bg-[#F8F4EC] px-3 py-1 text-[10px] font-black text-[#0B3D91]">
          NOINDEX • MÁX. 2 SLOTS AUTORIZADOS
        </span>
        <h1 className="font-display text-2xl font-black text-[#051638]">Ingreso al Panel Administrativo</h1>

        {errorMsg && (
          <div role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-bold text-[#E11D48]">
            {errorMsg}
          </div>
        )}
        {infoMsg && (
          <div role="status" className="rounded-xl bg-emerald-50 p-3 text-xs font-bold text-emerald-700">
            {infoMsg}
          </div>
        )}

        <div>
          <label htmlFor="admin-email" className="mb-1 block text-xs font-extrabold text-[#051638]">
            Correo autorizado (Director o Secretaría)
          </label>
          <input
            id="admin-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="director@vigotsky.pe"
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm"
          />
        </div>
        <div>
          <label htmlFor="admin-pass" className="mb-1 block text-xs font-extrabold text-[#051638]">
            Contraseña
          </label>
          <div className="flex gap-2">
            <input
              id="admin-pass"
              type={showPwd ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowPwd((v) => !v)}
              className="min-h-[44px] cursor-pointer rounded-xl bg-[#EFF6FF] px-3 text-xs font-bold text-[#0052FF]"
            >
              {showPwd ? 'Ocultar' : 'Mostrar'}
            </button>
          </div>
        </div>

        <TurnstileWidget onVerify={setTurnstileToken} />

        <button
          type="submit"
          disabled={loading}
          className="flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#0052FF] text-sm font-extrabold text-white disabled:opacity-60"
        >
          {loading ? 'Verificando acceso...' : 'Ingresar al Panel →'}
        </button>
        <div className="flex items-center justify-between text-xs font-bold text-slate-500">
          <button type="button" onClick={handleForgotPassword} className="min-h-[44px] cursor-pointer text-[#0052FF]">
            ¿Olvidaste tu contraseña?
          </button>
          <Link to="/" className="inline-flex min-h-[44px] items-center">
            ← Volver al sitio público
          </Link>
        </div>
      </form>
      )}
    </div>
  );
}

/* ========================= ADMIN LAYOUT + GUARD 30M ========================= */
export function AdminLayout() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    getActiveAdminProfile().then((profile) => {
      if (!active) return;
      if (!profile) {
        navigate('/admin/login', { replace: true });
      } else {
        setAdmin(profile);
      }
      setChecking(false);
    });

    const enforceExpiryAndTouch = () => {
      if (isAdminSessionExpired()) {
        setAdmin(null);
        void signOutAdmin().finally(() => {
          navigate('/admin/login', { replace: true });
        });
        return;
      }
      touchAdminActivity();
    };

    let lastTouch = 0;
    const onActivity = () => {
      const now = Date.now();
      if (now - lastTouch < 5000) return;
      lastTouch = now;
      enforceExpiryAndTouch();
    };

    const intervalId = window.setInterval(() => {
      if (isAdminSessionExpired()) {
        setAdmin(null);
        void signOutAdmin().finally(() => {
          navigate('/admin/login', { replace: true });
        });
      }
    }, 15_000);

    window.addEventListener('click', onActivity);
    window.addEventListener('keydown', onActivity);
    window.addEventListener('mousemove', onActivity);
    window.addEventListener('scroll', onActivity);
    window.addEventListener('touchstart', onActivity);
    window.addEventListener('storage', onActivity);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('click', onActivity);
      window.removeEventListener('keydown', onActivity);
      window.removeEventListener('mousemove', onActivity);
      window.removeEventListener('scroll', onActivity);
      window.removeEventListener('touchstart', onActivity);
      window.removeEventListener('storage', onActivity);
    };
  }, [navigate]);

  const handleLogout = async () => {
    await signOutAdmin();
    navigate('/admin/login', { replace: true });
  };

  if (checking || !admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#051638] text-white">
        <SeoHead title="Panel Admin | Vigotsky" description="Acceso administrativo privado" canonicalPath="/admin" noindex />
        <p className="text-sm font-bold">Verificando sesión autorizada Vigotsky...</p>
      </div>
    );
  }

  const nav = [
    ['/admin/cursos', 'Cursos y Ciclos'],
    ['/admin/inscripciones', 'Pre-Matrículas / Olimpiada'],
    ['/admin/leads', 'Leads Mini-Simulacros'],
    ['/admin/reclamaciones', 'Libro Reclamaciones (15d)'],
    ['/admin/configuracion', 'Configuración y 2 Admins'],
  ];

  return (
    <div className="min-h-screen bg-[#EFF6FF]">
      <SeoHead title="Área Privada Admin | Vigotsky" description="Panel administrativo Vigotsky" canonicalPath="/admin" noindex />
      <header className="flex flex-wrap items-center justify-between gap-4 bg-[#051638] px-6 py-3 text-white">
        <div className="flex items-center gap-3">
          <img src="/assets/logo_vigotsky_dark.webp" alt="Vigotsky Admin" className="h-9 w-auto" />
          <span className="rounded-full bg-[#0B3D91] px-3 py-1 text-[10px] font-extrabold">
            SLOT {admin.slotNumber}/2 • {admin.role.toUpperCase()} ({admin.fullName})
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/" className="inline-flex min-h-[44px] items-center rounded-lg bg-[#0052FF] px-3 text-xs font-bold">
            Ver web pública ↗
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-[44px] cursor-pointer items-center rounded-lg bg-[#E11D48] px-3 text-xs font-bold"
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 p-6 lg:grid-cols-12">
        <aside className="space-y-2 rounded-2xl bg-white p-4 shadow-sm lg:col-span-3">
          {nav.map(([to, lbl]) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex min-h-[44px] items-center rounded-xl px-4 text-xs font-extrabold ${
                  isActive ? 'bg-[#0052FF] text-white' : 'bg-[#EFF6FF] text-[#051638]'
                }`
              }
            >
              {lbl}
            </NavLink>
          ))}
        </aside>
        <main className="lg:col-span-9">
          <Outlet context={{ admin }} />
        </main>
      </div>
    </div>
  );
}

/* ========================= 13B · LISTADO DE CURSOS ========================= */
export function AdminCursosListPage() {
  const { refresh } = useSiteData();
  const [courses, setCourses] = useState<AdminCourseRecord[]>([]);
  const [catFilter, setCatFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [confirmTarget, setConfirmTarget] = useState<AdminCourseRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const load = async () => {
    try {
      setCourses(await listAdminCourses());
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error cargando cursos.');
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const filtered = courses.filter((c) => {
    if (catFilter !== 'all' && c.categoryCode !== catFilter) return false;
    if (search.trim() && !c.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleToggle = async (c: AdminCourseRecord) => {
    setErrorMsg(null);
    try {
      await toggleCourseVisibility(c.id, c.status === 'published' ? 'hidden' : 'published');
      await load();
      await refresh();
      setConfirmTarget(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error cambiando visibilidad.');
    }
  };

  const handleDelete = async (c: AdminCourseRecord) => {
    setErrorMsg(null);
    try {
      await deleteAdminCourse(c.id);
      await load();
      await refresh();
      setConfirmTarget(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo eliminar.');
      setConfirmTarget(null);
    }
  };

  return (
    <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-black text-[#051638]">Listado Completo de Programas ({courses.length})</h1>
        <Link
          to="/admin/cursos/nuevo"
          className="inline-flex min-h-[44px] items-center rounded-xl bg-[#0052FF] px-4 text-xs font-extrabold text-white"
        >
          + Nuevo Programa →
        </Link>
      </div>

      {errorMsg && <p className="rounded-xl bg-red-50 p-3 text-xs font-bold text-[#E11D48]">{errorMsg}</p>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            ['all', 'Todos'],
            ['docentes', 'Docentes'],
            ['coar', 'COAR'],
            ['pre_unsch', 'Pre UNSCH'],
            ['olimpiadas', 'Olimpiadas'],
          ].map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              onClick={() => setCatFilter(id)}
              className={`min-h-[44px] cursor-pointer rounded-full px-4 text-xs font-extrabold ${
                catFilter === id ? 'bg-[#051638] text-white' : 'bg-[#EFF6FF] text-[#051638]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar programa..."
          className="min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3 text-xs"
        />
      </div>

      <div className="space-y-3">
        {filtered.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#EFF6FF] p-3">
            <div className="flex items-center gap-3">
              <img src={p.bannerUrl} alt={p.title} className="h-12 w-20 rounded-md object-cover" />
              <div>
                <p className="text-sm font-black text-[#051638]">{p.title}</p>
                <p className="text-xs text-slate-600">
                  {p.investmentLabel} •{' '}
                  <span className={p.status === 'published' ? 'font-bold text-[#16A34A]' : 'font-bold text-amber-700'}>
                    {p.status === 'published' ? 'Publicado' : 'Oculto'}
                  </span>
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                to={`/cursos/${p.slug}`}
                className="inline-flex min-h-[44px] items-center rounded-lg bg-white px-3 text-xs font-bold text-[#0052FF]"
              >
                Ver web ↗
              </Link>
              <Link
                to={`/admin/cursos/${p.id}`}
                className="inline-flex min-h-[44px] items-center rounded-lg bg-[#0B3D91] px-3 text-xs font-bold text-white"
              >
                Editar →
              </Link>
              <button
                type="button"
                onClick={() => setConfirmTarget(p)}
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-lg bg-red-100 px-3 text-xs font-bold text-[#E11D48]"
              >
                Ocultar / Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>

      {confirmTarget && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="text-lg font-black text-[#051638]">¿Ocultar o eliminar programa?</h2>
            <p className="text-xs text-slate-600">
              Si <strong>{confirmTarget.title}</strong> ya tiene pre-matrículas vinculadas, la BD bloqueará el borrado
              físico y solo se permitirá ocultarlo del catálogo público.
            </p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleToggle(confirmTarget)}
                className="min-h-[44px] cursor-pointer rounded-xl bg-[#FFC700] px-4 text-xs font-black text-[#051638]"
              >
                {confirmTarget.status === 'published' ? 'Ocultar del catálogo público' : 'Volver a publicar en catálogo'}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(confirmTarget)}
                className="min-h-[44px] cursor-pointer rounded-xl bg-[#E11D48] px-4 text-xs font-extrabold text-white"
              >
                Eliminar permanentemente (si 0 inscripciones)
              </button>
              <button
                type="button"
                onClick={() => setConfirmTarget(null)}
                className="min-h-[44px] cursor-pointer rounded-xl bg-slate-100 px-4 text-xs font-bold"
              >
                Cancelar (×)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ========================= 13B-2 · CREAR / EDITAR CURSO ========================= */
export function AdminCursoFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { refresh } = useSiteData();
  const isEdit = Boolean(id && id !== 'nuevo');

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState<'docentes' | 'coar' | 'pre_unsch' | 'olimpiadas'>('docentes');
  const [modality, setModality] = useState<'presencial' | 'virtual' | 'hibrido'>('hibrido');
  const [hours, setHours] = useState('120');
  const [shortSummary, setShortSummary] = useState('');
  const [bannerUrl, setBannerUrl] = useState('/assets/cursos/curso_banner_nombramiento.webp');
  const [startDateLabel, setStartDateLabel] = useState('');
  const [scheduleLabel, setScheduleLabel] = useState('');
  const [investmentAmount, setInvestmentAmount] = useState('180');
  const [investmentLabel, setInvestmentLabel] = useState('Consultar por WhatsApp');
  const [promoLabel, setPromoLabel] = useState('');
  const [certType, setCertType] = useState<'privada' | 'convenio_ayni'>('privada');
  const [certEntity, setCertEntity] = useState('');
  const [waChannel, setWaChannel] = useState<'docentes' | 'coar_preu'>('docentes');
  const [isFeatured, setIsFeatured] = useState(false);
  const [modules, setModules] = useState<Array<{ title: string; hours: number; topics: string }>>([
    { title: 'Módulo 1: Fundamentos', hours: 40, topics: 'Contenidos principales y evaluación diagnóstica.' },
  ]);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isEdit || !id) return;
    listAdminCourses().then((all) => {
      const found = all.find((c) => c.id === id);
      if (!found) return;
      setTitle(found.title);
      setSlug(found.slug);
      setCategory(found.categoryCode);
      setModality(found.modality);
      setHours(String(found.hours));
      setShortSummary(found.shortSummary);
      setBannerUrl(found.bannerUrl);
      setStartDateLabel(found.startDateLabel);
      setScheduleLabel(found.scheduleLabel);
      setInvestmentAmount(String(found.investmentAmount));
      setInvestmentLabel(found.investmentLabel);
      setPromoLabel(found.promoLabel);
      setCertType(found.certType);
      setCertEntity(found.certEntity);
      setWaChannel(found.waChannel);
      setIsFeatured(found.isFeatured);
      if (found.modules.length > 0) setModules(found.modules);
    });
  }, [id, isEdit]);

  const handleUploadBanner = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    try {
      const url = await uploadCourseBannerFile(file, slug || 'curso');
      setBannerUrl(url);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error subiendo imagen.');
    }
  };

  const moveModule = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= modules.length) return;
    const copy = [...modules];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setModules(copy);
  };

  const handleSave = async (targetStatus: 'published' | 'hidden') => {
    setErrorMsg(null);
    setSaving(true);
    try {
      await saveAdminCourse(isEdit ? id! : null, {
        title,
        slug,
        category,
        modality,
        hours: Number(hours),
        investment_amount: Number(investmentAmount),
        investment_label: investmentLabel,
        cert_type: certType,
        cert_entity: certEntity,
        wa_channel: waChannel,
        status: targetStatus,
        modules,
        short_summary: shortSummary,
        banner_url: bannerUrl,
        start_date_label: startDateLabel,
        schedule_label: scheduleLabel,
        promo_label: promoLabel,
        is_featured: isFeatured,
      });
      await refresh();
      navigate('/admin/cursos');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error guardando programa.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 rounded-2xl bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link to="/admin/cursos" className="inline-flex min-h-[44px] items-center text-xs font-extrabold text-[#0052FF]">
          ← Volver al listado de Cursos
        </Link>
        <h1 className="text-lg font-black text-[#051638]">
          {isEdit ? 'Editar Programa y Banner 16:9' : 'Crear Nuevo Programa y Banner 16:9'}
        </h1>
      </div>

      {errorMsg && <p className="rounded-xl bg-red-50 p-3 text-xs font-bold text-[#E11D48]">{errorMsg}</p>}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <input
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (!isEdit) {
              setSlug(
                e.target.value
                  .toLowerCase()
                  .normalize('NFD')
                  .replace(/[\u0300-\u036f]/g, '')
                  .replace(/[^a-z0-9]+/g, '-')
                  .replace(/^-|-$/g, ''),
              );
            }
          }}
          placeholder="Título completo del programa*"
          className="min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm"
        />
        <input
          type="text"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          placeholder="slug-url-seo*"
          className="min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-mono"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as typeof category)}
          className="min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm"
        >
          <option value="docentes">Capacitaciones Docentes</option>
          <option value="coar">Escolares y COAR</option>
          <option value="pre_unsch">Pre UNSCH</option>
          <option value="olimpiadas">Olimpiadas</option>
        </select>
        <select
          value={modality}
          onChange={(e) => setModality(e.target.value as typeof modality)}
          className="min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm"
        >
          <option value="hibrido">Híbrido</option>
          <option value="presencial">Presencial Huamanga</option>
          <option value="virtual">Virtual en vivo</option>
        </select>
        <input
          type="number"
          value={hours}
          onChange={(e) => setHours(e.target.value)}
          placeholder="Horas pedagógicas*"
          className="min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm"
        />
        <select
          value={waChannel}
          onChange={(e) => setWaChannel(e.target.value as typeof waChannel)}
          className="min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm"
        >
          <option value="docentes">Canal WA Docentes (999 212 454)</option>
          <option value="coar_preu">Canal WA COAR/PreU (927 145 041)</option>
        </select>
        <input
          type="number"
          value={investmentAmount}
          onChange={(e) => setInvestmentAmount(e.target.value)}
          placeholder="Monto S/*"
          className="min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm"
        />
        <input
          type="text"
          value={investmentLabel}
          onChange={(e) => setInvestmentLabel(e.target.value)}
          placeholder="Etiqueta tarifa S/* (sin 'por confirmar')"
          className="min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm"
        />
        <input
          type="text"
          value={startDateLabel}
          onChange={(e) => setStartDateLabel(e.target.value)}
          placeholder="Inicio referencial"
          className="min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm"
        />
        <input
          type="text"
          value={scheduleLabel}
          onChange={(e) => setScheduleLabel(e.target.value)}
          placeholder="Horario de clases"
          className="min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm"
        />
      </div>

      <textarea
        rows={2}
        value={shortSummary}
        onChange={(e) => setShortSummary(e.target.value)}
        placeholder="Resumen comercial y temario corto*"
        className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm"
      />

      {/* Portada 16:9 */}
      <div className="flex flex-wrap items-center gap-4 rounded-xl bg-[#EFF6FF] p-4">
        <img src={bannerUrl} alt="Preview 16:9" className="h-16 w-28 rounded-lg object-cover" />
        <div className="flex-1 space-y-2">
          <p className="text-xs font-black text-[#0B3D91]">Banner 16:9 (WebP/JPG/PNG ≤ 1.5 MB)</p>
          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg bg-white px-4 text-xs font-bold text-[#0052FF] shadow-sm">
            <Upload className="h-4 w-4" /> Subir nueva portada a Storage
            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUploadBanner(e.target.files?.[0])} />
          </label>
        </div>
      </div>

      {/* Certificación RVM N.° 215-2021-MINEDU */}
      <div className="space-y-2 rounded-xl bg-[#F8F4EC] p-4">
        <p className="text-xs font-black text-[#051638]">CERTIFICACIÓN RVM N.° 215-2021-MINEDU (OBLIGATORIA)</p>
        <div className="flex flex-wrap gap-6 text-xs font-bold">
          <label className="flex min-h-[44px] cursor-pointer items-center gap-2">
            <input type="radio" checked={certType === 'privada'} onChange={() => setCertType('privada')} />
            Constancia Privada Vigotsky
          </label>
          <label className="flex min-h-[44px] cursor-pointer items-center gap-2">
            <input type="radio" checked={certType === 'convenio_ayni'} onChange={() => setCertType('convenio_ayni')} />
            Convenio AYNI + Entidad Licenciante
          </label>
        </div>
        {certType === 'convenio_ayni' && (
          <input
            type="text"
            value={certEntity}
            onChange={(e) => setCertEntity(e.target.value)}
            placeholder="Nombre exacto de la Universidad / Instituto Licenciante*"
            className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
          />
        )}
      </div>

      {/* Constructor de Módulos 1FN */}
      <div className="space-y-3 rounded-xl border border-slate-200 p-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-black text-[#0B3D91]">CONSTRUCTOR DE MÓDULOS DEL TEMARIO (1FN)</p>
          <button
            type="button"
            onClick={() => setModules((prev) => [...prev, { title: '', hours: 20, topics: '' }])}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-lg bg-[#EFF6FF] px-3 text-xs font-extrabold text-[#0052FF]"
          >
            <Plus className="h-4 w-4" /> Agregar módulo
          </button>
        </div>
        {modules.map((mod, idx) => (
          <div key={idx} className="grid grid-cols-1 gap-2 rounded-xl bg-slate-50 p-3 md:grid-cols-12">
            <input
              type="text"
              value={mod.title}
              onChange={(e) =>
                setModules((prev) => prev.map((m, i) => (i === idx ? { ...m, title: e.target.value } : m)))
              }
              placeholder={`Título Módulo ${idx + 1}*`}
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-xs md:col-span-5"
            />
            <input
              type="number"
              min={1}
              value={mod.hours}
              onChange={(e) =>
                setModules((prev) => prev.map((m, i) => (i === idx ? { ...m, hours: Number(e.target.value) } : m)))
              }
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-xs md:col-span-2"
            />
            <input
              type="text"
              value={mod.topics}
              onChange={(e) =>
                setModules((prev) => prev.map((m, i) => (i === idx ? { ...m, topics: e.target.value } : m)))
              }
              placeholder="Temas principales*"
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-xs md:col-span-3"
            />
            <div className="flex gap-1 md:col-span-2">
              <button
                type="button"
                aria-label="Subir módulo"
                onClick={() => moveModule(idx, -1)}
                className="flex min-h-[44px] flex-1 cursor-pointer items-center justify-center rounded-lg bg-white text-xs"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Bajar módulo"
                onClick={() => moveModule(idx, 1)}
                className="flex min-h-[44px] flex-1 cursor-pointer items-center justify-center rounded-lg bg-white text-xs"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Quitar módulo"
                disabled={modules.length <= 1}
                onClick={() => setModules((prev) => prev.filter((_, i) => i !== idx))}
                className="flex min-h-[44px] flex-1 cursor-pointer items-center justify-center rounded-lg bg-red-50 text-[#E11D48] disabled:opacity-40"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-xs font-bold">
        <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="h-4 w-4" />
        Destacar en Vitrina de Portada (01)
      </label>

      <div className="flex flex-wrap justify-end gap-3">
        <Link to="/admin/cursos" className="inline-flex min-h-[44px] items-center rounded-xl bg-slate-100 px-4 text-xs font-bold">
          Cancelar
        </Link>
        <button
          type="button"
          disabled={saving}
          onClick={() => handleSave('hidden')}
          className="min-h-[44px] cursor-pointer rounded-xl bg-slate-800 px-4 text-xs font-extrabold text-white"
        >
          Guardar Borrador (Oculto)
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => handleSave('published')}
          className="min-h-[44px] cursor-pointer rounded-xl bg-[#16A34A] px-5 text-xs font-black text-white"
        >
          Publicar Programa en la Web →
        </button>
      </div>
    </div>
  );
}

/* ========================= 13C · PRE-MATRÍCULAS & OLIMPIADA ========================= */
export function AdminInscripcionesPage() {
  const [rows, setRows] = useState<AdminRegistrationRow[]>([]);
  const [selected, setSelected] = useState<AdminRegistrationRow | null>(null);
  const [filterType, setFilterType] = useState('all');

  const load = async () => {
    setRows(await listAdminRegistrations());
  };

  useEffect(() => {
    void load();
  }, []);

  const filtered = filterType === 'all' ? rows : rows.filter((r) => r.type === filterType);

  return (
    <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-black text-[#051638]">Bandeja Pre-Matrículas, Olimpiada y Simulacros ({filtered.length})</h1>
        <button
          type="button"
          onClick={() => downloadCsvFile(buildRegistrationsCsv(filtered), 'vigotsky-inscripciones.csv')}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[#051638] px-4 text-xs font-extrabold text-white"
        >
          <Download className="h-4 w-4" /> Exportar CSV (BOM)
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          ['all', 'Todos'],
          ['ciclo', 'Ciclos'],
          ['olimpiada', 'Olimpiada 2027'],
          ['simulacro', 'Simulacro'],
        ].map(([id, lbl]) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilterType(id)}
            className={`min-h-[44px] cursor-pointer rounded-full px-4 text-xs font-extrabold ${
              filterType === id ? 'bg-[#0052FF] text-white' : 'bg-[#EFF6FF] text-[#051638]'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4 text-xs">
            <div>
              <p className="font-black text-[#051638]">
                {r.code} • {r.participantName} • DNI {r.dniMasked}
              </p>
              <p className="text-slate-600">
                {r.programSnapshot} • {r.isMinor ? `Menor (${r.ageGroup}) • Apoderado: ${r.guardianName}` : 'Adulto 18+'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={r.status}
                aria-label={`Estado de ${r.code}`}
                onChange={async (e) => {
                  await updateRegistrationStatus(r.id, e.target.value as AdminRegistrationRow['status']);
                  await load();
                }}
                className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-2 font-bold"
              >
                <option value="nuevo">Nuevo</option>
                <option value="contactado">Contactado</option>
                <option value="confirmado">Confirmado</option>
                <option value="archivado">Archivado</option>
              </select>
              <button
                type="button"
                onClick={() => setSelected(r)}
                className="min-h-[44px] cursor-pointer rounded-lg bg-white px-3 font-bold text-[#0052FF] shadow-sm"
              >
                Ver detalle
              </button>
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg space-y-3 rounded-2xl bg-white p-6 text-sm shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-[#051638]">Detalle Verificado {selected.code}</h2>
              <button type="button" onClick={() => setSelected(null)} className="min-h-[44px] px-3 font-bold">
                Cerrar ×
              </button>
            </div>
            <p><strong>Participante:</strong> {selected.participantName} (DNI {selected.dni})</p>
            <p><strong>WhatsApp:</strong> +{selected.phoneWhatsapp}</p>
            {selected.isMinor && (
              <p><strong>Apoderado (Ley 29733):</strong> {selected.guardianName} (DNI {selected.guardianDni})</p>
            )}
            <a
              href={`https://wa.me/${selected.phoneWhatsapp}?text=${encodeURIComponent(`Hola, confirmamos el registro ${selected.code} en Academia Vigotsky.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] items-center justify-center rounded-xl bg-[#16A34A] font-extrabold text-white"
            >
              Contactar por WhatsApp →
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

/* ========================= 13C · LEADS MINI-SIMULACROS ========================= */
export function AdminLeadsPage() {
  const [leads, setLeads] = useState<AdminLeadRow[]>([]);
  useEffect(() => {
    void listAdminLeads().then(setLeads);
  }, []);

  return (
    <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-black text-[#051638]">Leads Mini-Simulacros (Adultos +18 Opt-In Art. 26)</h1>
        <button
          type="button"
          onClick={() => downloadCsvFile(buildLeadsCsv(leads), 'vigotsky-leads-simulacro.csv')}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[#051638] px-4 text-xs font-extrabold text-white"
        >
          <Download className="h-4 w-4" /> Exportar CSV (BOM)
        </button>
      </div>
      <div className="space-y-2">
        {leads.map((l) => (
          <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-3 text-xs">
            <span className="font-bold text-[#051638]">
              {l.mode.toUpperCase()} • Puntaje {l.score}/5 • {l.leadName || 'Anónimo sin desbloqueo PDF'}
            </span>
            <span className="text-slate-600">{l.phoneWhatsapp ? `+${l.phoneWhatsapp}` : 'Solo evaluación pantalla'}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ========================= 13D · LIBRO RECLAMACIONES STAFF (INMUTABLE 2 AÑOS) ========================= */
export function AdminReclamacionesPage() {
  const { admin } = useOutletContext<{ admin: AdminProfile }>();
  const [claims, setClaims] = useState<AdminReclamacionRow[]>([]);
  const [activeClaim, setActiveClaim] = useState<AdminReclamacionRow | null>(null);
  const [responseText, setResponseText] = useState('');
  const [confirmSend, setConfirmSend] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const load = async () => {
    try {
      setErrorMsg(null);
      setClaims(await listAdminReclamaciones());
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error cargando hojas de reclamación.');
    }
  };

  useEffect(() => {
    void load();
  }, []);

  useEffect(() => {
    if (!activeClaim) return;
    const saved = sessionStorage.getItem(`vigotsky_claim_draft_${activeClaim.id}`);
    setResponseText(saved || activeClaim.providerResponse || '');
  }, [activeClaim]);

  const handleDraftChange = (val: string) => {
    setResponseText(val);
    if (activeClaim) {
      sessionStorage.setItem(`vigotsky_claim_draft_${activeClaim.id}`, val);
    }
  };

  const handleDownloadPdf = async (c: AdminReclamacionRow) => {
    try {
      setErrorMsg(null);
      const { generateReclamacionPdfBytes, triggerPdfDownload } = await import('../../lib/pdfGenerator');
      const bytes = await generateReclamacionPdfBytes({
        claimCode: c.claimCode,
        createdAtIso: c.createdAt,
        dueDateIso: c.dueDate,
        status: c.status,
        providerName: c.providerName,
        providerRuc: c.providerRuc,
        providerAddress: c.providerAddress,
        consumerName: c.consumerName,
        consumerDocType: c.consumerDocType,
        consumerDocNumber: c.consumerDocNumber,
        consumerPhone: c.consumerPhone,
        consumerEmail: c.consumerEmail,
        claimType: c.claimType,
        itemType: c.itemType,
        itemDescription: c.itemDescription,
        claimedAmount: c.claimedAmount,
        incidentDetail: c.incidentDetail,
        consumerRequest: c.consumerRequest,
        providerResponse: c.providerResponse,
        respondedAtIso: c.respondedAt,
      });
      triggerPdfDownload(bytes, `Reporte-${c.claimCode}.pdf`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No pudimos generar el reporte PDF.');
    }
  };

  const todayIso = getTodayLimaIso();

  return (
    <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
      <h1 className="text-xl font-black text-[#051638]">Libro de Reclamaciones Staff (Inmutable 2 años • SLA 15d hábiles)</h1>
      {errorMsg && <p className="rounded-xl bg-red-50 p-3 text-xs font-bold text-[#E11D48]">{errorMsg}</p>}

      {!activeClaim ? (
        <div className="space-y-3">
          {claims.length === 0 && <p className="text-sm text-slate-600">No hay hojas registradas actualmente.</p>}
          {claims.map((c) => {
            const remDays = remainingBusinessDays(todayIso, c.dueDate, PERU_HOLIDAYS_2026_2027);
            const badgeColor =
              c.status === 'ATENDIDO'
                ? 'bg-emerald-100 text-emerald-800'
                : remDays <= 3
                  ? 'bg-red-100 text-[#E11D48]'
                  : 'bg-amber-100 text-amber-800';
            return (
              <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4 text-xs">
                <div>
                  <p className="font-black text-[#051638]">
                    {c.claimCode} • {c.consumerName} ({c.claimType.toUpperCase()})
                  </p>
                  <p className="text-slate-600">Vence: {c.dueDate} • Días hábiles restantes: {remDays}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-3 py-1 font-extrabold ${badgeColor}`}>{c.status}</span>
                  <button
                    type="button"
                    onClick={() => setActiveClaim(c)}
                    className="min-h-[44px] cursor-pointer rounded-lg bg-[#0052FF] px-3 font-extrabold text-white"
                  >
                    Gestionar →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setActiveClaim(null)}
              className="min-h-[44px] cursor-pointer text-xs font-extrabold text-[#0052FF]"
            >
              ← Volver al listado
            </button>
            <button
              type="button"
              onClick={() => handleDownloadPdf(activeClaim)}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg bg-[#E11D48] px-4 text-xs font-extrabold text-white"
            >
              <FileDown className="h-4 w-4" /> Reporte PDF Anexo I
            </button>
          </div>

          <div className="space-y-1 rounded-xl bg-[#F8F4EC] p-4 text-xs text-[#051638]">
            <p className="font-black">REGISTRO INMUTABLE DE CONSUMIDOR (PROHIBIDO ELIMINAR POR 2 AÑOS)</p>
            <p><strong>Hoja:</strong> {activeClaim.claimCode} • <strong>Estado:</strong> {activeClaim.status} • <strong>Vence (15d):</strong> {activeClaim.dueDate}</p>
            <p><strong>Consumidor:</strong> {activeClaim.consumerName} ({activeClaim.consumerDocType} {activeClaim.consumerDocNumber})</p>
            <p><strong>Contacto:</strong> {activeClaim.consumerPhone} • {activeClaim.consumerEmail}</p>
            <p><strong>Bien/Servicio:</strong> {activeClaim.itemType.toUpperCase()} — {activeClaim.itemDescription} (S/ {activeClaim.claimedAmount.toFixed(2)})</p>
            <p><strong>Hechos:</strong> {activeClaim.incidentDetail}</p>
            <p><strong>Pedido:</strong> {activeClaim.consumerRequest}</p>
          </div>

          <textarea
            rows={4}
            disabled={activeClaim.status === 'ATENDIDO'}
            value={responseText}
            onChange={(e) => handleDraftChange(e.target.value)}
            placeholder="Redacta aquí la respuesta oficial fundamentada (se autoguarda localmente)..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm disabled:opacity-60"
          />

          {activeClaim.status !== 'ATENDIDO' && (
            <div className="flex flex-wrap gap-3">
              {activeClaim.status === 'REGISTRADO' && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={async () => {
                    setSubmitting(true);
                    setErrorMsg(null);
                    try {
                      await markClaimInProcess(activeClaim.id, admin.email);
                      await load();
                      setActiveClaim(null);
                    } catch (err) {
                      setErrorMsg(err instanceof Error ? err.message : 'Error actualizando estado.');
                    } finally {
                      setSubmitting(false);
                    }
                  }}
                  className="min-h-[44px] cursor-pointer rounded-xl bg-[#0B3D91] px-4 text-xs font-extrabold text-white disabled:opacity-50"
                >
                  Marcar En Proceso
                </button>
              )}
              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  if (responseText.trim().length < 10) {
                    setErrorMsg('Redacta una respuesta formal de al menos 10 caracteres antes de sellar.');
                    return;
                  }
                  setErrorMsg(null);
                  setConfirmSend(true);
                }}
                className="min-h-[44px] cursor-pointer rounded-xl bg-[#16A34A] px-5 text-xs font-black text-white disabled:opacity-50"
              >
                Enviar Respuesta Formal (Irreversible) →
              </button>
            </div>
          )}

          {confirmSend && (
            <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
              <div className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-2xl">
                <h2 className="text-lg font-black text-[#E11D48]">Confirmar Respuesta Formal Irreversible</h2>
                <p className="text-xs text-slate-600">
                  Una vez sellada como <strong>ATENDIDO</strong>, la respuesta oficial no podrá modificarse ni borrarse.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setConfirmSend(false)}
                    className="min-h-[44px] flex-1 cursor-pointer rounded-xl bg-slate-100 text-xs font-bold"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={async () => {
                      setSubmitting(true);
                      setErrorMsg(null);
                      try {
                        await respondClaimFormal(activeClaim.id, admin.id, admin.email, responseText);
                        sessionStorage.removeItem(`vigotsky_claim_draft_${activeClaim.id}`);
                        setConfirmSend(false);
                        setActiveClaim(null);
                        await load();
                      } catch (err) {
                        setErrorMsg(err instanceof Error ? err.message : 'Error sellando respuesta.');
                        setConfirmSend(false);
                      } finally {
                        setSubmitting(false);
                      }
                    }}
                    className="min-h-[44px] flex-1 cursor-pointer rounded-xl bg-[#16A34A] text-xs font-black text-white disabled:opacity-50"
                  >
                    {submitting ? 'Sellando...' : 'Confirmar y Sellar'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ========================= 13E · CONFIGURACIÓN Y 2 ADMINS (SOLO DIRECTOR) ========================= */
export function AdminConfigPage() {
  const { admin } = useOutletContext<{ admin: AdminProfile }>();
  const { settings, source, loading: siteLoading, refresh } = useSiteData();
  const [slots, setSlots] = useState<AdminProfile[]>([]);
  const [waDocentes, setWaDocentes] = useState(settings.waDocentes);
  const [waCoarPreu, setWaCoarPreu] = useState(settings.waCoarPreu);
  const [classroomUrl, setClassroomUrl] = useState(settings.classroomUrl);
  const [classroomMode, setClassroomMode] = useState<'direct' | 'guide'>(settings.classroomMode);
  const [legalName, setLegalName] = useState(settings.legalBusinessName);
  const [legalRuc, setLegalRuc] = useState(settings.legalRuc);
  const [legalAddress, setLegalAddress] = useState(settings.legalAddress);
  const [rnpdpCodes, setRnpdpCodes] = useState(settings.rnpdpCodes);
  const [claimsEmail, setClaimsEmail] = useState(settings.claimsNotificationEmail);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const hydratedRef = useRef(false);

  useEffect(() => {
    if (!siteLoading && source === 'supabase' && !hydratedRef.current) {
      hydratedRef.current = true;
      setWaDocentes(settings.waDocentes);
      setWaCoarPreu(settings.waCoarPreu);
      setClassroomUrl(settings.classroomUrl);
      setClassroomMode(settings.classroomMode);
      setLegalName(settings.legalBusinessName);
      setLegalRuc(settings.legalRuc);
      setLegalAddress(settings.legalAddress);
      setRnpdpCodes(settings.rnpdpCodes);
      setClaimsEmail(settings.claimsNotificationEmail);
    }
  }, [siteLoading, source, settings]);

  useEffect(() => {
    listAdminSlots()
      .then(setSlots)
      .catch((error) => setErr(error instanceof Error ? error.message : 'Error listando slots admin.'));
  }, []);

  const hasPlaceholder = legalName.includes('[') || legalRuc.includes('[');

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (siteLoading || saving) return;
    setMsg(null);
    setErr(null);
    if (!/^519\d{8}$/.test(waDocentes.trim()) || !/^519\d{8}$/.test(waCoarPreu.trim())) {
      setErr('Los números de WhatsApp deben tener formato 519XXXXXXXX (11 dígitos).');
      return;
    }
    setSaving(true);
    try {
      await updateDirectorSiteSettings(admin.id, {
        wa_docentes: waDocentes.trim(),
        wa_coar_preu: waCoarPreu.trim(),
        classroom_url: classroomUrl.trim(),
        classroom_mode: classroomMode,
        legal_business_name: legalName.trim(),
        legal_ruc: legalRuc.trim(),
        legal_address: legalAddress.trim(),
        rnpdp_codes: rnpdpCodes.trim(),
        claims_notification_email: claimsEmail.trim(),
      });
      await refresh();
      setMsg('Configuración institucional guardada y propagada a Header, Footer y Libro.');
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Error guardando configuración.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 rounded-2xl bg-white p-6 shadow-sm">
      <h1 className="text-xl font-black text-[#051638]">Configuración Institucional y 2 Slots Admin (Solo Director)</h1>

      {hasPlaceholder && (
        <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-4 text-xs font-bold text-amber-800">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>Alerta P0: Razón Social o RUC aún conservan marcadores provisionales. Complétalos antes de salir a producción.</span>
        </div>
      )}

      {msg && <p className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-bold text-emerald-700"><CheckCircle2 className="h-4 w-4" /> {msg}</p>}
      {err && <p className="rounded-xl bg-red-50 p-3 text-xs font-bold text-[#E11D48]">{err}</p>}

      <form onSubmit={handleSave} className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <input value={waDocentes} onChange={(e) => setWaDocentes(e.target.value)} placeholder="WA Docentes (519...)" className="min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm" />
        <input value={waCoarPreu} onChange={(e) => setWaCoarPreu(e.target.value)} placeholder="WA COAR/PreU (519...)" className="min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm" />
        <input value={classroomUrl} onChange={(e) => setClassroomUrl(e.target.value)} placeholder="URL Classroom" className="min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm" />
        <select value={classroomMode} onChange={(e) => setClassroomMode(e.target.value as 'direct' | 'guide')} className="min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm">
          <option value="direct">Abrir Classroom directo ↗</option>
          <option value="guide">Abrir guía /aula-classroom</option>
        </select>
        <input value={legalName} onChange={(e) => setLegalName(e.target.value)} placeholder="Razón Social Exacta" className="min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm" />
        <input value={legalRuc} onChange={(e) => setLegalRuc(e.target.value)} placeholder="RUC (11 dígitos)" className="min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm" />
        <input value={legalAddress} onChange={(e) => setLegalAddress(e.target.value)} placeholder="Dirección Legal" className="min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm md:col-span-2" />
        <input value={rnpdpCodes} onChange={(e) => setRnpdpCodes(e.target.value)} placeholder="Códigos RNPDP" className="min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm" />
        <input value={claimsEmail} onChange={(e) => setClaimsEmail(e.target.value)} placeholder="Email Notificaciones Reclamos" className="min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm" />

        {admin.role === 'director' ? (
          <button
            type="submit"
            disabled={siteLoading || saving}
            className="min-h-[44px] cursor-pointer rounded-xl bg-[#0052FF] px-5 text-xs font-black text-white disabled:opacity-50 md:col-span-2"
          >
            {saving ? 'Guardando configuración...' : 'Guardar Configuración y Revalidar Web →'}
          </button>
        ) : (
          <p className="text-xs font-bold text-slate-500 md:col-span-2">Solo el rol Director (Slot 1) puede modificar esta configuración.</p>
        )}
      </form>

      <div className="space-y-2 border-t pt-4">
        <h2 className="text-sm font-black text-[#051638]">Cuentas Administrativas Autorizadas (Máx. 2 Slots)</h2>
        {slots.map((s) => (
          <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-3 text-xs">
            <span><strong>Slot {s.slotNumber}/2 ({s.role}):</strong> {s.fullName} — {s.email}</span>
            {admin.role === 'director' && (
              <button
                type="button"
                onClick={async () => {
                  setMsg(null);
                  setErr(null);
                  try {
                    await sendAdminPasswordReset(s.email);
                    setMsg(`Enlace de recuperación enviado a ${s.email}.`);
                  } catch (error) {
                    setErr(error instanceof Error ? error.message : 'Error enviando recuperación.');
                  }
                }}
                className="min-h-[44px] cursor-pointer rounded-lg bg-white px-3 font-bold text-[#0052FF] shadow-sm"
              >
                Enviar reset password
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
