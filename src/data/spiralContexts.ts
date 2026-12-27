import { CefrLevel, VocabItem } from '../types/learning';

export interface SpiralContextTier {
  tier: 1 | 2 | 3 | 4;
  cefrLevel: CefrLevel;
  label: string;
  pt: string;
  es: string;
  blankPt: string;
  answer: string;
  grammarNote: string;
}

/**
 * Handcrafted multi-stage contextual sentence progressions for core Brazilian
 * Portuguese vocabulary. Mirrors real spaced recycling (e.g., abacaxi first
 * appears simply, then in preferences like "Eu gosto do suco de abacaxi",
 * then in descriptions like "O abacaxi é muito saudável e tem cor amarela
 * alaranjada", and finally in advanced subjunctive/argumentative sentences).
 */
export const HANDCRAFTED_SPIRAL_CONTEXTS: Record<string, SpiralContextTier[]> = {
  abacaxi: [
    {
      tier: 1,
      cefrLevel: 'A1',
      label: 'Presentación básica',
      pt: 'Esse abacaxi está bem doce.',
      es: 'Esa piña está bien dulce.',
      blankPt: 'Esse ____ está bem doce.',
      answer: 'abacaxi',
      grammarNote: 'En portugués "abacaxi" es masculino ("o abacaxi") y la "x" suena /ʃ/ (a-ba-ca-SHÍ).',
    },
    {
      tier: 2,
      cefrLevel: 'A2',
      label: 'Preferencia cotidiana',
      pt: 'Eu gosto muito do suco de abacaxi gelado.',
      es: 'Me gusta mucho el jugo de piña frío.',
      blankPt: 'Eu gosto muito do suco de ____ gelado.',
      answer: 'abacaxi',
      grammarNote: '"Gostar de" siempre exige la preposición "de" (de + o = do).',
    },
    {
      tier: 3,
      cefrLevel: 'B1',
      label: 'Descripción y salud',
      pt: 'O abacaxi é muito saudável e tem cor amarela alaranjada.',
      es: 'La piña es muy saludable y tiene color amarillo anaranjado.',
      blankPt: 'O ____ é muito saudável e tem cor amarela alaranjada.',
      answer: 'abacaxi',
      grammarNote: 'Recuerda: "a cor" es femenino en portugués ("cor amarela").',
    },
    {
      tier: 4,
      cefrLevel: 'B2',
      label: 'Uso condicional avanzado',
      pt: 'Se você comprar abacaxi maduro na feira, vai economizar e aproveitar melhor o sabor.',
      es: 'Si compras piña madura en el mercado, vas a ahorrar y disfrutar mejor el sabor.',
      blankPt: 'Se você comprar ____ maduro na feira, vai economizar e aproveitar melhor o sabor.',
      answer: 'abacaxi',
      grammarNote: 'Tras "se" mirando al futuro se usa futuro do subjuntivo ("se você comprar").',
    },
  ],
  faca: [
    {
      tier: 1,
      cefrLevel: 'A1',
      label: 'Presentación básica',
      pt: 'Preciso de uma faca afiada para cortar a cebola.',
      es: 'Necesito un cuchillo afilado para cortar la cebolla.',
      blankPt: 'Preciso de uma ____ afiada para cortar a cebola.',
      answer: 'faca',
      grammarNote: '"Faca" es femenino ("a faca") a diferencia del español "el cuchillo".',
    },
    {
      tier: 2,
      cefrLevel: 'A2',
      label: 'Acción cotidiana',
      pt: 'Ontem eu comprei uma faca nova para cozinhar melhor.',
      es: 'Ayer compré un cuchillo nuevo para cocinar mejor.',
      blankPt: 'Ontem eu comprei uma ____ nova para cozinhar melhor.',
      answer: 'faca',
      grammarNote: 'Pretérito perfeito: "comprei" (compré) + concordancia femenina ("nova").',
    },
    {
      tier: 3,
      cefrLevel: 'B1',
      label: 'Consejo en cocina',
      pt: 'Quando você usar a faca, segure sempre pelo cabo com cuidado.',
      es: 'Cuando uses el cuchillo, sosténlo siempre por el mango con cuidado.',
      blankPt: 'Quando você usar a ____, segure sempre pelo cabo com cuidado.',
      answer: 'faca',
      grammarNote: 'Tras "quando" en sentido futuro siempre aparece el futuro do subjuntivo ("usar").',
    },
    {
      tier: 4,
      cefrLevel: 'B2',
      label: 'Expresión más compleja',
      pt: 'Embora aquela faca pareça simples, ela dura muitos anos se for bem cuidada.',
      es: 'Aunque aquel cuchillo parezca simple, dura muchos años si se cuida bien.',
      blankPt: 'Embora aquela ____ pareça simples, ela dura muitos anos se for bem cuidada.',
      answer: 'faca',
      grammarNote: '"Embora" exige siempre presente del subjuntivo ("pareça").',
    },
  ],
  copo: [
    {
      tier: 1,
      cefrLevel: 'A1',
      label: 'Presentación básica',
      pt: 'Você quer um copo de água gelada?',
      es: '¿Quieres un vaso de agua fría?',
      blankPt: 'Você quer um ____ de água gelada?',
      answer: 'copo',
      grammarNote: 'Falso amigo clave: "copo" es vaso; "vaso" en portugués suele ser florero o inodoro.',
    },
    {
      tier: 2,
      cefrLevel: 'A2',
      label: 'Preferencia y rutina',
      pt: 'Eu tomo dois copos de suco de abacaxi todo café da manhã.',
      es: 'Tomo dos vasos de jugo de piña en cada desayuno.',
      blankPt: 'Eu tomo dois ____ de suco de abacaxi todo café da manhã.',
      answer: 'copos',
      grammarNote: 'Plural regular con -s: "dois copos" y reciclaje de "suco de abacaxi".',
    },
    {
      tier: 3,
      cefrLevel: 'B2',
      label: 'Precisión en registro',
      pt: 'Antes de sairmos, deixei o copo limpo ao lado da cafeteira.',
      es: 'Antes de que saliéramos, dejé el vaso limpio al lado de la cafetera.',
      blankPt: 'Antes de sairmos, deixei o ____ limpo ao lado da cafeteira.',
      answer: 'copo',
      grammarNote: '"Antes de sairmos" usa infinitivo pessoal conjugado para "nós".',
    },
  ],
  arroz: [
    {
      tier: 1,
      cefrLevel: 'A1',
      label: 'Presentación básica',
      pt: 'No Brasil, comemos arroz e feijão quase todos os dias.',
      es: 'En Brasil comemos arroz y frijoles casi todos los días.',
      blankPt: 'No Brasil, comemos ____ e feijão quase todos os dias.',
      answer: 'arroz',
      grammarNote: 'La doble "rr" en portugués brasileño suena aspirada suave, parecida a una "j" leve.',
    },
    {
      tier: 2,
      cefrLevel: 'A2',
      label: 'Rutina en pasado',
      pt: 'Ontem minha mãe preparou arroz com alho bem cheiroso.',
      es: 'Ayer mi mamá preparó arroz con ajo muy aromático.',
      blankPt: 'Ontem minha mãe preparou ____ com alho bem cheiroso.',
      answer: 'arroz',
      grammarNote: 'Combina vocabularios previos de cocina y familia en pasado.',
    },
    {
      tier: 3,
      cefrLevel: 'B1',
      label: 'Opinión y cultura',
      pt: 'É raro encontrar um almoço caseiro brasileiro sem arroz e salada fresca.',
      es: 'Es raro encontrar un almuerzo casero brasileño sin arroz y ensalada fresca.',
      blankPt: 'É raro encontrar um almoço caseiro brasileiro sem ____ e salada fresca.',
      answer: 'arroz',
      grammarNote: 'Pronunciación de "salada" y contraste cultural del almuerzo brasileño.',
    },
  ],
  feijão: [
    {
      tier: 1,
      cefrLevel: 'A1',
      label: 'Presentación básica',
      pt: 'O feijão está bem temperado com alho.',
      es: 'Los frijoles están bien condimentados con ajo.',
      blankPt: 'O ____ está bem temperado com alho.',
      answer: 'feijão',
      grammarNote: 'Sustantivo singular en Brasil para hablar del plato cotidiano (plural: feijões).',
    },
    {
      tier: 2,
      cefrLevel: 'A2',
      label: 'Receta cotidiana',
      pt: 'Gosto de colocar folha de louro quando cozinho feijão na panela de pressão.',
      es: 'Me gusta poner hoja de laurel cuando cocino frijoles en la olla a presión.',
      blankPt: 'Gosto de colocar folha de louro quando cozinho ____ na panela de pressão.',
      answer: 'feijão',
      grammarNote: 'Recicla "gosto de" y "panela" en una acción de cocina real.',
    },
    {
      tier: 3,
      cefrLevel: 'B2',
      label: 'Modismo cultural brasileño',
      pt: 'Fazer o arroz com feijão bem feito resolve metade dos problemas do dia.',
      es: 'Hacer lo básico bien resuelto soluciona la mitad de los problemas del día.',
      blankPt: 'Fazer o arroz com ____ bem feito resolve metade dos problemas do dia.',
      answer: 'feijão',
      grammarNote: 'Expresión idiomática brasileña: "arroz com feijão" = lo esencial y confiable.',
    },
  ],
  cebola: [
    {
      tier: 1,
      cefrLevel: 'A1',
      label: 'Presentación básica',
      pt: 'Sempre choro quando preciso cortar a cebola.',
      es: 'Siempre lloro cuando tengo que cortar la cebolla.',
      blankPt: 'Sempre choro quando preciso cortar a ____.',
      answer: 'cebola',
      grammarNote: 'En Brasil "preciso + infinitivo" expresa "necesito / tengo que".',
    },
    {
      tier: 2,
      cefrLevel: 'A2',
      label: 'Descripción en cocina',
      pt: 'A cebola refogada deixa a comida com um cheiro incrível.',
      es: 'La cebolla sofrita deja la comida con un aroma increíble.',
      blankPt: 'A ____ refogada deixa a comida com um cheiro incrível.',
      answer: 'cebola',
      grammarNote: '"Cheiro" = olor/aroma en portugués; "incrível" equivale a "increíble".',
    },
    {
      tier: 3,
      cefrLevel: 'B1',
      label: 'Condicional cotidiano',
      pt: 'Se você deixar a cebola na geladeira antes, vai arder menos os olhos.',
      es: 'Si dejas la cebolla en la nevera antes, te van a arder menos los ojos.',
      blankPt: 'Se você deixar a ____ na geladeira antes, vai arder menos os olhos.',
      answer: 'cebola',
      grammarNote: 'Recicla "geladeira" (Unidad 1) y "olhos" (Unidad 2) con futuro do subjuntivo.',
    },
  ],
  maçã: [
    {
      tier: 1,
      cefrLevel: 'A1',
      label: 'Presentación básica',
      pt: 'Eu como uma maçã vermelha à tarde.',
      es: 'Yo como una manzana roja por la tarde.',
      blankPt: 'Eu como uma ____ vermelha à tarde.',
      answer: 'maçã',
      grammarNote: 'Atención a la nasal final "-ã" y la crase fija en "à tarde".',
    },
    {
      tier: 2,
      cefrLevel: 'A2',
      label: 'Preferencia y color',
      pt: 'Prefiro a maçã verde porque ela é mais ácida e refrescante.',
      es: 'Prefiero la manzana verde porque es más ácida y refrescante.',
      blankPt: 'Prefiro a ____ verde porque ela é mais ácida e refrescante.',
      answer: 'maçã',
      grammarNote: 'Conector causal "porque" sin tilde y comparativo "mais...".',
    },
    {
      tier: 3,
      cefrLevel: 'B1',
      label: 'Hábito saludable',
      pt: 'Levar uma maçã na mochila evita comer doces no trabalho.',
      es: 'Llevar una manzana en la mochila evita comer dulces en el trabajo.',
      blankPt: 'Levar uma ____ na mochila evita comer doces no trabalho.',
      answer: 'maçã',
      grammarNote: 'Usa "na" (em + a) y "no" (em + o) en un solo ejemplo.',
    },
  ],
  café: [
    {
      tier: 1,
      cefrLevel: 'A1',
      label: 'Presentación básica',
      pt: 'Eu tomo café preto sem açúcar de manhã.',
      es: 'Tomo café negro sin azúcar por la mañana.',
      blankPt: 'Eu tomo ____ preto sem açúcar de manhã.',
      answer: 'café',
      grammarNote: '"Café preto" = café solo/negro; "açúcar" es masculino ("o açúcar").',
    },
    {
      tier: 2,
      cefrLevel: 'A2',
      label: 'Socialización en Brasil',
      pt: 'No Brasil, oferecer um café é uma forma carinhosa de receber visitas.',
      es: 'En Brasil, ofrecer un café es una forma cariñosa de recibir visitas.',
      blankPt: 'No Brasil, oferecer um ____ é uma forma carinhosa de receber visitas.',
      answer: 'café',
      grammarNote: 'Sustantivo infinitivo como sujeto: "oferecer um café é...".',
    },
    {
      tier: 3,
      cefrLevel: 'B2',
      label: 'Registro formal y subjuntivo',
      pt: 'Caso queira um café recém-passado, avise à recepção antes da reunião.',
      es: 'En caso de que quiera un café recién hecho, avise a recepción antes de la reunión.',
      blankPt: 'Caso queira um ____ recém-passado, avise à recepção antes da reunião.',
      answer: 'café',
      grammarNote: '"Caso" exige presente del subjuntivo ("queira") y "avisar" + "à recepção".',
    },
  ],
  pão: [
    {
      tier: 1,
      cefrLevel: 'A1',
      label: 'Presentación básica',
      pt: 'Comprei pão quente na padaria da esquina.',
      es: 'Compré pan caliente en la panadería de la esquina.',
      blankPt: 'Comprei ____ quente na padaria da esquina.',
      answer: 'pão',
      grammarNote: 'Plural irregular importante: "um pão → dois pães".',
    },
    {
      tier: 2,
      cefrLevel: 'A2',
      label: 'Preferencia y desayuno',
      pt: 'Adoro pão na chapa com manteiga derretida e café com leite.',
      es: 'Me encanta el pan a la plancha con mantequilla derretida y café con leche.',
      blankPt: 'Adoro ____ na chapa com manteiga derretida e café com leite.',
      answer: 'pão',
      grammarNote: 'Clásico del desayuno brasileño de padaria: "pão na chapa".',
    },
    {
      tier: 3,
      cefrLevel: 'B1',
      label: 'Comparación y gusto',
      pt: 'O pão de queijo mineiro fica ainda mais gostoso quando sai do forno.',
      es: 'El pan de queso de Minas queda aún más rico cuando sale del horno.',
      blankPt: 'O ____ de queijo mineiro fica ainda mais gostoso quando sai do forno.',
      answer: 'pão',
      grammarNote: 'Recicla "forno" (Cocina) y "queijo" (Alimentos) en cultura regional.',
    },
  ],
  suco: [
    {
      tier: 1,
      cefrLevel: 'A1',
      label: 'Presentación básica',
      pt: 'Prefiro suco natural de laranja ou de abacaxi.',
      es: 'Prefiero jugo natural de naranja o de piña.',
      blankPt: 'Prefiro ____ natural de laranja ou de abacaxi.',
      answer: 'suco',
      grammarNote: 'En Brasil es "suco" (no "jugo" ni "sumo").',
    },
    {
      tier: 2,
      cefrLevel: 'A2',
      label: 'Conversación en restaurante',
      pt: 'O garçom trouxe um suco de abacaxi com hortelã bem refrescante.',
      es: 'El mesero trajo un jugo de piña con menta muy refrescante.',
      blankPt: 'O garçom trouxe um ____ de abacaxi com hortelã bem refrescante.',
      answer: 'suco',
      grammarNote: 'Irregular clave en pasado: "trazer → trouxe" (trajo).',
    },
    {
      tier: 3,
      cefrLevel: 'B2',
      label: 'Recomendación avanzada',
      pt: 'É recomendável que o suco seja consumido logo após o preparo para preservar as vitaminas.',
      es: 'Es recomendable que el jugo se consuma justo después de prepararlo para preservar las vitaminas.',
      blankPt: 'É recomendável que o ____ seja consumido logo após o preparo para preservar as vitaminas.',
      answer: 'suco',
      grammarNote: 'Voz pasiva + presente del subjuntivo: "seja consumido".',
    },
  ],
  água: [
    {
      tier: 1,
      cefrLevel: 'A1',
      label: 'Presentación básica',
      pt: 'A água está bem gelada hoje.',
      es: 'El agua está bien fría hoy.',
      blankPt: 'A ____ está bem gelada hoje.',
      answer: 'água',
      grammarNote: 'Siempre artículo femenino en portugués: "a água" (nunca "o água").',
    },
    {
      tier: 2,
      cefrLevel: 'A2',
      label: 'Hábito y salud',
      pt: 'Beber bastante água ajuda a manter o corpo saudável durante o calor.',
      es: 'Beber bastante agua ayuda a mantener el cuerpo saludable durante el calor.',
      blankPt: 'Beber bastante ____ ajuda a manter o corpo saudável durante o calor.',
      answer: 'água',
      grammarNote: 'Recicla "corpo" (Unidad 2) y la estructura "ajudar a + infinitivo".',
    },
    {
      tier: 3,
      cefrLevel: 'B2',
      label: 'Conciencia ambiental',
      pt: 'Por mais que a cidade cresça, precisamos preservar as fontes de água limpa.',
      es: 'Por más que la ciudad crezca, necesitamos preservar las fuentes de agua limpia.',
      blankPt: 'Por mais que a cidade cresça, precisamos preservar as fontes de ____ limpa.',
      answer: 'água',
      grammarNote: '"Por mais que" + presente del subjuntivo ("cresça").',
    },
  ],
  metrô: [
    {
      tier: 1,
      cefrLevel: 'A1',
      label: 'Presentación básica',
      pt: 'Onde fica a estação de metrô mais próxima?',
      es: '¿Dónde queda la estación de metro más cercana?',
      blankPt: 'Onde fica a estação de ____ mais próxima?',
      answer: 'metrô',
      grammarNote: 'Siempre lleva tilde circunfleja (metrô) porque la "o" final es cerrada tónica.',
    },
    {
      tier: 2,
      cefrLevel: 'A2',
      label: 'Comparación urbana',
      pt: 'O metrô costuma ser mais rápido do que o ônibus na hora do rush.',
      es: 'El metro suele ser más rápido que el autobús en hora pico.',
      blankPt: 'O ____ costuma ser mais rápido do que o ônibus na hora do rush.',
      answer: 'metrô',
      grammarNote: 'Comparativo completo: "mais rápido do que...".',
    },
    {
      tier: 3,
      cefrLevel: 'B2',
      label: 'Hipótesis avanzada',
      pt: 'Se eu tivesse saído dez minutos antes, teria pegado o metrô sem fila.',
      es: 'Si hubiera salido diez minutos antes, habría tomado el metro sin fila.',
      blankPt: 'Se eu tivesse saído dez minutos antes, teria pegado o ____ sem fila.',
      answer: 'metrô',
      grammarNote: 'Condicional irreal en pasado: pretérito imperfeito do subjuntivo + futuro do pretérito.',
    },
  ],
  ônibus: [
    {
      tier: 1,
      cefrLevel: 'A1',
      label: 'Presentación básica',
      pt: 'O ônibus chega em cinco minutos no ponto.',
      es: 'El autobús llega en cinco minutos a la parada.',
      blankPt: 'O ____ chega em cinco minutos no ponto.',
      answer: 'ônibus',
      grammarNote: 'Invariable en plural: "o ônibus / os ônibus".',
    },
    {
      tier: 2,
      cefrLevel: 'B1',
      label: 'Rutina urbana',
      pt: 'Quando o trânsito piora, prefiro esperar o próximo ônibus a ir correndo.',
      es: 'Cuando el tráfico empeora, prefiero esperar el próximo autobús a ir corriendo.',
      blankPt: 'Quando o trânsito piora, prefiro esperar o próximo ____ a ir correndo.',
      answer: 'ônibus',
      grammarNote: 'Regencia formal de "preferir": "preferir X a Y".',
    },
  ],
  trabalho: [
    {
      tier: 1,
      cefrLevel: 'A2',
      label: 'Presentación cotidiana',
      pt: 'Eu começo no trabalho às oito da manhã.',
      es: 'Empiezo en el trabajo a las ocho de la mañana.',
      blankPt: 'Eu começo no ____ às oito da manhã.',
      answer: 'trabalho',
      grammarNote: 'Horas exactas siempre llevan crase ("às oito").',
    },
    {
      tier: 2,
      cefrLevel: 'B2',
      label: 'Argumentación laboral',
      pt: 'Para que o trabalho em equipe funcione bem, é essencial ouvir todos os colegas.',
      es: 'Para que el trabajo en equipo funcione bien, es esencial escuchar a todos los compañeros.',
      blankPt: 'Para que o ____ em equipe funcione bem, é essencial ouvir todos os colegas.',
      answer: 'trabalho',
      grammarNote: '"Para que" dispara siempre el presente del subjuntivo ("funcione").',
    },
  ],
  saúde: [
    {
      tier: 1,
      cefrLevel: 'A2',
      label: 'Presentación cotidiana',
      pt: 'Cuidar da saúde é mais importante do que correr o tempo todo.',
      es: 'Cuidar la salud es más importante que correr todo el tiempo.',
      blankPt: 'Cuidar da ____ é mais importante do que correr o tempo todo.',
      answer: 'saúde',
      grammarNote: '"Cuidar de" siempre pide "de" (de + a = da).',
    },
    {
      tier: 2,
      cefrLevel: 'B2',
      label: 'Estilo formal Celpe-Bras',
      pt: 'Investir em alimentação com frutas como o abacaxi fortalece a saúde a longo prazo.',
      es: 'Invertir en alimentación con frutas como la piña fortalece la salud a largo plazo.',
      blankPt: 'Investir em alimentação com frutas como o abacaxi fortalece a ____ a longo prazo.',
      answer: 'saúde',
      grammarNote: 'Recicla "abacaxi" (A1) dentro de un enunciado expositivo de nivel B2.',
    },
  ],
  dinheiro: [
    {
      tier: 1,
      cefrLevel: 'A1',
      label: 'Presentación básica',
      pt: 'Não tenho dinheiro trocado, posso pagar com Pix?',
      es: 'No tengo cambio, ¿puedo pagar con Pix?',
      blankPt: 'Não tenho ____ trocado, posso pagar com Pix?',
      answer: 'dinheiro',
      grammarNote: 'En Brasil el pago instantáneo cotidiano se llama "Pix".',
    },
    {
      tier: 2,
      cefrLevel: 'B2',
      label: 'Educación financiera',
      pt: 'Se nós economizarmos um pouco de dinheiro todo mês, poderemos viajar com tranquilidade.',
      es: 'Si ahorramos un poco de dinero cada mes, podremos viajar con tranquilidad.',
      blankPt: 'Se nós economizarmos um pouco de ____ todo mês, poderemos viajar com tranquilidade.',
      answer: 'dinheiro',
      grammarNote: 'Futuro do subjuntivo en 1.ª plural: "se nós economizarmos".',
    },
  ],
  feliz: [
    {
      tier: 1,
      cefrLevel: 'A1',
      label: 'Presentación básica',
      pt: 'Estou muito feliz com o meu progresso em português.',
      es: 'Estoy muy feliz con mi progreso en portugués.',
      blankPt: 'Estou muito ____ com o meu progresso em português.',
      answer: 'feliz',
      grammarNote: 'En Brasil es natural usar artículo antes de posesivos: "o meu progresso".',
    },
    {
      tier: 2,
      cefrLevel: 'C1',
      label: 'Matiz expresivo avanzado',
      pt: 'Fico genuinamente feliz por você ter alcançado tanta segurança ao conversar.',
      es: 'Me alegra genuinamente que hayas alcanzado tanta seguridad al conversar.',
      blankPt: 'Fico genuinamente ____ por você ter alcançado tanta segurança ao conversar.',
      answer: 'feliz',
      grammarNote: 'Infinitivo pessoal compuesto ("por você ter alcançado") propio de registro C1.',
    },
  ],
};

