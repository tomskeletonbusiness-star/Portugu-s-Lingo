# Português Autodidata — Resumen de Código, Arquitectura y Progreso Actual

Este documento resume el estado real y verificable del proyecto para que puedas pasarlo directamente por cualquier herramienta, mentor o filtro de revisión y acelerar la mejora del currículo y del producto.

## 1. Inventario real de contenido (conteo directo desde `src/data/`)

| Módulo | Archivo | Cantidad actual | Diagnóstico honesto |
| --- | --- | ---: | --- |
| Categorías temáticas (A1–B2) | `src/data/categoriesPart1..4.ts` | 28 | Buena estructura, pero pocas palabras por tema (~13) |
| Vocabulario total | `src/data/categories.ts` | **376 palabras** | **Limitado** para fluidez real (ideal: 1,800–2,500+) |
| Verbos conjugados | `src/data/verbs.ts` | 44 | Base sólida; falta ampliar subjuntivo e imperativo |
| Reglas contrastivas ES → PT | `src/data/rules.ts` | 20 | Muy útil; faltan más ejemplos de habla informal |
| Temas de gramática (A1–C1) | `src/data/grammar.ts` | 34 | Cubre A1–C1; faltan drills progresivos por tema |
| Expresiones cotidianas | `src/data/expressions.ts` | 44 | Falta ampliar jerga real del Sudeste (SP–RJ–MG) |
| Historias / Roleplays (3–4 voces) | `src/data/stories.ts` | 14 | Muy buenas; conviene duplicar volumen en A2–B2 |
| Temas de fonética | `src/data/phonetics.ts` | 12 | Buena base; recién conectado a práctica de habla |
| Plantillas de oraciones | `src/data/phonetics.ts` | 12 | Falta multiplicar variaciones por nivel |
| Oraciones curadas | `src/data/categorySentences.ts` | 250 | Necesita 3× más frases largas y coloquiales |
| Falsos amigos contextuales | `src/data/falseFriends.ts` | 18 | Bien implementado; expandir a ~50 |
| Palabras con espiral artesanal | `src/data/spiralContexts.ts` | **17** | **Brecha crítica**: extender de 17 a 150–300+ |

## 2. Arquitectura y flujo de aprendizaje actual

- **Stack**: React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + Firebase Firestore + PWA offline.
- **Variante lingüística base**: Portugués brasileño del **Sudeste (eje São Paulo–Río–Minas)**.
- **Ruta principal (`src/components/FullCoursePath.tsx` + `LearningPathOrbitBlock.tsx`)**:
  - Camino **vertical secuencial** de arriba hacia abajo (`1 → 2 → 3 → ...` → cofre de unidad → hito de etapa → Etapa siguiente).
  - Paleta de 2 niveles sobre fondo negro mate `#0B0C10`: Violeta (Etapas 1–4, A1–B2), Bronce/Ámbar (Etapa 5 C1 y Refresco diario), Azul cielo (`CONTINUAR`, completados, aciertos).
  - Diálogos, escucha real, parejas rápidas, reglas ES→PT, verbos, oraciones y habla integrados como pasos dentro de la ruta (sin botones sueltos en el panel principal).
- **Motor de lecciones (`src/utils/learningPath.ts`, `src/utils/spiralCurriculum.ts`, `src/utils/evaluationEngine.ts`)**:
  - **Modalidades A–K**:
    - `A_manual`, `B_multiple_choice`, `C_fill_blank`, `D_drag_drop`, `E_matching`, `F_visual`, `G_audio`, `H_sentence_order`, `I_translation`, **`K_speaking` (nueva)**, `J_comprehensive`.
  - **Longitud actual tras última mejora**: **14–18 ejercicios** por lección normal y **14 preguntas** por cofre/evaluación (antes 6–10).
- **Pronunciación / Habla (`src/utils/pronunciationMatcher.ts` + `src/components/SpeakingExercisePanel.tsx`)**:
  - Usa Web Speech API (`pt-BR`, `maxAlternatives: 5`, `interimResults: true`).
  - **Evaluación fonética PT-BR palabra por palabra** contra la oración esperada (no depende de una única transcripción cruda):
    - Equivalencias del Sudeste: `ti/te → chi`, `di/de → dji`, `l` final → `u` (*Brasil → Braziu*), finales átonos `-e → i / -o → u`, nasales (`-ão`, `-am`, `-em`, `-lh`, `-nh`).
    - Reducciones reales: `você ↔ cê`, `está ↔ tá`, `estou ↔ tô`, `para o ↔ pro`, `para a ↔ pra`, `a gente ↔ agente`.
    - Resaltado en vivo (azul cielo = correcta, ámbar = cercana, rojo = falta) + tip fonético específico + reproducción lenta (`0.72x`) y normal (`1.0x`) + opción `"No puedo hablar ahora"`.

