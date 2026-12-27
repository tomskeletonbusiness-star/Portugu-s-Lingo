import { ThematicCategory, VisualIconKey, VocabItem } from '../types/learning';
import { CATEGORIES_PART_1 } from './categoriesPart1';
import { CATEGORIES_PART_2 } from './categoriesPart2';
import { CATEGORIES_PART_3 } from './categoriesPart3';
import { CATEGORIES_PART_4 } from './categoriesPart4';
import { CATEGORIES_PART_5 } from './categoriesPart5';
import { CATEGORIES_PART_6 } from './categoriesPart6';

const VISUAL_KEY_MAP: Record<string, VisualIconKey> = {
  cocina_ut_1: 'knife',
  cocina_ut_2: 'spoon',
  cocina_ut_3: 'fork',
  cocina_ut_4: 'plate',
  cocina_ut_5: 'cup',
  cocina_ut_6: 'pot',
  cocina_ut_7: 'pan',
  cocina_el_1: 'fridge',
  cocina_el_2: 'stove',
  cocina_el_3: 'oven',
  cocina_el_4: 'blender',
  cocina_el_5: 'microwave',
  cocina_al_1: 'rice',
  cocina_al_2: 'beans',
  cocina_al_3: 'meat',
  cocina_al_4: 'chicken',
  cocina_al_5: 'egg',
  cocina_al_6: 'onion',
  cocina_al_7: 'garlic',
  cocina_vb_1: 'cooking_act',
  cocina_vb_2: 'chop_cut',
  cocina_vb_3: 'pan',
  cocina_vb_4: 'oven',
  cocina_vb_5: 'boil_pot',
  cocina_vb_6: 'mix_bowl',
  cocina_vb_7: 'salt',
  cocina_vb_8: 'wash_dishes',
  cocina_vb_9: 'eat_meal',
  cocina_vb_10: 'cup',
  cocina_ex_1: 'wash_dishes',
  cocina_ex_2: 'cooking_act',
  cocina_ex_3: 'onion',
  cocina_ex_4: 'boil_pot',
  cocina_or_1: 'cooking_act',
  cocina_or_2: 'eat_meal',
  cocina_or_3: 'knife',
  cocina_or_4: 'wash_dishes',
  cuerpo_cb_1: 'head',
  cuerpo_cb_2: 'eye',
  cuerpo_cb_3: 'nose',
  cuerpo_cb_4: 'mouth',
  cuerpo_cb_5: 'ear',
  cuerpo_ex_1: 'hand',
  cuerpo_ex_2: 'arm',
  cuerpo_ex_3: 'leg',
  cuerpo_ex_4: 'foot',
  cuerpo_ex_5: 'back',
  alimentos_cf_1: 'bread',
  alimentos_cf_2: 'cheese',
  alimentos_cf_3: 'apple',
  alimentos_cf_4: 'pineapple',
  alimentos_bd_1: 'milk',
  alimentos_bd_2: 'juice',
  alimentos_bd_3: 'coffee',
  alimentos_bd_4: 'plate',
  casa_hb_1: 'living_room',
  casa_hb_2: 'bedroom_space',
  casa_hb_3: 'bathroom_space',
  casa_hb_4: 'balcony',
  casa_mb_1: 'bed',
  casa_mb_2: 'window',
  casa_mb_3: 'door',
  casa_mb_4: 'key',
  bano_ob_1: 'soap',
  bano_ob_2: 'towel',
  bano_ob_3: 'toothbrush',
  bano_ob_4: 'shower',
  ropa_pr_1: 'shirt',
  ropa_pr_2: 'tshirt',
  ropa_pr_3: 'pants',
  ropa_pr_4: 'shoe',
  ropa_pr_5: 'glasses',
  familia_nf_1: 'mother',
  familia_nf_2: 'father',
  familia_nf_3: 'brother',
  familia_nf_4: 'sister',
  familia_nf_5: 'grandparents',
  relaciones_vt_1: 'friends',
  relaciones_vt_2: 'couple',
  relaciones_vt_3: 'neighbor',
  relaciones_vt_4: 'heart',
  transporte_mt_1: 'bus',
  transporte_mt_2: 'metro',
  transporte_mt_3: 'car',
  transporte_mt_4: 'bus_stop',
  ciudad_eu_1: 'street',
  ciudad_eu_2: 'corner',
  ciudad_eu_3: 'bakery',
  ciudad_eu_4: 'pharmacy',
  naturaleza_en_1: 'beach',
  naturaleza_en_2: 'tree',
  naturaleza_en_3: 'river',
  naturaleza_en_4: 'rain',
  animales_an_1: 'dog',
  animales_an_2: 'cat',
  animales_an_3: 'bird',
  animales_an_4: 'fish',
  tecnologia_tc_1: 'phone',
  tecnologia_tc_2: 'laptop',
  tecnologia_tc_3: 'screen',
  tecnologia_tc_4: 'lock',
  tecnologia_tc_5: 'download',
  escuela_es_1: 'book',
  escuela_es_2: 'notebook',
  escuela_es_3: 'pen',
  escuela_es_4: 'eraser',
  escuela_es_5: 'classroom',
  trabajo_tb_1: 'office',
  trabajo_tb_2: 'meeting',
  trabajo_tb_3: 'teacher',
  trabajo_tb_4: 'money',
  salud_sl_1: 'heart',
  salud_sl_2: 'medicine',
  salud_sl_3: 'fever',
  salud_sl_4: 'doctor',
  deportes_dp_1: 'soccer',
  deportes_dp_2: 'running',
  deportes_dp_3: 'swimming',
  deportes_dp_4: 'gym',
  tiempo_cl_1: 'sun',
  tiempo_cl_2: 'heat',
  tiempo_cl_3: 'cold',
  tiempo_cl_4: 'calendar',
  colores_cr_1: 'color_purple',
  colores_cr_2: 'color_red',
  colores_cr_3: 'color_blue',
  colores_cr_4: 'color_white',
  colores_cr_5: 'color_black',
  numeros_nm_1: 'num_one',
  numeros_nm_2: 'num_two',
  numeros_nm_3: 'num_three',
  numeros_nm_4: 'num_ten',
  numeros_nm_5: 'num_hundred',
  emociones_em_1: 'happy',
  emociones_em_2: 'tired',
  emociones_em_3: 'heart',
  emociones_em_4: 'pride',
  actividades_ac_1: 'wake_up',
  actividades_ac_2: 'shower',
  actividades_ac_3: 'briefcase',
  actividades_ac_4: 'sleep',
};

