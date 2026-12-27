import { GrammarTopic } from '../types/learning';

export const GRAMMAR_TOPICS: GrammarTopic[] = [
  {
    id: 'articulos',
    order: 1,
    title: 'Artículos definidos e indefinidos',
    ptTitle: 'Artigos definidos e indefinidos',
    summary: 'Cómo decir el, la, los, las y un, una, unos, unas en portugués.',
    explanation:
      'Los artículos definidos en portugués son "o, a, os, as" (equivalentes a el, la, los, las). Los indefinidos son "um, uma, uns, umas". A diferencia del español, no existe artículo neutro "lo" (en su lugar se usa "o" con "que" o adjetivos: "o importante"). Además, en Brasil es muy natural usar artículo antes de nombres propios ("A Maria chegou") y antes de posesivos ("O meu livro").',
    keyPoints: [
      'Definidos: o (el), a (la), os (los), as (las).',
      'Indefinidos: um (un), uma (una), uns (unos), umas (unas).',
      'No existe "el" para sustantivos femeninos que empiezan por "a" tónica: se dice "a água", "a águia".',
      'Sin artículo neutro "lo": se expresa con "o" + adjetivo o "o que" (lo importante = o importante; lo que quiero = o que eu quero).',
    ],
    examples: [
      { pt: 'O prato e a faca estão na mesa.', es: 'El plato y el cuchillo están en la mesa.' },
      { pt: 'Comprei uns livros e umas canetas.', es: 'Compré unos libros y unos bolígrafos.' },
      { pt: 'A água está gelada.', es: 'El agua está fría.', note: 'Siempre femenino "a água", nunca "o água".' },
    ],
    contrastEs: 'En español se dice "el agua" por fonética; en portugués siempre es "a água".',
    exercise: {
      id: 'ex_art_1',
      prompt: '¿Cómo se dice correctamente "el agua fresca" en portugués?',
      options: ['a água fresca', 'o água fresco', 'el água fresca'],
      correctIndex: 0,
      explanation: 'En portugués "água" conserva siempre el artículo femenino "a": "a água fresca".',
    },
  },
  {
    id: 'sustantivos_genero',
    order: 2,
    title: 'Sustantivos masculinos y femeninos',
    ptTitle: 'Gênero dos substantivos',
    summary: 'Reglas prácticas de género y diferencias clave respecto al español.',
    explanation:
      'Al igual que en español, los sustantivos suelen terminar en "-o" (masculinos) o "-a" (femeninos). Sin embargo, debes vigilar terminaciones específicas: casi todos los sustantivos en "-gem" (a viagem, a garagem) son femeninos, y los terminados en "-ume" (o costume, o perfume) son masculinos.',
    keyPoints: [
      'Masculinos sorprendentes: o leite, o nariz, o sal, o mel, o sangue, o rádio (aparato), o costume.',
      'Femeninos sorprendentes: a viagem, a ponte, a árvore, a dor, a cor, a ordem, a mensagem.',
      'Los días de lunes a viernes son femeninos (a segunda-feira); sábado y domingo son masculinos.',
    ],
    examples: [
      { pt: 'A viagem de trem foi tranquila.', es: 'El viaje en tren fue tranquilo.' },
      { pt: 'Coloque o sal na panela.', es: 'Pon la sal en la olla.' },
    ],
    exercise: {
      id: 'ex_gen_1',
      prompt: 'Elige la opción con el género correcto en portugués:',
      options: ['o viagem', 'a viagem', 'os viagem'],
      correctIndex: 1,
      explanation: 'Los sustantivos terminados en "-gem" (como viagem, mensagem, garagem) son femeninos: "a viagem".',
    },
  },
  {
    id: 'singular_plural',
    order: 3,
    title: 'Singular y plural',
    ptTitle: 'Singular e plural',
    summary: 'Formación del plural según la terminación (-s, -es, -is, -ões, -ães).',
    explanation:
      'Si la palabra termina en vocal, se añade "-s" (casa → casas). Si termina en "-r" o "-z", se añade "-es" (flor → flores, nariz → narizes). Las terminadas en "-al, -el, -ol, -ul" cambian la "-l" por "-is" (papel → papéis, azul → azuis). Las palabras en "-ão" tienen tres posibles plurales: "-ões" (la mayoría), "-ãos" o "-ães".',
    keyPoints: [
      'Terminación en -r / -z: + es (colher → colheres, vez → vezes).',
      'Terminación en -m: cambia m por -ns (homem → homens, viagem → viagens).',
      'Terminación en -ão: limão → limões | mão → mãos | pão → pães.',
    ],
    examples: [
      { pt: 'Comprei dois pães e três limões.', es: 'Compré dos panes y tres limones.' },
      { pt: 'As colheres estão limpas.', es: 'Las cucharas están limpias.' },
    ],
    exercise: {
      id: 'ex_plu_1',
      prompt: '¿Cuál es el plural correcto de "papel" en portugués?',
      options: ['papeles', 'papéis', 'papels'],
      correctIndex: 1,
      explanation: 'Las palabras agudas terminadas en "-el" cambian a "-éis": papel → papéis.',
    },
  },
  {
    id: 'pronombres_personales',
    order: 4,
    title: 'Pronombres personales',
    ptTitle: 'Pronomes pessoais',
    summary: 'Uso real de eu, você, ele/ela, nós, a gente, vocês y eles/elas en Brasil.',
    explanation:
      'En portugués brasileño cotidiano, "você" (tú/usted) domina casi todo el país y se conjuga como tercera persona del singular (igual que ele/ela). Además, "a gente" equivale a "nosotros" en el habla informal y también se conjuga en tercera persona del singular ("A gente vai"). "O senhor / A senhora" se usa para trato formal.',
    keyPoints: [
      'eu (yo) · você (tú/usted) · ele / ela (él / ella)',
      'nós (nosotros) · a gente (nosotros coloquial, verbo en singular)',
      'vocês (ustedes) · eles / elas (ellos / ellas)',
    ],
    examples: [
      { pt: 'Eu moro aqui, mas você mora perto do centro.', es: 'Yo vivo aquí, pero tú vives cerca del centro.' },
      { pt: 'A gente cozinha junto todo domingo.', es: 'Nosotros cocinamos juntos cada domingo.' },
    ],
    exercise: {
      id: 'ex_pron_1',
      prompt: '¿Qué conjugación acompaña a "a gente" (nosotros coloquial)?',
      options: ['A gente vamos', 'A gente vai', 'A gente vão'],
      correctIndex: 1,
      explanation: '"A gente" significa "nosotros", pero gramaticalmente lleva el verbo en 3.ª persona singular: "A gente vai".',
    },
  },
  {
    id: 'posesivos',
    order: 5,
    title: 'Pronombres y adjetivos posesivos',
    ptTitle: 'Pronomes possessivos',
    summary: 'Meu/minha, seu/sua, dele/dela y cómo evitar ambigüedades.',
    explanation:
      'Los posesivos concuerdan en género y número con lo poseído, no con quien posee: "meu livro", "minha casa", "meus amigos". Como "seu/sua" sirve tanto para "tu" (de você) como para "su" (de él/ella), en Brasil es muy frecuente usar "dele" (de él) y "dela" (de ella) detrás del sustantivo para evitar confusiones.',
    keyPoints: [
      '1.ª persona: meu, minha, meus, minhas (mi / mío).',
      'De você: seu, sua, seus, suas (tu / su).',
      'De él / de ella: o carro dele (su coche de él), a casa dela (su casa de ella).',
      'De nosotros: nosso, nossa, nossos, nossas.',
    ],
    examples: [
      { pt: 'Minha mãe esqueceu a bolsa dela na sala.', es: 'Mi madre olvidó su bolso en la sala.' },
      { pt: 'Nossos pratos já estão prontos.', es: 'Nuestros platos ya están listos.' },
    ],
    exercise: {
      id: 'ex_pos_1',
      prompt: 'En Brasil, ¿cómo dices sin ambigüedad "la casa de ella / su casa (de ella)"?',
      options: ['sua casa dele', 'a casa dela', 'a minha casa dela'],
      correctIndex: 1,
      explanation: 'Se pospone "dela" (de ella) o "dele" (de él) al sustantivo: "a casa dela".',
    },
  },
  {
    id: 'demostrativos',
    order: 6,
    title: 'Pronombres demostrativos',
    ptTitle: 'Pronomes demonstrativos',
    summary: 'Este/esse/aquele y las formas neutras isto/isso/aquilo.',
    explanation:
      'En la norma escrita hay tres distancias (este = cerca de mí, esse = cerca de ti, aquele = lejos), pero en el portugués brasileño hablado casi siempre se usa "esse / essa / isso" tanto para "este" como para "ese". Las formas invariables "isto, isso, aquilo" equivalen a "esto, eso, aquello" y nunca van delante de un sustantivo.',
    keyPoints: [
      'Variables: este/esta, esse/essa, aquele/aquela (+ plurales).',
      'Invariables (cosas/ideas): isto, isso, aquilo.',
      'Se contraen con "de" y "em": disso, nisso, daquilo, nessa, naquele.',
    ],
    examples: [
      { pt: 'O que é isso na sua mão?', es: '¿Qué es eso en tu mano?' },
      { pt: 'Aquela panela lá em cima é nova.', es: 'Aquella olla allá arriba es nueva.' },
    ],
    exercise: {
      id: 'ex_dem_1',
      prompt: '¿Qué demostrativo neutro se usa para preguntar "¿Qué es esto / eso?" sin sustantivo?',
      options: ['essa', 'isso', 'aquela'],
      correctIndex: 1,
      explanation: 'Sin sustantivo detrás se usan las formas invariables "isto / isso / aquilo": "O que é isso?".',
    },
  },
  {
    id: 'adjetivos_concordancia',
    order: 7,
    title: 'Adjetivos y concordancia',
    ptTitle: 'Adjetivos e concordância',
    summary: 'Concordancia de género, número y posición habitual del adjetivo.',
    explanation:
      'Los adjetivos concuerdan en género y número con el sustantivo al que acompañan. Al igual que en español, normalmente van después del sustantivo ("café quente"), aunque adjetivos valorativos como "bom", "ótimo", "grande" pueden ir antes.',
    keyPoints: [
      'Adjetivos en -o cambian a -a: prato fundo / panela funda.',
      'Adjetivos en -ão cambian a -ã o -ona: alemão/alemã, brincalhão/brincalhona.',
      'Adjetivos en -e o consonante suelen ser invariables en género: comida forte, homem feliz / mulher feliz.',
      'Nota: "bom / boa" y "mau / má" son irregulares en femenino.',
    ],
    examples: [
      { pt: 'Comprei duas maçãs vermelhas e doces.', es: 'Compré dos manzanas rojas y dulces.' },
      { pt: 'Ela é uma ótima cozinheira.', es: 'Ella es una excelente cocinera.' },
    ],
    exercise: {
      id: 'ex_adj_1',
      prompt: '¿Cuál es el femenino plural de "bom" (bueno) en "boas notícias"?',
      options: ['bons', 'boas', 'buenas'],
      correctIndex: 1,
      explanation: 'El femenino de "bom" es "boa", y su plural es "boas": "boas notícias".',
    },
  },
  {
    id: 'preposiciones',
    order: 8,
    title: 'Preposiciones esenciales',
    ptTitle: 'Preposições essenciais',
    summary: 'Diferencias reales entre em, para, por, com, de y até.',
    explanation:
      'Aunque muchas preposiciones se parecen al español, su uso cotidiano cambia en puntos clave: para destino o movimiento hacia un lugar, Brasil prefiere "para" o "a" ("Vou para casa" / "Vou ao mercado"), mientras que "em" indica ubicación estática o llegada puntual ("Estou em casa", "Cheguei em São Paulo" en habla brasileña).',
    keyPoints: [
      'em = en (ubicación): Moramos em Curitiba.',
      'para / pra = hacia / para (destino o finalidad): Vou para o trabalho.',
      'de = de / desde / en (transporte): Vou de ônibus.',
      'até = hasta: Fico aqui até sexta-feira.',
    ],
    examples: [
      { pt: 'Vou para a cozinha preparar um café.', es: 'Voy a la cocina a preparar un café.' },
      { pt: 'Ela chegou de metrô.', es: 'Ella llegó en metro.' },
    ],
    contrastEs: 'En español dices "voy en autobús"; en portugués se dice "vou de ônibus".',
    exercise: {
      id: 'ex_prep_1',
      prompt: '¿Qué preposición se usa en portugués para medios de transporte ("en autobús")?',
      options: ['em ônibus', 'de ônibus', 'por ônibus'],
      correctIndex: 1,
      explanation: 'En portugués los medios de transporte usan la preposición "de": "de ônibus", "de carro", "de metrô".',
    },
  },
  {
    id: 'contracciones_gram',
    order: 9,
    title: 'Contracciones',
    ptTitle: 'Contrações',
    summary: 'Combinaciones sistemáticas de preposición + artículo o pronombre.',
    explanation:
      'Las contracciones unen preposiciones con artículos definidos, indefinidos y demostrativos. Dominar "do/da, no/na, pelo/pela, ao/à" transforma inmediatamente tu portugués en un habla natural.',
    keyPoints: [
      'de + o/a = do/da | de + um/uma = dum/duma (opcional en escritura, común al hablar).',
      'em + o/a = no/na | em + ele/ela = nele/nela.',
      'por + o/a = pelo/pela | a + o/a = ao/à.',
    ],
    examples: [
      { pt: 'O copo está na mesa do quarto.', es: 'El vaso está en la mesa de la habitación.' },
      { pt: 'Paguei pelo almoço no caixa.', es: 'Pagué por el almuerzo en la caja.' },
    ],
    exercise: {
      id: 'ex_cont_1',
      prompt: '¿Qué contracción resulta de "por + a" en "Caminhei ___ praia"?',
      options: ['pora', 'pela', 'na'],
      correctIndex: 1,
      explanation: '"por + a" siempre se contrae en "pela" (y "por + o" en "pelo").',
    },
  },
  {
    id: 'adverbios',
    order: 10,
    title: 'Adverbios',
    ptTitle: 'Advérbios',
    summary: 'Lugar, tiempo, modo, cantidad y posición en la frase.',
    explanation:
      'Los adverbios son invariables. En Brasil presta atención a pares muy cotidianos: "muito" significa tanto "muy" como "mucho" (a diferencia del español, donde se separa "muy" de "mucho"), y "bem" se usa constantemente como intensificador positivo ("bem legal", "bem perto").',
    keyPoints: [
      'Lugar: aqui (aquí), aí (ahí), ali / lá (allí / allá), perto (cerca), longe (lejos).',
      'Tiempo: agora (ahora), já (ya), ainda (todavía), sempre (siempre), nunca (nunca).',
      'Cantidad: muito (muy/mucho), pouco (poco), demais (demasiado), bastante (bastante).',
    ],
    examples: [
      { pt: 'A padaria fica bem perto daqui.', es: 'La panadería queda muy cerca de aquí.' },
      { pt: 'Ainda não terminei de lavar a louça.', es: 'Todavía no terminé de lavar los platos.' },
    ],
    exercise: {
      id: 'ex_adv_1',
      prompt: '¿Cómo se dice "muy grande" y "mucho trabajo" usando la palabra correcta?',
      options: ['mui grande / muito trabalho', 'muito grande / muito trabalho', 'muito grande / muitos trabalho'],
      correctIndex: 1,
      explanation: 'En portugués no existe "mui": el adverbio invariable "muito" cubre tanto "muy" como "mucho".',
    },
  },
  {
    id: 'negacion',
    order: 11,
    title: 'Negación',
    ptTitle: 'Negação',
    summary: 'Uso de "não", doble negación coloquial brasileña y palabras negativas.',
    explanation:
      'La forma estándar de negar es colocar "não" justo antes del verbo ("Eu não sei"). En portugués brasileño hablado también es muy frecuente la doble negación para dar énfasis o cierre: "Não sei, não". Si usas "nunca", "ninguém" o "nada" antes del verbo, no necesitas "não"; si van después del verbo, sí lo necesitas.',
    keyPoints: [
      'Estándar: Sujeto + não + verbo (Eu não como carne).',
      'Doble negación hablada: Eu não quero isso, não.',
      'Indefinidos negativos: nada, ninguém (nadie), nenhum/nenhuma (ningún/ninguna), nunca.',
    ],
    examples: [
      { pt: 'Eu não tenho tempo hoje.', es: 'Hoy no tengo tiempo.' },
      { pt: 'Ninguém abriu a janela.', es: 'Nadie abrió la ventana.' },
      { pt: 'Não encontrei nenhuma faca limpa.', es: 'No encontré ningún cuchillo limpio.' },
    ],
    exercise: {
      id: 'ex_neg_1',
      prompt: '¿Cuál de estas frases negativas es la más natural en portugués?',
      options: ['Ninguém não veio hoje.', 'Ninguém veio hoje.', 'Não ninguém veio hoje.'],
      correctIndex: 1,
      explanation: 'Cuando "ninguém", "nunca" o "nada" van ANTES del verbo, no se añade "não": "Ninguém veio hoje".',
    },
  },
  {
    id: 'preguntas',
    order: 12,
    title: 'Preguntas',
    ptTitle: 'Perguntas e interrogativos',
    summary: 'Cómo preguntar sin signo de apertura "¿" y uso de "é que".',
    explanation:
      'En portugués solo se escribe el signo de cierre "?". Las preguntas de sí o no tienen el mismo orden que las afirmativas y se distinguen por la entonación. Para preguntas abiertas se usan: O que (qué), Quem (quién), Onde (dónde), Quando (cuándo), Como (cómo), Quanto (cuánto) y Por que (por qué). Es muy brasileño añadir "é que" después del interrogativo: "Onde é que você mora?".',
    keyPoints: [
      'Sin signo inicial "¿": Você gosta de café?',
      'O que = qué | Qual = cuál | Onde = dónde | Quando = cuándo.',
      'Por que (en pregunta) vs porque (en respuesta) vs por quê (al final de frase).',
    ],
    examples: [
      { pt: 'Onde está a panela grande?', es: '¿Dónde está la olla grande?' },
      { pt: 'O que você está cozinhando?', es: '¿Qué estás cocinando?' },
    ],
    exercise: {
      id: 'ex_prg_1',
      prompt: 'Elige la pregunta escrita correctamente en portugués:',
      options: ['¿Por que você não foi?', 'Por que você não foi?', 'Porque você não foi?'],
      correctIndex: 1,
      explanation: 'No se usa signo de apertura "¿", y en preguntas "por que" se escribe separado y sin tilde.',
    },
  },
  {
    id: 'orden_palabras',
    order: 13,
    title: 'Orden de palabras',
    ptTitle: 'Ordem das palavras na frase',
    summary: 'Estructura SVO y diferencias con el español al colocar pronombres.',
    explanation:
      'El orden básico en portugués es Sujeto + Verbo + Complemento. A diferencia del español, el portugués prefiere mantener el sujeto explícito ("Eu trabalho", "Você quer?") porque muchas formas verbales coinciden entre "você", "ele/ela" y "a gente". Además, en Brasil es natural empezar frases afirmativas informales con el pronombre átono antes del verbo ("Me dá um copo", aunque en escritura formal se evita).',
    keyPoints: [
      'Orden habitual: Sujeto + (Adverbio/Não) + Verbo + Complemento.',
      'Sujeto explícito frecuente para claridad ("Você vai?", "Ele disse").',
      'En preguntas, normalmente no se invierte sujeto y verbo: "¿Qué quieres tú?" → "O que você quer?".',
    ],
    examples: [
      { pt: 'Quando você volta para casa?', es: '¿Cuándo vuelves a casa?' },
      { pt: 'Eu sempre preparo o café cedo.', es: 'Yo siempre preparo el café temprano.' },
    ],
    exercise: {
      id: 'ex_ord_1',
      prompt: '¿Qué orden suena más natural en Brasil para "¿Qué quiere usted?"?',
      options: ['O que quer você?', 'O que você quer?', 'Você o que quer?'],
      correctIndex: 1,
      explanation: 'En portugués brasileño no se invierte el orden en preguntas con interrogativo: "O que você quer?".',
    },
  },
  {
    id: 'presente',
    order: 14,
    title: 'Presente de indicativo',
    ptTitle: 'Presente do indicativo',
    summary: 'Acciones habituales, verdades generales y conjugación regular.',
    explanation:
      'Los verbos regulares se dividen en tres conjugaciones: -ar (falar), -er (comer) e -ir (abrir). En Brasil, como "tu" y "vós" casi no se usan en la mayoría del país, en la práctica solo necesitas cuatro terminaciones por verbo: eu, você/ele/ela, nós, vocês/eles/elas.',
    keyPoints: [
      '-ar (falar): falo, fala, falamos, falam.',
      '-er (comer): como, come, comemos, comem.',
      '-ir (abrir): abro, abre, abrimos, abrem.',
    ],
    examples: [
      { pt: 'Nós falamos português em casa.', es: 'Nosotros hablamos portugués en casa.' },
      { pt: 'Eles comem frutas no café da manhã.', es: 'Ellos comen frutas en el desayuno.' },
    ],
    exercise: {
      id: 'ex_pres_1',
      prompt: 'Completa en presente: "Eles sempre ___ a porta da loja às nove." (abrir)',
      options: ['abram', 'abrem', 'abrim'],
      correctIndex: 1,
      explanation: 'En presente de indicativo, los verbos regulares en -ir toman "-em" para eles/vocês: "abrem".',
    },
  },
  {
    id: 'preterito_perfeito',
    order: 15,
    title: 'Pretérito perfeito (pasado simple)',
    ptTitle: 'Pretérito perfeito',
    summary: 'Acciones completadas en el pasado (equivale al pretérito perfecto simple).',
    explanation:
      'El "pretérito perfeito simples" expresa acciones terminadas en el pasado ("yo comí", "yo hice"). ¡Ojo! En Brasil se usa tanto para "ayer comí" como para "hoy he comido": no suelen usar el compuesto "tenho comido" para el pasado reciente como en España.',
    keyPoints: [
      '-ar (falar): falei, falou, falamos, falaram.',
      '-er (comer): comi, comeu, comemos, comeram.',
      '-ir (abrir): abri, abriu, abrimos, abriram.',
    ],
    examples: [
      { pt: 'Hoje eu já lavei a louça.', es: 'Hoy ya lavé / he lavado los platos.' },
      { pt: 'Ontem nós fizemos arroz com frango.', es: 'Ayer hicimos arroz con pollo.' },
    ],
    exercise: {
      id: 'ex_pret_1',
      prompt: '¿Cómo se dice "Hoy ya he desayunado" de forma natural en Brasil?',
      options: ['Hoje eu tenho tomado café.', 'Hoje eu já tomei café.', 'Hoje eu tomava café.'],
      correctIndex: 1,
      explanation: 'En Brasil el pasado reciente terminado se expresa con el pretérito perfeito simples: "já tomei".',
    },
  },
  {
    id: 'preterito_imperfeito',
    order: 16,
    title: 'Pretérito imperfeito',
    ptTitle: 'Pretérito imperfeito',
    summary: 'Hábitos pasados, descripciones y cortesía (equivale a -aba / -ía).',
    explanation:
      'Describe acciones habituales o continuas en el pasado ("cuando era niño", "cocinaba todos los días"). Los verbos en -ar terminan en -ava (como en español -aba), y los de -er e -ir terminan en -ia (como -ía). También se usa por cortesía en lugar del condicional: "Eu queria um café".',
    keyPoints: [
      '-ar (falar): falava, falávamos, falavam.',
      '-er / -ir (comer / abrir): comia, abria.',
      'Irregulares clave: era (ser), tinha (ter), vinha (vir), punha (pôr).',
    ],
    examples: [
      { pt: 'Quando morava lá, eu cozinhava todo dia.', es: 'Cuando vivía allá, cocinaba todos los días.' },
      { pt: 'Eu queria um copo de água, por favor.', es: 'Quisiera un vaso de agua, por favor.' },
    ],
    exercise: {
      id: 'ex_imp_1',
      prompt: '¿Qué forma de "ter" (tener) corresponde al pretérito imperfeito ("tenía")?',
      options: ['teve', 'tinha', 'teria'],
      correctIndex: 1,
      explanation: '"Ter" es irregular en imperfeito: eu tinha, você tinha, nós tínhamos, eles tinham.',
    },
  },
  {
    id: 'futuro',
    order: 17,
    title: 'Futuro (ir + infinitivo y futuro simple)',
    ptTitle: 'Futuro do presente e futuro imediato',
    summary: 'Cómo expresan realmente el futuro los brasileños.',
    explanation:
      'Aunque existe el futuro sintético (eu farei, você falará), en el portugués brasileño cotidiano casi siempre se expresa el futuro con "ir (en presente) + infinitivo": "Eu vou fazer", "Nós vamos viajar". Para acciones inmediatas también puede usarse el presente con marcador temporal ("Amanhã eu te ligo").',
    keyPoints: [
      'Futuro cotidiano (más usado): vou + infinitivo (Eu vou cozinhar).',
      'Futuro simple (formal/escrito): farei, fará, faremos, farão.',
      'Evita repetir "ir + ir": en vez de "eu vou ir", di simplemente "eu vou".',
    ],
    examples: [
      { pt: 'Amanhã eu vou preparar o jantar.', es: 'Mañana voy a preparar la cena.' },
      { pt: 'Nós faremos o possível para ajudar.', es: 'Haremos lo posible para ayudar.' },
    ],
    exercise: {
      id: 'ex_fut_1',
      prompt: '¿Qué forma suena más natural en portugués brasileño cotidiano para decir "Iré a la panadería"?',
      options: ['Eu vou ir à padaria', 'Eu vou à padaria', 'Eu irei à padaria'],
      correctIndex: 1,
      explanation: 'Igual que en español, se evita "vou ir"; lo natural en Brasil es "Eu vou à padaria".',
    },
  },
  {
    id: 'imperativo',
    order: 18,
    title: 'Imperativo',
    ptTitle: 'Modo imperativo',
    summary: 'Dar instrucciones, recetas y pedir favores con naturalidad.',
    explanation:
      'Para dar instrucciones (como en una receta de cocina) o pedir algo con "você", el imperativo afirmativo y negativo usa la raíz de la 1.ª persona del presente cambiando la vocal temática: verbos en -ar usan "-e" (Fale!, Corte!), y verbos en -er / -ir usan "-a" (Coma!, Abra!). En habla muy informal brasileña también se oye la forma de 3.ª persona indicativo ("Olha!", "Pega!").',
    keyPoints: [
      '-ar → -e: Cortar → Corte a cebola! / Não corte!',
      '-er / -ir → -a: Ferver → Ferva a água! / Abrir → Abra a janela!',
      'Irregulares frecuentes: faça (fazer), diga (dizer), vá (ir), venha (vir), seja (ser).',
    ],
    examples: [
      { pt: 'Misture bem os ingredientes e asse por trinta minutos.', es: 'Mezcla bien los ingredientes y hornea por treinta minutos.' },
      { pt: 'Não esqueça a chave!', es: '¡No olvides la llave!' },
    ],
    exercise: {
      id: 'ex_imper_1',
      prompt: '¿Cuál es el imperativo estándar de "você" para "¡Haz el café!" (fazer)?',
      options: ['Faze o café!', 'Faça o café!', 'Faz o café!'],
      correctIndex: 1,
      explanation: 'El imperativo culto y estándar de "fazer" para "você" es "Faça!" (derivado de "eu faço").',
    },
  },
  {
    id: 'gerundio',
    order: 19,
    title: 'Gerundio y acción en progreso',
    ptTitle: 'Gerúndio (-ndo)',
    summary: 'Uso de "estar + -ndo" en Brasil frente a Portugal.',
    explanation:
      'En portugués brasileño, el gerundio se forma quitando la "-r" final del infinitivo y añadiendo "-ndo": falar → falando, comer → comendo, abrir → abrindo, pôr → pondo. Se usa constantemente con "estar" para acciones en curso ("Eu estou cozinhando"), exactamente como en español.',
    keyPoints: [
      'falar → falando | comer → comendo | dormir → dormindo.',
      'No hay formas irregulares de gerundio como en español ("diciendo" → "dizendo", "durmiendo" → "dormindo").',
      'Nota regional: en Portugal prefieren "estar a + infinitivo", pero en Brasil se usa siempre el gerundio.',
    ],
    examples: [
      { pt: 'Estou estudando português agora.', es: 'Estoy estudiando portugués ahora.' },
      { pt: 'A água está fervendo na panela.', es: 'El agua está hirviendo en la olla.' },
    ],
    exercise: {
      id: 'ex_ger_1',
      prompt: '¿Cuál es el gerundio correcto de "dormir" y "dizer" en portugués?',
      options: ['durmindo / dizendo', 'dormindo / dizendo', 'dormindo / dizindo'],
      correctIndex: 1,
      explanation: 'El gerundio portugués nunca altera la vocal del infinitivo: dormir → dormindo, dizer → dizendo.',
    },
  },
  {
    id: 'comparaciones',
    order: 20,
    title: 'Comparaciones',
    ptTitle: 'Graus comparativos e superlativos',
    summary: 'Mais... do que, menos... do que, tão... quanto e irregulares.',
    explanation:
      'Para comparar superioridad o inferioridad se usa "mais / menos ... (do) que". Para igualdad se usa "tão ... quanto / como". Recuerda los comparativos irregulares: "melhor" (mejor), "pior" (peor), "maior" (mayor/más grande) y "menor" (menor/más pequeño).',
    keyPoints: [
      'Superioridad: mais + adjetivo + (do) que.',
      'Igualdad: tão + adjetivo + quanto / como.',
      'Superlativo relativo: o mais + adjetivo | Absoluto: -íssimo (muito bom = ótimo / boníssimo).',
    ],
    examples: [
      { pt: 'Esta faca é mais afiada do que aquela.', es: 'Este cuchillo está más afilado que aquel.' },
      { pt: 'O metrô é tão rápido quanto o táxi, e bem mais barato.', es: 'El metro es tan rápido como el taxi, y bastante más barato.' },
    ],
    exercise: {
      id: 'ex_comp_1',
      prompt: '¿Cómo se dice "Este café está tan bueno como el de ayer"?',
      options: [
        'Esse café está mais bom que o de ontem.',
        'Esse café está tão bom quanto o de ontem.',
        'Esse café está tanto bom como o de ontem.',
      ],
      correctIndex: 1,
      explanation: 'La igualdad con adjetivos se construye con "tão + adjetivo + quanto / como".',
    },
  },
  {
    id: 'oraciones_complejas',
    order: 21,
    title: 'Construcción de oraciones complejas',
    ptTitle: 'Orações compostas e conectores',
    summary: 'Unir ideas con porque, mas, embora, quando, se y futuro del subjuntivo.',
    explanation:
      'Para unir cláusulas usa conectores claros: "mas" (pero), "porque" (porque), "quando" (cuando), "se" (si condicional) y "embora" (aunque). Un rasgo distintivo muy útil del portugués es el futuro del subjuntivo tras "quando" y "se" para planes futuros: "Quando você chegar" (cuando llegues), "Se eu tiver tempo" (si tengo tiempo).',
    keyPoints: [
      'mas = pero (nunca confundir con "mais" = más).',
      'quando / se + futuro del subjuntivo: Quando eu puder, eu cozinho.',
      'para + infinitivo personal o impersonal: Fiz isso para você entender.',
    ],
    examples: [
      { pt: 'Quero cozinhar hoje, mas preciso comprar cebola primeiro.', es: 'Quiero cocinar hoy, pero necesito comprar cebolla primero.' },
      { pt: 'Quando você chegar em casa, me avisa.', es: 'Cuando llegues a casa, avísame.' },
    ],
    exercise: {
      id: 'ex_compj_1',
      prompt: 'Completa sin confundir conectores: "Queria sair agora, ___ está chovendo muito." (pero)',
      options: ['mais', 'mas', 'embora'],
      correctIndex: 1,
      explanation: '"Mas" (sin i) significa "pero"; "mais" (con i) significa "más".',
    },
  },
  {
    id: 'futuro_preterito',
    order: 22,
    title: 'Condicional (Futuro do pretérito) y cortesía',
    ptTitle: 'Futuro do pretérito (-ria)',
    summary: 'Expresar deseos, hipótesis y peticiones amables (gostaria, poderia, faria).',
    explanation:
      'Equivale exactamente al condicional español (-ría): falar → falaria, comer → comeria, abrir → abriria. Los únicos tres verbos con raíz corta irregular son fazer (faria), dizer (diria) y trazer (traria). En la conversación diaria brasileña es frecuente suavizar aún más usando el pretérito imperfeito ("Eu queria pedir um café" / "Você podia me ajudar?").',
    keyPoints: [
      'Regulares: infinitivo completo + -ia, -íamos, -iam (eu gostaria, nós iríamos).',
      '3 raíces cortas: faria (fazer), diria (dizer), traria (trazer).',
      'Cortesía muy natural en Brasil: "Eu gostaria de..." o "Você poderia...".',
    ],
    examples: [
      { pt: 'Eu gostaria de reservar uma mesa para duas pessoas.', es: 'Me gustaría reservar una mesa para dos personas.' },
      { pt: 'Você poderia falar um pouco mais devagar?', es: '¿Podrías hablar un poco más despacio?' },
    ],
    contrastEs: 'En español "haría" y "diría" cambian la raíz igual que en portugués ("faria", "diria"), pero "querría / podría / tendría" en portugués conservan la raíz entera: "quereria", "poderia", "teria".',
    exercise: {
      id: 'ex_cond_1',
      prompt: '¿Cuál es el condicional correcto de "ter" (yo tendría)?',
      options: ['tiveria', 'teria', 'traria'],
      correctIndex: 1,
      explanation: '"Ter" no abrevia la raíz en condicional: "eu teria, você teria" (traria pertenece a "trazer").',
    },
  },
  {
    id: 'presente_subjuntivo',
    order: 23,
    title: 'Presente de subjuntivo',
    ptTitle: 'Presente do subjuntivo',
    summary: 'Expresar deseos, dudas, opiniones negativas y recomendaciones tras "que".',
    explanation:
      'Se forma tomando la raíz de la 1.ª persona del presente de indicativo ("eu") y cambiando la vocal: verbos en -ar toman "-e" ("que eu fale"), y verbos en -er / -ir toman "-a" ("que eu coma", "que eu abra"). Se activa tras expresiones como "Espero que...", "Talvez...", "É importante que...", "Não acho que...".',
    keyPoints: [
      'Regla de oro: eu faço → faça | eu tenho → tenha | eu venho → venha | eu digo → diga.',
      'Irregulares propios clave: seja (ser), esteja (estar), vá (ir), dê (dar), saiba (saber), queira (querer).',
      'Activadores cotidianos: Espero que..., Talvez..., Tomara que..., É bom que... .',
    ],
    examples: [
      { pt: 'Espero que você tenha uma ótima viagem!', es: '¡Espero que tengas un excelente viaje!' },
      { pt: 'Talvez chova mais tarde, leve o guarda-chuva.', es: 'Tal vez llueva más tarde, lleva el paraguas.' },
    ],
    exercise: {
      id: 'ex_psub_1',
      prompt: 'Completa con el presente de subjuntivo: "Espero que vocês ___ muito felizes aqui." (ser)',
      options: ['são', 'sejam', 'serem'],
      correctIndex: 1,
      explanation: 'Tras "Espero que", el verbo "ser" va en presente de subjuntivo: "sejam".',
    },
  },
  {
    id: 'imperfeito_subjuntivo',
    order: 24,
    title: 'Pretérito imperfeito de subjuntivo',
    ptTitle: 'Pretérito imperfeito do subjuntivo (-sse)',
    summary: 'Situaciones hipotéticas e irreales ("Se eu tivesse...", "Queria que...").',
    explanation:
      'Se construye siempre desde la 3.ª persona plural del pretérito perfeito quitando "-ram" y añadiendo "-sse": falaram → falasse, fizeram → fizesse, tiveram → tivesse, foram → fosse, puderam → pudesse. Combina perfectamente con el futuro do pretérito (-ria) o imperfeito ("Se eu tivesse dinheiro, viajaria para o Brasil").',
    keyPoints: [
      'Terminación única "-sse": falasse, falássemos, falassem.',
      'Raíces clave: fosse (ser/ir), tivesse (ter), estivesse (estar), fizesse (fazer), pudesse (poder), soubesse (saber).',
      'Estructura condicional hipotética: Se + imperfeito do subjuntivo + futuro do pretérito (-ria).',
    ],
    examples: [
      { pt: 'Se eu pudesse, moraria perto da praia.', es: 'Si pudiera, viviría cerca de la playa.' },
      { pt: 'Eu queria que você viesse jantar conosco.', es: 'Quería que vinieras a cenar con nosotros.' },
    ],
    contrastEs: 'En español existen dos formas (-ra / -se: "tuviera" o "tuviese"); en portugués siempre se usa la terminación "-sse" ("tivesse").',
    exercise: {
      id: 'ex_isub_1',
      prompt: 'Completa la hipótesis: "Se eu ___ mais tempo, estudaria música." (ter)',
      options: ['ter', 'tivesse', 'tiver'],
      correctIndex: 1,
      explanation: 'Para hipótesis contrarias al presente con "se", se usa el imperfeito do subjuntivo: "Se eu tivesse...".',
    },
  },
  {
    id: 'futuro_subjuntivo',
    order: 25,
    title: 'Futuro de subjuntivo (¡rasgo esencial!)',
    ptTitle: 'Futuro do subjuntivo',
    summary: 'Planes y condiciones reales con quando, se, assim que y enquanto.',
    explanation:
      'Es una de las diferencias más importantes respecto al español. En español dices "cuando llegues" o "si tienes tiempo" (presente de subjuntivo / indicativo). En portugués, para acciones futuras tras "quando", "se", "assim que" (en cuanto) o "enquanto" (mientras), ES OBLIGATORIO usar el futuro do subjuntivo. En verbos regulares coincide con el infinitivo; en irregulares viene de "eles + pretérito perfeito" sin "-am": fizeram → fizer, tiveram → tiver, forem → for, puderem → puder.',
    keyPoints: [
      'Regulares (como o infinitivo): Quando eu chegar / Quando nós chegarmos / Quando eles chegarem.',
      'Irregulares clave: for (ser/ir), tiver (ter), fizer (fazer), puder (poder), quiser (querer), vier (vir), souber (saber).',
      'Disparadores: Quando..., Se..., Assim que..., Enquanto..., Quem... .',
    ],
    examples: [
      { pt: 'Quando você chegar no aeroporto, me manda uma mensagem.', es: 'Cuando llegues al aeropuerto, mándame un mensaje.' },
      { pt: 'Se eu tiver tempo amanhã, passo na padaria.', es: 'Si tengo tiempo mañana, paso por la panadería.' },
    ],
    contrastEs: 'Nunca digas "Quando você chegue" ni "Se você tenha": en portugués siempre es "Quando você chegar" y "Se você tiver".',
    exercise: {
      id: 'ex_fsub_1',
      prompt: '¿Cómo se dice correctamente "Cuando pueda, te ayudo"?',
      options: ['Quando eu posso, te ajudo.', 'Quando eu puder, te ajudo.', 'Quando eu possa, te ajudo.'],
      correctIndex: 1,
      explanation: 'Tras "quando" mirando al futuro siempre se usa el futuro do subjuntivo: "Quando eu puder".',
    },
  },
  {
    id: 'infinitivo_pessoal',
    order: 26,
    title: 'Infinitivo personal (conjugado)',
    ptTitle: 'Infinitivo pessoal',
    summary: 'Flexionar el infinitivo con sujeito explícito (exclusivo del portugués).',
    explanation:
      'El portugués permite conjugar el infinitivo para dejar claro quién realiza la acción después de preposiciones ("para", "antes de", "depois de", "sem", "por") o expresiones impersonales ("É bom..."): para nós fazermos (para que nosotros hagamos), antes de eles chegarem (antes de que ellos lleguen). ¡Es sumamente práctico porque evita tener que usar subjuntivo en muchas frases!',
    keyPoints: [
      'eu / você / ele: infinitivo sin cambio (fazer, sair, estudar).',
      'nós: infinitivo + -mos (fazermos, sairmos, estudarmos).',
      'vocês / eles / elas: infinitivo + -em (fazerem, saírem, estudarem).',
    ],
    examples: [
      { pt: 'Vou arrumar a cozinha antes de eles chegarem.', es: 'Voy a ordenar la cocina antes de que ellos lleguen.' },
      { pt: 'É importante estudarmos todos os dias.', es: 'Es importante que estudiemos todos los días.' },
    ],
    exercise: {
      id: 'ex_infp_1',
      prompt: 'Elige la frase correcta en portugués: "Lo hice para que nosotros entendamos mejor".',
      options: [
        'Fiz isso para nós entendermos melhor.',
        'Fiz isso para nós entender melhor.',
        'Fiz isso para nós entendemos melhor.',
      ],
      correctIndex: 0,
      explanation: 'Con "nós" detrás de "para", el infinitivo personal añade "-mos": "para nós entendermos".',
    },
  },
  {
    id: 'pronombres_objeto',
    order: 27,
    title: 'Pronombres objeto y uso real en Brasil',
    ptTitle: 'Pronomes oblíquos (me, te, lhe, o/a)',
    summary: 'Colocación antes del verbo y diferencia entre habla brasileña y escritura formal.',
    explanation:
      'En portugués brasileño hablado casi siempre se coloca el pronombre átono ANTES del verbo ("Eu te amo", "Me passa o sal"), y para la 3.ª persona coloquialmente se usa mucho "ele / ela" como objeto ("Eu vi ele ontem") o se omite ("Já comprei"), mientras que en escritura cuidada se usan "o, a, os, as" (objeto directo) y "lhe" (objeto indirecto: a él/usted). Recuerda además la regla de oro: delante de un verbo en infinitivo se usa "eu", nunca "mim": "Para eu fazer" (y no "Para mim fazer").',
    keyPoints: [
      'Directos/Indirectos comunes: me (me), te (te), nos (nos), se (se).',
      '3.ª persona formal: o/a/os/as (lo/la) tras vocal; -lo/-la tras -r/-s/-z ("fazê-lo").',
      'Sujeto de infinitivo: "Isso é para eu fazer" (¡nunca "para mim fazer"!). "Mim" solo va al final o sin verbo ("para mim").',
    ],
    examples: [
      { pt: 'Comprei esse livro para eu ler nas férias.', es: 'Compré este libro para leerlo yo en las vacaciones.' },
      { pt: 'Você pode me passar a colher, por favor?', es: '¿Me puedes pasar la cuchara, por favor?' },
    ],
    exercise: {
      id: 'ex_pobj_1',
      prompt: 'Completa correctamente: "Trouxe essas frutas para ___ fazer um suco."',
      options: ['mim', 'eu', 'me'],
      correctIndex: 1,
      explanation: 'Cuando hay un verbo en infinitivo ("fazer"), el sujeto siempre es "eu", nunca "mim": "para eu fazer".',
    },
  },
  {
    id: 'voz_pasiva_participios',
    order: 28,
    title: 'Voz pasiva y participios dobles',
    ptTitle: 'Voz passiva e particípios duplos',
    summary: 'Ser + participio, "se" pasivo (vende-se) y verbos con dos participios.',
    explanation:
      'La voz pasiva analítica se forma con "ser + participio" concordando en género y número ("A carta foi escrita por ela"). La pasiva sintética usa el verbo en 3.ª persona + "-se" ("Aluga-se apartamento" / "Vendem-se casas"). Algunos verbos frecuentes tienen participio largo (con "ter/haver") y participio corto (con "ser/estar"): aceito/aceitado, entregue/entregado, pago/pagado, aceso/acendido, frito/fritado.',
    keyPoints: [
      'Irregulares únicos: feito (fazer), dito (dizer), visto (ver), escrito (escrever), aberto (abrir), posto (pôr).',
      'Participios dobles: com "ter" = tinha pagado / aceitado; com "ser/estar" = foi pago / está aceito / foi entregue.',
      'Nota cotidiana: en Brasil "pago", "entregue", "aceito" y "ganho" ya se usan muchísimo también con "ter".',
    ],
    examples: [
      { pt: 'A conta já foi paga pelo cliente.', es: 'La cuenta ya fue pagada por el cliente.' },
      { pt: 'O pedido foi entregue no endereço certo.', es: 'El pedido fue entregado en la dirección correcta.' },
    ],
    exercise: {
      id: 'ex_pas_1',
      prompt: '¿Qué participio corto va naturalmente con "A loja foi..." (abrir) y "A conta está..." (pagar)?',
      options: ['abrida / pagada', 'aberta / paga', 'aberta / pagado'],
      correctIndex: 1,
      explanation: 'El participio de "abrir" es "aberto/a", y el corto femenino con "estar" es "paga": "foi aberta" / "está paga".',
    },
  },
  {
    id: 'crase',
    order: 29,
    title: 'Uso de la crase (à, às, àquele)',
    ptTitle: 'A crase sem mistério',
    summary: 'Cuándo lleva acento grave `à` (a + a) y cuándo nunca se usa.',
    explanation:
      'La crase (`à`) es la contracción de la preposición "a" + el artículo femenino "a" (o "as"). Regla práctica infalible para hispanohablantes: sustituye mentalmente el sustantivo femenino por uno masculino; si al cambiarlo dices "ao" ("Voy al trabajo → Vou ao trabalho"), entonces con femenino lleva crase ("Vou à praia"). Si dices solo "a" sin artículo, NO lleva crase.',
    keyPoints: [
      'Siempre lleva crase: horas exactas ("às 8 horas", "à meia-noite") y locuciones femeninas ("à noite", "às vezes", "à direita").',
      'NUNCA lleva crase: delante de palabras masculinas ("a pé", "a cavalo"), delante de verbos ("estou disposto a aprender"), y tras "a" con artículo masculino ("ao").',
      'Demostrativos: a + aquele / aquela = àquele / àquela.',
    ],
    examples: [
      { pt: 'Nós vamos à praia às nove da manhã.', es: 'Vamos a la playa a las nueve de la mañana.' },
      { pt: 'Prefiro ir a pé até a farmácia.', es: 'Prefiero ir a pie hasta la farmacia.' },
    ],
    exercise: {
      id: 'ex_crase_1',
      prompt: '¿Cuál de estas oraciones usa correctamente la crase (`à` / `às`)?',
      options: ['Vou à pé trabalhar.', 'A reunião começa às dez horas.', 'Comecei à estudar português.'],
      correctIndex: 1,
      explanation: 'Las horas exactas llevan crase ("às dez horas"). Nunca se pone crase antes de verbo ("a estudar") ni de palabra masculina ("a pé").',
    },
  },
  {
    id: 'regencia_y_temporales',
    order: 30,
    title: 'Regencia verbal y expresiones de tiempo',
    ptTitle: 'Regência verbal e expressões temporais',
    summary: 'Verbos que cambian de preposición frente al español y cómo expresar duración.',
    explanation:
      'Algunos verbos muy usados piden una preposición distinta del español: "gostar de" (gustar), "precisar de" (necesitar), "casar com" (casarse con), "sonhar com" (soñar con), "esquecer de" / "lembrar de". Para indicar duración hasta hoy usa "há", "faz" o "tem" en singular ("Moro aqui há dois anos" / "Faz dois anos que moro aqui").',
    keyPoints: [
      'gostar de (gustar): Eu gosto de música brasileira.',
      'precisar de (necesitar): Preciso de ajuda.',
      'ir a / para vs chegar em / a: Cheguei em casa cedo (coloquial BR) / Cheguei ao escritório.',
      'Duración (siempre singular): Faz três meses que estudo / Estudo português há três meses.',
    ],
    examples: [
      { pt: 'Eu gosto muito de viajar e conhecer praias novas.', es: 'Me gusta mucho viajar y conocer playas nuevas.' },
      { pt: 'Faz dois anos que trabalho nesta empresa.', es: 'Hace dos años que trabajo en esta empresa.' },
    ],
    exercise: {
      id: 'ex_reg_1',
      prompt: '¿Cuál es la forma correcta de decir "Necesito dinero" en portugués?',
      options: ['Eu preciso dinheiro.', 'Eu preciso de dinheiro.', 'Eu preciso em dinheiro.'],
      correctIndex: 1,
      explanation: 'En portugués el verbo "precisar" con sustantivo siempre exige la preposición "de": "preciso de dinheiro".',
    },
  },
  {
    id: 'infinitivo_pessoal',
    order: 31,
    cefrLevel: 'C1',
    title: 'Infinitivo personal conjugado',
    ptTitle: 'Infinitivo pessoal (exclusivo do português)',
    summary: 'El rasgo más distintivo del portugués: conjugar el infinitivo según quién realiza la acción.',
    explanation:
      'A diferencia del español, el portugués conjuga el infinitivo para aclarar el sujeto sin necesitar "que + subjuntivo". Se usa muchísimo tras preposiciones como "para", "antes de", "depois de", "sem" y "por". Las terminaciones regulares son: eu (-), você/ele (-), nós (-mos), vocês/eles (-em).',
    keyPoints: [
      'eu fazer · você fazer · nós fazermos · vocês/eles fazerem.',
      'Reemplaza oraciones largas con "que": "antes de você sair" / "para os alunos entenderem".',
      'Evita ambigüedad cuando cambia el sujeto entre la frase principal y la subordinada.',
    ],
    examples: [
      { pt: 'É importante estudarmos todos os dias, mesmo que por pouco tempo.', es: 'Es importante que estudiemos todos los días, aunque sea por poco tiempo.' },
      { pt: 'Trouxe exemplos claros para vocês perceberem a diferença.', es: 'Traje ejemplos claros para que ustedes perciban la diferencia.' },
      { pt: 'Antes de saírem da reunião, confirmem o horário.', es: 'Antes de que salgan de la reunión, confirmen el horario.' },
    ],
    contrastEs: 'El español no tiene infinitivo conjugado y suele obligar a decir "para que ustedes entiendan" o "antes de que salgamos".',
    exercise: {
      id: 'ex_infp_1',
      prompt: 'Completa con el infinitivo personal correcto: "Preparei este resumo para vocês ___ melhor o texto."',
      options: ['entenderem', 'entender', 'entendam'],
      correctIndex: 0,
      explanation: 'Tras la preposición "para" + sujeto plural "vocês", el infinitivo personal termina en "-em": "para vocês entenderem".',
    },
  },
  {
    id: 'conectores_argumentativos',
    order: 32,
    cefrLevel: 'C1',
    title: 'Conectores argumentativos y discurso culto',
    ptTitle: 'Coesão e conectores avançados (Celpe-Bras)',
    summary: 'Cómo enlazar concesión, causa, consecuencia y contraste en textos y debates avanzados.',
    explanation:
      'Para sonar fluido y preciso en presentaciones, artículos o entrevistas (nivel B2–C1 / Celpe-Bras), no basta repetir "mas" y "porque". El portugués dispone de conectores ricos que exigen modos verbales específicos: "embora / ainda que / por mais que" piden subjuntivo; "apesar de" pide sustantivo o infinitivo personal; "portanto / logo / por conseguinte" introducen conclusiones.',
    keyPoints: [
      'Concesión + subjuntivo: embora (aunque), ainda que (aun cuando), por mais que (por más que).',
      'Concesión + infinitivo/sustantivo: apesar de (a pesar de), mesmo + gerundio.',
      'Conclusión y contraste culto: portanto (por lo tanto), no entanto / contudo (sin embargo).',
    ],
    examples: [
      { pt: 'Embora o trânsito esteja intenso, conseguimos chegar no horário.', es: 'Aunque el tráfico esté intenso, logramos llegar a horario.' },
      { pt: 'O projeto exige dedicação; no entanto, os resultados compensam.', es: 'El proyecto exige dedicación; sin embargo, los resultados compensan.' },
      { pt: 'Apesar de termos pouco tempo, resolvemos todas as dúvidas.', es: 'A pesar de tener poco tiempo, resolvimos todas las dudas.' },
    ],
    contrastEs: '"No entanto" equivale a "sin embargo", y "embora" nunca significa "en hora" sino "aunque" (y exige subjuntivo).',
    exercise: {
      id: 'ex_conn_c1_1',
      prompt: 'Elige el conector correcto: "___ pareça difícil no começo, a prática diária traz fluência."',
      options: ['Embora', 'Portanto', 'Porque'],
      correctIndex: 0,
      explanation: '"Embora" introduce concesión ("aunque") y dispara siempre el presente del subjuntivo ("pareça").',
    },
  },
  {
    id: 'clivagem_enfase',
    order: 33,
    cefrLevel: 'C1',
    title: 'Estructuras de énfasis (Clivagem)',
    ptTitle: 'Frases clivadas: "é que", "o que... é que"',
    summary: 'Cómo destacar información en portugués brasileño hablado y escrito con naturalidad.',
    explanation:
      'En portugués brasileño es extraordinariamente frecuente reorganizar la oración con "ser + ... + que" o "é que" para enfocar exactamente qué dato importa. Estas construcciones suenan mucho más naturales que traducir literalmente el énfasis del español.',
    keyPoints: [
      'Pregunta enfática: "O que é que você prefere?" / "Onde é que fica?"',
      'Énfasis de sujeto o dato: "Foi o Lucas que preparou o jantar."',
      'Enfoque de situación: "O que acontece é que precisamos de mais tempo."',
    ],
    examples: [
      { pt: 'Foi a professora quem sugeriu esse livro.', es: 'Fue la profesora quien sugirió ese libro.' },
      { pt: 'O que eu mais gosto no Brasil é a hospitalidade das pessoas.', es: 'Lo que más me gusta de Brasil es la hospitalidad de la gente.' },
      { pt: 'É justamente por isso que vale a pena revisar o vocabulário.', es: 'Es precisamente por eso que vale la pena repasar el vocabulario.' },
    ],
    contrastEs: 'El español no suele usar "o que" equivalente a "lo que" con "é que"; evita decir "lo que" en portugués.',
    exercise: {
      id: 'ex_cliv_1',
      prompt: '¿Qué opción expresa naturalmente "Lo que más me gusta es el café brasileño"?',
      options: [
        'Lo que eu mais gosto é o café brasileiro.',
        'O que eu mais gosto é o café brasileiro.',
        'Que eu mais gosto é o café brasileiro.',
      ],
      correctIndex: 1,
      explanation: 'No existe artículo neutro "lo" en portugués; se construye siempre con "O que... é...".',
    },
  },
  {
    id: 'registros_formal_coloquial',
    order: 34,
    cefrLevel: 'C1',
    title: 'Registros: formal culto vs. coloquial brasileño',
    ptTitle: 'Adequação de registro (fala × escrita formal)',
    summary: 'Cuándo usar formas habladas cotidianas y cuándo cambiar al registro profesional o académico.',
    explanation:
      'Dominar un idioma en nivel C1 significa distinguir contextos: lo que es totalmente natural en un café con amigos ("a gente vai", "tô indo", "pra", "me passa o sal") se adapta en un informe, correo profesional o exposición oral ("nós iremos", "estou indo", "para a", "poderia me passar").',
    keyPoints: [
      'Coloquial BR → Formal: "a gente vai" → "nós vamos / iremos" · "pra / pro" → "para a / para o".',
      'Pronombres: "Eu vi ele" (hablado) → "Eu o vi" (escrito formal).',
      'Verbos existenciales: "Tem muita gente" (hablado) → "Há muitas pessoas" (formal).',
    ],
    examples: [
      { pt: 'Coloquial: "Tem como você me mandar o arquivo hoje?"', es: 'Informal: ¿Puedes mandarme el archivo hoy?' },
      { pt: 'Formal: "Seria possível encaminhar o documento ainda hoje?"', es: 'Formal: ¿Sería posible remitir el documento hoy mismo?' },
      { pt: 'Coloquial: "Vou no banco agora." · Formal: "Vou ao banco agora."', es: 'Ambos significan "Voy al banco ahora"; varía el registro.' },
    ],
    contrastEs: 'En Brasil, la distancia entre lengua hablada y escrita formal es mayor que en español; reconocer ambos registros evita sonar demasiado rígido o demasiado informal.',
    exercise: {
      id: 'ex_regf_1',
      prompt: '¿Qué versión corresponde al registro formal profesional para "Hay varias opciones disponibles"?',
      options: [
        'Tem várias opções disponíveis.',
        'Há várias opções disponíveis.',
        'Têm várias opções disponíveis.',
      ],
      correctIndex: 1,
      explanation: 'En registro formal escrito se usa "há" (impersonal singular de "haver"), mientras que "tem" domina la conversación cotidiana.',
    },
  },
];
