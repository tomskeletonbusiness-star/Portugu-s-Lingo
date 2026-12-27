import { ReviewPoolItem } from './reviewEngine';
import { VisualIconKey } from '../types/learning';

const VERB_VISUAL_MAP: Record<string, VisualIconKey> = {
  ser: 'student',
  estar: 'location_pin',
  ter: 'briefcase',
  haver: 'compass_map',
  ir: 'tour_walk',
  vir: 'boarding',
  fazer: 'cooking_act',
  dizer: 'message',
  poder: 'pride',
  querer: 'heart',
  saber: 'book',
  conhecer: 'friends',
  falar: 'message',
  comer: 'eat_meal',
  beber: 'cup',
  tomar: 'coffee',
  comprar: 'shopping_bag',
  estudar: 'notebook',
  trabalhar: 'office',
  dormir: 'sleep',
  acordar: 'wake_up',
  por: 'table',
  dever: 'exam',
  precisar: 'medicine',
  achar: 'question_mark',
  ficar: 'hotel',
  pegar: 'bus',
  ver: 'eye',
  dar: 'hand',
  trazer: 'bag',
  pedir: 'receipt',
  ouvir: 'headphones',
  ler: 'book',
  escrever: 'pen',
  morar: 'living_room',
  gostar: 'heart',
  levar: 'suitcase',
  pagar: 'credit_card',
  chegar: 'airport',
  sair: 'door',
  voltar: 'always_loop',
  entender: 'connector_link',
  lembrar: 'calendar',
  esquecer: 'never_ban',
};

const GRAMMAR_VISUAL_MAP: Record<string, VisualIconKey> = {
  articulos: 'book',
  contracciones: 'connector_link',
  genero_numero: 'color_purple',
  ser_estar_ficar: 'location_pin',
  pronombres_personales: 'friends',
  voces_habla_brasil: 'message',
  presente_indicativo: 'clock',
  preterito_perfeito: 'calendar',
  preterito_imperfeito: 'night',
  futuro_imediato: 'boarding',
  negacion_preguntas: 'question_mark',
  posesivos: 'key',
  demostrativos: 'hand',
  preposiciones_clave: 'compass_map',
  gerundio_y_acciones: 'running',
  imperativo: 'bell_desk',
  comparativos: 'trophy',
  pronombres_y_conectores: 'connector_link',
  falsos_amigos_gramaticales: 'never_ban',
  expresiones_frecuentes: 'coffee',
  oraciones_complejas: 'dictionary',
  futuro_preterito: 'credit_card',
  presente_subjuntivo: 'heart',
  imperfeito_subjuntivo: 'vacation',
  futuro_subjuntivo: 'airport',
  infinitivo_pessoal: 'classroom',
  pronombres_objeto: 'spoon',
  voz_pasiva_participios: 'receipt',
  crase: 'beach',
  regencia_y_temporales: 'money',
};

const RULE_VISUAL_MAP: Record<string, VisualIconKey> = {
  term_cion: 'dictionary',
  term_dad: 'park',
  term_agem: 'ticket',
  term_vel_sao: 'laptop',
  camb_j_lh_nh: 'garlic',
  camb_f_sin_diptongo: 'knife',
  contr_em_de_por: 'office',
  contr_pro_comigo_crase: 'beach',
  gen_opuestos_a: 'salt',
  gen_dias_letras: 'calendar',
  fa_comida_bebida: 'cup',
  fa_ropa_tienda: 'sneakers',
  fa_tiempo_cuerpo: 'clock',
  fa_escritorio_viajes: 'suitcase',
  fa_acciones_cotidianas: 'wake_up',
  verb_ficar_pegar_achar: 'bus',
  verb_tirar_gostar_precisar: 'camera',
  verb_ter_haver: 'fridge',
  verb_ir_a_vs_para: 'airport',
  verb_futuro_subjuntivo: 'boarding',
};

const SENTENCE_OBJECT_VISUAL_MAP: Record<string, VisualIconKey> = {
  arroz: 'rice',
  feijao: 'beans',
  jantar: 'eat_meal',
  almoco: 'eat_meal',
  legumes: 'salad',
  cafe: 'coffee',
  pao: 'bread',
  agua: 'water',
  leite: 'milk',
  suco: 'juice',
  faca: 'knife',
  louca: 'wash_dishes',
  pratos: 'plate',
  frutas: 'apple',
  portugues: 'book',
  verbos: 'notebook',
  gramatica: 'dictionary',
  cha: 'tea',
  passagem: 'ticket',
  ajuda: 'heart',
  tempo: 'clock',
  dinheiro: 'money',
  remedio: 'medicine',
  musica: 'music_note',
};

const SENTENCE_DRILL_VISUAL_MAP: Record<string, VisualIconKey> = {
  sd_1: 'office',
  sd_2: 'bakery',
  sd_3: 'coffee',
  sd_4: 'book',
  sd_5: 'night',
  sd_6: 'airport',
  sd_7: 'pharmacy',
  sd_8: 'credit_card',
  sd_9: 'milk',
  sd_10: 'beach',
  sd_11: 'cup',
  sd_12: 'bus',
};

export function getVerbVisualKey(verbId: string): VisualIconKey {
  return VERB_VISUAL_MAP[verbId] ?? 'book';
}

export function getGrammarVisualKey(topicId: string): VisualIconKey {
  return GRAMMAR_VISUAL_MAP[topicId] ?? 'book';
}

export function getRuleVisualKey(ruleId: string): VisualIconKey {
  return RULE_VISUAL_MAP[ruleId] ?? 'connector_link';
}

export function getSentenceObjectVisualKey(objectId: string, verbId?: string): VisualIconKey {
  if (SENTENCE_OBJECT_VISUAL_MAP[objectId]) {
    return SENTENCE_OBJECT_VISUAL_MAP[objectId];
  }
  if (verbId) return getVerbVisualKey(verbId);
  return 'message';
}

export function getSentenceDrillVisualKey(drillId: string): VisualIconKey {
  return SENTENCE_DRILL_VISUAL_MAP[drillId] ?? 'message';
}

export function getExpressionVisualKey(situation: string, id: string): VisualIconKey {
  const s = `${situation} ${id}`.toLowerCase();
  if (s.includes('salud') || s.includes('emergen')) return 'hospital';
  if (s.includes('transporte') || s.includes('direc')) return 'bus';
  if (s.includes('compra') || s.includes('tienda') || s.includes('pago')) return 'credit_card';
  if (s.includes('restaur') || s.includes('comida') || s.includes('café')) return 'coffee';
  if (s.includes('trabajo')) return 'office';
  if (s.includes('clima') || s.includes('hora')) return 'clock';
  if (s.includes('compren') || s.includes('pregunta')) return 'question_mark';
  return 'message';
}

export function getReviewItemVisualKey(item: ReviewPoolItem): VisualIconKey {
  if (item.vocabItem?.visualKey) return item.vocabItem.visualKey;
  if (item.id.startsWith('rev_verb_')) {
    return getVerbVisualKey(item.id.replace('rev_verb_', ''));
  }
  if (item.id.startsWith('rev_gram_')) {
    return getGrammarVisualKey(item.id.replace('rev_gram_', ''));
  }
  if (item.id.startsWith('rev_rule_')) {
    return getRuleVisualKey(item.id.replace('rev_rule_', ''));
  }
  if (item.id.startsWith('rev_exp_')) {
    return getExpressionVisualKey(item.detail, item.id);
  }
  return 'book';
}