const RAW_CATEGORIES: ThematicCategory[] = [
  CATEGORIES_PART_5[0], // saludos (Unidad 1 estilo Duolingo)
  ...CATEGORIES_PART_1.slice(0, 3), // cocina, cuerpo, alimentos
  CATEGORIES_PART_3[0], // bebidas
  CATEGORIES_PART_5[1], // restaurante
  CATEGORIES_PART_1[3], // casa
  CATEGORIES_PART_3[1], // dormitorio
  ...CATEGORIES_PART_1.slice(4), // bano, ropa, familia, relaciones, transporte, ciudad, naturaleza
  CATEGORIES_PART_5[2], // rutina
  CATEGORIES_PART_5[3], // adjetivos
  ...CATEGORIES_PART_2, // animales .. actividades
  ...CATEGORIES_PART_4, // viajes, compras, conectores, cultura
  ...CATEGORIES_PART_6, // supermercado, direcciones, social_whatsapp, farmacia, opiniones_planes, brasil_real
];

export const THEMATIC_CATEGORIES: ThematicCategory[] = RAW_CATEGORIES.map((cat) => ({
  ...cat,
  subsections: cat.subsections.map((sub) => ({
    ...sub,
    items: sub.items.map((item) => ({
      ...item,
      visualKey: item.visualKey ?? VISUAL_KEY_MAP[item.id],
    })),
  })),
}));

export const ALL_VOCAB_ITEMS: VocabItem[] = THEMATIC_CATEGORIES.flatMap((category) =>
  category.subsections.flatMap((sub) => sub.items)
);

export function getCategoryById(id: string): ThematicCategory | undefined {
  return THEMATIC_CATEGORIES.find((c) => c.id === id);
}

export function getVocabItemById(id: string): VocabItem | undefined {
  return ALL_VOCAB_ITEMS.find((item) => item.id === id);
}
