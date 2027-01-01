# PRD — DuoLío (v1.0.0-beta.1)

**Rol del documento:** Especificación funcional del producto vigente (Capa 2). Documento técnico publicable en el repositorio; describe qué hace la aplicación hoy, su arquitectura y sus límites de alcance.

---

## 1. Resumen y Propósito

**DuoLío** es una Aplicación Web Progresiva (PWA) ligera y *mobile-first* para el aprendizaje de idiomas (Inglés `en-US`, Portugués `pt-BR` y Francés `fr-FR`). Nació como un proyecto educativo familiar enfocado en contenido personalizado, acceso sin fricción (estilo perfiles sin contraseña) y sincronización ligera entre dispositivos.

---

## 2. Arquitectura y Stack Técnico

* **Frontend:** React + Vite, desplegado como PWA estática en GitHub Pages (`/duolio/`) vía GitHub Actions.
* **Persistencia dual:** Supabase (tablas `profiles` y `family_settings` con RLS) para sincronización en la nube + `localStorage` como respaldo local instantáneo.
* **Evaluación de pronunciación (IA):** Supabase Edge Function (`evaluate-pronunciation`, sin JWT) conectada a Gemini API (`gemini-3.5-flash-lite`).
* **Contenido desacoplado:** Catálogo en `public/data/courses.json` y unidades independientes en `public/data/units/*.json`, validadas contra `schema.json`.
* **Audio:** Audios de ejercicios pre-generados con `edge-tts` (respaldo automático con Web Speech API), clips de voz de la mascota y efectos de sonido en `.mp3`.

---

## 3. Alcance Funcional Actual

### 3.1. Cursos y Motor de Lecciones

* **Multi-idioma y multi-unidad:** Selector de idioma en `TopBar` con persistencia por perfil (`en-US`, `pt-BR`, `fr-FR`). Bloque 1 activo con 9 unidades, 36 lecciones y 168 ejercicios.
* **Mapa de progreso (`LessonMap`):** Visualización por unidad con autoscroll suave al nodo activo (`★`) y acceso directo desde la etiqueta `EMPEZAR`.
* **4 tipos de ejercicio:**
  * `multiple_choice` (opción múltiple, con mezcla Fisher-Yates).
  * `word_order` (ordenar palabras, con mezcla Fisher-Yates).
  * `match_pairs` (emparejar pares con audio individual por índice).
  * `speak` (grabación por micrófono evaluada con IA + botón obligatorio *"No puedo hablar ahora"* para saltar sin penalización).
* **Mecánica de sesión (`LessonSession`):** Barra de progreso, traducciones de apoyo (`translation`), 3 vidas por lección y cola de repaso al final para ejercicios fallados.

### 3.2. Audio, Mascota y SFX

* **Pronunciación híbrida:** Reproducción prioritaria de `.mp3` locales (`public/assets/audio/lessons/`) a velocidad normal (`1.0x`) y lenta (`0.72x`), con degradación automática a Web Speech API.
* **Mascota (`Lio`):** Ilustraciones PNG monolínea (`public/assets/mascots/`) y 28 clips de voz multilingüe (`public/assets/audio/lio/`) con dosificación automática y corte inmediato al avanzar o reproducir ejercicios.
* **Efectos de sonido (SFX):** 6 clips ligeros (`sfx_tap`, `sfx_correct`, `sfx_wrong`, `sfx_combo`, `sfx_complete`, `sfx_fail`) en `public/assets/audio/sfx/`.
* **Silencio independiente:** Control sincronizado entre `TopBar` y `LessonSession` (persistido en `localStorage`). Silencia únicamente SFX y voz de la mascota, sin afectar nunca el audio de los ejercicios.

### 3.3. Perfiles, Sincronización y Tablero

* **Selector de perfiles sin login:** Lista compacta de 5 perfiles fijos con progreso independiente por idioma (unidades completadas, XP acumulado y racha diaria).
* **Refresco inteligente en la nube:** Sincronización en segundo plano tras mutaciones y refresco automático desde Supabase ante eventos clave (montaje, foco de pestaña, cambio de perfil y apertura de tablero) con *throttle* de ~3 s.
* **Configuración de perfil (`ProfileSettingsModal`):** Cambio de tema visual, selección de avatar (rostro propio exclusivo + 5 avatares de mascotas compartidas) y reinicio de progreso con confirmación.
* **Tablero compartido (`FamilyBoard`):** Vista estrictamente informativa con ranking de XP, rachas y progreso frente a la meta semanal compartida.

### 3.4. Interfaz y PWA

* **Sistema visual Editorial Pop (`DESIGN_SYSTEM.md`):** 7 temas configurables (`data-theme`) con bordes marcados (`--ink`), sombras sólidas (`--shadow`), tipografía *Space Grotesk* + *Plus Jakarta Sans* y marca visible `DuoLío`.
* **Instalación y caché:** Íconos PNG dedicados (`apple-touch-icon.png` 180×180, `icon-192.png` con propósito `any`, e `icon-512.png` con propósitos `any` y `maskable`), manifest PWA y Service Worker con versionado automático de caché en cada compilación (`duolio-{version}-{timestamp}`).

---

## 4. Restricciones y Contratos Clave

* Los archivos de unidades y el catálogo deben cumplir `schema.json`.
* No se debe reordenar el arreglo `pairs` en el JSON de una unidad sin regenerar sus audios `{exerciseId}_p{indice}.mp3` (el componente `MatchPairs` sí aleatoriza visualmente en runtime conservando el índice original).
* Los secretos de IA (`GEMINI_API_KEY`) residen exclusivamente en Supabase Secrets; nunca en el cliente.
* Ningún sonido de UI o mascota puede dispararse mientras el micrófono esté grabando en `SpeakExercise`.

---

## 5. Fuera de Alcance Actual (Evolución Futura)

* Autenticación de usuarios (OAuth / contraseñas) y panel de administración.
* Hiper-personalización de contenido por perfil transversal a todos los idiomas.
* Unidades extendidas con refuerzo espaciado y mayor número de lecciones por unidad (previsto desde Bloque 2).
* Animaciones CSS de la mascota (`Mascot.jsx`) y avatares subidos o generados con IA.
* Ligas públicas, monetización o tienda de recompensas.
