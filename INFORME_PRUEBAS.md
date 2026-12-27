# Informe de Pruebas y Verificación — Português Autodidata

Este documento resume las pruebas automatizadas, verificaciones de compilación y pruebas interactivas en navegador realizadas sobre la plataforma local **Português Autodidata**.

---

## 1. Pruebas automatizadas de lógica y almacenamiento (`node:test`)

Comando ejecutado:

```bash
npx --yes tsx --test src/storage/*.test.ts src/utils/*.test.ts
```

**Resultado:** **25 de 25 pruebas aprobadas (0 fallos)**.

Cobertura verificada por archivo:

- `src/storage/migrations.test.ts` (3 pruebas)
  - Migración automática no destructiva desde la estructura heredada `v1` (`localStorage`) hacia `v2` conservando favoritos y preferencias.
  - Exportación e importación de copias de seguridad (`createBackupEnvelope` y `parseAndMigrateBackup`) conservando evaluaciones, notas y colecciones.
  - Rechazo controlado ante archivos o cargas corruptas o inválidas.
- `src/utils/answerFeedback.test.ts` (3 pruebas)
  - Calificación de escritura manual con tolerancia opcional a tildes/acentos (`accentTolerance`).
  - Detección de respuesta **parcialmente correcta** (naranja) ante errores tipográficos leves e **incorrecta** (rojo) ante respuestas ajenas.
  - Evaluación diferenciada de ordenamiento de oraciones y emparejamiento (`correct`, `partial`, `incorrect`).
- `src/utils/evaluationEngine.test.ts` (2 pruebas)
  - Generación de preguntas para todas las modalidades configuradas (A–J) y alcance por categoría o subcategoría.
  - Actualización real de rachas de dominio por palabra y registro de preguntas fallidas (`failedQuestions`).
- `src/utils/progress.test.ts` (2 pruebas)
  - Verificación de que el estado pasivo *Vista* no infla porcentajes de dominio, mientras que *Estudiada* y *Dominada* sí los incrementan.
  - Agregación global de las 24 categorías temáticas y bloques educativos.
- `src/utils/reviewEngine.test.ts` (1 prueba)
  - Priorización de preguntas fallidas sin resolver por encima de palabras ya dominadas y filtrado con corte por categoría.
- `src/utils/search.test.ts` (5 pruebas)
  - Normalización sin acentos, búsqueda bilingüe español ↔ portugués (`"cuchillo"` → `"Faca"`, `"coracao"`, `"feijao"`) y coincidencia por verbos conjugados (`"faço"`).
- `src/utils/sentenceBuilder.test.ts` (4 pruebas)
  - Contracciones obligatorias del portugués (`em + o → no`, `de + a → da`), sujeto `"A gente"` en 3.ª persona singular, negaciones, preguntas y futuro.
- `src/utils/storage.test.ts` (3 pruebas)
  - Persistencia sin duplicados y recuperación segura frente a JSON corrupto.
- `src/utils/pwa.test.ts` (2 pruebas)
  - Detección de entorno iOS/iPadOS Safari y selección del modo de instalación PWA adecuado.

---

## 2. Compilación y verificación de tipos

- **TypeScript (`npm run lint` / `tsc --noEmit`)**: 0 errores.
- **Compilación de producción (`npm run build` / Vite)**: Compilación exitosa generando `dist/` listo para ejecución local con `scripts/local-server.mjs` y `Iniciar.bat`.

---

## 3. Pruebas interactivas en navegador real (Playwright)

Se ejecutaron dos rondas de inspección sobre la aplicación en ejecución (`http://localhost:3000`):

### Ronda 1 — Flujo completo y persistencia en IndexedDB
- **Navegación principal**: Verificadas las 14 secciones del menú lateral (`Inicio`, `Categorías temáticas`, `Vocabulario`, `Gramática`, `Reglas español-portugués`, `Verbos y conjugaciones`, `Construcción de oraciones`, `Expresiones cotidianas`, `Pronunciación y audio`, `Evaluaciones`, `Repaso de lo estudiado`, `Mi biblioteca`, `Estadísticas y progreso`, `Configuración`).
- **Inspector de palabra (`WordInspectorModal`)**: Comprobado mediante portal DOM que marca palabras como estudiadas, guarda favoritos y almacena notas personales, actualizando inmediatamente el progreso real de la categoría (`Cocina`: `1/37 = 2%`).
- **Evaluación manual y retroalimentación roja**: Ejecutada evaluación en modalidad `A_manual`, verificando animación y resaltado rojo (`.feedback-incorrect`) al responder incorrectamente y el registro en el resumen final y el historial.
- **Repaso inteligente, Biblioteca y Estadísticas**: Confirmada la priorización de preguntas fallidas en `Repaso de lo estudiado`, creación de colecciones personalizadas en `Mi biblioteca` (`"Utensilios clave"`), lectura de notas y conteos reales en `Estadísticas y progreso`.
- **Persistencia tras recarga (`reload`)**: Verificado que tras recargar completamente la pestaña permanecen intactos el motor `IndexedDB`, el historial de evaluaciones y las palabras marcadas como estudiadas.
- **Diseño adaptable (móvil `390x844`)**: Comprobada ausencia de desbordamiento horizontal.
- **Consola del navegador**: 0 errores en consola durante toda la sesión.

### Ronda 2 — Corrección visual, modalidades restantes y modo sin conexión (`offline`)
- **Corrección detectada y aplicada en Ronda 1**: En `Repaso de lo estudiado`, la cuadrícula de 5 columnas comprimía los menús `<select>` y truncaba etiquetas; se ajustó a cuadrícula de 3 columnas (`sm:grid-cols-2 lg:grid-cols-3`) y se verificó visualmente sin truncamiento.
- **Modalidad Visual (`F_visual`)**: Comprobada la renderización de ilustraciones SVG propias offline (ej. *Forno*) y retroalimentación **azul** (`Correcto`) al acertar.
- **Modalidad Arrastrar / Emparejar (`D_drag`)**: Verificada la asignación de pares y retroalimentación **naranja** (`Parcialmente correcto`) con botón **"Corregir intento"** para enmendar antes de avanzar.
- **Modo sin conexión real (`setOffline(true)`)**:
  - Navegación en `Verbos y conjugaciones` con comparador lado a lado (`Fazer vs. Ter`).
  - Práctica manual en `Construcción de oraciones` con validación correcta en **azul** (`Correcto`) funcionando completamente sin red.
- **Consola del navegador**: 0 errores en consola.

---

## 4. Limitaciones conocidas y notas de uso local

1. **Voces de audio (`pt-BR`)**: La síntesis de voz depende de las voces instaladas en el sistema operativo (en Windows se recomienda tener instalado el paquete de voz *Português (Brasil)* en Configuración → Hora e idioma → Voz). Cuando el navegador o entorno no dispone de una voz `pt-BR`, la aplicación muestra la transcripción fonética y guía escrita de forma segura sin fallar.
2. **Ejecución local en Windows (`http://localhost:3000`)**: Para que **IndexedDB**, el almacenamiento persistente y el funcionamiento sin conexión operen correctamente, la aplicación debe abrirse mediante `Iniciar.bat` (o el acceso directo creado por `CrearAccesoDirecto.vbs`), y no abriendo el archivo HTML directamente mediante `file://`.
3. **Actualizaciones futuras**: Conservar el origen `http://localhost:3000` (puerto 3000) mantiene intactos los datos guardados en `PortuguesAutodidataDB`; como respaldo adicional, se recomienda exportar periódicamente un archivo `.json` desde **Configuración**.
