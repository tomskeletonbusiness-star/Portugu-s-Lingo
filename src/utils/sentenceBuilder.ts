export type BuilderSubjectId = 'eu' | 'voce' | 'ele' | 'ela' | 'nos' | 'a_gente' | 'eles';
export type BuilderMode = 'afirmativa' | 'negativa' | 'pregunta' | 'pasado' | 'futuro';

export interface BuilderSubjectOption {
  id: BuilderSubjectId;
  pt: string;
  es: string;
  conjugationSlot: 'eu' | 'voce' | 'nos' | 'eles';
}

export interface BuilderVerbOption {
  id: string;
  infinitive: string;
  esInfinitive: string;
  present: Record<BuilderSubjectOption['conjugationSlot'], string>;
  past: Record<BuilderSubjectOption['conjugationSlot'], string>;
  esPresent: Record<BuilderSubjectId, string>;
  esPast: Record<BuilderSubjectId, string>;
  esFuture: Record<BuilderSubjectId, string>;
  allowedObjects: string[];
}

export interface BuilderObjectOption {
  id: string;
  pt: string;
  es: string;
}

export interface BuilderLocationOption {
  id: string;
  ptPreposition: 'em' | 'para' | 'none';
  article: 'o' | 'a' | 'none';
  nounPt: string;
  esPhrase: string;
}

export interface BuilderConnectorOption {
  id: string;
  pt: string;
  es: string;
}

export const BUILDER_SUBJECTS: BuilderSubjectOption[] = [
  { id: 'eu', pt: 'Eu', es: 'Yo', conjugationSlot: 'eu' },
  { id: 'voce', pt: 'Você', es: 'Tú / Usted', conjugationSlot: 'voce' },
  { id: 'ele', pt: 'Ele', es: 'Él', conjugationSlot: 'voce' },
  { id: 'ela', pt: 'Ela', es: 'Ella', conjugationSlot: 'voce' },
  { id: 'nos', pt: 'Nós', es: 'Nosotros', conjugationSlot: 'nos' },
  { id: 'a_gente', pt: 'A gente', es: 'Nosotros (coloquial)', conjugationSlot: 'voce' },
  { id: 'eles', pt: 'Eles', es: 'Ellos', conjugationSlot: 'eles' },
];

