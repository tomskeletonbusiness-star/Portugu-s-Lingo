# Guía rápida: Generar e instalar el APK de **Português Autodidata**

Esta guía convierte este proyecto en un **APK independiente para Android** (sin barras de Google AI Studio ni navegador), con **progreso guardado localmente sin internet**, sincronización opcional cuando haya conexión y **permiso nativo de micrófono (`RECORD_AUDIO`)**.

## ¿Por qué no salía el permiso de micrófono en Brave?

En tu captura ocurren dos bloqueos a la vez:
1. **La app estaba dentro de la vista previa de Google AI Studio** (la barra superior *Português Autodidata ▾* y la inferior con el ojo/carpeta/gráfica). Ese contenedor bloquea el micrófono si no concede permiso de `iframe` (ya agregamos `"microphone"` en `metadata.json` para solucionarlo cuando AI Studio lo habilite).
2. **Brave en Android** restringe el reconocimiento de voz en la nube (`SpeechRecognition`) y rechaza permisos dentro de iframes sin mostrar ventana emergente.

Con el **APK nativo** desaparecen ambos problemas y se instala como una app independiente de aprendizaje.

---

## Cómo generar el APK gratis desde tu GitHub (3 pasos)

Ya dejé configurados en el proyecto:
- `capacitor.config.json` (configuración Android independiente con fondo `#0B0C10`).
- `.github/workflows/build-android-apk.yml` (compila el `.apk` automáticamente en la nube de GitHub usando Capacitor + Java 21 + Android SDK, con permiso nativo `RECORD_AUDIO` y puente de permisos WebView).

### Paso 1 — Sincronizar con GitHub
1. Pulsa el botón **GitHub** en el chat (o el panel de GitHub en AI Studio).
2. Sube/sincroniza los cambios a tu repositorio.

### Paso 2 — Descargar el APK compilado
1. Abre tu repositorio en **GitHub.com**.
2. Ve a la pestaña **Actions**.
3. Selecciona **Build Android APK** (si no arrancó solo con el push, pulsa **Run workflow** → **Run workflow**).
4. Espera ~3–5 minutos a que salga el check verde.
5. Entra en la ejecución y abajo, en **Artifacts**, descarga **`portugues-autodidata-debug-apk`**.
6. Descomprime el `.zip` y obtendrás **`app-debug.apk`**.

### Paso 3 — Instalar en tu teléfono Android
1. Abre `app-debug.apk` en tu celular (si Android pregunta, activa *"Instalar apps desconocidas"* para tu gestor de archivos).
2. Al abrir **Português Autodidata**, Android te mostrará el aviso nativo para **Permitir el micrófono**.
3. Todo el contenido (las **35 unidades**, **382 islas**, **458 palabras**, verbos, reglas, historias y ejercicios) queda **empaquetado dentro del APK**, y tu progreso se guarda localmente en el dispositivo con y sin internet.

---

## Nota sobre reconocimiento de voz sin internet

- El APK funciona **100% sin internet** para leer, escuchar (usando la voz `pt-BR` descargada en *Ajustes → Texto a voz* de Android), ordenar oraciones, reglas, verbos, historias, parejas y guardar todo tu progreso.
- Para que las lecciones de **Habla · Pronunciación** funcionen con buena precisión en Android, asegúrate de tener instalado el paquete de idioma **Portugués (Brasil)** en *Ajustes → Sistema → Idiomas → Reconocimiento de voz sin conexión* (o usa Chrome si decides abrir la web publicada fuera de AI Studio).
