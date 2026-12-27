export type SectionId =
  | 'inicio'
  | 'historias'
  | 'categorias'
  | 'vocabulario'
  | 'gramatica'
  | 'reglas'
  | 'verbos'
  | 'oraciones'
  | 'expresiones'
  | 'pronunciacion'
  | 'evaluaciones'
  | 'repaso'
  | 'biblioteca'
  | 'estadisticas'
  | 'configuracion';

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export type SpiralStageTag = 'nueva' | 'contexto' | 'espiral' | 'avanzado';

export type PartOfSpeech =
  | 'sustantivo'
  | 'verbo'
  | 'adjetivo'
  | 'adverbio'
  | 'expresión'
  | 'oración'
  | 'pronombre'
  | 'preposición'
  | 'conjunción'
  | 'contracción'
  | 'número'
  | 'color';

export type GrammaticalGender = 'masculino' | 'femenino' | 'invariable' | 'neutro' | 'N/A';

export type VisualIconKey =
  | 'knife'
  | 'spoon'
  | 'fork'
  | 'plate'
  | 'cup'
  | 'pot'
  | 'pan'
  | 'chop_cut'
  | 'boil_pot'
  | 'mix_bowl'
  | 'wash_dishes'
  | 'eat_meal'
  | 'fridge'
  | 'stove'
  | 'oven'
  | 'blender'
  | 'microwave'
  | 'rice'
  | 'beans'
  | 'meat'
  | 'chicken'
  | 'egg'
  | 'onion'
  | 'garlic'
  | 'tomato'
  | 'potato'
  | 'salt'
  | 'sugar'
  | 'bread'
  | 'cheese'
  | 'apple'
  | 'pineapple'
  | 'banana'
  | 'orange'
  | 'grapes'
  | 'strawberry'
  | 'butter'
  | 'salad'
  | 'cake'
  | 'ice_cream'
  | 'milk'
  | 'juice'
  | 'coffee'
  | 'water'
  | 'tea'
  | 'soda'
  | 'beer'
  | 'wine'
  | 'coconut'
  | 'smoothie'
  | 'hot_chocolate'
  | 'lemonade'
  | 'head'
  | 'eye'
  | 'nose'
  | 'mouth'
  | 'ear'
  | 'hand'
  | 'arm'
  | 'leg'
  | 'foot'
  | 'back'
  | 'hair'
  | 'tooth'
  | 'neck'
  | 'belly'
  | 'finger'
  | 'living_room'
  | 'bedroom_space'
  | 'bathroom_space'
  | 'balcony'
  | 'sofa'
  | 'table'
  | 'chair'
  | 'roof'
  | 'yard'
  | 'stairs'
  | 'lamp'
  | 'bed'
  | 'window'
  | 'door'
  | 'key'
  | 'pillow'
  | 'sheet'
  | 'blanket'
  | 'wardrobe'
  | 'mattress'
  | 'alarm_clock'
  | 'curtain'
  | 'pajamas'
  | 'nightstand'
  | 'soap'
  | 'towel'
  | 'toothbrush'
  | 'toothpaste'
  | 'shampoo'
  | 'mirror'
  | 'toilet'
  | 'sink'
  | 'toilet_paper'
  | 'comb'
  | 'hairdryer'
  | 'shower'
  | 'shirt'
  | 'tshirt'
  | 'pants'
  | 'shoe'
  | 'sneakers'
  | 'socks'
  | 'dress'
  | 'skirt'
  | 'coat'
  | 'hat'
  | 'belt'
  | 'bag'
  | 'glasses'
  | 'mother'
  | 'father'
  | 'brother'
  | 'sister'
  | 'grandparents'
  | 'child_boy'
  | 'child_girl'
  | 'uncle_aunt'
  | 'cousins'
  | 'baby'
  | 'friends'
  | 'couple'
  | 'neighbor'
  | 'hug'
  | 'kiss'
  | 'colleague'
  | 'bus'
  | 'metro'
  | 'car'
  | 'bus_stop'
  | 'bicycle'
  | 'airplane'
  | 'train'
  | 'motorcycle'
  | 'taxi'
  | 'airport'
  | 'station'
  | 'traffic_light'
  | 'street'
  | 'corner'
  | 'bakery'
  | 'pharmacy'
  | 'supermarket'
  | 'hospital'
  | 'park'
  | 'bank'
  | 'post_office'
  | 'restaurant'
  | 'library_place'
  | 'bridge'
  | 'beach'
  | 'tree'
  | 'river'
  | 'rain'
  | 'sea'
  | 'mountain'
  | 'flower'
  | 'cloud'
  | 'star'
  | 'moon'
  | 'fire'
  | 'earth'
  | 'sun'
  | 'dog'
  | 'cat'
  | 'bird'
  | 'fish'
  | 'horse'
  | 'cow'
  | 'lion'
  | 'monkey'
  | 'butterfly'
  | 'turtle'
  | 'rabbit'
  | 'bee'
  | 'phone'
  | 'laptop'
  | 'screen'
  | 'lock'
  | 'download'
  | 'keyboard'
  | 'mouse'
  | 'headphones'
  | 'charger'
  | 'printer'
  | 'camera'
  | 'wifi'
  | 'message'
  | 'book'
  | 'notebook'
  | 'pen'
  | 'pencil'
  | 'eraser'
  | 'classroom'
  | 'backpack'
  | 'blackboard'
  | 'exam'
  | 'student'
  | 'dictionary'
  | 'office'
  | 'meeting'
  | 'teacher'
  | 'money'
  | 'briefcase'
  | 'company'
  | 'project'
  | 'contract'
  | 'vacation'
  | 'email'
  | 'medicine'
  | 'fever'
  | 'doctor'
  | 'bandage'
  | 'vaccine'
  | 'thermometer'
  | 'prescription'
  | 'toothache'
  | 'soccer'
  | 'running'
  | 'swimming'
  | 'gym'
  | 'basketball'
  | 'cycling'
  | 'volleyball'
  | 'ball'
  | 'trophy'
  | 'heat'
  | 'cold'
  | 'wind'
  | 'snow'
  | 'calendar'
  | 'morning'
  | 'afternoon'
  | 'night'
  | 'color_purple'
  | 'color_red'
  | 'color_blue'
  | 'color_white'
  | 'color_black'
  | 'color_green'
  | 'color_yellow'
  | 'color_orange'
  | 'color_pink'
  | 'color_gray'
  | 'color_brown'
  | 'color_gold'
  | 'num_zero'
  | 'num_one'
  | 'num_two'
  | 'num_three'
  | 'num_four'
  | 'num_five'
  | 'num_six'
  | 'num_seven'
  | 'num_eight'
  | 'num_nine'
  | 'num_ten'
  | 'num_twenty'
  | 'num_hundred'
  | 'happy'
  | 'tired'
  | 'sad'
  | 'calm'
  | 'nervous'
  | 'surprised'
  | 'scared'
  | 'pride'
  | 'heart'
  | 'wake_up'
  | 'sleep'
  | 'cleaning'
  | 'shopping'
  | 'cooking_act'
  | 'clock'
  | 'ticket'
  | 'passport'
  | 'suitcase'
  | 'hotel'
  | 'reservation'
  | 'bell_desk'
  | 'compass_map'
  | 'museum'
  | 'tour_walk'
  | 'boarding'
  | 'currency_exchange'
  | 'credit_card'
  | 'pix_pay'
  | 'coins_change'
  | 'discount_tag'
  | 'price_tag'
  | 'receipt'
  | 'cashier'
  | 'shopping_bag'
  | 'music_note'
  | 'movie_reel'
  | 'party_mask'
  | 'guitar'
  | 'concert_mic'
  | 'dance'
  | 'theater'
  | 'board_game'
  | 'drum_samba'
  | 'question_mark'
  | 'location_pin'
  | 'connector_link'
  | 'always_loop'
  | 'never_ban'
  | 'generic';

