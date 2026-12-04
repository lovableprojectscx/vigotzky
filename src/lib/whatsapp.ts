export type WaChannel = 'docentes' | 'coar_preu';

export const WA_NUMBERS: Record<WaChannel, string> = {
  docentes: '51999212454',
  coar_preu: '51927145041',
};

export function normalizePePhoneInput(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('51')) {
    return digits.length >= 11 ? digits.slice(2, 11) : digits.slice(0, 11);
  }
  return digits.slice(0, 9);
}

export function formatWaDisplay(channel: WaChannel, overrideNumber?: string): string {
  const raw = overrideNumber || WA_NUMBERS[channel];
  const local = raw.startsWith('51') ? raw.slice(2) : raw;
  if (local.length === 9) {
    return `${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
  }
  return local;
}

/**
 * Construye deep links wa.me sin incluir DNI, correo ni domicilio en la URL (Ley N.° 29733).
 */
export function buildCourseWaUrl(
  courseTitle: string,
  modality: string,
  channel: WaChannel,
  overrideNumber?: string,
): string {
  const num = overrideNumber || WA_NUMBERS[channel];
  const msg = `Hola Vigotsky, solicito información e inversión sobre: ${courseTitle} (Modalidad: ${modality}).`;
  return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
}

export function buildRegistrationWaUrl(params: {
  code: string;
  type: 'ciclo' | 'olimpiada' | 'simulacro';
  programLabel: string;
  modalityCampus: string;
  channel: WaChannel;
  overrideNumber?: string;
}): string {
  const num = params.overrideNumber || WA_NUMBERS[params.channel];
  let msg = '';
  if (params.type === 'olimpiada') {
    msg = `Hola Vigotsky, registré la inscripción ${params.code} para ${params.programLabel} (${params.modalityCampus}). Deseo confirmar bases y horarios.`;
  } else if (params.type === 'simulacro') {
    msg = `Hola Vigotsky, registré mi reserva ${params.code} para el Simulacro Presencial de Sábados en Sede Huamanga.`;
  } else {
    msg = `Hola Vigotsky, registré la pre-matrícula ${params.code} para ${params.programLabel} (${params.modalityCampus}). Deseo confirmar vacante y horarios.`;
  }
  return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
}
