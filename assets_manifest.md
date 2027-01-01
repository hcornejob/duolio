# Assets Manifest — DuoLío

**Rol del documento:** Inventario técnico y convenciones de medios (Capa 3). Documento publicable en el repositorio. Define rutas, formatos y reglas de reproducción de imágenes, íconos y audios vigentes en `v1.0.0-beta.1`.

---

## 1. Reglas Generales de Rutas y Caché

* **Base path obligatorio:** Todo asset en `public/` debe resolverse con `import.meta.env.BASE_URL` (o `%BASE_URL%`) para compatibilidad con GitHub Pages (`/duolio/`). Nunca usar `/` inicial fijo.
* **Caché PWA (`public/sw.js`):** Los archivos `.mp3` bajo `/assets/audio/` (`lessons/`, `lio/`, `sfx/`) operan en estrategia *cache-first* almacenando únicamente respuestas HTTP `200` (evita errores con `206 Partial Content`).

---

## 2. Mascota (`public/assets/mascots/`)

Estilo vectorial minimalista de contorno negro monolínea grueso (compatible con `2px solid var(--ink)`), colores planos y fondo transparente (`512×512 px`, PNG RGBA).

| Archivo | Uso / Estado | Estado en código |
| --- | --- | --- |
| `mascot_idle.png` | Pose estándar de cuerpo completo (mapa y pantalla de inicio) | Activo |
| `mascot_happy.png` | Celebración / victoria de lección | Activo |
| `mascot_encourage.png` | Ánimo tras respuesta incorrecta | Activo |
| `mascot_face.png` | Rostro expresivo para contenedores compactos y base de íconos PWA | Activo (íconos/avatar; pendiente en `Mascot.jsx` → `S6-C`) |
| `mascot_correct.png` | Pose de acierto rápido por ejercicio | Pendiente de crear e integrar en `Mascot.jsx` (`S6-C`) |

---

## 3. Íconos PWA (`public/`)

Generados en PNG a partir de `mascot_face.png` sobre fondo blanco sólido (`#FFFFFF`) con ~15 % de margen para compatibilidad completa en iOS y Android (`icon.svg` permanece como respaldo vectorial en `index.html`).

* `public/apple-touch-icon.png` — `180×180 px` (iOS Safari).
* `public/icon-192.png` — `192×192 px` (`any`).
* `public/icon-512.png` — `512×512 px` (`any` y `maskable`).
* `public/icon.svg` — Respaldo vectorial enlazado en `index.html`.

---

## 4. Avatares (`public/assets/avatars/`)

* **Inventario:** 10 archivos PNG RGBA optimizados (peso total reducido de `13.08 MB` a `2.00 MB`, máximo `512×512 px`):
  * **5 avatares humanos:** exclusivos de cada perfil en `ProfileSettingsModal.jsx` (un perfil no puede seleccionar el rostro de otro).
  * **5 avatares de mascotas compartidas:** seleccionables por cualquier perfil (incluye `avatar_lio_base.png`, derivado de `mascot_face.png`).

---

## 5. Audio (`public/assets/audio/`)

### 5.1. Audios de Lecciones (`public/assets/audio/lessons/`)

* **Generación:** Pre-generados con `generar_audios.py` usando `edge-tts` dentro del entorno virtual Python (`.venv`).
* **Voces oficiales:**
  * Inglés (`en-US`): `en-US-JennyNeural`
  * Portugués (`pt-BR`): `pt-BR-FranciscaNeural`
  * Francés (`fr-FR`): `fr-FR-DeniseNeural`
* **Convención de nombres:**
  * Ejercicios individuales (`multiple_choice`, `word_order`, `speak`): `{id}.mp3`
  * Pares (`match_pairs`): `{exerciseId}_p{indice}.mp3` (índice base `0`; impide reordenar `pairs` en el JSON de la unidad sin regenerar audios, aunque el componente sí mezcla visualmente las columnas en runtime).
* **Reproducción (`src/utils/speech.js`):** Velocidad normal (`1.0x`) y lenta (`0.72x`), con degradación automática a Web Speech API si falta un `.mp3`. **Nunca se silencia** con el botón de mute.

### 5.2. Voz de la Mascota (`public/assets/audio/lio/`)

* **Origen:** 28 clips `.mp3` generados con ElevenLabs (voz masculina joven, relajada y cercana).
* **Convención:** `{idioma}_{momento}.mp3`
  * **Idiomas (4):** `es`, `en`, `pt`, `fr`
  * **Momentos (7):** `greet`, `correct_1`, `correct_2`, `correct_3`, `encourage_1`, `encourage_2`, `celebrate`
* **Reglas de reproducción (`src/utils/soundEffects.js`):**
  * `greet`: en `es` si `XP = 0`; 50/50 (`es` / curso) con progreso; siempre en el idioma nuevo al cambiar de curso en `TopBar.jsx`.
  * Resto de clips: 70 % idioma del curso / 30 % `es`; aciertos dosificados (~40 %) sin repetir consecutivamente.
  * Anti-solapamiento: `stopLioVoice()` corta el clip al pulsar *Continuar*, salir de la lección o reproducir un audio de ejercicio.

### 5.3. Efectos de Sonido (`public/assets/audio/sfx/`)

6 clips `.mp3` ligeros controlados desde `src/utils/soundEffects.js`:

* **Sintetizados en Python:** `sfx_tap.mp3`, `sfx_correct.mp3`, `sfx_wrong.mp3`, `sfx_combo.mp3`, `sfx_fail.mp3`.
* **Externo (fanfarria de victoria):** `sfx_complete.mp3`.

### 5.4. Contrato de Silencio y Micrófono

* El botón de silencio (`TopBar.jsx` y `LessonSession.jsx`, sincronizados vía `localStorage`) apaga únicamente `lio/` + `sfx/`.
* Ningún clip de `lio/` ni `sfx/` puede dispararse mientras el micrófono esté grabando en `SpeakExercise.jsx`.
