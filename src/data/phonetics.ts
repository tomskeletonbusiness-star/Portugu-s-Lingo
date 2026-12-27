import { PhoneticTopic } from '../types/learning';

export const PHONETIC_TOPICS: PhoneticTopic[] = [
  {
    id: 'nasales',
    title: 'Vocales y diptongos nasales (ã, õ, ão, ões)',
    soundLabel: 'Nasalidad brasileña',
    explanation:
      'El aire sale al mismo tiempo por la boca y por la nariz. La tilde curva (~) sobre la "a" o la "o" indica nasalización, no acento prosódico (aunque suele coincidir con la sílaba tónica).',
    contrastWithSpanish:
      'En español las vocales son puramente orales. Evita pronunciar "ão" como una simple "a + o": relaja el velo del paladar como si hubiera una "n" suave sin llegar a cerrar la lengua.',
    examples: [
      { pt: 'pão', phoneticHint: 'pãu', es: 'pan', note: 'Singular nasal' },
      { pt: 'maçã', phoneticHint: 'ma-sã', es: 'manzana', note: 'A nasal final' },
      { pt: 'fogão', phoneticHint: 'fo-gãu', es: 'estufa', note: 'Terminación -ão' },
      { pt: 'coração', phoneticHint: 'co-ra-sãu', es: 'corazón', note: 'Equivalente a -ción' },
    ],
  },
  {
    id: 'r_suave_fuerte',
    title: 'La R fuerte (aspirada) vs R suave',
    soundLabel: 'R inicial / RR vs R intervocálica',
    explanation:
      'Al inicio de palabra ("rua"), tras consonante o escrita doble ("carro", "arroz"), la R en la mayor parte de Brasil suena aspirada, parecida a una "h" inglesa o una "j" española muy suave. Entre vocales ("caro", "cadeira") es una R simple suave, igual que en español "cara".',
    contrastWithSpanish:
      '¡Atención! En español "carro" vibra fuertemente con la punta de la lengua; en portugués brasileño "carro" suena aspirado en la garganta ("CA-hu"), y "caro" suena suave ("CA-ru").',
    examples: [
      { pt: 'rua', phoneticHint: 'hu-a', es: 'calle', note: 'R inicial aspirada' },
      { pt: 'carro', phoneticHint: 'ca-hu', es: 'coche', note: 'RR doble aspirada' },
      { pt: 'caro', phoneticHint: 'ca-ru', es: 'caro', note: 'R simple entre vocales' },
      { pt: 'roxo', phoneticHint: 'hô-shu', es: 'morado', note: 'R aspirada + X como sh' },
    ],
  },
  {
    id: 'l_final',
    title: 'La L final o antes de consonante como U',
    soundLabel: 'L vocalizada → /w/',
    explanation:
      'En casi todo Brasil, cuando la letra "L" cierra una sílaba (al final de palabra o antes de otra consonante), se pronuncia exactamente como una "u" breve.',
    contrastWithSpanish:
      'En español la lengua toca el paladar en "Brasil" o "sal". En portugués brasileño la lengua no sube: suena "Bra-ZÍU", "SÁU", "au-MÔ-su".',
    examples: [
      { pt: 'Brasil', phoneticHint: 'bra-zíu', es: 'Brasil', note: 'L final como u' },
      { pt: 'sal', phoneticHint: 'sáu', es: 'sal', note: 'L final como u' },
      { pt: 'almoço', phoneticHint: 'au-mô-su', es: 'almuerzo', note: 'L antes de consonante' },
      { pt: 'azul', phoneticHint: 'a-zúu', es: 'azul', note: 'Doble u suave al final' },
    ],
  },
  {
    id: 't_d_palatal',
    title: 'T y D antes de sonido /i/ (palatalización)',
    soundLabel: 'ti → tchi | di → dyi',
    explanation:
      'En gran parte de Brasil (como Río de Janeiro, São Paulo y Minas Gerais), la "T" y la "D" seguidas de "i" (o de "e" final átona, que suena como "i") se suavizan en "ch/tch" y "dy/y" africana.',
    contrastWithSpanish:
      'Por eso "dia" suena cercano a "DYI-a", "noite" suena "NOI-tchi" y "leite" suena "LEI-tchi". En el Nordeste también es válido pronunciarlas dentales claras.',
    examples: [
      { pt: 'dia', phoneticHint: 'dyi-a', es: 'día', note: 'D + i palatalizada' },
      { pt: 'noite', phoneticHint: 'noi-tchi', es: 'noche', note: 'E final suena i → tchi' },
      { pt: 'leite', phoneticHint: 'lei-tchi', es: 'leche', note: 'T + e final átona' },
      { pt: 'saudade', phoneticHint: 'sau-da-dyi', es: 'nostalgia', note: 'D + e final átona' },
    ],
  },
  {
    id: 'sibilantes_palatales',
    title: 'S, Z, Ç, X, CH, LH y NH',
    soundLabel: 'Consonantes clave',
    explanation:
      'Una sola "S" entre vocales ("casa") suena sonora como zumbido de abeja /z/. Para el sonido /s/ sordo entre vocales se usa "SS" ("passar") o "Ç" ("faca" / "maçã"). Además, "LH" equivale a una "ll" palatal y "NH" equivale exactamente a la "Ñ" española.',
    contrastWithSpanish:
      'Nunca pronuncies "casa" con /s/ sorda; suena "CA-za". Y recuerda que "CH" en portugués no suena como "ch" española de "chico", sino suave como "sh" ("chave" = SHA-vi).',
    examples: [
      { pt: 'cozinha', phoneticHint: 'co-zi-ña', es: 'cocina', note: 'Z sonora + NH = ñ' },
      { pt: 'colher', phoneticHint: 'co-lier', es: 'cuchara', note: 'LH palatal suave' },
      { pt: 'chave', phoneticHint: 'sha-vi', es: 'llave', note: 'CH suena como sh' },
      { pt: 'casa', phoneticHint: 'ca-za', es: 'casa', note: 'S intervocálica sonora' },
    ],
  },
  {
    id: 'vocales_abiertas_cerradas',
    title: 'Vocales abiertas (é/ó) vs cerradas (ê/ô)',
    soundLabel: 'Timbre vocálico y acentos',
    explanation:
      'El acento agudo (´) indica vocal abierta ("café", "avó" = abuela). El acento circunflejo (^) indica vocal cerrada ("você", "avô" = abuelo, "metrô"). Además, las vocales finales átonas "-e" y "-o" suelen cerrarse en "-i" y "-u" ("prato" → PRA-tu).',
    contrastWithSpanish:
      'En español la "e" y la "o" tienen un único timbre. En portugués distinguir "avó" (abierta) de "avô" (cerrada) cambia por completo el significado.',
    examples: [
      { pt: 'avó / avô', phoneticHint: 'a-vó / a-vô', es: 'abuela / abuelo', note: 'Abierta vs cerrada' },
      { pt: 'café', phoneticHint: 'ca-fé', es: 'café', note: 'E abierta' },
      { pt: 'você', phoneticHint: 'vo-sê', es: 'tú / usted', note: 'E cerrada' },
      { pt: 'prato', phoneticHint: 'pra-tu', es: 'plato', note: 'O átona final como u' },
    ],
  },
  {
    id: 'letra_x_sonidos',
    title: 'Los cuatro sonidos de la letra X',
    soundLabel: 'sh / ks / z / s',
    explanation:
      'A diferencia del español, la letra "X" en portugués brasileño tiene cuatro pronunciaciones según la palabra: como "sh" suave al inicio o tras diptongo ("xícara", "caixa", "abacaxi"), como "z" sonora en el prefijo ex- ante vocal ("exame", "exemplo"), como "ks" en cultismos ("táxi", "anexo") y como "s" sorda en casos como "próximo" o "máximo".',
    contrastWithSpanish:
      'Nunca pronuncies "abacaxi" ni "xícara" con "ks": suenan "a-ba-ca-SHÍ" y "SHÍ-ca-ra".',
    examples: [
      { pt: 'xícara', phoneticHint: 'shí-ca-ra', es: 'taza', note: 'X como sh' },
      { pt: 'exame', phoneticHint: 'e-za-mi', es: 'examen', note: 'ex- + vocal suena /z/' },
      { pt: 'táxi', phoneticHint: 'ták-si', es: 'taxi', note: 'X como ks' },
      { pt: 'próximo', phoneticHint: 'pró-si-mu', es: 'próximo', note: 'X como /s/' },
    ],
  },
  {
    id: 'vocal_epentetica',
    title: 'Vocal "i" suave en consonantes mudas (psicologia, advogado)',
    soundLabel: 'Grupos consonánticos brasileños',
    explanation:
      'Cuando dos consonantes quedan juntas sin vocal de apoyo ("pneu", "advogado", "psicologia", "ritmo", "internet"), los brasileños intercalan de forma natural una breve "i" para pronunciarlas cómodamente.',
    contrastWithSpanish:
      'En español decimos "p-si-co-lo-gí-a" o "ad-vo-ca-do" secas; en Brasil suena "pi-si-co-lo-GI-a", "a-dyi-vo-GA-du", "pí-neu", "hi-tchi-mu".',
    examples: [
      { pt: 'advogado', phoneticHint: 'a-dyi-vo-ga-du', es: 'abogado', note: 'D + i palatalizada' },
      { pt: 'psicologia', phoneticHint: 'pi-si-co-lo-gi-a', es: 'psicología', note: 'i breve tras P' },
      { pt: 'ritmo', phoneticHint: 'hi-tchi-mu', es: 'ritmo', note: 'R aspirada + tchi' },
      { pt: 'pneu', phoneticHint: 'pi-néu', es: 'neumático', note: 'i breve tras P' },
    ],
  },
  {
    id: 'reducciones_habladas',
    title: 'Reducciones reales del habla brasileña (tô, tá, cê, pro, pra)',
    soundLabel: 'Brasileño cotidiano natural',
    explanation:
      'Si solo estudias la forma escrita te sorprenderá escuchar a un brasileño hablar rápido. En el habla coloquial de todo Brasil se abrevian constantemente estas palabras: você → "cê", estou/está → "tô / tá", estamos → "tamo", para o / para a → "pro / pra", vamos → "vamo".',
    contrastWithSpanish:
      'Entender estas contracciones duplica tu comprensión auditiva en podcasts, series y conversaciones reales.',
    examples: [
      { pt: 'Cê tá bem?', phoneticHint: 'sê tá bẽi', es: '¿Estás bien? (Você está bem?)', note: 'cê + tá' },
      { pt: 'Tô indo pro trabalho', phoneticHint: 'tô in-du pru tra-ba-liu', es: 'Voy al trabajo', note: 'tô + pro' },
      { pt: 'Vamo pra casa!', phoneticHint: 'va-mu pra ca-za', es: '¡Vamos a casa!', note: 'vamo + pra' },
      { pt: 'O que cê quer?', phoneticHint: 'u ki sê kér', es: '¿Qué quieres?', note: 'cê coloquial' },
    ],
  },
  {
    id: 'acentuacion_grafica',
    title: 'Acentuación gráfica y sílaba tónica',
    soundLabel: 'Agudas, graves y esdrújulas',
    explanation:
      'El portugués usa tres signos principales: tilde aguda (´) para vocal abierta tónica ("café"), circunflejo (^) para vocal cerrada tónica ("você", "pêssego") y tilde nasal (~) para nasalización ("maçã", "irmão"). Palabras terminadas en "-i", "-u", "-r", "-l", "-z" suelen ser agudas sin tilde (Brasil, abacaxi, comer).',
    contrastWithSpanish:
      '¡Atención a los pares falsos de acento! "Alguém / também" llevan tilde en la última sílaba; "fácil / difícil" llevan tilde en la penúltima; "médico / sábado" siempre en la antepenúltima.',
    examples: [
      { pt: 'também', phoneticHint: 'tã-bẽi', es: 'también', note: 'Aguda acabada en -em' },
      { pt: 'português', phoneticHint: 'por-tu-guês', es: 'portugués', note: 'E cerrada tónica' },
      { pt: 'história', phoneticHint: 'is-tó-ria', es: 'historia', note: 'O abierta tónica' },
      { pt: 'ônibus', phoneticHint: 'ô-ni-bus', es: 'autobús', note: 'Esdrújula con Ô cerrada' },
    ],
  },
  {
    id: 'r_final_diptongos',
    title: 'La R final de verbos y simplificación de "ei / ou"',
    soundLabel: 'Infinitivos y verbos en conversación',
    explanation:
      'En el habla cotidiana de Brasil, la "-R" al final de los infinitivos ("falar", "comer", "dormir") suele suavizarse o no pronunciarse en conversación rápida, dejando la última vocal bien acentuada ("fa-LÁ", "co-MÊ", "dor-MÍ"). Además, los diptongos "ei" y "ou" ante consonante o al final suelen sonar como "ê" y "ô" simples ("falei" → fa-LÊ, "comprou" → com-PRÔ, "dinheiro" → dyi-ÑÊ-ru).',
    contrastWithSpanish:
      'No pronuncies la "-r" final del infinitivo con golpe fuerte si buscas un acento brasileño fluido; alarga ligeramente la vocal tónica final.',
    examples: [
      { pt: 'Vou falar com ele', phoneticHint: 'vô fa-lá cũ ê-li', es: 'Voy a hablar con él', note: 'r final muy suave' },
      { pt: 'Eu comprei', phoneticHint: 'êu cõ-prê', es: 'Yo compré', note: 'diptongo ei relajado' },
      { pt: 'Ela chegou', phoneticHint: 'é-la she-gô', es: 'Ella llegó', note: 'diptongo ou relajado' },
      { pt: 'Dinheiro', phoneticHint: 'dyi-ñê-ru', es: 'Dinero', note: 'ei → ê' },
    ],
  },
  {
    id: 'alfabeto_portugues',
    title: 'El alfabeto portugués (A–Z) y dígrafos',
    soundLabel: 'Deletreo y nombres de letras',
    explanation:
      'Todas las letras en portugués son masculinas ("o A", "o B", "o H"). Aunque comparte las 26 letras básicas, los nombres clave que cambian respecto al español son: H ("agá"), J ("jota"), K ("cá"), Q ("quê"), W ("dáblio"), X ("xis"), Y ("ípsilon"), Z ("zê") y Ç ("cê-cedilha").',
    contrastWithSpanish:
      'Para deletrear tu nombre o correo en Brasil recuerda que "Y" no es "ye" sino "ípsilon", "W" es "dáblio" y "J" suena con "j" brasileña (/ʒó-ta/).',
    examples: [
      { pt: 'H (agá) / J (jota)', phoneticHint: 'a-gá / zhó-ta', es: 'hache / jota', note: 'Letras masculinas' },
      { pt: 'W (dáblio) / Y (ípsilon)', phoneticHint: 'dá-bliu / íp-si-lõ', es: 'uve doble / i griega', note: 'Comunes en correos' },
      { pt: 'X (xis) / Z (zê)', phoneticHint: 'shis / zê', es: 'equis / zeta', note: 'Z sonora' },
      { pt: 'Ç (cê-cedilha)', phoneticHint: 'sê se-dyí-lia', es: 'ce cedilla', note: 'Siempre antes de a/o/u' },
    ],
  },
];