function normalizeWordKey(pt: string): string {
  return pt.trim().toLowerCase();
}

function escapeRegExp(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Resolves the appropriate multi-stage spiral context sentence for ANY vocabulary
 * word (all 376+ items), preferring handcrafted documented progressions and
 * falling back to natural Brazilian Portuguese contextual frames by part of speech.
 */
export function getSpiralContextsForWord(word: VocabItem): SpiralContextTier[] {
  const key = normalizeWordKey(word.pt);
  const custom = HANDCRAFTED_SPIRAL_CONTEXTS[key];
  if (custom && custom.length > 0) return custom;

  const art = word.article ? `${word.article} ` : '';
  const lowerPt = word.pt.toLowerCase();
  const baseBlank = word.examplePt.replace(
    new RegExp(`\\b${escapeRegExp(word.pt)}\\b`, 'i'),
    '____'
  );
  const hasBlank = baseBlank.includes('____');

  const tiers: SpiralContextTier[] = [
    {
      tier: 1,
      cefrLevel: 'A1',
      label: 'Presentación en contexto',
      pt: word.examplePt,
      es: word.exampleEs,
      blankPt: hasBlank ? baseBlank : `Completa: ${art}____ (${word.es})`,
      answer: lowerPt,
      grammarNote: word.note ?? word.pronunciationTip,
    },
  ];

  if (word.partOfSpeech === 'sustantivo') {
    const isFem = word.gender === 'femenino';
    tiers.push({
      tier: 2,
      cefrLevel: 'A2',
      label: 'Preferencia y uso diario',
      pt: `Eu gosto muito de usar ou ter ${word.article === 'a' ? 'a' : 'o'} ${lowerPt} no meu dia a dia.`,
      es: `Me gusta mucho usar o tener ${isFem ? 'la' : 'el'} ${word.es} en mi día a día.`,
      blankPt: `Eu gosto muito de ${word.article === 'a' ? 'a' : 'o'} ____ no meu dia a dia.`,
      answer: lowerPt,
      grammarNote: `"Gostar de" + artículo definido (${word.article ?? 'o/a'}) refuerza el género en portugués.`,
    });
    tiers.push({
      tier: 3,
      cefrLevel: 'B1',
      label: 'Descripción ampliada',
      pt: `${word.article ? `${word.article[0].toUpperCase()}${word.article.slice(1)} ` : ''}${lowerPt} é ${isFem ? 'conhecida e muito útil' : 'conhecido e muito útil'} quando falamos de ${word.subsection.toLowerCase()}.`,
      es: `${isFem ? 'La' : 'El'} ${word.es} es ${isFem ? 'conocida y muy útil' : 'conocido y muy útil'} cuando hablamos de ${word.subsection.toLowerCase()}.`,
      blankPt: `${word.article ? `${word.article[0].toUpperCase()}${word.article.slice(1)} ` : ''}____ é ${isFem ? 'conhecida e muito útil' : 'conhecido e muito útil'} em ${word.subsection.toLowerCase()}.`,
      answer: lowerPt,
      grammarNote: `Concordancia de género en portugués: ${word.gender}${word.plural ? ` · plural: ${word.plural}` : ''}.`,
    });
    tiers.push({
      tier: 4,
      cefrLevel: 'B2',
      label: 'Opinión y subjuntivo',
      pt: `Se você precisar falar sobre ${art}${lowerPt}, lembre-se da pronúncia: ${word.pronunciationTip}.`,
      es: `Si necesitas hablar sobre ${isFem ? 'la' : 'el'} ${word.es}, recuerda la pronunciación natural.`,
      blankPt: `Se você precisar falar sobre ${art}____, lembre-se do gênero (${word.gender}).`,
      answer: lowerPt,
      grammarNote: 'Futuro do subjuntivo ("se você precisar") + verbo pronominal "lembrar-se de".',
    });
  } else if (word.partOfSpeech === 'verbo') {
    tiers.push({
      tier: 2,
      cefrLevel: 'A2',
      label: 'Futuro cotidiano',
      pt: `Amanhã eu vou ${lowerPt} com mais calma e atenção.`,
      es: `Mañana voy a ${word.es} con más calma y atención.`,
      blankPt: `Amanhã eu vou ____ com mais calma e atenção.`,
      answer: lowerPt,
      grammarNote: 'Futuro brasileño inmediato: "vou + infinitivo" sin preposición "a" en medio.',
    });
    tiers.push({
      tier: 3,
      cefrLevel: 'B2',
      label: 'Subjuntivo en contexto',
      pt: `Quando você decidir ${lowerPt}, tudo vai ficar mais natural na conversa.`,
      es: `Cuando decidas ${word.es}, todo se volverá más natural en la conversación.`,
      blankPt: `Quando você decidir ____, tudo vai ficar mais natural na conversa.`,
      answer: lowerPt,
      grammarNote: 'Estructura "quando + futuro do subjuntivo" muy frecuente en Brasil.',
    });
  } else {
    tiers.push({
      tier: 2,
      cefrLevel: 'A2',
      label: 'Uso natural en frase',
      pt: `Na conversa diária, "${lowerPt}" aparece bastante: ${word.examplePt}`,
      es: `En la conversación diaria, "${word.es}" aparece mucho: ${word.exampleEs}`,
      blankPt: hasBlank ? baseBlank : `¿Cómo se dice "${word.es}" en portugués? ____`,
      answer: lowerPt,
      grammarNote: word.note ?? word.pronunciationTip,
    });
  }

  return tiers;
}
