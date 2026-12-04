import type { ProgramItem } from '../../data/catalog';

interface CourseBannerVisualProps {
  course: ProgramItem;
  imgClassName?: string;
}

/**
 * Muestra la portada 16:9 del curso con zoom sutil. Cuando COAR o Pre-UNSCH
 * aún apuntan a portadas docentes provisionales, presenta una composición
 * minimalista limpia (squircle + recorte) sin duplicar títulos ni badges encima.
 */
export function CourseBannerVisual({ course, imgClassName = 'aspect-[1200/616] w-full' }: CourseBannerVisualProps) {
  const isProvisionalCoar =
    course.category === 'coar' && course.bannerUrl.includes('curso_banner_planificacion');
  const isProvisionalUnsch =
    course.category === 'pre_unsch' && course.bannerUrl.includes('curso_banner_casuistica');

  if (isProvisionalCoar || isProvisionalUnsch) {
    const isCoar = isProvisionalCoar;
    return (
      <div
        className={`relative flex items-end justify-center overflow-hidden pt-4 ${
          isCoar ? 'bg-[#0B3D91]' : 'bg-[#EFF6FF]'
        } ${imgClassName}`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-[26%] -translate-y-1/2 select-none text-center font-display text-4xl font-black uppercase tracking-tighter ${
            isCoar ? 'text-white/[0.08]' : 'text-[#051638]/[0.06]'
          }`}
        >
          {isCoar ? 'COAR' : 'UNSCH'}
        </span>
        <div className="relative flex h-[88%] w-[156px] items-end justify-center">
          <div
            aria-hidden="true"
            className={`absolute inset-x-2 bottom-0 h-[78%] rounded-2xl transition-transform duration-500 motion-safe:group-hover:scale-[0.97] ${
              isCoar ? 'bg-white shadow-md' : 'bg-[#0052FF]'
            }`}
          />
          <div className="relative z-10 flex h-full w-full items-end justify-center [clip-path:inset(-28px_-12px_0px_-12px_round_0px_0px_16px_16px)]">
            <img
              src={isCoar ? '/assets/alumna_coar_cutout.webp' : '/assets/postulantes_unsch_cutout.webp'}
              alt={course.title}
              width={isCoar ? 720 : 579}
              height={isCoar ? 1148 : 588}
              loading="lazy"
              className="h-full w-auto max-w-none origin-bottom object-contain object-bottom drop-shadow-md transition-transform duration-500 ease-out motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:scale-[1.03]"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-slate-100 ${imgClassName}`}>
      <img
        src={course.bannerUrl}
        alt={course.title}
        width={1200}
        height={616}
        loading="lazy"
        className="h-full w-full object-cover object-center transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
      />
    </div>
  );
}