export const BUILDER_VERBS: BuilderVerbOption[] = [
  {
    id: 'cozinhar',
    infinitive: 'cozinhar',
    esInfinitive: 'cocinar',
    present: { eu: 'cozinho', voce: 'cozinha', nos: 'cozinhamos', eles: 'cozinham' },
    past: { eu: 'cozinhei', voce: 'cozinhou', nos: 'cozinhamos', eles: 'cozinharam' },
    esPresent: { eu: 'cocino', voce: 'cocinas', ele: 'cocina', ela: 'cocina', nos: 'cocinamos', a_gente: 'cocinamos', eles: 'cocinan' },
    esPast: { eu: 'cociné', voce: 'cocinaste', ele: 'cocinó', ela: 'cocinó', nos: 'cocinamos', a_gente: 'cocinamos', eles: 'cocinaron' },
    esFuture: { eu: 'voy a cocinar', voce: 'vas a cocinar', ele: 'va a cocinar', ela: 'va a cocinar', nos: 'vamos a cocinar', a_gente: 'vamos a cocinar', eles: 'van a cocinar' },
    allowedObjects: ['arroz', 'feijao', 'jantar', 'legumes'],
  },
  {
    id: 'fazer',
    infinitive: 'fazer',
    esInfinitive: 'hacer',
    present: { eu: 'faço', voce: 'faz', nos: 'fazemos', eles: 'fazem' },
    past: { eu: 'fiz', voce: 'fez', nos: 'fizemos', eles: 'fizeram' },
    esPresent: { eu: 'hago', voce: 'haces', ele: 'hace', ela: 'hace', nos: 'hacemos', a_gente: 'hacemos', eles: 'hacen' },
    esPast: { eu: 'hice', voce: 'hiciste', ele: 'hizo', ela: 'hizo', nos: 'hicimos', a_gente: 'hicimos', eles: 'hicieron' },
    esFuture: { eu: 'voy a hacer', voce: 'vas a hacer', ele: 'va a hacer', ela: 'va a hacer', nos: 'vamos a hacer', a_gente: 'vamos a hacer', eles: 'van a hacer' },
    allowedObjects: ['cafe', 'jantar', 'arroz', 'almoco'],
  },
  {
    id: 'comprar',
    infinitive: 'comprar',
    esInfinitive: 'comprar',
    present: { eu: 'compro', voce: 'compra', nos: 'compramos', eles: 'compram' },
    past: { eu: 'comprei', voce: 'comprou', nos: 'compramos', eles: 'compraram' },
    esPresent: { eu: 'compro', voce: 'compras', ele: 'compra', ela: 'compra', nos: 'compramos', a_gente: 'compramos', eles: 'compran' },
    esPast: { eu: 'compré', voce: 'compraste', ele: 'compró', ela: 'compró', nos: 'compramos', a_gente: 'compramos', eles: 'compraron' },
    esFuture: { eu: 'voy a comprar', voce: 'vas a comprar', ele: 'va a comprar', ela: 'va a comprar', nos: 'vamos a comprar', a_gente: 'vamos a comprar', eles: 'van a comprar' },
    allowedObjects: ['pao', 'leite', 'frutas', 'faca'],
  },
  {
    id: 'lavar',
    infinitive: 'lavar',
    esInfinitive: 'lavar',
    present: { eu: 'lavo', voce: 'lava', nos: 'lavamos', eles: 'lavam' },
    past: { eu: 'lavei', voce: 'lavou', nos: 'lavamos', eles: 'lavaram' },
    esPresent: { eu: 'lavo', voce: 'lavas', ele: 'lava', ela: 'lava', nos: 'lavamos', a_gente: 'lavamos', eles: 'lavan' },
    esPast: { eu: 'lavé', voce: 'lavaste', ele: 'lavó', ela: 'lavó', nos: 'lavamos', a_gente: 'lavamos', eles: 'lavaron' },
    esFuture: { eu: 'voy a lavar', voce: 'vas a lavar', ele: 'va a lavar', ela: 'va a lavar', nos: 'vamos a lavar', a_gente: 'vamos a lavar', eles: 'van a lavar' },
    allowedObjects: ['louca', 'pratos', 'frutas'],
  },
  {
    id: 'estudar',
    infinitive: 'estudar',
    esInfinitive: 'estudiar',
    present: { eu: 'estudo', voce: 'estuda', nos: 'estudamos', eles: 'estudam' },
    past: { eu: 'estudei', voce: 'estudou', nos: 'estudamos', eles: 'estudaram' },
    esPresent: { eu: 'estudio', voce: 'estudias', ele: 'estudia', ela: 'estudia', nos: 'estudiamos', a_gente: 'estudiamos', eles: 'estudian' },
    esPast: { eu: 'estudié', voce: 'estudiaste', ele: 'estudió', ela: 'estudió', nos: 'estudiamos', a_gente: 'estudiamos', eles: 'estudiaron' },
    esFuture: { eu: 'voy a estudiar', voce: 'vas a estudiar', ele: 'va a estudiar', ela: 'va a estudiar', nos: 'vamos a estudiar', a_gente: 'vamos a estudiar', eles: 'van a estudiar' },
    allowedObjects: ['portugues', 'verbos', 'gramatica'],
  },
  {
    id: 'beber',
    infinitive: 'beber',
    esInfinitive: 'beber',
    present: { eu: 'bebo', voce: 'bebe', nos: 'bebemos', eles: 'bebem' },
    past: { eu: 'bebi', voce: 'bebeu', nos: 'bebemos', eles: 'beberam' },
    esPresent: { eu: 'bebo', voce: 'bebes', ele: 'bebe', ela: 'bebe', nos: 'bebemos', a_gente: 'bebemos', eles: 'beben' },
    esPast: { eu: 'bebí', voce: 'bebiste', ele: 'bebió', ela: 'bebió', nos: 'bebimos', a_gente: 'bebimos', eles: 'bebieron' },
    esFuture: { eu: 'voy a beber', voce: 'vas a beber', ele: 'va a beber', ela: 'va a beber', nos: 'vamos a beber', a_gente: 'vamos a beber', eles: 'van a beber' },
    allowedObjects: ['agua', 'cafe', 'suco', 'leite', 'cha'],
  },
  {
    id: 'querer',
    infinitive: 'querer',
    esInfinitive: 'querer',
    present: { eu: 'quero', voce: 'quer', nos: 'queremos', eles: 'querem' },
    past: { eu: 'quis', voce: 'quis', nos: 'quisemos', eles: 'quiseram' },
    esPresent: { eu: 'quiero', voce: 'quieres', ele: 'quiere', ela: 'quiere', nos: 'queremos', a_gente: 'queremos', eles: 'quieren' },
    esPast: { eu: 'quise', voce: 'quisiste', ele: 'quiso', ela: 'quiso', nos: 'quisimos', a_gente: 'quisimos', eles: 'quisieron' },
    esFuture: { eu: 'voy a querer', voce: 'vas a querer', ele: 'va a querer', ela: 'va a querer', nos: 'vamos a querer', a_gente: 'vamos a querer', eles: 'van a querer' },
    allowedObjects: ['cafe', 'agua', 'suco', 'pao', 'passagem'],
  },
  {
    id: 'precisar',
    infinitive: 'precisar de',
    esInfinitive: 'necesitar',
    present: { eu: 'preciso de', voce: 'precisa de', nos: 'precisamos de', eles: 'precisam de' },
    past: { eu: 'precisava de', voce: 'precisou de', nos: 'precisamos de', eles: 'precisaram de' },
    esPresent: { eu: 'necesito', voce: 'necesitas', ele: 'necesita', ela: 'necesita', nos: 'necesitamos', a_gente: 'necesitamos', eles: 'necesitan' },
    esPast: { eu: 'necesité', voce: 'necesitaste', ele: 'necesitó', ela: 'necesitó', nos: 'necesitamos', a_gente: 'necesitamos', eles: 'necesitaron' },
    esFuture: { eu: 'voy a necesitar', voce: 'vas a necesitar', ele: 'va a necesitar', ela: 'va a necesitar', nos: 'vamos a necesitar', a_gente: 'vamos a necesitar', eles: 'van a necesitar' },
    allowedObjects: ['ajuda', 'tempo', 'faca', 'dinheiro', 'remedio'],
  },
  {
    id: 'gostar',
    infinitive: 'gostar de',
    esInfinitive: 'gustar de',
    present: { eu: 'gosto de', voce: 'gosta de', nos: 'gostamos de', eles: 'gostam de' },
    past: { eu: 'gostei de', voce: 'gostou de', nos: 'gostamos de', eles: 'gostaram de' },
    esPresent: { eu: 'disfruto', voce: 'disfrutas', ele: 'disfruta', ela: 'disfruta', nos: 'disfrutamos', a_gente: 'disfrutamos', eles: 'disfrutan' },
    esPast: { eu: 'disfruté', voce: 'disfrutaste', ele: 'disfrutó', ela: 'disfrutó', nos: 'disfrutamos', a_gente: 'disfrutamos', eles: 'disfrutaron' },
    esFuture: { eu: 'voy a disfrutar', voce: 'vas a disfrutar', ele: 'va a disfrutar', ela: 'va a disfrutar', nos: 'vamos a disfrutar', a_gente: 'vamos a disfrutar', eles: 'van a disfrutar' },
    allowedObjects: ['musica', 'cafe', 'frutas', 'portugues'],
  },
];

