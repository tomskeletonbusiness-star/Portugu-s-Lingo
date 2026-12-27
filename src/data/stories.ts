import type { CefrLevel } from '../types/learning';

export type StorySpeakerRole = 'a' | 'b' | 'c' | 'd' | 'narrator' | 'learner';

export interface StoryCharacter {
  id: string;
  name: string;
  roleLabel: string;
  tone: 'sky' | 'fuchsia' | 'amber' | 'purple';
}

export interface StoryRoleplayChoice {
  pt: string;
  es: string;
  naturalness: 'ideal' | 'formal' | 'off';
  feedbackEs: string;
}

export interface StoryDialogueLine {
  id: string;
  speaker: string;
  role: StorySpeakerRole;
  pt: string;
  es: string;
  /** Optional authentic spoken / register tip attached to a single line */
  registerTip?: string;
  /** Optional active learner reply choices for interactive roleplay turns */
  roleplayChoices?: StoryRoleplayChoice[];
  /** Optional comprehension question shown right after this line */
  question?: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface MiniStory {
  id: string;
  title: string;
  ptTitle: string;
  categoryId: string;
  level: 'Básico' | 'Intermedio' | 'Avanzado';
  cefrLevel: CefrLevel;
  mode: 'historia' | 'roleplay';
  registerNote: string;
  estimatedMinutes: string;
  summaryEs: string;
  characters: StoryCharacter[];
  learningPoints: string[];
  lines: StoryDialogueLine[];
}

export const MINI_STORIES: MiniStory[] = [
  {
    id: 'story-cafe-esquina',
    title: 'En el café de la esquina',
    ptTitle: 'Na padaria da esquina',
    categoryId: 'cocina',
    level: 'Básico',
    cefrLevel: 'A1',
    mode: 'roleplay',
    registerNote: 'Cotidiano informal · Brasil real',
    estimatedMinutes: '3 min',
    summaryEs: 'Pides un desayuno rápido entre tres personas en una panadería brasileña y pagas con Pix.',
    characters: [
      { id: 'atendente', name: 'Bianca', roleLabel: 'Atendente', tone: 'sky' },
      { id: 'lucas', name: 'Lucas', roleLabel: 'Tú (cliente)', tone: 'fuchsia' },
      { id: 'dona_vera', name: 'Dona Vera', roleLabel: 'Clienta', tone: 'amber' },
    ],
    learningPoints: [
      'En Brasil se pide con "Me vê..." o "Quero..." seguido de "por favor".',
      '"Pão na chapa" es pan francés abierto y dorado con mantequilla.',
      '"Copo" es vaso (falso amigo: no es copa) y "Pix" es el pago instantáneo diario.',
    ],
    lines: [
      {
        id: 'l1',
        speaker: 'Narrador',
        role: 'narrator',
        pt: 'Sete e meia da manhã. A padaria do bairro já está cheia e com cheiro de café fresco.',
        es: 'Siete y media de la mañana. La panadería del barrio ya está llena y con olor a café fresco.',
      },
      {
        id: 'l2',
        speaker: 'Bianca',
        role: 'a',
        pt: 'Bom dia! O que cê vai querer hoje?',
        es: '¡Buenos días! ¿Qué vas a querer hoy?',
        registerTip: 'En la calle "você" se acorta muy seguido a "cê" en el habla rápida.',
      },
      {
        id: 'l3',
        speaker: 'Lucas',
        role: 'learner',
        pt: 'Quero um pão na chapa e um café com leite, por favor.',
        es: 'Quiero un pan a la plancha y un café con leche, por favor.',
        roleplayChoices: [
          {
            pt: 'Quero um pão na chapa e um café com leite, por favor.',
            es: 'Quiero un pan a la plancha y un café con leche, por favor.',
            naturalness: 'ideal',
            feedbackEs: 'Perfecto: suena amable, directo y completamente natural en cualquier padaria.',
          },
          {
            pt: 'Gostaria de solicitar um pão torrado com café lácteo.',
            es: 'Quisiera solicitar un pan tostado con café lácteo.',
            naturalness: 'formal',
            feedbackEs: 'Se entiende, pero suena demasiado rígido para pedir en una esquina.',
          },
          {
            pt: 'Quero uma taça de café e presunto suposto.',
            es: 'Quiero una copa de café y presunto supuesto.',
            naturalness: 'off',
            feedbackEs: 'Ojo: "presunto" es jamón y "taça" es copa de vino, no de café.',
          },
        ],
      },
      {
        id: 'l4',
        speaker: 'Dona Vera',
        role: 'c',
        pt: 'Se eu fosse você, levava também um copo de suco de abacaxi. Tá bem gelado!',
        es: 'Si yo fuera tú, llevaría también un vaso de jugo de piña. ¡Está bien frío!',
        registerTip: '"Tá" es la forma hablada de "está" y "copo" significa vaso.',
      },
      {
        id: 'l5',
        speaker: 'Bianca',
        role: 'a',
        pt: 'Com certeza! O suco de abacaxi acabou de sair. Quer adicionar?',
        es: '¡Por supuesto! El jugo de piña acaba de salir. ¿Quieres añadirlo?',
        question: {
          prompt: '¿Qué te recomendó Dona Vera?',
          options: ['Un té caliente', 'Un vaso de jugo de piña frío', 'Un pastel de chocolate'],
          correctIndex: 1,
          explanation: '"Um copo de suco de abacaxi" = un vaso de jugo de piña.',
        },
      },
      {
        id: 'l6',
        speaker: 'Lucas',
        role: 'b',
        pt: 'Bora! Pode botar no Pix que eu pago agora.',
        es: '¡Vamos! Puedes ponerlo por Pix que yo pago ahora.',
        registerTip: '"Bora!" es el "¡dale! / ¡vamos!" más común en Brasil; "botar" significa poner.',
      },
      {
        id: 'l7',
        speaker: 'Bianca',
        role: 'a',
        pt: 'Fica dezoito reais. Valeu e bom dia pra vocês!',
        es: 'Son dieciocho reales. ¡Gracias y buen día para ustedes!',
      },
    ],
  },
  {
    id: 'story-mercado',
    title: 'Comprando en el mercado',
    ptTitle: 'No supermercado com os amigos',
    categoryId: 'alimentos',
    level: 'Básico',
    cefrLevel: 'A1',
    mode: 'historia',
    registerNote: 'Casual entre amigos',
    estimatedMinutes: '3 min',
    summaryEs: 'Tres compañeros de piso organizan la cena de la semana y reparten las compras.',
    characters: [
      { id: 'ana', name: 'Ana', roleLabel: 'Compañera', tone: 'sky' },
      { id: 'pedro', name: 'Pedro', roleLabel: 'Compañero', tone: 'fuchsia' },
      { id: 'leo', name: 'Léo', roleLabel: 'Vecino', tone: 'amber' },
    ],
    learningPoints: [
      '"Cadê..." equivale a "¿dónde está...?" en conversación cotidiana.',
      '"A gente" significa "nosotros" y siempre conjuga el verbo en 3.ª persona singular ("a gente cozinha").',
      '"Presunto" es jamón y "salada" es ensalada (no comida salada).',
    ],
    lines: [
      {
        id: 'l1',
        speaker: 'Ana',
        role: 'a',
        pt: 'Temos arroz e feijão em casa, mas cadê a cebola e o alho?',
        es: 'Tenemos arroz y frijoles en casa, pero ¿dónde están la cebolla y el ajo?',
        registerTip: '"Cadê" se usa todo el tiempo en lugar de "onde está / onde estão".',
      },
      {
        id: 'l2',
        speaker: 'Pedro',
        role: 'b',
        pt: 'Vou pegar também queijo, presunto e uma salada fresca.',
        es: 'Voy a llevar también queso, jamón y una ensalada fresca.',
        question: {
          prompt: '¿Qué significa "presunto e salada"?',
          options: ['Pulpo y salsa salada', 'Jamón y ensalada', 'Supuesto y sal'],
          correctIndex: 1,
          explanation: 'Ambos son falsos amigos: "presunto" = jamón y "salada" = ensalada.',
        },
      },
      {
        id: 'l3',
        speaker: 'Léo',
        role: 'c',
        pt: 'Eu levo um abacaxi maduro! O abacaxi é muito saudável e deixa a sobremesa top.',
        es: '¡Yo llevo una piña madura! La piña es muy saludable y deja el postre genial.',
      },
      {
        id: 'l4',
        speaker: 'Ana',
        role: 'a',
        pt: 'Boa! A gente faz tudo junto lá em casa e ninguém gasta muito.',
        es: '¡Genial! Nosotros hacemos todo juntos allá en casa y nadie gasta mucho.',
        registerTip: 'Fíjate: "a gente faz" (no "a gente fazemos").',
      },
      {
        id: 'l5',
        speaker: 'Pedro',
        role: 'b',
        pt: 'De boa! Hoje eu cozinho, o Léo corta as frutas e você descansa.',
        es: '¡Sin problema! Hoy cocino yo, Léo corta las frutas y tú descansas.',
        question: {
          prompt: '¿Qué significa "De boa!" en esta frase?',
          options: ['Qué pena', 'Tranquilo / sin problema', 'Tengo prisa'],
          correctIndex: 1,
          explanation: '"De boa" es una expresión súper común en Brasil para decir "todo bien / sin problema".',
        },
      },
    ],
  },
  {
    id: 'story-metro',
    title: '¿Dónde queda el metro?',
    ptTitle: 'Onde fica o metrô?',
    categoryId: 'ciudad',
    level: 'Básico',
    cefrLevel: 'A1',
    mode: 'roleplay',
    registerNote: 'Urbano cotidiano',
    estimatedMinutes: '3 min',
    summaryEs: 'Pides indicaciones en el centro de São Paulo y comparas ir a pie, en metro o en autobús.',
    characters: [
      { id: 'camila', name: 'Camila', roleLabel: 'Tú (visitante)', tone: 'fuchsia' },
      { id: 'joao', name: 'João', roleLabel: 'Vendedor', tone: 'sky' },
      { id: 'tia', name: 'Sra. Márcia', roleLabel: 'Vecina', tone: 'amber' },
    ],
    learningPoints: [
      '"Pegar o metrô / ônibus" se usa siempre para tomar transporte.',
      '"Fica" ubica lugares fijos: "onde fica a estação?".',
      '"Pra" es la contracción oral universal de "para" / "para a".',
    ],
    lines: [
      {
        id: 'l1',
        speaker: 'Camila',
        role: 'learner',
        pt: 'Com licença, onde fica a estação de metrô mais próxima?',
        es: 'Disculpa, ¿dónde queda la estación de metro más cercana?',
        roleplayChoices: [
          {
            pt: 'Com licença, onde fica a estação de metrô mais próxima?',
            es: 'Disculpa, ¿dónde queda la estación de metro más cercana?',
            naturalness: 'ideal',
            feedbackEs: 'Excelente: "ficar" es el verbo exacto para preguntar ubicación fija.',
          },
          {
            pt: 'Onde é sentada a estação do trem subterrâneo?',
            es: '¿Dónde está sentada la estación del tren subterráneo?',
            naturalness: 'off',
            feedbackEs: 'En portugués se pregunta "onde fica", nunca "onde é sentada".',
          },
          {
            pt: 'Poderia informar-me a localização exata da estação?',
            es: '¿Podría informarme la ubicación exacta de la estación?',
            naturalness: 'formal',
            feedbackEs: 'Correcto, pero suena muy formal para preguntar en la acera.',
          },
        ],
      },
      {
        id: 'l2',
        speaker: 'João',
        role: 'a',
        pt: 'Fica bem perto! Siga reto até a esquina da farmácia e vira à esquerda.',
        es: '¡Queda bien cerca! Sigue derecho hasta la esquina de la farmacia y dobla a la izquierda.',
      },
      {
        id: 'l3',
        speaker: 'Sra. Márcia',
        role: 'c',
        pt: 'Mas fica esperta: essa avenida é bem larga, atravessa sempre na faixa!',
        es: 'Pero estate atenta: esta avenida es bien ancha, ¡cruza siempre en el paso de cebra!',
        registerTip: 'Dos falsos amigos: "esperta" = atenta/lista; "larga" = ancha (no larga de longitud).',
        question: {
          prompt: '¿Qué quiere decir que la avenida es "bem larga"?',
          options: ['Es muy extensa en kilómetros', 'Es muy ancha', 'Es muy estrecha'],
          correctIndex: 1,
          explanation: 'En portugués, "larga" significa ancha; largo de longitud es "comprida / longa".',
        },
      },
      {
        id: 'l4',
        speaker: 'Camila',
        role: 'learner',
        pt: 'Beleza, muito obrigada pela dica!',
        es: '¡Perfecto, muchas gracias por el consejo!',
        registerTip: '"Beleza" es una forma amigable de decir "perfecto / entendido / todo bien".',
      },
      {
        id: 'l5',
        speaker: 'João',
        role: 'a',
        pt: 'Imagina! É só cinco minutinhos andando. Bom passeio!',
        es: '¡De nada! Son solo cinco minutitos caminando. ¡Buen paseo!',
      },
    ],
  },
  {
    id: 'story-familia-domingo',
    title: 'Almuerzo de domingo',
    ptTitle: 'Almoço em família',
    categoryId: 'familia',
    level: 'Básico',
    cefrLevel: 'A2',
    mode: 'historia',
    registerNote: 'Familiar carioca/paulista',
    estimatedMinutes: '3 min',
    summaryEs: 'Cuatro familiares planean un domingo con comida típica, postre de piña y bromas.',
    characters: [
      { id: 'sofia', name: 'Sofía', roleLabel: 'Anfitriona', tone: 'sky' },
      { id: 'diego', name: 'Diego', roleLabel: 'Pareja', tone: 'fuchsia' },
      { id: 'tiago', name: 'Tiago', roleLabel: 'Hermano', tone: 'amber' },
      { id: 'mae', name: 'Dona Helena', roleLabel: 'Madre', tone: 'purple' },
    ],
    learningPoints: [
      'En Brasil es habitual usar artículo antes de posesivos: "a minha mãe", "o meu pai".',
      '"Brincando" significa jugando o bromeando (no saltando).',
      '"Saudade" expresa nostalgia cariñosa por alguien o algo.',
    ],
    lines: [
      {
        id: 'l1',
        speaker: 'Sofía',
        role: 'a',
        pt: 'Neste domingo a minha mãe e o meu pai vão visitar a gente!',
        es: '¡Este domingo mi mamá y mi papá nos van a visitar!',
      },
      {
        id: 'l2',
        speaker: 'Diego',
        role: 'b',
        pt: 'Que legal! Eu faço o arroz, o feijão e uma salada bem caprichada.',
        es: '¡Qué genial! Yo hago el arroz, los frijoles y una ensalada bien cuidada.',
      },
      {
        id: 'l3',
        speaker: 'Tiago',
        role: 'c',
        pt: 'Eu tô levando uma sobremesa de abacaxi que ficou absurda de boa!',
        es: '¡Yo estoy llevando un postre de piña que quedó increíblemente rico!',
        registerTip: '"Tô" es la forma hablada de "estou"; "absurda de boa" = buenísima.',
      },
      {
        id: 'l4',
        speaker: 'Dona Helena',
        role: 'd',
        pt: 'Eu tava morrendo de saudade de vocês! Cadê o café passado na hora?',
        es: '¡Yo tenía muchísimas ganas de verlos! ¿Dónde está el café colado al momento?',
        question: {
          prompt: '¿Qué expresa "morrendo de saudade"?',
          options: ['Estar muy cansado', 'Estar extrañando mucho a alguien', 'Tener hambre'],
          correctIndex: 1,
          explanation: '"Estar com saudade" / "morrendo de saudade" significa extrañar muchísimo.',
        },
      },
      {
        id: 'l5',
        speaker: 'Tiago',
        role: 'c',
        pt: 'Calma, mãe, eu só tava brincando — o café tá saindo agora!',
        es: 'Tranquila, mamá, ¡solo estaba bromeando — el café está saliendo ahora!',
        question: {
          prompt: '¿Qué significa "tava brincando"?',
          options: ['Estaba saltando', 'Estaba bromeando', 'Estaba limpiando'],
          correctIndex: 1,
          explanation: 'En portugués, "brincar" es jugar o bromear; saltar es "pular".',
        },
      },
    ],
  },
  {
    id: 'story-praia',
    title: 'Tarde en la playa',
    ptTitle: 'Um dia de sol na praia',
    categoryId: 'naturaleza',
    level: 'Básico',
    cefrLevel: 'A2',
    mode: 'historia',
    registerNote: 'Informal de verano',
    estimatedMinutes: '3 min',
    summaryEs: 'Tres amigos organizan una mañana en Ipanema evitando la lluvia típica de la tarde.',
    characters: [
      { id: 'julia', name: 'Júlia', roleLabel: 'Amiga', tone: 'sky' },
      { id: 'mateo', name: 'Mateo', roleLabel: 'Amigo', tone: 'fuchsia' },
      { id: 'vendedor', name: 'Rafa', roleLabel: 'Quiosque', tone: 'amber' },
    ],
    learningPoints: [
      '"Está calor" (no "hace calor") se dice "Tá calor" o "Está muito calor".',
      'En verano brasileño, "água de coco trincando" significa heladísima.',
      'Revisión de vocabulario: "cadeira" = silla (de playa), no cadera.',
    ],
    lines: [
      {
        id: 'l1',
        speaker: 'Júlia',
        role: 'a',
        pt: 'Hoje tá um calorão e o céu tá bem azul! Bora pra praia?',
        es: '¡Hoy hace muchísimo calor y el cielo está bien azul! ¿Vamos a la playa?',
      },
      {
        id: 'l2',
        speaker: 'Mateo',
        role: 'b',
        pt: 'Vamos cedo antes da chuva da tarde. Vou alugar duas cadeiras lá.',
        es: 'Vamos temprano antes de la lluvia de la tarde. Voy a alquilar dos sillas allá.',
        question: {
          prompt: '¿Qué va a alquilar Mateo en la playa?',
          options: ['Dos tablas de surf', 'Dos sillas', 'Dos sombreros'],
          correctIndex: 1,
          explanation: '"Cadeiras" significa sillas (falso amigo: cadera es "quadril").',
        },
      },
      {
        id: 'l3',
        speaker: 'Rafa',
        role: 'c',
        pt: 'E aí, galera! Hoje tem água de coco gelada e suco natural de abacaxi com hortelã.',
        es: '¡Qué tal, chicos! Hoy hay agua de coco fría y jugo natural de piña con menta.',
        registerTip: '"Galera" es una forma muy natural y cariñosa de saludar a un grupo.',
      },
      {
        id: 'l4',
        speaker: 'Júlia',
        role: 'a',
        pt: 'Um coco trincando pra mim e um suco de abacaxi pro Mateo, por favor!',
        es: '¡Un coco heladísimo para mí y un jugo de piña para Mateo, por favor!',
        question: {
          prompt: '¿Qué es "pro Mateo"?',
          options: ['Una forma formal de decir "para Mateo"', 'La contracción oral de "para o Mateo"', 'Un apellido'],
          correctIndex: 1,
          explanation: 'En el portugués hablado, "para o" se contrae casi siempre a "pro" y "para a" a "pra".',
        },
      },
    ],
  },
  {
    id: 'story-cena-amigos',
    title: 'Cena entre amigos',
    ptTitle: 'Jantar com a galera',
    categoryId: 'alimentos',
    level: 'Intermedio',
    cefrLevel: 'A2',
    mode: 'roleplay',
    registerNote: 'Conversación real de restaurante',
    estimatedMinutes: '3 min',
    summaryEs: 'Pides platos para compartir con tres amigos, eliges tu respuesta y evitas trampas con el mesero.',
    characters: [
      { id: 'garcom', name: 'Carlos', roleLabel: 'Garçom', tone: 'sky' },
      { id: 'tu', name: 'Tú', roleLabel: 'Cliente', tone: 'fuchsia' },
      { id: 'nina', name: 'Nina', roleLabel: 'Amiga', tone: 'amber' },
      { id: 'bruno', name: 'Bruno', roleLabel: 'Amigo', tone: 'purple' },
    ],
    learningPoints: [
      '"Gorjeta" es propina de mesero; "propina" significa soborno ilegal.',
      '"Polvo" es pulpo, no polvo ni suciedad.',
      '"Dividir a conta" es repartir la cuenta entre todos.',
    ],
    lines: [
      {
        id: 'l1',
        speaker: 'Nina',
        role: 'c',
        pt: 'Gente, esse restaurante é ótimo! Tô com vontade de comer arroz de polvo.',
        es: '¡Chicos, este restaurante es genial! Tengo ganas de comer arroz con pulpo.',
        registerTip: 'Recuerda: "polvo" = pulpo. "Pó" = polvo.',
      },
      {
        id: 'l2',
        speaker: 'Carlos',
        role: 'a',
        pt: 'Boa noite! Já sabem o que vão pedir para beber e comer?',
        es: '¡Buenas noches! ¿Ya saben qué van a pedir para beber y comer?',
      },
      {
        id: 'l3',
        speaker: 'Tú',
        role: 'learner',
        pt: 'A gente vai dividir um arroz de polvo e uma salada. E traz três copos d’água!',
        es: 'Vamos a compartir un arroz con pulpo y una ensalada. ¡Y trae tres vasos de agua!',
        roleplayChoices: [
          {
            pt: 'A gente vai dividir um arroz de polvo e uma salada. E traz três copos d’água!',
            es: 'Vamos a compartir un arroz con pulpo y una ensalada. ¡Y trae tres vasos de agua!',
            naturalness: 'ideal',
            feedbackEs: 'Muy natural: usa "a gente", "polvo", "salada" y "copos" exactamente como en Brasil.',
          },
          {
            pt: 'Nós dividiremos uma refeição de pó e deixaremos uma boa propina.',
            es: 'Dividiremos una comida de polvo y dejaremos un buen soborno.',
            naturalness: 'off',
            feedbackEs: 'Cuidado doble: "pó" es polvo y "propina" significa soborno.',
          },
          {
            pt: 'Por favor, traga-nos o prato de polvo e três taças de água.',
            es: 'Por favor, tráiganos el plato de pulpo y tres copas de agua.',
            naturalness: 'formal',
            feedbackEs: 'Correcto gramaticalmente, aunque suena muy formal entre amigos.',
          },
        ],
      },
      {
        id: 'l4',
        speaker: 'Bruno',
        role: 'd',
        pt: 'E no final a gente deixa uma boa gorjeta pro Carlos, porque o atendimento foi nota dez!',
        es: '¡Y al final le dejamos una buena propina a Carlos, porque la atención fue de diez!',
        question: {
          prompt: '¿Qué palabra se usa en Brasil para la propina del mesero?',
          options: ['Propina', 'Gorjeta', 'Apelido'],
          correctIndex: 1,
          explanation: '"Gorjeta" es la propina del mesero (muchas veces incluida como "10%"). "Propina" es soborno.',
        },
      },
    ],
  },
  {
    id: 'story-farmacia',
    title: 'Dolor de cabeza',
    ptTitle: 'Na farmácia',
    categoryId: 'salud',
    level: 'Intermedio',
    cefrLevel: 'B1',
    mode: 'roleplay',
    registerNote: 'Atención cordial de salud',
    estimatedMinutes: '3 min',
    summaryEs: 'Explicas síntomas en una farmacia y distingues consejos de un médico y una farmacéutica.',
    characters: [
      { id: 'rafael', name: 'Tú (Rafael)', roleLabel: 'Paciente', tone: 'fuchsia' },
      { id: 'farm', name: 'Dra. Luiza', roleLabel: 'Farmacéutica', tone: 'sky' },
      { id: 'atend', name: 'Marcos', roleLabel: 'Auxiliar', tone: 'amber' },
    ],
    learningPoints: [
      'Para expresar síntomas actuales se usa "estou com dor de..." / "tô com...".',
      'En modo imperativo de consejo se usa "beba", "tome", "descanse".',
      'Cuidar la diferencia entre "acordar" (despertar) y "lembrar" (recordar).',
    ],
    lines: [
      {
        id: 'l1',
        speaker: 'Dra. Luiza',
        role: 'a',
        pt: 'Boa tarde! Em que posso ajudar hoje?',
        es: '¡Buenas tardes! ¿En qué puedo ayudar hoy?',
      },
      {
        id: 'l2',
        speaker: 'Tú (Rafael)',
        role: 'learner',
        pt: 'Acordei com muita dor de cabeça e um pouco cansado.',
        es: 'Me desperté con mucho dolor de cabeza y un poco cansado.',
        roleplayChoices: [
          {
            pt: 'Acordei com muita dor de cabeça e um pouco cansado.',
            es: 'Me desperté con mucho dolor de cabeza y un poco cansado.',
            naturalness: 'ideal',
            feedbackEs: 'Exacto: "acordei" = me desperté y "estou com dor" expresa síntomas en español → portugués.',
          },
          {
            pt: 'Tenho uma cabeça doendo muito desde que lembrei hoje.',
            es: 'Tengo una cabeza doliendo mucho desde que recordé hoy.',
            naturalness: 'off',
            feedbackEs: '"Acordar" es despertar; "lembrar" es recordar. Mejor usa "acordei com dor de cabeça".',
          },
          {
            pt: 'Sinto uma cefaleia persistente desde o meu despertar matinal.',
            es: 'Siento una cefalea persistente desde mi despertar matutino.',
            naturalness: 'formal',
            feedbackEs: 'Técnico y válido, aunque mucho más formal de lo necesario en una farmacia.',
          },
        ],
      },
      {
        id: 'l3',
        speaker: 'Marcos',
        role: 'c',
        pt: 'Antes de sair, vale lembrar: você tomou água suficiente hoje?',
        es: 'Antes de salir, vale recordar: ¿tomaste suficiente agua hoy?',
      },
      {
        id: 'l4',
        speaker: 'Dra. Luiza',
        role: 'a',
        pt: 'Caso a dor não passe até amanhã, recomendo que procure um médico.',
        es: 'En caso de que el dolor no pase hasta mañana, te recomiendo que busques un médico.',
        question: {
          prompt: '¿Qué tiempo verbal usa "não passe" y "procure"?',
          options: ['Presente de indicativo', 'Presente de subjuntivo', 'Futuro simple'],
          correctIndex: 1,
          explanation: 'Después de "caso" y "recomendo que", el portugués exige presente de subjuntivo (B1).',
        },
      },
    ],
  },
  {
    id: 'story-consulta-medica',
    title: 'Consulta médica',
    ptTitle: 'No consultório médico',
    categoryId: 'salud',
    level: 'Intermedio',
    cefrLevel: 'B1',
    mode: 'historia',
    registerNote: 'Semi-formal · Clínica',
    estimatedMinutes: '3 min',
    summaryEs: 'Tres personas en una consulta revisan rutina de sueño, alimentación y recomendaciones preventivas.',
    characters: [
      { id: 'med', name: 'Dr. André', roleLabel: 'Médico', tone: 'sky' },
      { id: 'pac', name: 'Clara', roleLabel: 'Paciente', tone: 'fuchsia' },
      { id: 'enf', name: 'Patrícia', roleLabel: 'Enfermera', tone: 'amber' },
    ],
    learningPoints: [
      '"Embora" introduce una concesión y siempre pide subjuntivo ("embora eu trabalhe muito").',
      '"Esquisito" significa raro/extraño (¡nunca "exquisito"!).',
      'Vocabulario útil: "remédio", "receita", "exame", "descanso".',
    ],
    lines: [
      {
        id: 'l1',
        speaker: 'Patrícia',
        role: 'c',
        pt: 'Bom dia, Clara! A sua pressão está ótima. Pode entrar na sala do doutor.',
        es: '¡Buenos días, Clara! Tu presión está excelente. Puedes entrar al consultorio del doctor.',
      },
      {
        id: 'l2',
        speaker: 'Clara',
        role: 'b',
        pt: 'Doutor, embora eu tente dormir cedo, tenho sentido um cansaço meio esquisito.',
        es: 'Doctor, aunque intento dormir temprano, he sentido un cansancio medio raro.',
        registerTip: '"Esquisito" significa raro o extraño. Nunca lo uses para decir delicioso.',
        question: {
          prompt: '¿Qué quiere decir "cansaço meio esquisito"?',
          options: ['Un cansancio exquisito/agradable', 'Un cansancio medio raro', 'Un cansancio corto'],
          correctIndex: 1,
          explanation: '"Esquisito" es uno de los falsos amigos más frecuentes: significa raro o extraño.',
        },
      },
      {
        id: 'l3',
        speaker: 'Dr. André',
        role: 'a',
        pt: 'Entendo. Seria bom fazermos um exame de sangue e incluir mais frutas, como abacaxi e maçã.',
        es: 'Entiendo. Sería bueno que hagamos un análisis de sangre e incluir más frutas, como piña y manzana.',
      },
      {
        id: 'l4',
        speaker: 'Clara',
        role: 'b',
        pt: 'Obrigada, doutor! Vou pegar a receita com a Patrícia e já marco o exame.',
        es: '¡Gracias, doctor! Voy a recoger la receta con Patrícia y ya agendo el análisis.',
      },
    ],
  },
  {
    id: 'story-hotel-check',
    title: 'Llegando al hotel',
    ptTitle: 'Check-in no hotel',
    categoryId: 'viajes',
    level: 'Intermedio',
    cefrLevel: 'B1',
    mode: 'historia',
    registerNote: 'Turismo cordial · Río de Janeiro',
    estimatedMinutes: '3 min',
    summaryEs: 'Tres personas coordinan un check-in, un cambio de habitación y recomendaciones de barrio.',
    characters: [
      { id: 'rec', name: 'Felipe', roleLabel: 'Recepción', tone: 'sky' },
      { id: 'gab', name: 'Gabriel', roleLabel: 'Huésped', tone: 'fuchsia' },
      { id: 'ger', name: 'Helena', roleLabel: 'Conserjería', tone: 'amber' },
    ],
    learningPoints: [
      '"Sobrenome" es apellido; "apelido" es apodo.',
      '"Café da manhã" es desayuno y "puxe" significa jale hacia ti.',
      '"Quando você chegar..." activa el futuro de subjuntivo.',
    ],
    lines: [
      {
        id: 'l1',
        speaker: 'Felipe',
        role: 'a',
        pt: 'Bem-vindo ao Rio! Qual é o seu sobrenome para eu localizar a reserva?',
        es: '¡Bienvenido a Río! ¿Cuál es tu apellido para localizar la reserva?',
        question: {
          prompt: '¿Qué te está pidiendo Felipe?',
          options: ['Tu apodo entre amigos', 'Tu apellido oficial', 'Tu dirección postal'],
          correctIndex: 1,
          explanation: '"Sobrenome" = apellido; "apelido" = apodo o sobrenombre.',
        },
      },
      {
        id: 'l2',
        speaker: 'Gabriel',
        role: 'b',
        pt: 'Silva Mendes! Aqui está o passaporte e a minha carteira.',
        es: '¡Silva Mendes! Aquí está el pasaporte y mi billetera.',
      },
      {
        id: 'l3',
        speaker: 'Helena',
        role: 'c',
        pt: 'O café da manhã vai das sete às dez. Na porta do terraço está escrito "Puxe", tá?',
        es: 'El desayuno va de las siete a las diez. En la puerta de la terraza dice "Jale", ¿okay?',
        registerTip: 'El letrero clásico en Brasil: "Puxe" = jala hacia ti (empurre = empuja).',
      },
      {
        id: 'l4',
        speaker: 'Gabriel',
        role: 'b',
        pt: 'Ainda bem que você avisou! Sempre empurro a porta errada.',
        es: '¡Qué bueno que avisaste! Siempre empujo la puerta equivocada.',
      },
    ],
  },
  {
    id: 'story-aeropuerto',
    title: 'Aeropuerto y conexión',
    ptTitle: 'Conexão no aeroporto',
    categoryId: 'viajes',
    level: 'Intermedio',
    cefrLevel: 'B1',
    mode: 'roleplay',
    registerNote: 'Viajes internacionales · Guarulhos',
    estimatedMinutes: '3 min',
    summaryEs: 'Tu vuelo se atrasa y resuelves el cambio de puerta hablando con tres agentes distintos.',
    characters: [
      { id: 'agente', name: 'Renata', roleLabel: 'Agente', tone: 'sky' },
      { id: 'viajero', name: 'Tú', roleLabel: 'Pasajero', tone: 'fuchsia' },
      { id: 'copax', name: 'Eduardo', roleLabel: 'Otro viajero', tone: 'amber' },
    ],
    learningPoints: [
      '"Quando o voo atrasar..." usa futuro de subjuntivo ("atrasar").',
      '"Esperto" significa atento/avispado, no experto profesional.',
      '"Carteira" es billetera o documento de identidad.',
    ],
    lines: [
      {
        id: 'l1',
        speaker: 'Eduardo',
        role: 'c',
        pt: 'Fica esperto! Acabaram de mudar o portão do voo pra Salvador.',
        es: '¡Estate atento! Acaban de cambiar la puerta del vuelo a Salvador.',
      },
      {
        id: 'l2',
        speaker: 'Renata',
        role: 'a',
        pt: 'Boa tarde! Se a sua conexão atrasar mais de uma hora, nós te colocamos no próximo voo.',
        es: '¡Buenas tardes! Si tu conexión se atrasa más de una hora, te ponemos en el próximo vuelo.',
        question: {
          prompt: '¿Qué estructura gramatical aparece en "Se a sua conexão atrasar"?',
          options: ['Futuro de subjuntivo', 'Imperativo negativo', 'Pretérito perfecto'],
          correctIndex: 0,
          explanation: 'En portugués, "se" / "quando" + acción futura incierta exigen futuro de subjuntivo.',
        },
      },
      {
        id: 'l3',
        speaker: 'Tú',
        role: 'learner',
        pt: 'Obrigado por avisar! Caso eu perca esse voo, preciso de ajuda com a bagagem.',
        es: '¡Gracias por avisar! En caso de que pierda este vuelo, necesito ayuda con el equipaje.',
        roleplayChoices: [
          {
            pt: 'Obrigado por avisar! Caso eu perca esse voo, preciso de ajuda com a bagagem.',
            es: '¡Gracias por avisar! En caso de que pierda este vuelo, necesito ayuda con el equipaje.',
            naturalness: 'ideal',
            feedbackEs: 'Impecable: "caso eu perca" es subjuntivo correcto y suena súper natural.',
          },
          {
            pt: 'Caso eu perderia esse voo, eu fiquei com a mala perdida.',
            es: 'En caso de que perdería este vuelo, me quedé con la maleta perdida.',
            naturalness: 'off',
            feedbackEs: 'Después de "caso" se usa presente de subjuntivo ("caso eu perca"), no condicional.',
          },
          {
            pt: 'Agradeço a informação; se houver extravio, solicitarei assistência imediata.',
            es: 'Agradezco la información; si hubiere extravío, solicitaré asistencia inmediata.',
            naturalness: 'formal',
            feedbackEs: 'Muy elegante y formal, ideal para reclamos por escrito.',
          },
        ],
      },
      {
        id: 'l4',
        speaker: 'Renata',
        role: 'a',
        pt: 'Fica tranquilo! Já marquei prioridade no seu bilhete.',
        es: '¡Quédate tranquilo! Ya marqué prioridad en tu boleto.',
      },
    ],
  },
  {
    id: 'story-loja-pix',
    title: 'Pagando en la tienda',
    ptTitle: 'Na loja de roupas',
    categoryId: 'compras',
    level: 'Intermedio',
    cefrLevel: 'B1',
    mode: 'historia',
    registerNote: 'Comercio moderno brasileño',
    estimatedMinutes: '2 min',
    summaryEs: 'Pruebas una camisa, pides otra talla y coordinas un descuento rápido pagando con Pix.',
    characters: [
      { id: 'vend', name: 'Lucas', roleLabel: 'Vendedor', tone: 'sky' },
      { id: 'mar', name: 'Mariana', roleLabel: 'Clienta', tone: 'fuchsia' },
      { id: 'caixa', name: 'Sônia', roleLabel: 'Caja', tone: 'amber' },
    ],
    learningPoints: [
      '"Parcelar sem juros" (pagar en cuotas sin interés) es omnipresente en Brasil.',
      '"Sair no Pix" o "pagar no cartão" usa siempre la preposición "no".',
      '"Vou levar!" equivale a "¡Me la llevo!".',
    ],
    lines: [
      {
        id: 'l1',
        speaker: 'Lucas',
        role: 'a',
        pt: 'Gostou dessa camisa azul? Hoje ela tá com vinte por cento de desconto!',
        es: '¿Te gustó esa camisa azul? ¡Hoy tiene veinte por ciento de descuento!',
      },
      {
        id: 'l2',
        speaker: 'Mariana',
        role: 'b',
        pt: 'Adorei! Só preciso ver se tem um tamanho mais largo nos ombros.',
        es: '¡Me encantó! Solo necesito ver si tienen una talla más ancha en los hombros.',
      },
      {
        id: 'l3',
        speaker: 'Sônia',
        role: 'c',
        pt: 'Se pagar no Pix sai na hora com mais cinco por cento; no cartão dá pra parcelar em três vezes.',
        es: 'Si pagas por Pix sale al instante con 5% extra; con tarjeta se puede pagar en 3 cuotas.',
        question: {
          prompt: '¿Qué significa "parcelar em três vezes"?',
          options: ['Empacar en tres bolsas', 'Pagar en tres cuotas', 'Probarse tres camisas'],
          correctIndex: 1,
          explanation: '"Parcelar" = dividir una compra en cuotas mensuales.',
        },
      },
      {
        id: 'l4',
        speaker: 'Mariana',
        role: 'b',
        pt: 'Vou levar no Pix mesmo! Obrigada pela paciência.',
        es: '¡Me la llevo pagando con Pix! Gracias por la paciencia.',
      },
    ],
  },
  {
    id: 'story-entrevista-uni',
    title: 'Entrevista de universidad',
    ptTitle: 'Entrevista de intercâmbio',
    categoryId: 'trabajo',
    level: 'Intermedio',
    cefrLevel: 'B2',
    mode: 'roleplay',
    registerNote: 'Académico cordial · USP / Unicamp',
    estimatedMinutes: '4 min',
    summaryEs: 'Conversas con un comité de intercambio combinando infinitivo personal y conectores de causa.',
    characters: [
      { id: 'prof', name: 'Prof. Ricardo', roleLabel: 'Coordinador', tone: 'sky' },
      { id: 'cand', name: 'Tú', roleLabel: 'Candidato/a', tone: 'fuchsia' },
      { id: 'banca', name: 'Profa. Beatriz', roleLabel: 'Evaluadora', tone: 'amber' },
    ],
    learningPoints: [
      'Infinitivo personal: "Para nós entendermos melhor..." (sujeto explícito en el infinitivo).',
      '"Escritório" es oficina de trabajo; "oficina" es un taller práctico.',
      '"Embora" + subjuntivo añade matiz argumentativo de nivel B2.',
    ],
    lines: [
      {
        id: 'l1',
        speaker: 'Prof. Ricardo',
        role: 'a',
        pt: 'Bom dia! Para nós avaliarmos melhor o seu perfil, conte por que escolheu o Brasil.',
        es: '¡Buenos días! Para que evaluemos mejor tu perfil, cuéntanos por qué elegiste Brasil.',
        registerTip: '"Para nós avaliarmos" usa el infinitivo personal, clave en B2/C1.',
      },
      {
        id: 'l2',
        speaker: 'Tú',
        role: 'learner',
        pt: 'Embora o espanhol seja próximo do português, quero dominar as nuances reais do idioma.',
        es: 'Aunque el español sea cercano al portugués, quiero dominar los matices reales del idioma.',
        roleplayChoices: [
          {
            pt: 'Embora o espanhol seja próximo do português, quero dominar as nuances reais do idioma.',
            es: 'Aunque el español sea cercano al portugués, quiero dominar los matices reales del idioma.',
            naturalness: 'ideal',
            feedbackEs: 'Excelente nivel B2: "embora seja" + léxico preciso ("nuances").',
          },
          {
            pt: 'Eu gosto muito do Brasil porque sim, e quero ir numa oficina trabalhar no computador.',
            es: 'Me gusta mucho Brasil porque sí, y quiero ir a un taller a trabajar en la computadora.',
            naturalness: 'off',
            feedbackEs: 'Cuidado: una oficina de computadoras es "escritório", no "oficina".',
          },
          {
            pt: 'Quero estudar aqui pra falar legal com a galera da faculdade.',
            es: 'Quiero estudiar aquí para hablar genial con la banda de la universidad.',
            naturalness: 'formal',
            feedbackEs: 'Natural en un café, pero un poco informal para una entrevista académica.',
          },
        ],
      },
      {
        id: 'l3',
        speaker: 'Profa. Beatriz',
        role: 'c',
        pt: 'Excelente resposta. E se você for aprovado, como pretende participar dos grupos de pesquisa?',
        es: 'Excelente respuesta. Y si eres aprobado, ¿cómo planeas participar en los grupos de investigación?',
        question: {
          prompt: '¿Qué expresa "se você for aprovado"?',
          options: ['Futuro de subjuntivo (condición probable)', 'Pasado remoto', 'Duda negativa'],
          correctIndex: 0,
          explanation: '"For" es el futuro de subjuntivo de "ser/ir" en cláusula condicional.',
        },
      },
      {
        id: 'l4',
        speaker: 'Prof. Ricardo',
        role: 'a',
        pt: 'Salvei os seus documentos na pasta do programa. Retornamos até sexta!',
        es: 'Guardé tus documentos en la carpeta del programa. ¡Respondemos antes del viernes!',
        registerTip: 'Recuerda: "pasta" = carpeta de archivos (la pasta italiana es "massa").',
      },
    ],
  },
  {
    id: 'story-reuniao-sp',
    title: 'Reunión de trabajo en São Paulo',
    ptTitle: 'Reunião de projeto em São Paulo',
    categoryId: 'trabajo',
    level: 'Avanzado',
    cefrLevel: 'C1',
    mode: 'roleplay',
    registerNote: 'Corporativo C1 · Formal y oral',
    estimatedMinutes: '4 min',
    summaryEs: 'Negocias prioridades en una reunión híbrida en São Paulo usando regencia culta, subjuntivo y matiz diplomático.',
    characters: [
      { id: 'dir', name: 'Fernanda', roleLabel: 'Directora', tone: 'sky' },
      { id: 'tu', name: 'Tú', roleLabel: 'Líder técnico', tone: 'fuchsia' },
      { id: 'pm', name: 'Gustavo', roleLabel: 'Producto', tone: 'amber' },
      { id: 'cli', name: 'Thiago', roleLabel: 'Cliente', tone: 'purple' },
    ],
    learningPoints: [
      'Clivagem enfática C1: "O que precisamos garantir agora é que..."',
      'Regencia culta: "assistir à apresentação", "visar ao resultado", "atender à demanda".',
      'Alternancia fluida entre registro corporativo formal y cercanía oral brasileña.',
    ],
    lines: [
      {
        id: 'l1',
        speaker: 'Fernanda',
        role: 'a',
        pt: 'Bom dia, pessoal. O que precisamos definir hoje é que o lançamento ocorra sem atrasos.',
        es: 'Buenos días a todos. Lo que necesitamos definir hoy es que el lanzamiento ocurra sin retrasos.',
        registerTip: 'Estructura hendida ("O que... é que") muy propia de exposiciones C1.',
      },
      {
        id: 'l2',
        speaker: 'Gustavo',
        role: 'c',
        pt: 'Desde que todos assistam à demonstração antes de quinta, conseguimos validar os ajustes.',
        es: 'Siempre y cuando todos vean la demostración antes del jueves, logramos validar los ajustes.',
        question: {
          prompt: '¿Por qué lleva crase "assistam à demonstração"?',
          options: ['Porque "assistir" (ver) rige la preposición "a" + artículo "a"', 'Por simple énfasis estético', 'Porque es plural'],
          correctIndex: 0,
          explanation: 'En registro culto, "assistir" en sentido de ver/presenciar rige la preposición "a" (a + a = à).',
        },
      },
      {
        id: 'l3',
        speaker: 'Tú',
        role: 'learner',
        pt: 'Contanto que o escopo seja preservado, entretanto, prefiro reforçar os testes antes da entrega.',
        es: 'Con tal de que el alcance se preserve, sin embargo, prefiero reforzar las pruebas antes de la entrega.',
        roleplayChoices: [
          {
            pt: 'Contanto que o escopo seja preservado, entretanto, prefiro reforçar os testes antes da entrega.',
            es: 'Con tal de que el alcance se preserve, sin embargo, prefiero reforzar las pruebas antes de la entrega.',
            naturalness: 'ideal',
            feedbackEs: 'Precisión C1: "contanto que" + subjuntivo + conector adversativo "entretanto".',
          },
          {
            pt: 'Tudo bem, mas eu salvei o relatório na massa e vamos ver no que dá.',
            es: 'Todo bien, pero guardé el informe en la pasta italiana y vamos a ver qué pasa.',
            naturalness: 'off',
            feedbackEs: 'Doble error: carpeta es "pasta", y "vamos ver no que dá" es demasiado informal para el cliente.',
          },
          {
            pt: 'Beleza, bora testar tudo rapidinho pra não dar ruim.',
            es: 'Genial, vamos a probar todo rapidito para que no salga mal.',
            naturalness: 'formal',
            feedbackEs: 'Muy auténtico entre colegas cercanos, pero mejor reservar un tono más ejecutivo ante el cliente.',
          },
        ],
      },
      {
        id: 'l4',
        speaker: 'Thiago',
        role: 'd',
        pt: 'Faz todo sentido! Como vocês são bem transparentes, aprovo a proposta com tranquilidade.',
        es: '¡Tiene todo el sentido! Como ustedes son bien transparentes, apruebo la propuesta con tranquilidad.',
      },
    ],
  },
  {
    id: 'story-debate-cultural',
    title: 'Debate cultural: música y ciudad',
    ptTitle: 'Debate cultural: música e cidade',
    categoryId: 'cultura',
    level: 'Avanzado',
    cefrLevel: 'C1',
    mode: 'historia',
    registerNote: 'Celpe-Bras C1 · Argumentativo',
    estimatedMinutes: '4 min',
    summaryEs: 'Tres voces brasileñas debaten cómo el samba, el funk y la MPB transforman el espacio urbano y los registros del idioma.',
    characters: [
      { id: 'mod', name: 'Marina', roleLabel: 'Moderadora', tone: 'sky' },
      { id: 'hist', name: 'Prof. Caio', roleLabel: 'Historiador', tone: 'amber' },
      { id: 'art', name: 'Íris', roleLabel: 'Músico/a', tone: 'fuchsia' },
    ],
    learningPoints: [
      'Conectores de alto nivel: "no entanto", "por conseguinte", "ao passo que".',
      'Fusión de registros: de la norma culta al habla cotidiana de las periferias urbanas.',
      'Revisión espiral: incluso en debates C1 conviven referencias cotidianas brasileñas.',
    ],
    lines: [
      {
        id: 'l1',
        speaker: 'Marina',
        role: 'a',
        pt: 'Sejam bem-vindos! O que mais fascina na cultura brasileira é que a música molda até a maneira como falamos.',
        es: '¡Bienvenidos! Lo que más fascina de la cultura brasileña es que la música moldea hasta la manera en que hablamos.',
      },
      {
        id: 'l2',
        speaker: 'Prof. Caio',
        role: 'c',
        pt: 'De fato. O samba nasceu como crônica social; no entanto, muitos ainda ignoram como ele influenciou o português urbano.',
        es: 'De hecho. El samba nació como crónica social; sin embargo, muchos aún ignoran cómo influyó en el portugués urbano.',
        question: {
          prompt: '¿Qué función cumple "no entanto" en el discurso?',
          options: ['Introducir una conclusión', 'Expresar contraste o adversidad (sin embargo)', 'Indicar simultaneidad temporal'],
          correctIndex: 1,
          explanation: '"No entanto" equivale a "sin embargo" / "no obstante" en registro culto.',
        },
      },
      {
        id: 'l3',
        speaker: 'Íris',
        role: 'b',
        pt: 'E é justamente nas ruas que a língua respira! Ao passo que a norma culta organiza a escrita, a gíria aproxima as pessoas.',
        es: '¡Y es justamente en las calles donde la lengua respira! Mientras la norma culta organiza la escritura, la jerga acerca a las personas.',
        registerTip: '"Ao passo que" significa "mientras que" con valor contrastivo culto.',
      },
      {
        id: 'l4',
        speaker: 'Marina',
        role: 'a',
        pt: 'Se quisermos falar bem em qualquer contexto, portanto, vale ouvir tanto os livros quanto a conversa da esquina.',
        es: 'Si queremos hablar bien en cualquier contexto, por lo tanto, vale escuchar tanto los libros como la charla de la esquina.',
        question: {
          prompt: '¿Qué valor transmite "Se quisermos falar bem"?',
          options: ['Futuro de subjuntivo irregular de "querer"', 'Pasado imperfecto', 'Participio regular'],
          correctIndex: 0,
          explanation: '"Quisermos" es el futuro de subjuntivo de "querer" para "nós" (marca clásica de fluidez C1).',
        },
      },
    ],
  },
];

export function getMiniStoryById(id: string): MiniStory | undefined {
  return MINI_STORIES.find((s) => s.id === id);
}

export function getMiniStoryForCategory(categoryId: string, seedIndex = 0): MiniStory {
  const exact = MINI_STORIES.find((s) => s.categoryId === categoryId);
  if (exact) return exact;
  return MINI_STORIES[seedIndex % MINI_STORIES.length];
}
