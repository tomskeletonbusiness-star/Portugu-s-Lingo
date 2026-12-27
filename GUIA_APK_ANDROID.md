# Guía rápida: Instalar y auto-actualizar el APK de **Português Autodidata**

Esta guía convierte este proyecto en un **APK independiente para Android** (sin barras de Google AI Studio ni navegador), con **progreso guardado localmente sin internet**, **permiso nativo de micrófono (`RECORD_AUDIO`)** y **actualizaciones automáticas sin reinstalar (OTA)**.

---

## Cómo generar e instalar el APK la primera vez (3 pasos)

### Paso 1 — Sincronizar con GitHub
1. Pulsa el botón **GitHub** en el chat (o el panel de GitHub en AI Studio).
2. Sube/sincroniza los cambios a tu repositorio.

### Paso 2 — Descargar el APK compilado
1. Abre tu repositorio en **GitHub.com**.
2. Ve a la pestaña **Actions**.
3. Selecciona **Build Android APK** (si no arrancó solo, pulsa **Run workflow** → **Run workflow**).
4. Espera ~3–5 minutos a que salga el check verde.
5. Entra en la ejecución y abajo, en **Artifacts**, descarga **`portugues-autodidata-apk`**.
6. Descomprime el `.zip` y obtendrás **`portugues-autodidata.apk`**.

### Paso 3 — Instalar en tu teléfono Android
1. Abre `portugues-autodidata.apk` en tu celular (si Android pregunta, activa *"Instalar apps desconocidas"* para tu gestor de archivos).
2. Al abrir **Português Autodidata**, Android mostrará el aviso nativo para **Permitir el micrófono**.
3. Todo el curso (35 unidades, 382 islas, 458 palabras) queda **empaquetado dentro del APK**, y tu progreso se guarda localmente en el dispositivo con y sin internet.

---

## Actualizaciones automáticas sin reinstalar (OTA)

Una vez instalado este APK **una sola vez**, ya **no tienes que reinstalarlo** cada vez que se agreguen nuevas lecciones, funciones, sonidos o cambios de diseño:

1. Cada cambio que subas a `main`/`master` en GitHub dispara automáticamente el workflow **`Publish OTA Web Update`** (~30 segundos), que publica el paquete nuevo (`dist.zip` + `ota-manifest.json` con SHA-256) en el release **`latest-ota`**.
2. Cuando abras el APK con conexión a internet (o vuelvas a tener red), la app detecta la versión más nueva, la descarga en segundo plano y:
   - Te muestra el botón **`Actualizar ahora`** para aplicarla al instante.
   - Si no lo pulsas, se activa **automáticamente la próxima vez que abras la app**.
3. **100% de tu progreso se conserva** y, si una actualización fallara al arrancar, vuelve automáticamente a la versión anterior funcional.
4. Sigue funcionando **100% sin internet** con la última versión descargada.

**Requisito importante:**
- Para que el teléfono pueda descargar las actualizaciones desde **`latest-ota`** sin contraseña ni tokens, tu repositorio de GitHub debe ser **público**.
- Solo tendrás que reinstalar un APK nuevo en el raro caso de que se agreguen **permisos nativos de Android** o plugins nuevos del sistema. *(Si algún día quieres que incluso esas actualizaciones nativas se instalen encima sin desinstalar, guarda los 4 secretos `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` y `ANDROID_KEY_PASSWORD` en GitHub Secrets).*

---

## Nota sobre reconocimiento de voz sin internet

- El APK funciona **100% sin internet** para leer, escuchar (usando la voz `pt-BR` descargada en *Ajustes → Texto a voz* de Android), ordenar oraciones, reglas, verbos, historias, parejas y guardar todo tu progreso.
- Para que las lecciones de **Habla · Pronunciación** funcionen con buena precisión sin conexión, instala el paquete de **Portugués (Brasil)** en *Ajustes → Sistema → Idiomas → Reconocimiento de voz sin conexión*.