// Fix plural past for beber ("beberam") and past for precisar ("precisou/precisaram")
BUILDER_VERBS[5].past.eles = 'beberam';
BUILDER_VERBS[7].past.eu = 'precisei de';

export const BUILDER_OBJECTS: BuilderObjectOption[] = [
  { id: 'arroz', pt: 'arroz', es: 'arroz' },
  { id: 'feijao', pt: 'feijão', es: 'frijoles' },
  { id: 'jantar', pt: 'o jantar', es: 'la cena' },
  { id: 'almoco', pt: 'o almoço', es: 'el almuerzo' },
  { id: 'legumes', pt: 'legumes', es: 'verduras' },
  { id: 'cafe', pt: 'café', es: 'café' },
  { id: 'cha', pt: 'chá verde', es: 'té verde' },
  { id: 'pao', pt: 'pão', es: 'pan' },
  { id: 'leite', pt: 'leite', es: 'leche' },
  { id: 'frutas', pt: 'frutas', es: 'frutas' },
  { id: 'faca', pt: 'uma faca nova', es: 'un cuchillo nuevo' },
  { id: 'louca', pt: 'a louça', es: 'los platos' },
  { id: 'pratos', pt: 'os pratos', es: 'los platos' },
  { id: 'portugues', pt: 'português', es: 'portugués' },
  { id: 'verbos', pt: 'os verbos', es: 'los verbos' },
  { id: 'gramatica', pt: 'gramática', es: 'gramática' },
  { id: 'agua', pt: 'água', es: 'agua' },
  { id: 'suco', pt: 'suco de laranja', es: 'jugo de naranja' },
  { id: 'passagem', pt: 'a passagem', es: 'el boleto' },
  { id: 'ajuda', pt: 'ajuda', es: 'ayuda' },
  { id: 'tempo', pt: 'mais tempo', es: 'más tiempo' },
  { id: 'dinheiro', pt: 'troco', es: 'cambio / vuelto' },
  { id: 'remedio', pt: 'um remédio', es: 'una medicina' },
  { id: 'musica', pt: 'música brasileira', es: 'música brasileña' },
];