export interface SentencePatternTemplate {
  id: string;
  category: string;
  title: string;
  formula: string;
  pt: string;
  es: string;
  breakdown: string;
}

export const SENTENCE_TEMPLATES: SentencePatternTemplate[] = [
  {
    id: 'tpl_afirmativa',
    category: 'Oración afirmativa',
    title: 'Afirmativa básica (SVO)',
    formula: 'SUJETO + VERBO + COMPLEMENTO',
    pt: 'Eu cozinho arroz.',
    es: 'Yo cocino arroz.',
    breakdown: '"Eu" (sujeto) + "cozinho" (1.ª persona presente) + "arroz" (complemento directo).',
  },
  {
    id: 'tpl_negativa',
    category: 'Oración negativa',
    title: 'Negativa simple y enfática',
    formula: 'SUJETO + NÃO + VERBO + COMPLEMENTO',
    pt: 'Eu não bebo café à noite.',
    es: 'No bebo café por la noche.',
    breakdown: '"Não" se coloca directamente antes del verbo conjugado. En habla brasileña puedes cerrar con otro "não" al final.',
  },
  {
    id: 'tpl_pregunta',
    category: 'Pregunta',
    title: 'Pregunta directa con interrogativo',
    formula: 'INTERROGATIVO + (É QUE) + SUJETO + VERBO',
    pt: 'Onde você comprou essa faca?',
    es: '¿Dónde compraste ese cuchillo?',
    breakdown: 'No se escribe "¿" al principio ni se invierte obligatoriamente el sujeto.',
  },
  {
    id: 'tpl_pasado',
    category: 'Oración en pasado',
    title: 'Acción completada (Pretérito perfeito)',
    formula: 'MARCADOR TEMPORAL + SUJETO + VERBO (PASADO) + COMPLEMENTO',
    pt: 'Ontem nós fizemos o jantar juntos.',
    es: 'Ayer hicimos la cena juntos.',
    breakdown: '"Fizemos" es la 1.ª persona plural del pretérito perfeito de "fazer".',
  },
  {
    id: 'tpl_futuro',
    category: 'Oración en futuro',
    title: 'Futuro cotidiano (Ir + infinitivo)',
    formula: 'SUJETO + IR (PRESENTE) + VERBO (INFINITIVO) + COMPLEMENTO',
    pt: 'Amanhã eu vou estudar gramática.',
    es: 'Mañana voy a estudiar gramática.',
    breakdown: 'En Brasil, "vou + infinitivo" no necesita la preposición "a" entre medio (no se dice "vou a estudar", sino "vou estudar").',
  },
  {
    id: 'tpl_conector',
    category: 'Conectores',
    title: 'Unir causa o contraste',
    formula: 'ORACIÓN 1 + CONECTOR (mas / porque) + ORACIÓN 2',
    pt: 'Quero cozinhar agora, mas a panela está suja.',
    es: 'Quiero cocinar ahora, pero la olla está sucia.',
    breakdown: '"Mas" significa "pero"; "porque" introduce la razón sin tilde en la respuesta.',
  },
  {
    id: 'tpl_gerundio',
    category: 'Acción en progreso',
    title: 'Estar + gerundio (-ndo)',
    formula: 'SUJETO + ESTAR + VERBO (-NDO) + COMPLEMENTO',
    pt: 'Eu estou estudando português agora.',
    es: 'Estoy estudiando portugués ahora.',
    breakdown: 'En Brasil siempre se usa "estar + gerundio" para acciones ocurriendo en este momento.',
  },
  {
    id: 'tpl_existencia',
    category: 'Existencia (Hay)',
    title: 'Uso existencial de "Tem"',
    formula: 'TEM + SUSTANTIVO + LUGAR',
    pt: 'Tem pão fresco na padaria da esquina.',
    es: 'Hay pan fresco en la panadería de la esquina.',
    breakdown: 'En Brasil "tem" (3.ª persona de ter) sustituye a "há" en la conversación diaria para decir "hay".',
  },
  {
    id: 'tpl_ubicacion',
    category: 'Ubicación de lugares',
    title: 'Preguntar y ubicar con "Ficar"',
    formula: 'ONDE FICA + LUGAR?  /  LUGAR + FICA + REFERENCIA',
    pt: 'Onde fica o metrô? — Fica perto do banco.',
    es: '¿Dónde queda el metro? — Queda cerca del banco.',
    breakdown: 'Los edificios y lugares fijos se ubican con "ficar", y "de + o" se contrae en "do".',
  },
  {
    id: 'tpl_cortesia',
    category: 'Cortesía y deseos',
    title: 'Petición amable con condicional',
    formula: 'SUJETO + GOSTARIA DE / PODERIA + INFINITIVO',
    pt: 'Eu gostaria de pagar com Pix, por favor.',
    es: 'Me gustaría pagar con Pix, por favor.',
    breakdown: '"Gostaria de" exige "de" antes de sustantivo o verbo; suena muy educado.',
  },
  {
    id: 'tpl_futuro_subj',
    category: 'Planes condicionales',
    title: 'Quando / Se + futuro de subjuntivo',
    formula: 'QUANDO / SE + SUJETO + VERBO (FUT. SUBJ.), + ACCIÓN',
    pt: 'Quando você chegar no hotel, me avisa.',
    es: 'Cuando llegues al hotel, avísame.',
    breakdown: '¡Clave! Tras "quando" mirando al futuro siempre se usa el futuro do subjuntivo (chegar, tiver, puder).',
  },
  {
    id: 'tpl_comparacion',
    category: 'Comparaciones',
    title: 'Mais / Menos ... do que y Tão ... quanto',
    formula: 'SUJETO + É + MAIS/MENOS + ADJETIVO + DO QUE + REFERENCIA',
    pt: 'O metrô é mais rápido do que o ônibus.',
    es: 'El metro es más rápido que el autobús.',
    breakdown: 'No olvides el artículo en español/portugués: "o metrô" vs "o ônibus".',
  },
];