export interface VocabItem {
  id: string;
  pt: string;
  es: string;
  partOfSpeech: PartOfSpeech;
  gender: GrammaticalGender;
  article?: string;
  plural?: string;
  pronunciationTip: string;
  ipa?: string;
  examplePt: string;
  exampleEs: string;
  categoryId: string;
  subsection: string;
  visualKey?: VisualIconKey;
  audioUrl?: string;
  note?: string;
}

export interface CategorySubsection {
  code: string;
  title: string;
  description?: string;
  items: VocabItem[];
}

export interface ThematicCategory {
  id: string;
  name: string;
  ptName: string;
  summary: string;
  levelNote: string;
  subsections: CategorySubsection[];
}

export type RuleReliability = 'regla_productiva' | 'tendencia' | 'excepción' | 'contraste';

export interface RuleExample {
  es: string;
  pt: string;
  note?: string;
}

export interface RuleSentenceExample {
  pt: string;
  es: string;
  highlight?: string;
}

export interface ComparisonRule {
  id: string;
  group:
    | 'terminaciones'
    | 'cambios_frecuentes'
    | 'contracciones'
    | 'diferencias_genero'
    | 'falsos_amigos'
    | 'diferencias_verbales';
  groupTitle: string;
  title: string;
  reliability: RuleReliability;
  reliabilityLabel: string;
  pattern: string;
  explanation: string;
  examples: RuleExample[];
  sentences: RuleSentenceExample[];
  exceptions: string[];
  exercise?: GrammarExercise;
}