## 3. Archivos clave del código

```text
src/
  types/learning.ts              # Esquemas de datos, EvaluationModality (A–K), AppProgressDatabase
  data/
    categories.ts                # Índice maestro de 28 categorías (376 palabras)
    categoriesPart1..4.ts        # Vocabulario por tema
    categorySentences.ts         # 250 oraciones curadas
    spiralContexts.ts            # Progresión espiral A1→C1 (17 palabras artesanales)
    verbs.ts                     # 44 verbos conjugados
    grammar.ts                   # 34 temas A1–C1
    rules.ts                     # 20 reglas ES→PT
    expressions.ts               # 44 expresiones y modismos
    stories.ts                   # 14 diálogos de 3–4 voces
    phonetics.ts                 # 12 reglas fonéticas y plantillas
    falseFriends.ts              # 18 falsos amigos
  utils/
    learningPath.ts              # Constructor de ruta vertical A1→C1 + lecciones de nodo
    spiralCurriculum.ts          # Reciclaje en espiral + buildSpeakingQuestion
    pronunciationMatcher.ts      # Alineación fonética PT-BR palabra por palabra
    evaluationEngine.ts          # Generador de modalidades A–K
    distractorEngine.ts          # Distractores cognitivos
    answerFeedback.ts            # Calificación inteligente con tolerancia de tildes/artículos
    audio.ts                     # Motor TTS pt-BR con velocidad configurable
  components/
    FullCoursePath.tsx           # Vista principal de etapas, hitos y modal Curso de português
    LearningPathOrbitBlock.tsx   # Camino vertical secuencial con curvas SVG
    EvaluationRunner.tsx         # Reproductor de lecciones (sin barras distractoras)
    SpeakingExercisePanel.tsx    # Componente interactivo de pronunciación y habla
    StoryLessonPlayer.tsx        # Diálogos interactivos multi-voz
    MatchMadnessPlayer.tsx       # Reto rápido de parejas
```

## 4. Brechas reales para convertirlo en aprendizaje profundo y auténtico

1. **Escala de vocabulario**: pasar de `376` palabras a `2,000+` (incluyendo verbos cotidianos, adjetivos, conectores, preposiciones y vocabulario callejero del Sudeste).
2. **Progresión en espiral artesanal**: pasar de `17` palabras con 4 niveles (`A1 → A2 → B1 → B2/C1`) a `200+` palabras troncales con frases auténticas en cada etapa.
3. **Evaluación acústica real (fonema a fonema)**: el matcher actual con Web Speech API + alineación fonética evita casi todos los errores tontos del dictado, pero **no mide tono, nasalidad acústica ni acento tónico real** del audio crudo. El siguiente salto técnico es añadir una ruta backend `/api/pronunciation` (ya tenemos `@google/genai` y `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API`) que analice el audio grabado por el usuario cuando haya internet, manteniendo el matcher local para modo offline.
4. **Sesiones auténticas por etapa**: añadir "misiones" largas de 5–8 minutos por unidad (diálogo + audio rápido + dictado + construcción + habla seguida) y escritura libre corregida.
5. **Repertorio informal real de São Paulo / Sudeste**: integrar contracciones reales escritas/habladas (*tô, tá, cê, pra, pro, num, cadê, tipo, mano, beleza, valeu*) dentro de los diálogos y ejercicios de escucha rápida.

## 5. Prompt listo para pasar por otro filtro / revisor

> Estoy construyendo **Português Autodidata**, una app web/PWA gratuita y sin anuncios para hispanohablantes que quieren aprender portugués brasileño del Sudeste (eje São Paulo–Río–Minas) de A1 a C1 en una ruta vertical secuencial tipo Duolingo.
>
> Actualmente el código tiene: **28 categorías, 376 palabras, 44 verbos, 20 reglas ES→PT, 34 temas de gramática, 44 expresiones, 14 diálogos, 250 oraciones curadas, 18 falsos amigos, 17 palabras con espiral artesanal (4 niveles), lecciones de 14–18 ejercicios y ejercicios de habla (`K_speaking`) con alineación fonética PT-BR palabra por palabra usando Web Speech API**.
>
> Necesito que diseñes un plan concreto y priorizado en lotes implementables para:
> 1. Multiplicar la profundidad real de los temas (vocabulario + gramática + habla informal de São Paulo).
> 2. Diseñar 10–15 arquetipos de ejercicios que hagan las sesiones genuinamente retadoras y memorables (no solo opción múltiple).
> 3. Definir la arquitectura de evaluación de pronunciación con audio real + fallback offline.
> 4. Escribir el primer lote de contenido listo para pegar (JSON/TS) para Etapa 1 (A1) con frases progresivas reales.
