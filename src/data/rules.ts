import { ComparisonRule, GrammarExercise } from '../types/learning';

const RAW_COMPARISON_RULES: ComparisonRule[] = [
  // A. Terminaciones
  {
    id: 'rule_term_cao',
    group: 'terminaciones',
    groupTitle: 'A. Terminaciones',
    title: 'Español -ción → Portugués -ção',
    reliability: 'regla_productiva',
    reliabilityLabel: 'Regla muy productiva',
    pattern: '-ción  →  -ção (plural: -ções)',
    explanation:
      'La mayoría de los sustantivos femeninos españoles terminados en "-ción" pasan al portugués con la terminación nasal "-ção". Conservan el género femenino y forman el plural en "-ções".',
    examples: [
      { es: 'corazón', pt: 'coração', note: 'Nota: en español acaba en -zón, y en portugués es masculino (o coração).' },
      { es: 'información', pt: 'informação', note: 'Femenino: a informação / as informações' },
      { es: 'educación', pt: 'educação', note: 'Femenino: a educação' },
      { es: 'estación', pt: 'estação', note: 'Femenino: a estação' },
      { es: 'canción', pt: 'canção', note: 'Femenino: a canção' },
    ],
    sentences: [
      {
        pt: 'Preciso de mais informação sobre o curso.',
        es: 'Necesito más información sobre el curso.',
        highlight: 'informação',
      },
      {
        pt: 'Essa canção toca direto no meu coração.',
        es: 'Esa canción llega directo a mi corazón.',
        highlight: 'coração',
      },
    ],
    exceptions: [
      'Palabras terminadas en "-sión" en español suelen corresponder a "-são" o "-ssão" (decisión → decisão, profesión → profissão).',
      'Algunos sustantivos cambian de raíz o prefieren otra palabra en uso cotidiano (ej. "habitación" como dormitorio es "quarto").',
    ],
  },
  {
    id: 'rule_term_dade',
    group: 'terminaciones',
    groupTitle: 'A. Terminaciones',
    title: 'Español -dad / -tad → Portugués -dade',
    reliability: 'regla_productiva',
    reliabilityLabel: 'Regla muy productiva',
    pattern: '-dad / -tad  →  -dade (plural: -dades)',
    explanation:
      'Los sustantivos abstractos femeninos que en español terminan en "-dad" o "-tad" casi siempre añaden una "-e" final en portugués ("-dade"). Todos mantienen el género femenino.',
    examples: [
      { es: 'ciudad', pt: 'cidade', note: 'a cidade' },
      { es: 'felicidad', pt: 'felicidade', note: 'a felicidade' },
      { es: 'universidad', pt: 'universidade', note: 'a universidade' },
      { es: 'verdad', pt: 'verdade', note: 'a verdade' },
      { es: 'libertad', pt: 'liberdade', note: 'a liberdade' },
    ],
    sentences: [
      {
        pt: 'Esta cidade é muito grande e cheia de vida.',
        es: 'Esta ciudad es muy grande y llena de vida.',
        highlight: 'cidade',
      },
      {
        pt: 'Na verdade, a felicidade está nas pequenas coisas.',
        es: 'En realidad, la felicidad está en las pequeñas cosas.',
        highlight: 'verdade / felicidade',
      },
    ],
    exceptions: [
      'A diferencia del español, "soledad" corresponde a "solidão" (no "solidade").',
      'Observa que la "-e" final en Brasil suele pronunciarse como "-dyi" suave (ci-DA-dyi).',
    ],
  },
  {
    id: 'rule_term_mente',
    group: 'terminaciones',
    groupTitle: 'A. Terminaciones',
    title: 'Adverbios en -mente',
    reliability: 'regla_productiva',
    reliabilityLabel: 'Regla productiva',
    pattern: 'Adjetivo femenino + -mente  →  Igual en portugués',
    explanation:
      'Los adverbios de modo formados con "-mente" funcionan igual que en español, pero debes respetar la ortografía portuguesa de la raíz (como "geralmente", "infelizmente" o "realmente").',
    examples: [
      { es: 'normalmente', pt: 'normalmente' },
      { es: 'generalmente', pt: 'geralmente', note: 'sin la "n" de "general"' },
      { es: 'rápidamente', pt: 'rapidamente', note: 'pierde la tilde gráfica en portugués' },
      { es: 'fácilmente', pt: 'facilmente', note: 'también pierde la tilde' },
    ],
    sentences: [
      {
        pt: 'Normalmente eu estudo português pela manhã.',
        es: 'Normalmente estudio portugués por la mañana.',
        highlight: 'Normalmente',
      },
      {
        pt: 'Você aprende rapidamente quando pratica todo dia.',
        es: 'Aprendes rápidamente cuando practicas todos los días.',
        highlight: 'rapidamente',
      },
    ],
    exceptions: [
      'En portugués, los adverbios terminados en "-mente" nunca llevan acento gráfico aunque el adjetivo base sí lo tenga (fácil → facilmente).',
    ],
  },
  {
    id: 'rule_term_oso',
    group: 'terminaciones',
    groupTitle: 'A. Terminaciones',
    title: 'Adjetivos en -oso / -osa',
    reliability: 'tendencia',
    reliabilityLabel: 'Tendencia frecuente',
    pattern: '-oso / -osa  →  -oso / -osa (con alternancia vocálica)',
    explanation:
      'Muchos adjetivos cognados mantienen la terminación "-oso/-osa". En portugués brasileño cambia el timbre de la primera "o": cerrada en masculino singular (-Ô-zu) y abierta en femenino y plural (-Ó-za / -Ó-zus).',
    examples: [
      { es: 'delicioso / deliciosa', pt: 'delicioso / deliciosa' },
      { es: 'maravilloso', pt: 'maravilhoso', note: 'll → lh' },
      { es: 'peligroso', pt: 'perigoso', note: 'cambia la raíz: perigo' },
      { es: 'sabroso', pt: 'saboroso', note: 'conserva la vocal: sabor + oso' },
    ],
    sentences: [
      {
        pt: 'Esse bolo de chocolate está delicioso.',
        es: 'Este pastel de chocolate está delicioso.',
        highlight: 'delicioso',
      },
      {
        pt: 'A comida brasileira é muito saborosa.',
        es: 'La comida brasileña es muy sabrosa.',
        highlight: 'saborosa',
      },
    ],
    exceptions: [
      'No todos los adjetivos españoles en "-oso" existen con la misma forma: "hermoso" suele decirse "bonito" o "lindo" ("formoso" es muy literario).',
      '"Celoso" se traduce como "ciumento" (no "zeloso", que significa cuidadoso o dedicado).',
    ],
  },
  {
    id: 'rule_term_agem',
    group: 'terminaciones',
    groupTitle: 'A. Terminaciones',
    title: 'Español -aje → Portugués -agem (siempre femenino)',
    reliability: 'regla_productiva',
    reliabilityLabel: 'Regla muy productiva',
    pattern: 'el -aje  →  a -agem (plural: as -agens)',
    explanation:
      'Mientras que en español casi todos los sustantivos en "-aje" son masculinos (el viaje, el garaje, el equipaje), en portugués equivalen a "-agem" y SON SIEMPRE FEMENINOS (excepto "o personagem", que admite ambos).',
    examples: [
      { es: 'el viaje', pt: 'a viagem', note: 'as viagens' },
      { es: 'el equipaje', pt: 'a bagagem', note: 'as bagagens' },
      { es: 'el mensaje', pt: 'a mensagem', note: 'as mensagens' },
      { es: 'el garaje', pt: 'a garagem', note: 'as garagens' },
      { es: 'el paisaje', pt: 'a paisagem', note: 'as paisagens' },
    ],
    sentences: [
      {
        pt: 'A mensagem que você mandou chegou na hora certa.',
        es: 'El mensaje que mandaste llegó en el momento justo.',
        highlight: 'A mensagem',
      },
      {
        pt: 'Colocamos toda a bagagem no porta-malas.',
        es: 'Pusimos todo el equipaje en el maletero.',
        highlight: 'a bagagem',
      },
    ],
    exceptions: [
      '"O personagem" (el personaje) suele usarse en masculino, aunque también admite femenino ("a personagem").',
      '"El lenguaje" es "a linguagem" cuando se refiere a la facultad de comunicarse, pero "la lengua / idioma" es "a língua" o "o idioma".',
    ],
  },
  {
    id: 'rule_term_ble_sion',
    group: 'terminaciones',
    groupTitle: 'A. Terminaciones',
    title: 'Terminaciones -ble → -vel y -sión → -são / -ssão',
    reliability: 'regla_productiva',
    reliabilityLabel: 'Regla muy productiva',
    pattern: '-ble → -vel (-veis)   |   -sión → -são / -ssão',
    explanation:
      'Cientos de adjetivos españoles en "-ble" pasan automáticamente a "-vel" (con acento si es palabra grave: possível, confortável). Y los sustantivos en "-sión" pasan a "-são" (si vienen de raíz con s/d/t como decisão, televisão) o "-ssão" (profissão, permissão).',
    examples: [
      { es: 'posible / imposible', pt: 'possível / impossível', note: 'plural: possíveis' },
      { es: 'amable', pt: 'amável', note: 'plural: amáveis' },
      { es: 'decisión', pt: 'decisão', note: 'plural: decisões' },
      { es: 'profesión', pt: 'profissão', note: 'plural: profissões' },
      { es: 'televisión', pt: 'televisão', note: 'femenino: a televisão' },
    ],
    sentences: [
      {
        pt: 'Foi uma decisão possível graças à sua ajuda.',
        es: 'Fue una decisión posible gracias a tu ayuda.',
        highlight: 'decisão / possível',
      },
    ],
    exceptions: [
      'Recuerda que "-vel" hace el plural en "-veis" (amável → amáveis, responsável → responsáveis).',
    ],
  },

  // B. Cambios frecuentes de palabras
  {
    id: 'rule_cambio_it',
    group: 'cambios_frecuentes',
    groupTitle: 'B. Cambios frecuentes',
    title: 'Grupo español -ch- (del latín -ct-/-lt-) → Portugués -it-',
    reliability: 'tendencia',
    reliabilityLabel: 'Tendencia histórica regular',
    pattern: '-ch- (latín -ct-/-lt-)  →  -it-',
    explanation:
      'Donde el latín tenía "-ct-" o "-lt-", el español evolucionó hacia "-ch-", mientras que el portugués conservó una vocalización en "-it-". Reconocer este patrón desbloquea decenas de palabras cotidianas.',
    examples: [
      { es: 'noche', pt: 'noite' },
      { es: 'ocho', pt: 'oito' },
      { es: 'mucho', pt: 'muito', note: 'nota la pronunciación nasal: MUIN-tu' },
      { es: 'hecho', pt: 'feito', note: 'también cambia f- inicial latina' },
      { es: 'leche', pt: 'leite', note: 'además cambia a masculino: o leite' },
      { es: 'derecho', pt: 'direito' },
    ],
    sentences: [
      {
        pt: 'Hoje à noite vou dormir muito cedo, às oito horas.',
        es: 'Hoy por la noche voy a dormir muy temprano, a las ocho.',
        highlight: 'noite / muito / oito',
      },
      {
        pt: 'O café com leite já está feito.',
        es: 'El café con leche ya está hecho.',
        highlight: 'leite / feito',
      },
    ],
    exceptions: [
      'No se aplica a todas las palabras con "ch" en español: "cuchillo" → "faca", "coche" → "carro".',
    ],
  },
  {
    id: 'rule_cambio_ch_ll',
    group: 'cambios_frecuentes',
    groupTitle: 'B. Cambios frecuentes',
    title: 'Español ll- (de pl-/cl-/fl-) → Portugués ch-',
    reliability: 'tendencia',
    reliabilityLabel: 'Tendencia histórica regular',
    pattern: 'll- inicial española  →  ch- inicial portuguesa (/ʃ/)',
    explanation:
      'Cuando el español transformó los grupos latinos "pl-", "cl-", "fl-" en "ll-", el portugués los transformó en "ch-" (que suena suave como "sh").',
    examples: [
      { es: 'llave', pt: 'chave', note: 'a chave (SHA-vi)' },
      { es: 'lluvia', pt: 'chuva', note: 'a chuva (SHU-va)' },
      { es: 'llamar', pt: 'chamar', note: 'Eu me chamo...' },
      { es: 'lleno', pt: 'cheio', note: 'O copo está cheio.' },
      { es: 'llorar', pt: 'chorar', note: 'O bebê está chorando.' },
      { es: 'llegar', pt: 'chegar', note: 'Cheguei em casa.' },
    ],
    sentences: [
      {
        pt: 'Peguei a chave porque começou uma chuva forte quando cheguei.',
        es: 'Tomé la llave porque empezó una lluvia fuerte cuando llegué.',
        highlight: 'chave / chuva / cheguei',
      },
    ],
    exceptions: [
      'Si la "ll" viene dentro de la palabra desde -li- (como en "calle" o "estrella"), el cambio es diferente: estrella → estrela, calle → rua.',
    ],
  },
  {
    id: 'rule_cambio_lh_nh',
    group: 'cambios_frecuentes',
    groupTitle: 'B. Cambios frecuentes',
    title: 'Dígrafos j / ll → lh y ñ → nh (y pérdida de -l-/-n-)',
    reliability: 'regla_productiva',
    reliabilityLabel: 'Patrón fonético clave',
    pattern: 'j española (de -li-) → lh   |   ñ → nh   |   -l-/-n- desaparece',
    explanation:
      'Donde el español moderno usa "j" (hijo, ojo, trabajo, ajo), el portugués conservó la consonante palatal escrita "lh". La "ñ" española siempre se escribe "nh" en portugués. Además, muchas "l" y "n" entre vocales cayeron en portugués (cielo → céu, solo → só, luna → lua).',
    examples: [
      { es: 'hijo / hija', pt: 'filho / filha', note: 'f- inicial + lh' },
      { es: 'ajo', pt: 'alho', note: 'AL-iu' },
      { es: 'trabajo', pt: 'trabalho', note: 'tra-BAL-iu' },
      { es: 'mañana / vino', pt: 'manhã / vinho', note: 'nh = ñ española' },
      { es: 'cielo / abuelo / luna', pt: 'céu / avô / lua', note: 'pérdida de -l-/-n-' },
    ],
    sentences: [
      {
        pt: 'Amanhã meu filho vai preparar arroz com alho e vinho.',
        es: 'Mañana mi hijo va a preparar arroz con ajo y vino.',
        highlight: 'Amanhã / filho / alho / vinho',
      },
    ],
    exceptions: [
      'En palabras como "color" y "dolor" también se perdió la -l-/-r- interior o cambió el género: "a cor", "a dor".',
    ],
  },
  {
    id: 'rule_cambio_f_diptongos',
    group: 'cambios_frecuentes',
    groupTitle: 'B. Cambios frecuentes',
    title: 'Conservación de f- inicial y ausencia de diptongos ie / ue',
    reliability: 'regla_productiva',
    reliabilityLabel: 'Regla histórica muy útil',
    pattern: 'h- (esp.) ↔ f- (port.)   |   ie / ue (esp.) ↔ e / o (port.)',
    explanation:
      'El portugués conservó la "f-" inicial latina que en español pasó a "h-" muda (hacer → fazer, harina → farinha, hierro → ferro). Además, el portugués NO diptonga las vocales tónicas "e" y "o" en "ie" o "ue" (puerta → porta, tierra → terra, fuego → fogo).',
    examples: [
      { es: 'hacer / hecho', pt: 'fazer / feito' },
      { es: 'harina / hoja / humo', pt: 'farinha / folha / fumaça' },
      { es: 'puerta / puente / fuego', pt: 'porta / ponte / fogo', note: 'sin diptongo ue' },
      { es: 'tierra / tiempo / nieve', pt: 'terra / tempo / neve', note: 'sin diptongo ie' },
    ],
    sentences: [
      {
        pt: 'Feche a porta e acenda o fogo para fazer farinha torrada.',
        es: 'Cierra la puerta y enciende el fuego para hacer harina tostada.',
        highlight: 'porta / fogo / fazer / farinha',
      },
    ],
    exceptions: [
      '"Huevo" conserva solo "ovo" (sin f-), y "hielo" es "gelo" (con g suave como y/zh).',
    ],
  },

  // C. Contracciones
  {
    id: 'rule_contracciones',
    group: 'contracciones',
    groupTitle: 'C. Contracciones',
    title: 'Contracciones obligatorias de preposición + artículo',
    reliability: 'regla_productiva',
    reliabilityLabel: 'Regla obligatoria en portugués',
    pattern: 'de / em / por / a  +  o / a / os / as',
    explanation:
      'A diferencia del español (que solo contrae "del" y "al"), el portugués exige contraer las preposiciones "de", "em", "por" y "a" con los artículos definidos e indefinidos. No hacer la contracción suena antinatural o incorrecto.',
    examples: [
      { es: 'de + el / la', pt: 'do / da', note: 'plural: dos / das' },
      { es: 'en + el / la', pt: 'no / na', note: 'plural: nos / nas' },
      { es: 'por + el / la', pt: 'pelo / pela', note: 'plural: pelos / pelas' },
      { es: 'a + el / la', pt: 'ao / à', note: 'plural: aos / às (à lleva acento grave)' },
      { es: 'en + un / una', pt: 'num / numa', note: 'muy frecuente en habla cotidiana' },
    ],
    sentences: [
      {
        pt: 'A faca está na gaveta da cozinha.',
        es: 'El cuchillo está en el cajón de la cocina.',
        highlight: 'na / da',
      },
      {
        pt: 'Eu vou ao mercado pelo caminho mais curto.',
        es: 'Voy al mercado por el camino más corto.',
        highlight: 'ao / pelo',
      },
    ],
    exceptions: [
      'No se contrae cuando el artículo forma parte del sujeto de un infinitivo: "Antes de o trem partir..." (formal), aunque en habla coloquial brasileña suele contraerse ("do trem partir").',
    ],
  },
  {
    id: 'rule_contracciones_pronombres',
    group: 'contracciones',
    groupTitle: 'C. Contracciones',
    title: 'Contracciones con pronombres, demostrativos y adverbios',
    reliability: 'regla_productiva',
    reliabilityLabel: 'Uso diario esencial',
    pattern: 'de/em + ele/ela/isso/aqui   |   para + o/a = pro/pra',
    explanation:
      'Las preposiciones "de" y "em" también se fusionan con los pronombres de 3.ª persona (ele/ela), demostrativos (esse/essa/isso/aquele) y adverbios (aqui/aí). En el Brasil hablado, "para + o/a" se contrae casi siempre en "pro / pra".',
    examples: [
      { es: 'de él / de ella', pt: 'dele / dela', note: 'O carro dele / A casa dela' },
      { es: 'en él / en ella', pt: 'nele / nela', note: 'Penso muito nele' },
      { es: 'de eso / en eso', pt: 'disso / nisso', note: 'Não gosto disso / Pensei nisso' },
      { es: 'de aquí / de allá', pt: 'daqui / dali', note: 'Fica perto daqui' },
      { es: 'para el / para la (hablado)', pt: 'pro / pra', note: 'Vou pro trabalho / Vou pra casa' },
    ],
    sentences: [
      {
        pt: 'Não gostei disso, mas vou pensar nisso amanhã.',
        es: 'No me gustó eso, pero lo voy a pensar mañana.',
        highlight: 'disso / nisso',
      },
      {
        pt: 'Vou pro centro falar com a irmã dele.',
        es: 'Voy al centro a hablar con su hermana (de él).',
        highlight: 'pro / dele',
      },
    ],
    exceptions: [
      '"Pro" y "pra" son estándar en conversación brasileña y mensajes informales; en documentos formales escribe "para o" y "para a".',
    ],
  },
  {
    id: 'rule_contracciones_com_crase',
    group: 'contracciones',
    groupTitle: 'C. Contracciones',
    title: 'Combinaciones con "com" y el acento crase (à)',
    reliability: 'regla_productiva',
    reliabilityLabel: 'Regla obligatoria',
    pattern: 'com + mim/nós = comigo/conosco   |   a + a = à',
    explanation:
      'Igual que en español "conmigo", "com" se fusiona con los pronombres personales: comigo, contigo, conosco (con nosotros en Brasil), aunque en el habla brasileña "com a gente" es aún más común. Y recuerda que "a + a(s)" siempre lleva tilde invertida (`à / às`).',
    examples: [
      { es: 'conmigo / contigo', pt: 'comigo / contigo' },
      { es: 'con nosotros', pt: 'conosco / com a gente', note: 'Brasil usa "conosco" (una s) y "com a gente"' },
      { es: 'a la / a las', pt: 'à / às', note: 'Vou à praia às oito horas.' },
      { es: 'a aquel / a aquella', pt: 'àquele / àquela', note: 'Refiro-me àquela loja.' },
    ],
    sentences: [
      {
        pt: 'Você quer almoçar comigo ou prefere ir à pizzaria conosco?',
        es: '¿Quieres almorzar conmigo o prefieres ir a la pizzería con nosotros?',
        highlight: 'comigo / à / conosco',
      },
    ],
    exceptions: [
      'A diferencia del español "contigo", en Brasil casi siempre usan "com você" ("Vou com você" en lugar de "Vou contigo").',
    ],
  },

  // D. Diferencias de género
  {
    id: 'rule_genero',
    group: 'diferencias_genero',
    groupTitle: 'D. Diferencias de género',
    title: 'Sustantivos con género opuesto al español',
    reliability: 'contraste',
    reliabilityLabel: 'Lista de contraste léxico',
    pattern: 'EL (esp.) ↔ A (port.)   |   LA (esp.) ↔ O (port.)',
    explanation:
      'Aunque alrededor del 90% de los sustantivos comparten género, un grupo importante de palabras muy usadas tiene género contrario al español. También recuerda que casi todas las palabras terminadas en "-gem" y "-ão" (cuando equivalen a -ción) son femeninas, y las terminadas en "-ume" son masculinas.',
    examples: [
      { es: 'la leche', pt: 'o leite', note: 'masculino en portugués' },
      { es: 'el viaje', pt: 'a viagem', note: 'femenino (termina en -gem)' },
      { es: 'la nariz', pt: 'o nariz', note: 'masculino en portugués' },
      { es: 'la sal', pt: 'o sal', note: 'masculino en portugués' },
      { es: 'el puente / el árbol', pt: 'a ponte / a árvore', note: 'femeninos en portugués' },
      { es: 'la sangre / la miel', pt: 'o sangue / o mel', note: 'masculinos en portugués' },
    ],
    sentences: [
      {
        pt: 'A viagem foi longa, mas o leite do café da manhã estava ótimo.',
        es: 'El viaje fue largo, pero la leche del desayuno estaba buenísima.',
        highlight: 'A viagem / o leite',
      },
      {
        pt: 'O nariz dele ficou vermelho com o frio.',
        es: 'Su nariz se puso roja con el frío.',
        highlight: 'O nariz',
      },
    ],
    exceptions: [
      'También son femeninos sorprendentes: a dor (el dolor), a cor (el color), a equipe (el equipo), a desordem (el desorden).',
      'Y son masculinos: o computador, o alarme, o riso (la risa), o costume (la costumbre).',
    ],
  },
  {
    id: 'rule_genero_dias_letras',
    group: 'diferencias_genero',
    groupTitle: 'D. Diferencias de género',
    title: 'Días de la semana, letras y masculinos terminados en -a',
    reliability: 'contraste',
    reliabilityLabel: 'Diferencia sistemática',
    pattern: 'a segunda-feira ... a sexta-feira   |   o sábado, o domingo   |   o A, o B',
    explanation:
      'Los días laborables llevan "-feira" (femenino) y se dicen con "a" / "na" ("na segunda-feira"), mientras que sábado y domingo son masculinos ("no sábado"). Las letras del alfabeto también son masculinas ("o a", "o b") y muchas palabras griegas terminadas en "-ma" siguen siendo masculinas (o problema, o tema, o clima, o mapa, o sofá, o pijama).',
    examples: [
      { es: 'el lunes / el viernes', pt: 'a segunda-feira / a sexta-feira', note: 'En el lunes = na segunda-feira' },
      { es: 'el sábado / el domingo', pt: 'o sábado / o domingo', note: 'No sábado = el sábado' },
      { es: 'la letra A / la letra S', pt: 'o A / o S', note: 'Todas las letras son masculinas' },
      { es: 'la alarma / la costumbre', pt: 'o alarme / o costume', note: 'masculinos en portugués' },
    ],
    sentences: [
      {
        pt: 'Na sexta-feira eu descanso, mas no sábado tenho aula.',
        es: 'El viernes descanso, pero el sábado tengo clase.',
        highlight: 'Na sexta-feira / no sábado',
      },
    ],
    exceptions: [
      '"El agua" en español lleva artículo masculino por fonética, pero en portugués es siempre femenino ("a água fresca", nunca "o água").',
    ],
  },

  // E. Falsos amigos
  {
    id: 'rule_falsos_amigos',
    group: 'falsos_amigos',
    groupTitle: 'E. Falsos amigos',
    title: 'Palabras engañosas cotidianas (heterosemánticos)',
    reliability: 'contraste',
    reliabilityLabel: 'Cuidado en contexto',
    pattern: 'Forma parecida ≠ Significado distinto',
    explanation:
      'Son palabras que se escriben o suenan casi igual que en español, pero tienen un significado completamente distinto en portugués brasileño cotidiano.',
    examples: [
      { es: 'raro / extraño', pt: 'esquisito', note: 'No significa "exquisito/delicioso" (eso es "delicioso" o "saboroso").' },
      { es: 'apodo / sobrenombre', pt: 'apelido', note: '"Apellido" de familia es "sobrenome".' },
      { es: 'taller (mecánico/arte)', pt: 'oficina', note: '"Oficina" de trabajo es "escritório".' },
      { es: 'goma de borrar / caucho', pt: 'borracha', note: '"Borracha" (ebria) es "bêbada".' },
      { es: 'embarazada', pt: 'grávida', note: '"Embaraçada" significa avergonzada o enredada.' },
      { es: 'morado (color)', pt: 'roxo', note: '"Rojo" es "vermelho".' },
    ],
    sentences: [
      {
        pt: 'Achei esse filme um pouco esquisito, mas o apelido do protagonista é engraçado.',
        es: 'Esta película me pareció un poco rara, pero el apodo del protagonista es gracioso.',
        highlight: 'esquisito / apelido',
      },
      {
        pt: 'Levei o carro na oficina e comprei uma borracha nova na papelaria.',
        es: 'Llevé el coche al taller y compré una goma de borrar nueva en la papelería.',
        highlight: 'oficina / borracha',
      },
    ],
    exceptions: [
      '"Exquisito" en el sentido de refinado también puede aparecer en textos muy formales, pero en Brasil "esquisito" en el habla diaria significa exclusivamente raro o extraño.',
    ],
  },
  {
    id: 'rule_falsos_mesa_ropa',
    group: 'falsos_amigos',
    groupTitle: 'E. Falsos amigos',
    title: 'Falsos amigos en la mesa, cocina y ropa',
    reliability: 'contraste',
    reliabilityLabel: 'Cuidado al pedir o comprar',
    pattern: 'copo = vaso  |  salada = ensalada  |  presunto = jamón',
    explanation:
      'En restaurantes y tiendas es muy fácil confundir términos básicos porque existen palabras homónimas en ambos idiomas con sentido opuesto.',
    examples: [
      { es: 'vaso', pt: 'copo', note: '"Vaso" (vaso de flores) es florero; "copa" de vino es "taça".' },
      { es: 'jamón / pulpo', pt: 'presunto / polvo', note: '"Polvo" (tierra) es "poeira / pó".' },
      { es: 'ensalada / salado', pt: 'salada / salgado', note: '"Salada" nunca significa salada de sabor!' },
      { es: 'calzoncillo / calcetín', pt: 'cueca / meia', note: 'Las zapatillas deportivas son "tênis".' },
      { es: 'bolsa / bolso', pt: 'sacola / bolsa', note: 'En supermercado pides "uma sacola".' },
    ],
    sentences: [
      {
        pt: 'Quero um copo de água, uma salada e um sanduíche de presunto.',
        es: 'Quiero un vaso de agua, una ensalada y un sándwich de jamón.',
        highlight: 'copo / salada / presunto',
      },
    ],
    exceptions: [
      'En restaurantes, "taça" es copa de vino o helado, y "xícara" es taza de café o té.',
    ],
  },
  {
    id: 'rule_falsos_tiempo_accion',
    group: 'falsos_amigos',
    groupTitle: 'E. Falsos amigos',
    title: 'Falsos amigos de tiempo, espacio y acciones',
    reliability: 'contraste',
    reliabilityLabel: 'Muy frecuentes al conversar',
    pattern: 'rato = ratón  |  largo = ancho  |  acordar = despertar  |  puxar = jalar',
    explanation:
      'Palabras de uso constante como "rato", "propina", "largo", "acordar", "puxar" o "sobremesa" cambian por completo de significado respecto al español.',
    examples: [
      { es: 'ratón (animal)', pt: 'rato', note: '"Un rato" de tiempo es "um pouco / um tempo".' },
      { es: 'propina / soborno', pt: 'gorjeta / propina', note: 'Al mesero se le deja "gorjeta"; "propina" significa soborno!' },
      { es: 'ancho / largo (longitud)', pt: 'largo / comprido', note: 'Una calle ancha = "uma rua larga".' },
      { es: 'despertar / recordar', pt: 'acordar / lembrar', note: '"Acordar" es despertarse; "acordar algo" es "combinar".' },
      { es: 'jalar (tirar) / empujar', pt: 'puxar / empurrar', note: '¡Ojo en las puertas! "Puxe" significa JALE, no empuje.' },
      { es: 'postre', pt: 'sobremesa', note: 'En español "sobremesa" es la charla después de comer; en portugués es el postre.' },
    ],
    sentences: [
      {
        pt: 'Acordei cedo, puxei a porta e deixei uma gorjeta depois da sobremesa.',
        es: 'Desperté temprano, jalé la puerta y dejé una propina después del postre.',
        highlight: 'Acordei / puxei / gorjeta / sobremesa',
      },
    ],
    exceptions: [
      'Recuerda también "data" (fecha, no dato), "cadeira" (silla, no cadera) y "balcão" (mostrador, no balcón = "sacada / varanda").',
    ],
  },

  // F. Diferencias verbales
  {
    id: 'rule_verbos_base',
    group: 'diferencias_verbales',
    groupTitle: 'F. Diferencias verbales',
    title: 'Verbos irregulares de alta frecuencia',
    reliability: 'contraste',
    reliabilityLabel: 'Raíces y cambios clave',
    pattern: 'F- / D- / pérdida de -n- intervocálica',
    explanation:
      'Cinco verbos esenciales muestran transformaciones históricas entre español y portugués: conservación de "f-" inicial latina (hacer → fazer), pérdida de la "-n-" entre vocales (tener → ter, venir → vir, poner → pôr) y cambio de terminación (decir → dizer).',
    examples: [
      { es: 'hacer', pt: 'fazer', note: 'Eu faço, você faz, eu fiz' },
      { es: 'decir', pt: 'dizer', note: 'Eu digo, você diz, eu disse' },
      { es: 'tener', pt: 'ter', note: 'Eu tenho, você tem, eu tive' },
      { es: 'venir', pt: 'vir', note: 'Eu venho, você vem, eu vim' },
      { es: 'poner', pt: 'pôr', note: 'Eu ponho, você põe, eu pus (en Brasil también se usa mucho "colocar")' },
    ],
    sentences: [
      {
        pt: 'Eu tenho que fazer o jantar antes de ela vir.',
        es: 'Tengo que hacer la cena antes de que ella venga.',
        highlight: 'tenho / fazer / vir',
      },
      {
        pt: 'Não sei o que dizer, mas posso pôr tudo em ordem.',
        es: 'No sé qué decir, pero puedo poner todo en orden.',
        highlight: 'dizer / pôr',
      },
    ],
    exceptions: [
      'En Brasil, "colocar" y "botar" son mucho más comunes que "pôr" en el habla cotidiana para "poner".',
      'En portugués brasileño actual, "ter" también funciona como verbo existencial ("Tem leite na geladeira" = Hay leche en el refrigerador).',
    ],
  },
  {
    id: 'rule_verbos_brasilenos',
    group: 'diferencias_verbales',
    groupTitle: 'F. Diferencias verbales',
    title: 'Verbos comodín brasileños: ficar, pegar, achar, tirar, gostar de',
    reliability: 'contraste',
    reliabilityLabel: 'Expresión natural de Brasil',
    pattern: 'ficar (quedar/ubicarse/ponerse)  |  pegar (tomar/agarrar)  |  achar (opinar)',
    explanation:
      'Para sonar verdaderamente brasileño necesitas cinco verbos cuyo significado diario sorprende al hispanohablante: "ficar" expresa ubicación de edificios, cambio de estado o quedarse; "pegar" significa tomar el transporte o agarrar algo; "achar" significa creer/opinar; "tirar" significa sacar/quitar ("tirar foto"); y "gostar" siempre pide "de".',
    examples: [
      { es: 'quedar / estar ubicado / ponerse', pt: 'ficar', note: 'Onde fica o metrô? / Fiquei feliz!' },
      { es: 'tomar transporte / agarrar', pt: 'pegar', note: 'Vou pegar o ônibus / Pegue a chave.' },
      { es: 'opinar / creer / encontrar', pt: 'achar', note: 'Eu acho que vai chover.' },
      { es: 'sacar / quitar / tomar fotos', pt: 'tirar', note: 'Tirar foto / Tirar os sapatos.' },
      { es: 'gustar (con sujeto activo)', pt: 'gostar de', note: 'Eu gosto de café (no "me gosta").' },
    ],
    sentences: [
      {
        pt: 'Eu acho que a estação fica perto, mas prefiro pegar o ônibus.',
        es: 'Creo que la estación queda cerca, pero prefiero tomar el autobús.',
        highlight: 'acho / fica / pegar',
      },
      {
        pt: 'Eu gosto de tirar fotos quando viajo.',
        es: 'Me gusta tomar fotos cuando viajo.',
        highlight: 'gosto de / tirar',
      },
    ],
    exceptions: [
      'Evita usar "pegar" para golpear (eso es "bater em") o para unir con pegamento (eso es "colar").',
    ],
  },
];