export const BUILDER_LOCATIONS: BuilderLocationOption[] = [
  { id: 'none', ptPreposition: 'none', article: 'none', nounPt: '', esPhrase: '' },
  { id: 'cozinha', ptPreposition: 'em', article: 'a', nounPt: 'cozinha', esPhrase: 'en la cocina' },
  { id: 'casa', ptPreposition: 'em', article: 'none', nounPt: 'casa', esPhrase: 'en casa' },
  { id: 'mercado', ptPreposition: 'em', article: 'o', nounPt: 'mercado', esPhrase: 'en el mercado' },
  { id: 'sala', ptPreposition: 'em', article: 'a', nounPt: 'sala', esPhrase: 'en la sala' },
  { id: 'padaria', ptPreposition: 'em', article: 'a', nounPt: 'padaria', esPhrase: 'en la panadería' },
  { id: 'trabalho', ptPreposition: 'em', article: 'o', nounPt: 'trabalho', esPhrase: 'en el trabajo' },
  { id: 'restaurante', ptPreposition: 'em', article: 'o', nounPt: 'restaurante', esPhrase: 'en el restaurante' },
  { id: 'praia', ptPreposition: 'em', article: 'a', nounPt: 'praia', esPhrase: 'en la playa' },
];

export const BUILDER_CONNECTORS: BuilderConnectorOption[] = [
  { id: 'none', pt: '', es: '' },
  { id: 'porque', pt: 'porque é muito importante', es: 'porque es muy importante' },
  { id: 'mas', pt: 'mas hoje não tenho muito tempo', es: 'pero hoy no tengo mucho tiempo' },
  { id: 'todo_dia', pt: 'todos os dias', es: 'todos los días' },
  { id: 'de_manha', pt: 'pela manhã', es: 'por la mañana' },
  { id: 'com_amigos', pt: 'com meus amigos', es: 'con mis amigos' },
];

export interface ConstructedSentence {
  ptSentence: string;
  esTranslation: string;
  grammarExplanation: string;
  tokens: { label: string; text: string }[];
}

export function contractPrepositionArticle(
  prep: BuilderLocationOption['ptPreposition'],
  article: BuilderLocationOption['article']
): string {
  if (prep === 'none') return '';
  if (prep === 'em' && article === 'o') return 'no';
  if (prep === 'em' && article === 'a') return 'na';
  if (prep === 'para' && article === 'o') return 'para o';
  if (prep === 'para' && article === 'a') return 'para a';
  return prep;
}

