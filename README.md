# Português Autodidata — Plataforma Local de Aprendizaje (Español → Português BR)

Aplicación web educativa diseñada para hispanohablantes que desean estudiar portugués brasileño de forma autónoma, progresiva, sin conexión a Internet y conservando todo su progreso localmente en **IndexedDB**.

---

## Cómo usar localmente en Windows (en ventana independiente)

1. Asegúrate de tener instalado **Node.js** (versión 18 o superior).
2. Haz doble clic en **`Iniciar.bat`**.
   - Si es la primera vez, compilará la aplicación en `dist/`.
   - Iniciará un servidor local ligero (`scripts/local-server.mjs`) en `http://localhost:3000`.
   - Abrirá **Microsoft Edge** o **Google Chrome** en modo ventana independiente (`--app=http://localhost:3000`), sin barra de pestañas ni distracciones.
3. **Crear acceso directo en el Escritorio**:
   - Opción A: Haz doble clic en **`CrearAccesoDirecto.vbs`** para crear automáticamente el acceso directo **Português Autodidata** en tu Escritorio.
   - Opción B (PWA nativa): Con la app abierta, pulsa el botón **"Instalar app local"** en la barra superior o lateral para instalarla con el icono de la bandera de Brasil directamente en tu Escritorio o menú Inicio.

---

## Arquitectura modular del proyecto

- `src/data/` — Contenido educativo independiente (24 categorías temáticas, gramática, reglas español-portugués, 24+ verbos, expresiones cotidianas y fonética).
- `src/storage/` — Persistencia local en **IndexedDB** (`PortuguesAutodidataDB`, esquema `v2`), migraciones automáticas no destructivas (`migrations.ts`) y reparación de caché.
- `src/utils/` — Motor de evaluaciones (`evaluationEngine.ts`), repaso inteligente con repetición espaciada (`reviewEngine.ts`), cálculo de progreso real (`progress.ts`), corrección tolerante (`answerFeedback.ts`) y constructor de oraciones (`sentenceBuilder.ts`).
- `src/components/` — Interfaz Soft Glass Purple, tarjetas, ilustraciones SVG offline (`VisualIllustration.tsx`) y corredor interactivo de evaluaciones (`EvaluationRunner.tsx`).
- `src/components/views/` — Las 14 secciones de aprendizaje, evaluación, repaso, biblioteca, estadísticas y configuración.
- `scripts/local-server.mjs` — Servidor local sin dependencias externas para ejecutar `dist/` en Windows sin restricciones de `file://`.

---

## Cómo actualizar el programa sin perder tu progreso

Tus datos (palabras estudiadas, dominadas, evaluaciones, errores, colecciones, notas y configuración) se almacenan en **IndexedDB** dentro del perfil del navegador, completamente separados de los archivos del proyecto:

1. Antes de reemplazar archivos o actualizar código, abre **Configuración → Exportar copia de seguridad (.json)** para guardar un respaldo adicional.
2. Actualiza los archivos del proyecto y ejecuta `npm run build` (o borra `dist/` y vuelve a ejecutar `Iniciar.bat`).
3. Al abrir la nueva versión, el sistema detecta automáticamente el esquema anterior, aplica migraciones incrementales sin sobrescribir ni reiniciar tus registros, y conserva todo tu avance intacto.
4. Si el navegador muestra archivos antiguos en caché, utiliza **Configuración → Actualizar / reparar caché sin perder progreso**.
