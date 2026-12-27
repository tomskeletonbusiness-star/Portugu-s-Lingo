import type { EvaluationQuestion } from '../types/learning';

export interface FalseFriendSpotlight {
  id: string;
  pt: string;
  looksLikeEs: string;
  realMeaningEs: string;
  esWordForTrap: string;
  tipEs: string;
  examplePt: string;
  exampleEs: string;
  matchTerms: string[];
}

export const FALSE_FRIEND_SPOTLIGHTS: FalseFriendSpotlight[] = [
  {
    id: 'ff-copo',
    pt: 'copo',
    looksLikeEs: 'copa',
    realMeaningEs: 'vaso (de agua, jugo, cerveza)',
    esWordForTrap: 'taça',
    tipEs: 'En Brasil, "copo" es el vaso cotidiano. Si quieres una copa de vino o brindis, pide "uma taça".',
    examplePt: 'Quero um copo de água bem gelada.',
    exampleEs: 'Quiero un vaso de agua bien fría.',
    matchTerms: ['copo', 'copos'],
  },
  {
    id: 'ff-presunto',
    pt: 'presunto',
    looksLikeEs: 'presunto (supuesto)',
    realMeaningEs: 'jamón',
    esWordForTrap: 'suposto / presumido',
    tipEs: 'En una panadería brasileña, "presunto" es simplemente jamón. "Pão com presunto e queijo" es un clásico de desayuno.',
    examplePt: 'Me vê duzentas gramas de presunto, por favor.',
    exampleEs: 'Deme doscientos gramos de jamón, por favor.',
    matchTerms: ['presunto'],
  },
  {
    id: 'ff-esquisito',
    pt: 'esquisito',
    looksLikeEs: 'exquisito (delicioso)',
    realMeaningEs: 'raro, extraño, incómodo',
    esWordForTrap: 'delicioso / gostoso / requintado',
    tipEs: '¡Nunca digas "a comida está esquisita" para elogiar! Significa que está rara o sospechosa. Di "gostosa" o "deliciosa".',
    examplePt: 'Esse silêncio está meio esquisito hoje.',
    exampleEs: 'Este silencio está medio raro hoy.',
    matchTerms: ['esquisito', 'esquisita', 'esquisitos', 'esquisitas'],
  },
  {
    id: 'ff-polvo',
    pt: 'polvo',
    looksLikeEs: 'polvo (suciedad / harina)',
    realMeaningEs: 'pulpo (animal marino)',
    esWordForTrap: 'pó / poeira',
    tipEs: 'En un restaurante de playa, "polvo" es pulpo. El polvo de la mesa o en polvo se dice "pó" o "poeira".',
    examplePt: 'No almoço pedimos arroz de polvo.',
    exampleEs: 'En el almuerzo pedimos arroz con pulpo.',
    matchTerms: ['polvo'],
  },
  {
    id: 'ff-borracha',
    pt: 'borracha',
    looksLikeEs: 'borracha (ebria)',
    realMeaningEs: 'goma de borrar / caucho',
    esWordForTrap: 'bêbada',
    tipEs: 'En la escuela u oficina, "borracha" es el borrador. Una persona ebria se dice "bêbada".',
    examplePt: 'Você me empresta a borracha rapidinho?',
    exampleEs: '¿Me prestas la goma de borrar rapidito?',
    matchTerms: ['borracha', 'borrachas'],
  },
  {
    id: 'ff-cadeira',
    pt: 'cadeira',
    looksLikeEs: 'cadera (parte del cuerpo)',
    realMeaningEs: 'silla',
    esWordForTrap: 'quadril',
    tipEs: 'En portugués te sientas en una "cadeira" (silla). Tu cadera anatómica es "quadril".',
    examplePt: 'Puxa uma cadeira e senta aqui com a gente.',
    exampleEs: 'Acerca una silla y siéntate aquí con nosotros.',
    matchTerms: ['cadeira', 'cadeiras'],
  },
  {
    id: 'ff-propina',
    pt: 'propina',
    looksLikeEs: 'propina (de mesero)',
    realMeaningEs: 'soborno / coima',
    esWordForTrap: 'gorjeta',
    tipEs: 'Cuidado en restaurantes: "propina" es soborno ilegal. La propina amable para el mesero se llama "gorjeta" (o los "10%").',
    examplePt: 'O garçom recebeu uma ótima gorjeta, nunca propina.',
    exampleEs: 'El mesero recibió una excelente propina, nunca soborno.',
    matchTerms: ['propina', 'propinas'],
  },
  {
    id: 'ff-oficina',
    pt: 'oficina',
    looksLikeEs: 'oficina (de trabajo)',
    realMeaningEs: 'taller (mecánico / práctico)',
    esWordForTrap: 'escritório',
    tipEs: 'Si trabajas frente a la computadora, trabajas en un "escritório". "Oficina" es un taller mecánico o de arte.',
    examplePt: 'Meu carro está na oficina desde segunda.',
    exampleEs: 'Mi auto está en el taller desde el lunes.',
    matchTerms: ['oficina', 'oficinas'],
  },
  {
    id: 'ff-pasta',
    pt: 'pasta',
    looksLikeEs: 'pasta (espaguetis / fideos)',
    realMeaningEs: 'carpeta / portafolio / pasta dental',
    esWordForTrap: 'massa / macarrão',
    tipEs: 'En Brasil, comer pasta italiana es comer "massa" o "macarrão". "Pasta" es una carpeta de archivos o crema dental.',
    examplePt: 'Salvei os slides na pasta compartilhada.',
    exampleEs: 'Guardé las diapositivas en la carpeta compartida.',
    matchTerms: ['pasta', 'pastas'],
  },
  {
    id: 'ff-largo',
    pt: 'largo',
    looksLikeEs: 'largo (de longitud)',
    realMeaningEs: 'ancho',
    esWordForTrap: 'comprido / longo',
    tipEs: 'Cuando hables de tamaño: "largo" mide anchura. Para longitud o tiempo largo se usa "comprido" o "longo".',
    examplePt: 'Essa avenida é bem larga e arborizada.',
    exampleEs: 'Esta avenida es bien ancha y arbolada.',
    matchTerms: ['largo', 'larga', 'largos', 'largas'],
  },
  {
    id: 'ff-salada',
    pt: 'salada',
    looksLikeEs: 'salada (con mucha sal)',
    realMeaningEs: 'ensalada',
    esWordForTrap: 'salgada',
    tipEs: 'La comida con exceso de sal está "salgada". En el plato, "salada" significa ensalada fresca.',
    examplePt: 'A salada de alface ficou um pouco salgada.',
    exampleEs: 'La ensalada de lechuga quedó un poco salada.',
    matchTerms: ['salada', 'saladas'],
  },
  {
    id: 'ff-apelido',
    pt: 'apelido',
    looksLikeEs: 'apellido (de familia)',
    realMeaningEs: 'apodo / sobrenombre',
    esWordForTrap: 'sobrenome',
    tipEs: 'En formularios oficiales, tu apellido familiar es "sobrenome". "Apelido" es cómo te llaman tus amigos (apodo).',
    examplePt: 'Qual é o seu sobrenome mesmo?',
    exampleEs: '¿Cuál es tu apellido exactamente?',
    matchTerms: ['apelido', 'apelidos'],
  },
  {
    id: 'ff-acordar',
    pt: 'acordar',
    looksLikeEs: 'acordar (pactar / recordar)',
    realMeaningEs: 'despertar(se)',
    esWordForTrap: 'combinar / lembrar',
    tipEs: 'Cada mañana dices "eu acordo cedo" (me despierto temprano). Para recordar se usa "lembrar" y para pactar "combinar".',
    examplePt: 'Hoje precisei acordar às seis da manhã.',
    exampleEs: 'Hoy necesité despertarme a las seis de la mañana.',
    matchTerms: ['acordar', 'acordo', 'acorda', 'acordou', 'acordei'],
  },
  {
    id: 'ff-brincar',
    pt: 'brincar',
    looksLikeEs: 'brincar (saltar)',
    realMeaningEs: 'jugar / bromear',
    esWordForTrap: 'pular / saltar',
    tipEs: 'Los niños en el parque "brincam" (juegan), y si dices "tô brincando" significa "estoy bromeando". Saltar es "pular".',
    examplePt: 'Calma, cara, eu só estava brincando!',
    exampleEs: 'Tranquilo, amigo, ¡yo solo estaba bromeando!',
    matchTerms: ['brincar', 'brinco', 'brinca', 'brincando', 'brincadeira'],
  },
  {
    id: 'ff-carteira',
    pt: 'carteira',
    looksLikeEs: 'cartera (bolso grande)',
    realMeaningEs: 'billetera / carné / licencia',
    esWordForTrap: 'bolsa',
    tipEs: '"Carteira" guarda dinero y documentos (billetera) y también es la "carteira de motorista" (licencia). El bolso es "bolsa".',
    examplePt: 'Esqueci a minha carteira em cima da mesa.',
    exampleEs: 'Olvidé mi billetera encima de la mesa.',
    matchTerms: ['carteira', 'carteiras'],
  },
  {
    id: 'ff-esperto',
    pt: 'esperto',
    looksLikeEs: 'experto (especialista)',
    realMeaningEs: 'listo, astuto, despierto',
    esWordForTrap: 'especialista / experiente',
    tipEs: '"Esperto" describe a alguien vivo o avispado (a veces pícaro). Un profesional con dominio es "especialista" o "experiente".',
    examplePt: 'Fica esperto que o ônibus já vai passar.',
    exampleEs: 'Estate atento/listo que el autobús ya va a pasar.',
    matchTerms: ['esperto', 'esperta', 'espertos', 'espertas'],
  },
  {
    id: 'ff-embaracada',
    pt: 'embaraçada',
    looksLikeEs: 'embarazada (gestante)',
    realMeaningEs: 'avergonzada / enredada',
    esWordForTrap: 'grávida',
    tipEs: 'Una mujer embarazada está "grávida". Decir "embaraçada" significa que está avergonzada o que algo se enredó.',
    examplePt: 'Ela ficou meio embaraçada com o elogio.',
    exampleEs: 'Ella quedó un poco avergonzada con el elogio.',
    matchTerms: ['embaraçada', 'embaracada', 'embaraçado', 'embaracado'],
  },
  {
    id: 'ff-puxe',
    pt: 'puxe',
    looksLikeEs: 'puje / empuje',
    realMeaningEs: 'tire / jale (la puerta)',
    esWordForTrap: 'empurre',
    tipEs: 'El clásico de las puertas en Brasil: "PUXE" significa jala hacia ti. Para empujar hacia afuera dice "EMPURRE".',
    examplePt: 'A porta estava escrita "Puxe", mas eu empurrei.',
    exampleEs: 'La puerta decía "Jale", pero yo empujé.',
    matchTerms: ['puxe', 'puxar', 'puxa', 'empurre'],
  },
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeForMatch(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Returns at most one high-value false-friend spotlight matching the current question's
 * Portuguese prompt/answer text, prioritizing exact standalone word matches.
 */
export function findFalseFriendForQuestion(
  question: EvaluationQuestion | null | undefined,
  seenIds?: Set<string>
): FalseFriendSpotlight | null {
  if (!question) return null;

  const searchBlob = normalizeForMatch(
    [
      question.prompt ?? '',
      question.subPrompt ?? '',
      question.blankSentencePt ?? '',
      question.audioText ?? '',
      question.correctAnswer ?? '',
      question.explanation ?? '',
      ...(question.options ?? []),
    ].join(' ')
  );

  for (const trap of FALSE_FRIEND_SPOTLIGHTS) {
    if (seenIds?.has(trap.id)) continue;
    for (const term of trap.matchTerms) {
      const normalizedTerm = normalizeForMatch(term);
      const regex = new RegExp(`(^|[^a-z0-9])${escapeRegex(normalizedTerm)}([^a-z0-9]|$)`, 'i');
      if (regex.test(searchBlob)) {
        return trap;
      }
    }
  }

  return null;
}
