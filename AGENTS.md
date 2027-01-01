# AGENTS.md — Reglas Técnicas y Operativas de DuoLío

> **Rol del documento:** Contrato operativo para agentes de código (Capa 3). Define convenciones, restricciones técnicas y reglas de higiene del repositorio. No contradecir `PRD.md`, `DESIGN_SYSTEM.md`, `assets_manifest.md` ni `schema.json`.

---

## 1. Stack y Estructura del Repositorio

* **Stack:** React + Vite + Tailwind CSS + Supabase (`profiles`, `family_settings`, Edge Function `evaluate-pronunciation`) + PWA desplegada en GitHub Pages (`/duolio/`).
* **Base path obligatorio:** Resolver siempre los recursos de `public/` con `import.meta.env.BASE_URL` (o `%BASE_URL%`). Nunca usar rutas absolutas con `/` inicial fijo.
* **Archivos temporales:** No versionar carpetas de buzón (`_nuevas_unidades/`) ni planes locales efímeros (ej. `plan.md`, mantener en `.gitignore`).
* **Privacidad del repo:** Repositorio público. No agregar documentos de gestión interna, datos personales ni secretos.

---

## 2. Reglas de Audio y Contenido

* **Entorno Python:** Ejecutar `generar_audios.py` usando el entorno virtual `.venv` existente del proyecto (`edge-tts`). No reinstalar dependencias salvo necesidad explícita.
* **Voces oficiales (`generar_audios.py`):** `en-US-JennyNeural`, `pt-BR-FranciscaNeural`, `fr-FR-DeniseNeural`.
* **Estructura de `public/assets/audio/`:**
  * `lessons/`: `{id}.mp3` (ejercicios individuales y `speak`) y `{exerciseId}_p{indice}.mp3` (índice base `0` para `match_pairs`).
  * `lio/`: 28 clips `{idioma}_{momento}.mp3`.
  * `sfx/`: 6 efectos `.mp3`.
* **Limpieza quirúrgica:** `generar_audios.py` omite archivos `.mp3` existentes mayores a `0` bytes. Al editar el texto de un ejercicio, borrar únicamente su `.mp3` antes de regenerar. **Nunca borrar `public/assets/audio/` completo** para proteger `lio/` y `sfx/`.
* **Ingesta de unidades:** Validar nuevos JSON contra `schema.json`, ubicarlos en `public/data/units/` (`{lang}_u{n}.json` en minúsculas con guion bajo) y registrarlos en `public/data/courses.json`.
* **No reordenar `pairs` en los JSON de `match_pairs`** sin regenerar los audios `_p{indice}.mp3` (el componente sí aleatoriza visualmente en runtime conservando el índice original).

---

## 3. Contratos de UI, Audio y Micrófono

* **Silencio independiente:** El botón de mute (`TopBar.jsx` y `LessonSession.jsx`, sincronizados en `localStorage`) apaga únicamente `lio/` y `sfx/`. **Nunca** silenciar `speech.js`.
* **Grabación (`SpeakExercise.jsx`):**
  * Prohibido disparar SFX o voz de Lio mientras el micrófono esté grabando.
  * Mantener tope automático de 8 segundos y liberación obligatoria de pistas (`track.stop()`) al detener, fallar o desmontar.
  * Mantener siempre visible y funcional el botón *"No puedo hablar ahora"*.
* **Tablero (`FamilyBoard.jsx`):** Estrictamente informativo; tocar una fila no debe cambiar el perfil activo.
* **Temas:** Preservar los 7 temas (`data-theme`) con tokens `--ink` y `--shadow` definidos en `DESIGN_SYSTEM.md`.

---

## 4. Supabase, IA y Migraciones

* **Acceso sin login:** Mantener compatibilidad con 5 perfiles fijos sin autenticación y respaldo automático en `localStorage`.
* **Edge Function (`evaluate-pronunciation`):** Desplegar con `--no-verify-jwt`. La clave `GEMINI_API_KEY` reside exclusivamente en Supabase Secrets (nunca en el frontend).
* **Respuesta de evaluación:** JSON estricto `{ passed, score, heardText, feedback }` con aprobación `Boolean(passed) && score >= 70`.
* **Migraciones BD (Expand & Contract):** Agregar columnas nuevas como `NULL` o con `DEFAULT` antes de subir cambios de frontend; leer con fallback seguro y eliminar columnas obsoletas solo en despliegues posteriores.

---

## 5. PWA, Build, Git, Releases y Rollback
* **Service Worker (`public/sw.js`):**
  * `vite.config.js` inyecta la versión de caché (`duolio-{version}-{timestamp}`) en cada build.
  * Cachear `.mp3` bajo `/assets/audio/` en *cache-first* únicamente si la respuesta es HTTP `200` (ignorar `206 Partial Content`).
  * Cambios en `public/manifest.webmanifest` requieren reinstalar la PWA en Android para refrescar el WebAPK.
* **Verificación obligatoria:** Ejecutar `npm run build` y confirmar cero errores antes de cerrar cualquier slice.
* **Control de Git (Regla estricta):** Prohibido ejecutar `git commit`, `git push`, `git tag` ni `git revert` con `agy`. Todos los commits y pushes los ejecuta directamente el humano (con apoyo opcional para redactar el mensaje del commit).
* **SemVer y Releases:** Subir versión en `package.json` y `package-lock.json` → commit y push a `main` (humano) → validar en vivo → crear tag anotado y GitHub Release (`v1.0.0-beta.N`, `v1.0.0`, etc.).
* **Rollback:** En frontend usar siempre `git revert` + `git push` ejecutados por el humano (nunca `git reset --hard` ni `git push --force`). En Edge Functions redesplegar la versión anterior.