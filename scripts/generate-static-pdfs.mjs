import fs from 'node:fs';
import path from 'node:path';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

const outDir = path.resolve('public/recursos');
fs.mkdirSync(outDir, { recursive: true });

const DOCS = [
  {
    filename: 'temario-unsch.pdf',
    title: 'TEMARIO OFICIAL REFERENCIAL — ADMISIÓN UNSCH (ÁREAS I, II Y III)',
    lines: [
      'Academia de Alto Rendimiento Vigotsky • Jr. 28 de Julio 178, 2do Piso, Ayacucho',
      'Referencia independiente de preparación (sin vínculo oficial con la UNSCH).',
      '',
      'ESTRUCTURA GENERAL DEL EXAMEN:',
      '- 100 preguntas de Conocimientos (900 pts) + 20 preguntas de Aptitud (100 pts) = 1,000 pts.',
      '- Puntaje mínimo referencial: 450 pts • Sin puntos en contra.',
      '',
      'ÁREA I (Ciencias e Ingenierías): Civil, Sistemas, Minas, Arquitectura, Economía, Contabilidad.',
      'ÁREA II (Letras, Derecho y Educación): Derecho, Comunicación, Historia, Trabajo Social, Educación.',
      'ÁREA III (Biomédicas y Salud): Medicina Humana, Enfermería, Obstetricia, Farmacia, Biología.',
      '',
      'Informes e inscripciones Pre UNSCH: WhatsApp +51 927 145 041',
    ],
  },
  {
    filename: 'bases-olimpiada-2027.pdf',
    title: 'BASES OFICIALES — OLIMPIADA REGIONAL VIGOTSKY 2027',
    lines: [
      'Academia de Alto Rendimiento Vigotsky • Sede Huamanga, Ayacucho',
      '',
      '1. OBJETIVO Y ALCANCE:',
      'Promover el talento escolar en Matemática y Comunicación en instituciones públicas y privadas.',
      '',
      '2. CATEGORÍAS PARTICIPANTES:',
      '- Inicial (5 años) • Primaria (1.° a 6.° grado) • Secundaria (1.° a 5.° grado).',
      '- Modalidades separadas para colegios públicos y colegios privados.',
      '',
      '3. PROTECCIÓN DE MENORES (LEY N.° 29733):',
      'Toda inscripción de menores de 18 años exige registro obligatorio de padre, madre o apoderado.',
      'Informes y delegaciones: WhatsApp +51 927 145 041 • https://vigotsky.pe/inscripcion?tipo=olimpiada',
    ],
  },
  {
    filename: 'solucionario-docentes.pdf',
    title: 'SOLUCIONARIO COMENTADO — MINI-SIMULACRO DOCENTE MINEDU',
    lines: [
      'Academia de Alto Rendimiento Vigotsky • Capacitaciones Docentes y Quechua EIB',
      '',
      'P1. Retroalimentación por descubrimiento (Clave B): Guiar con preguntas al estudiante.',
      'P2. Conflicto cognitivo (Clave A): Retar saberes previos con una situación problemática.',
      'P3. Quechua Chanka normalizado MINEDU (Clave B): Sistema trivocálico oficial (a, i, u).',
      'P4. Evaluación formativa (Clave A): Compartir criterios desde el inicio promueve autorregulación.',
      'P5. Diseño Universal DUA 3.0 (Clave B): Múltiples medios de representación, acción y compromiso.',
      '',
      'Inscripciones Docentes y EDLO/RNDBLO: WhatsApp +51 999 212 454',
    ],
  },
  {
    filename: 'solucionario-coar.pdf',
    title: 'SOLUCIONARIO COMENTADO — MINI-SIMULACRO ESCOLAR COAR',
    lines: [
      'Academia de Alto Rendimiento Vigotsky • Preparación Escolar COAR Ayacucho',
      '',
      'P1. Razonamiento Lógico (Clave B): 17 = 2x7 + 3 días después de viernes -> Lunes.',
      'P2. Comprensión Lectora (Clave A): La tesis resume la postura central que defiende el autor.',
      'P3. Proporcionalidad directa (Clave B): S/ 28 / 4 = S/ 7 por cuaderno; 7 x S/ 7 = S/ 49.',
      'P4. Fluidez Verbal (Clave A): Sinónimo preciso de PERSEVERANTE -> Constante.',
      'P5. Entrevista Fase II COAR (Clave B): Escucha activa, acuerdos y trabajo colaborativo.',
      '',
      'Simulacros presenciales gratis los sábados • WhatsApp +51 927 145 041',
    ],
  },
  {
    filename: 'autorizacion-menores-vigotsky.pdf',
    title: 'FORMATO DE AUTORIZACIÓN PARENTAL (LEY N.° 29733 y ART. 15 C.C.)',
    lines: [
      'Academia de Alto Rendimiento Vigotsky • Jr. 28 de Julio 178, 2do Piso, Ayacucho',
      '',
      'Yo, _________________________________________, identificado(a) con DNI/CE N.° ______________,',
      'en calidad de padre/madre o apoderado(a) legal del menor ____________________________________,',
      'con DNI N.° ______________, declaro autorizar libre y expresamente a Academia Vigotsky para:',
      '',
      '[ ] Tratamiento de datos académicos para matrícula, simulacros y comunicación con apoderados.',
      '[ ] Difusión de nombre/resultado académico (ingresante o medallista) en medios institucionales.',
      '',
      'Derechos ARCO vigentes al correo cevigotsky@gmail.com conforme a la Ley N.° 29733.',
      '',
      'Huamanga, ____ de ______________ de 202__     Firma del Apoderado: __________________________',
    ],
  },
  {
    filename: 'hoja-reclamacion-anexo1-blanco.pdf',
    title: 'HOJA DE RECLAMACIÓN FÍSICA DE RESPALDO — ANEXO I D.S. N.° 011-2011-PCM',
    lines: [
      'Razón Social: Academia de Alto Rendimiento Vigotsky • RUC: __________________',
      'Sede: Jr. 28 de Julio 178, 2do Piso, Ayacucho • Fecha: ___/___/202_ • Hoja N.° ________',
      '',
      '1. IDENTIFICACIÓN DEL CONSUMIDOR RECLAMANTE:',
      'Nombre completo: _________________________________________ DNI/CE: ________________',
      'Domicilio: ______________________________________ Tel/Email: ______________________',
      '¿Menor de edad? [ ] Sí [ ] No • Padre/Apoderado: ____________________________________',
      '',
      '2. IDENTIFICACIÓN DEL BIEN CONTRATADO:  [ ] Servicio  [ ] Producto   Monto S/: ________',
      'Descripción: ____________________________________________________________________',
      '',
      '3. DETALLE DE LA RECLAMACIÓN:  [ ] Reclamo   [ ] Queja',
      'Hechos: _________________________________________________________________________',
      'Pedido concreto: ________________________________________________________________',
      '',
      '4. OBSERVACIONES Y ACCIONES ADOPTADAS POR EL PROVEEDOR:',
      'Fecha comunicación: ___/___/202_  Respuesta: ______________________________________',
      'Firma Consumidor: _________________________  Firma Proveedor: _____________________',
      '',
      'Aviso INDECOPI: La formulación del reclamo no impide acudir a otras vías ni es requisito previo.',
      'Plazo máximo de respuesta: 15 días hábiles improrrogables (Ley N.° 31435).',
    ],
  },
];

for (const docSpec of DOCS) {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const regular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  page.drawRectangle({ x: 0, y: 760, width: 595.28, height: 82, color: rgb(0.02, 0.086, 0.22) });
  page.drawText('ACADEMIA DE ALTO RENDIMIENTO VIGOTSKY • AYACUCHO', {
    x: 42,
    y: 805,
    size: 10,
    font: bold,
    color: rgb(1, 0.78, 0),
  });
  page.drawText(docSpec.title, {
    x: 42,
    y: 780,
    size: 11.5,
    font: bold,
    color: rgb(1, 1, 1),
  });

  let y = 720;
  for (const line of docSpec.lines) {
    if (line === '') {
      y -= 12;
      continue;
    }
    const isHeading = line.endsWith(':') || /^P\d+\./.test(line) || /^\d+\./.test(line);
    page.drawText(line, {
      x: 42,
      y,
      size: 10,
      font: isHeading ? bold : regular,
      color: rgb(0.08, 0.12, 0.2),
    });
    y -= 20;
  }

  const bytes = await pdfDoc.save();
  fs.writeFileSync(path.join(outDir, docSpec.filename), bytes);
}

console.log(`[generate-static-pdfs] Generated ${DOCS.length} PDF files in public/recursos/`);
