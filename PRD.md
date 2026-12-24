# PRD — DuoLio (v1.0)

## 1. Objetivo
Construir **DuoLio**, una Aplicación Web Progresiva (PWA) cálida, táctil y ligera para practicar idiomas básicos (Inglés `en-US` y Portugués `pt-BR`, nivel Pre-A1), sin registro ni base de datos externa.

## 2. Alcance actual
* **Incluido:**
  * Soporte multi-idioma (`en-US` desde `unidad_01_en.json` y `pt-BR` desde `unidad_01_pt.json`) con selector en la barra superior y persistencia del idioma elegido en `localStorage` (`duolio_language_v1`).
  * Mapa de lecciones con 3 tipos de ejercicios interactivos (`multiple_choice`, `word_order`, `match_pairs`), barra de progreso, 3 vidas por lección y cola de repaso para respuestas falladas al final de la lección.
  * Pronunciación híbrida: reproducción prioritaria de audios `.mp3` naturales pre-generados con `edge-tts` en `public/assets/audio/{id}.mp3` (velocidad normal `1.0` y lenta `0.72`), con respaldo automático usando Web Speech API según el campo `language` de la unidad activa.
  * Efectos de sonido sintetizados con Web Audio API (sin dependencias externas), preparados para migrar a clips `.mp3` de SFX.
  * Sistema visual **Soft Tactile UI** (`DESIGN_SYSTEM.md`) con tipografías Fredoka y Plus Jakarta Sans, 7 temas oficiales (`duolio`, `rojinegro`, `amarillo_azul`, `morado_oscuro`, `negro_morado`, `rosa`, `oceano`), selector de paleta en vivo y persistencia por perfil.
  * Favicon e ícono PWA personalizado de **Lio** (`public/icon.svg`, gatito naranja con nariz pecosa sobre fondo turquesa `#17B5C2`).
  * Perfiles familiares y Tablero Familiar con persistencia local multi-perfil (`duolio_family_v1`), avance de lecciones independiente por idioma, XP acumulado, racha diaria y botón discreto **"Reiniciar progreso"** con confirmación.
* **Excluido (para fases futuras):** Login con contraseña, base de datos en la nube (Supabase/Firebase), práctica de pronunciación por micrófono con IA, ligas públicas y tienda de recompensas.

## 3. Pantallas principales
1. **Inicio (Mapa de Unidad):**
   * Barra superior (`TopBar`): marca **DuoLio**, avatar del perfil activo (abre configuración de perfil/tema/cambio de usuario), acceso al Tablero Familiar (🏆), racha diaria (🔥), XP acumulado (⚡) y selector de idioma (🇺🇸 EN / 🇧🇷 PT).
   * Cabecera de unidad con mascota y camino vertical de medallones circulares cargados dinámicamente desde `unidad_01_en.json` o `unidad_01_pt.json`: completadas en verde (✓), siguiente disponible activa con pulso suave (★) y posteriores bloqueadas (🔒).
2. **Pantalla de Ejercicio:**
   * Barra superior: botón salir (✕), barra de progreso horizontal y contador de vidas (3 corazones).
   * Área central: pregunta, botones de pronunciación normal y lenta (`.mp3` o Web Speech API) y zona interactiva según el `type` del ejercicio.
   * Botón inferior fijo en píldora: **"Comprobar"**.
   * Panel inferior de feedback con colores semánticos fijos: verde esmeralda (`#10B981`) si acierta y coral alerta (`#F43F5E`) si falla (mostrando la respuesta correcta, restando 1 corazón y agregando el ejercicio a la cola de repaso; en `rojinegro` con contraste ámbar/coral diferenciado del primario).
   * Si pierde los 3 corazones, muestra la pantalla de **"Sin vidas"** con opción de reintentar la lección o volver al mapa.
3. **Pantalla de Victoria:**
   * Muestra mascota celebrando, XP ganados (+10 XP por lección completada + 5 XP bono sin errores), actualización de racha diaria y botón **"Continuar"** para volver al mapa.

## 4. Requisitos técnicos
* Stack: Vite + React + Tailwind CSS v4 + Service Worker (`public/sw.js`, estrategia *network-first* para `.json` y *cache-first* para `.mp3` en `/assets/audio/`).
* Diseño responsive *mobile-first* adaptado a los 7 temas mediante variables CSS en `html[data-theme="..."]`.
* Los datos de las unidades se leen dinámicamente desde `unidad_01_en.json` y `unidad_01_pt.json`, validados contra `schema.json`.
* Si no existen imágenes en `public/assets/mascots/` o `public/assets/avatars/`, se muestran emojis de respaldo automáticamente sin íconos de imagen rota.

## 5. Perfiles Familiares y Tablero Familiar
* **Pantalla de Selección de Perfil (estilo Netflix):** Al abrir DuoLio, se muestran las tarjetas de los 5 perfiles familiares precargados (Hugo, Kiara, Mathi, Teo y Noe), cada uno con su avatar y su tema de color propio. Al seleccionar un perfil, toda la interfaz adopta automáticamente su tema y carga su progreso independiente (XP, racha diaria y lecciones completadas por idioma).
* **Personalización por perfil:** Desde la barra superior (tocando su avatar), cada usuario puede cambiar su **avatar** (entre los 10 disponibles: los 5 integrantes, Alfi, Max, Yaki, Roxy y Lio), su **tema de color** (los 7 temas de `DESIGN_SYSTEM.md`) y su **nombre visible**.
* **Tablero Familiar:** Accesible desde la pantalla de selección de perfil y desde un ícono de trofeo/familia en `TopBar.jsx`. Muestra:
  * Lista de los 5 perfiles ordenados por XP (o racha), con su avatar, días de racha (🔥), XP acumulados (⚡) y un indicador de si ya completaron al menos 1 lección hoy (✅ / ⏳).
  * **Meta Familiar Semanal:** Barra de progreso compartida que suma los XP de toda la familia en la semana (meta configurable, por defecto 250 XP) para celebrar recompensas en casa.
* **Almacenamiento (Fase actual):** Persistencia multi-perfil en `localStorage` (`duolio_family_v1`), estructurada como un arreglo de objetos `profiles[]` listo para migrar en el futuro a Supabase/Firebase cuando se use en dispositivos separados.