export interface GrammarExercise {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface GrammarTopic {
  id: string;
  order: number;
  cefrLevel?: CefrLevel;
  title: string;
  ptTitle: string;
  summary: string;
  explanation: string;
  keyPoints: string[];
  examples: { pt: string; es: string; note?: string }[];
  contrastEs?: string;
  exercise?: GrammarExercise;
}

export interface ConjugationRow {
  pronoun: string;
  form: string;
}

export interface VerbEntry {
  id: string;
  infinitive: string;
  es: string;
  group: '-ar' | '-er' | '-ir' | 'irregular (-ôr)';
  regularity: 'regular' | 'irregular';
  meaningNote: string;
  pronunciationTip: string;
  gerund: string;
  pastParticiple: string;
  conjugations: {
    presente: ConjugationRow[];
    preteritoPerfeito: ConjugationRow[];
    preteritoImperfeito: ConjugationRow[];
    futuro: ConjugationRow[];
    imperativo: ConjugationRow[];
  };
  examples: { pt: string; es: string; tense: string }[];
}

export type ExpressionRegister = 'Formal' | 'Informal' | 'Coloquial brasileño' | 'Regional' | 'Neutro';

export interface ExpressionItem {
  id: string;
  situation: string;
  pt: string;
  es: string;
  register: ExpressionRegister;
  regionNote?: string;
  usageNote: string;
  examplePt: string;
  exampleEs: string;
}

export interface PhoneticTopic {
  id: string;
  title: string;
  soundLabel: string;
  explanation: string;
  contrastWithSpanish: string;
  examples: {
    pt: string;
    phoneticHint: string;
    es: string;
    note: string;
  }[];
}

export interface AudioSettings {
  rate: number;
  volume: number;
  preferredVoiceURI: string;
  autoSpeakOnAnswer: boolean;
  smartRepeatMode: boolean;
  soundEffectsEnabled?: boolean;
}

export interface MasterySettings {
  passThresholdPercent: number; // Default 70
  masteryCorrectStreak: number; // Default 2
  accentToleranceInManual: boolean; // Default true
}

export type LibraryBucket =
  | 'words'
  | 'expressions'
  | 'verbs'
  | 'rules'
  | 'pendingCategories'
  | 'pendingWords';

export type MasteryStatus = 'unseen' | 'seen' | 'studied' | 'mastered';

export interface WordLearningRecord {
  wordId: string;
  categoryId: string;
  subsection: string;
  seen: boolean;
  studied: boolean;
  mastered: boolean;
  correctCount: number;
  incorrectCount: number;
  partialCount: number;
  correctStreak: number;
  lastReviewedAt?: string;
  nextReviewAt?: string;
  firstStudiedAt?: string;
}

export type EvaluationModality =
  | 'A_manual'
  | 'B_multiple_choice'
  | 'C_fill_blank'
  | 'D_drag_drop'
  | 'E_matching'
  | 'F_visual'
  | 'G_audio'
  | 'H_sentence_order'
  | 'I_translation'
  | 'K_speaking'
  | 'J_comprehensive';

export type EvaluationDifficulty = 'basico' | 'intermedio' | 'mixto';

export interface EvaluationQuestion {
  id: string;
  modality: Exclude<EvaluationModality, 'J_comprehensive'>;
  difficulty: 'basico' | 'intermedio';
  prompt: string;
  subPrompt?: string;
  categoryId: string;
  subsection?: string;
  targetWordId?: string;
  audioText?: string;
  visualKey?: VisualIconKey;
  visualRevealAfterAnswer?: boolean;
  options?: string[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  blankSentencePt?: string;
  scrambledWords?: string[];
  pairs?: { id: string; pt: string; es: string; visualKey?: VisualIconKey }[];
  explanation: string;
  /** Pedagogical spiral recycling stage (nueva, contexto +1..+3, espiral +6..+10, avanzado C1). */
  spiralTag?: SpiralStageTag;
  /** Documented CEFR level for this question. */
  cefrLevel?: CefrLevel;
  /** Short learning tip explaining why this word/structure returned. */
  contextNote?: string;
  /** Optional Brazilian Portuguese phonetic guide shown in speaking exercises. */
  phoneticHint?: string;
}

export type AnswerVerdict = 'correct' | 'partial' | 'incorrect';

export interface AnswerGradeResult {
  verdict: AnswerVerdict;
  explanation: string;
  partialHint?: string;
  correctAnswerDisplay: string;
  allowRetry: boolean;
}

export interface EvaluationAttempt {
  id: string;
  createdAt: string;
  scopeType: 'category' | 'subcategory' | 'section' | 'review';
  scopeId: string;
  scopeTitle: string;
  modality: EvaluationModality;
  difficulty: EvaluationDifficulty;
  totalQuestions: number;
  correctCount: number;
  partialCount: number;
  incorrectCount: number;
  scorePercent: number;
  passed: boolean;
  durationSeconds: number;
  masteredWordIds: string[];
  reinforceWordIds: string[];
}

export interface FailedQuestionEntry {
  id: string;
  createdAt: string;
  lastFailedAt: string;
  failCount: number;
  resolved: boolean;
  categoryId: string;
  targetWordId?: string;
  modality: Exclude<EvaluationModality, 'J_comprehensive'>;
  prompt: string;
  userAnswer: string;
  correctAnswer: string;
  explanation: string;
}

export interface CustomCollection {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  wordIds: string[];
}

export interface StudyHistoryEvent {
  id: string;
  timestamp: string;
  type: 'word_studied' | 'grammar_completed' | 'rule_practiced' | 'verb_practiced' | 'evaluation_completed' | 'review_completed';
  title: string;
  detail: string;
  categoryId?: string;
}

export interface UserLibraryState {
  words: string[];
  expressions: string[];
  verbs: string[];
  rules: string[];
  pendingCategories: string[];
  pendingWords: string[];
  reducedMotion: boolean;
  audioSettings: AudioSettings;
  masterySettings: MasterySettings;
}

export interface AppProgressDatabase {
  schemaVersion: number;
  appVersion: string;
  createdAt: string;
  updatedAt: string;
  library: UserLibraryState;
  wordProgress: Record<string, WordLearningRecord>;
  completedGrammarIds: string[];
  completedRuleIds: string[];
  practicedVerbIds: string[];
  evaluationHistory: EvaluationAttempt[];
  failedQuestions: FailedQuestionEntry[];
  collections: CustomCollection[];
  notes: Record<string, string>;
  studyHistory: StudyHistoryEvent[];
}

export interface BackupEnvelope {
  format: 'portugues-autodidata-backup';
  schemaVersion: number;
  appVersion: string;
  exportedAt: string;
  data: AppProgressDatabase;
}

export interface GlobalSearchResult {
  id: string;
  type: 'vocabulario' | 'verbo' | 'regla' | 'gramática' | 'expresión' | 'categoría';
  title: string;
  subtitle: string;
  meta: string;
  section: SectionId;
  categoryId?: string;
  vocabItem?: VocabItem;
  verbId?: string;
  ruleId?: string;
  grammarId?: string;
  expressionId?: string;
}