export function buildSentence(params: {
  subjectId: BuilderSubjectId;
  mode: BuilderMode;
  verbId: string;
  objectId: string;
  locationId: string;
  connectorId: string;
}): ConstructedSentence {
  const subject = BUILDER_SUBJECTS.find((s) => s.id === params.subjectId) ?? BUILDER_SUBJECTS[0];
  const verb = BUILDER_VERBS.find((v) => v.id === params.verbId) ?? BUILDER_VERBS[0];
  const obj = BUILDER_OBJECTS.find((o) => o.id === params.objectId) ?? BUILDER_OBJECTS[0];
  const loc = BUILDER_LOCATIONS.find((l) => l.id === params.locationId) ?? BUILDER_LOCATIONS[0];
  const conn = BUILDER_CONNECTORS.find((c) => c.id === params.connectorId) ?? BUILDER_CONNECTORS[0];

  const irPresent: Record<BuilderSubjectOption['conjugationSlot'], string> = {
    eu: 'vou',
    voce: 'vai',
    nos: 'vamos',
    eles: 'vão',
  };

  const tokens: { label: string; text: string }[] = [{ label: 'Sujeto', text: subject.pt }];

  let ptVerbChunk = '';
  let esVerbChunk = '';
  let negationPt = '';
  let negationEs = '';

  if (params.mode === 'negativa') {
    negationPt = 'não';
    negationEs = 'no';
    ptVerbChunk = verb.present[subject.conjugationSlot];
    esVerbChunk = verb.esPresent[subject.id];
    tokens.push({ label: 'Negación', text: 'não' });
    tokens.push({ label: 'Verbo (presente)', text: ptVerbChunk });
  } else if (params.mode === 'pasado') {
    ptVerbChunk = verb.past[subject.conjugationSlot];
    esVerbChunk = verb.esPast[subject.id];
    tokens.push({ label: 'Verbo (pretérito perfeito)', text: ptVerbChunk });
  } else if (params.mode === 'futuro') {
    const aux = irPresent[subject.conjugationSlot];
    ptVerbChunk = `${aux} ${verb.infinitive}`;
    esVerbChunk = verb.esFuture[subject.id];
    tokens.push({ label: 'Auxiliar (ir)', text: aux });
    tokens.push({ label: 'Infinitivo', text: verb.infinitive });
  } else {
    ptVerbChunk = verb.present[subject.conjugationSlot];
    esVerbChunk = verb.esPresent[subject.id];
    tokens.push({ label: 'Verbo (presente)', text: ptVerbChunk });
  }

  tokens.push({ label: 'Complemento', text: obj.pt });

  let locPt = '';
  if (loc.id !== 'none' && loc.nounPt) {
    const prepArt = contractPrepositionArticle(loc.ptPreposition, loc.article);
    locPt = `${prepArt} ${loc.nounPt}`.trim();
    tokens.push({
      label: loc.article !== 'none' ? `Lugar (contracción: ${loc.ptPreposition} + ${loc.article} = ${prepArt})` : 'Lugar',
      text: locPt,
    });
  }

  if (conn.id !== 'none' && conn.pt) {
    tokens.push({ label: 'Conector / cierre', text: conn.pt });
  }

  const ptParts = [subject.pt, negationPt, ptVerbChunk, obj.pt, locPt].filter(Boolean);
  let ptSentence = ptParts.join(' ');
  if (conn.id !== 'none' && conn.pt) {
    ptSentence += conn.id === 'todo_dia' ? ` ${conn.pt}` : `, ${conn.pt}`;
  }
  ptSentence += params.mode === 'pregunta' ? '?' : '.';

  const esParts = [subject.es.split(' ')[0], negationEs, esVerbChunk, obj.es, loc.esPhrase].filter(Boolean);
  let esTranslation = esParts.join(' ');
  if (conn.id !== 'none' && conn.es) {
    esTranslation += conn.id === 'todo_dia' ? ` ${conn.es}` : `, ${conn.es}`;
  }
  esTranslation = params.mode === 'pregunta' ? `¿${esTranslation}?` : `${esTranslation}.`;

  const explanationParts: string[] = [];
  if (subject.id === 'a_gente') {
    explanationParts.push('"A gente" significa "nosotros", pero conjuga el verbo en 3.ª persona del singular.');
  } else if (subject.id === 'voce') {
    explanationParts.push('"Você" funciona como "tú/usted" en Brasil y usa la terminación de 3.ª persona.');
  }
  if (params.mode === 'negativa') {
    explanationParts.push('Para negar, "não" va justo antes del verbo conjugado.');
  } else if (params.mode === 'pregunta') {
    explanationParts.push('Las preguntas mantienen el orden SVO y solo llevan el signo "?" al final.');
  } else if (params.mode === 'pasado') {
    explanationParts.push(`"${ptVerbChunk}" está en pretérito perfeito (acción terminada).`);
  } else if (params.mode === 'futuro') {
    explanationParts.push('El futuro cotidiano en Brasil combina "ir" en presente + infinitivo sin preposición intermedia.');
  } else {
    explanationParts.push('Sigue el orden básico Sujeto + Verbo + Complemento.');
  }
  if (loc.article !== 'none' && locPt) {
    const prepArt = contractPrepositionArticle(loc.ptPreposition, loc.article);
    explanationParts.push(`Se aplica contracción obligatoria: ${loc.ptPreposition} + ${loc.article} = "${prepArt}".`);
  }

  return {
    ptSentence,
    esTranslation,
    grammarExplanation: explanationParts.join(' '),
    tokens,
  };
}