const RULE_EXERCISES: Record<string, GrammarExercise> = {
  rule_term_cao: {
    id: 'rex_cao',
    prompt: '¿Cómo se dice "las informaciones" siguiendo la regla -ción → -ção?',
    options: ['as informacões', 'as informações', 'os informaçãos'],
    correctIndex: 1,
    explanation: 'Los sustantivos en -ción pasan a -ção y forman el plural en -ções, conservando el femenino: as informações.',
  },
  rule_term_dade: {
    id: 'rex_dade',
    prompt: 'Según el patrón -dad → -dade (y sus excepciones), ¿cuál es la forma correcta de "soledad"?',
    options: ['solidade', 'solidão', 'soledade'],
    correctIndex: 1,
    explanation: 'Aunque ciudad → cidade y verdad → verdade, "soledad" es una excepción importante: solidão.',
  },
  rule_term_mente: {
    id: 'rex_mente',
    prompt: '¿Cuál es la ortografía correcta en portugués de "rápidamente"?',
    options: ['rápidamente', 'rapidamente', 'rápidamentez'],
    correctIndex: 1,
    explanation: 'En portugués, los adverbios en -mente pierden la tilde gráfica de la raíz: rápido → rapidamente.',
  },
  rule_term_oso: {
    id: 'rex_oso',
    prompt: 'Si quieres decir "celoso" en portugués brasileño cotidiano, ¿qué palabra debes usar?',
    options: ['zeloso', 'ciumento', 'sabroso'],
    correctIndex: 1,
    explanation: '"Zeloso" significa dedicado/cuidadoso; "celoso" se dice "ciumento".',
  },
  rule_term_agem: {
    id: 'rex_agem',
    prompt: 'Elige la concordancia correcta para "un mensaje importante":',
    options: ['um mensagem importante', 'uma mensagem importante', 'uns mensagem importante'],
    correctIndex: 1,
    explanation: 'Los sustantivos en "-agem" siempre son femeninos en portugués: "uma mensagem importante".',
  },
  rule_term_ble_sion: {
    id: 'rex_ble_sion',
    prompt: '¿Cuál es el plural correcto de "decisão" y "amável"?',
    options: ['decisãos / amáveis', 'decisões / amáveis', 'decisões / amávels'],
    correctIndex: 1,
    explanation: '"Decisão" cambia a "decisões", y los adjetivos en "-vel" hacen plural en "-veis": "amáveis".',
  },
  rule_cambio_it: {
    id: 'rex_it',
    prompt: 'Aplicando la evolución -ch- → -it-, ¿cómo se traduce "hoy por la noche"?',
    options: ['hoje à noche', 'hoje à noite', 'hoje à chuva'],
    correctIndex: 1,
    explanation: 'El grupo -ch- procedente de -ct- latino pasa a -it-: noche → noite, ocho → oito.',
  },
  rule_cambio_ch_ll: {
    id: 'rex_ch_ll',
    prompt: 'Siguiendo el cambio ll- → ch-, ¿qué significa "A rua está cheia por causa da chuva"?',
    options: [
      'La calle está seca por el sol.',
      'La calle está llena a causa de la lluvia.',
      'La llave cayó en el charco.',
    ],
    correctIndex: 1,
    explanation: '"Cheia" equivale a "llena" y "chuva" equivale a "lluvia".',
  },
  rule_cambio_lh_nh: {
    id: 'rex_lh_nh',
    prompt: '¿Cómo se escriben correctamente "ajo, hijo y vino" en portugués?',
    options: ['ajo, filo, viño', 'alho, filho, vinho', 'alo, fillo, vino'],
    correctIndex: 1,
    explanation: 'En portugués -li- pasa a "lh" (alho, filho) y la "ñ" se escribe "nh" (vinho).',
  },
  rule_cambio_f_diptongos: {
    id: 'rex_f_dip',
    prompt: 'Identifica la forma portuguesa correcta de "puerta, tierra y harina":',
    options: ['puerta, tierra, harina', 'porta, terra, farinha', 'puorta, terra, harinha'],
    correctIndex: 1,
    explanation: 'El portugués no diptonga "ue/ie" (porta, terra) y conserva la "f-" inicial latina (farinha).',
  },
  rule_contracciones: {
    id: 'rex_cont',
    prompt: 'Completa con la contracción obligatoria: "O copo está ___ mesa." (en la mesa)',
    options: ['em a', 'na', 'da'],
    correctIndex: 1,
    explanation: '"em + a" siempre se contrae en "na": O copo está na mesa.',
  },
  rule_contracciones_pronombres: {
    id: 'rex_cont_pron',
    prompt: '¿Qué significa "Não gostei disso, vou falar com o irmão dela"?',
    options: [
      'No me gustó eso, voy a hablar con el hermano de ella.',
      'No me gustó esto de él, voy a hablar con ella.',
      'No entiendo eso ni aquello.',
    ],
    correctIndex: 0,
    explanation: '"disso" = de + isso (de eso), y "dela" = de + ela (de ella).',
  },
  rule_contracciones_com_crase: {
    id: 'rex_com_crase',
    prompt: '¿Cuál frase está bien escrita con contracciones de "com" y crase?',
    options: [
      'Vou contigo à praia a oito.',
      'Você quer ir à praia comigo às oito?',
      'Você quer ir a praia comigo as oito?',
    ],
    correctIndex: 1,
    explanation: '"com + mim" = "comigo", "a + a praia" = "à praia", y las horas llevan crase: "às oito".',
  },
  rule_genero: {
    id: 'rex_gen',
    prompt: 'Elige la opción con el género correcto en portugués para "el viaje" y "la leche":',
    options: ['o viagem / a leite', 'a viagem / o leite', 'a viagem / a leite'],
    correctIndex: 1,
    explanation: 'Las palabras en -gem como "viagem" son femeninas (a viagem), y "leite" es masculino (o leite).',
  },
  rule_genero_dias_letras: {
    id: 'rex_dias_letras',
    prompt: '¿Cómo se dice correctamente "el lunes" y "el sábado" cuando ocurre una acción?',
    options: ['no segunda-feira / na sábado', 'na segunda-feira / no sábado', 'a segunda-feira / a sábado'],
    correctIndex: 1,
    explanation: 'De lunes a viernes son femeninos (na segunda-feira); sábado y domingo son masculinos (no sábado).',
  },
  rule_falsos_amigos: {
    id: 'rex_falso',
    prompt: 'Si un brasileño dice "Levei o carro na oficina", ¿a dónde llevó el coche?',
    options: ['A su despacho de trabajo', 'Al taller mecánico', 'A la farmacia'],
    correctIndex: 1,
    explanation: '"Oficina" significa taller; una oficina administrativa se dice "escritório".',
  },
  rule_falsos_mesa_ropa: {
    id: 'rex_falso_mesa',
    prompt: 'Si pides "um copo de água e uma salada de presunto", ¿qué te traerán?',
    options: [
      'Una copa con agua salada y pulpo',
      'Un vaso de agua y una ensalada con jamón',
      'Un florero y un caldo salado',
    ],
    correctIndex: 1,
    explanation: '"copo" = vaso, "salada" = ensalada y "presunto" = jamón.',
  },
  rule_falsos_tiempo_accion: {
    id: 'rex_falso_tiempo',
    prompt: 'Ves un letrero en la puerta de una tienda en Brasil que dice "PUXE". ¿Qué debes hacer?',
    options: ['Empujar la puerta hacia adentro', 'Jalar / tirar de la puerta hacia ti', 'Tocar el timbre'],
    correctIndex: 1,
    explanation: '"Puxar" significa jalar o tirar hacia uno mismo; empujar se dice "empurrar".',
  },
  rule_verbos_base: {
    id: 'rex_verb',
    prompt: '¿Qué significa la frase natural brasileña "Tem café na cozinha"?',
    options: ['Él tiene un café en la cocina', 'Hay café en la cocina', 'Toma café en la cocina'],
    correctIndex: 1,
    explanation: 'En el portugués brasileño cotidiano, "tem" (de ter) se usa como verbo existencial ("hay").',
  },
  rule_verbos_brasilenos: {
    id: 'rex_verb_br',
    prompt: '¿Qué significa "Eu acho que o banco fica perto e vou pegar um ônibus"?',
    options: [
      'Creo que el banco queda cerca y voy a tomar un autobús.',
      'Encontré el banco y voy a golpear el autobús.',
      'Me gusta el banco pero caminaré.',
    ],
    correctIndex: 0,
    explanation: '"Achar" = opinar/creer, "ficar" = estar ubicado/quedar, y "pegar" = tomar un transporte.',
  },
};

export const COMPARISON_RULES: ComparisonRule[] = RAW_COMPARISON_RULES.map((rule) => ({
  ...rule,
  exercise: rule.exercise ?? RULE_EXERCISES[rule.id],
}));
