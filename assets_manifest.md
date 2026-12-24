# Inventario de Assets — DuoLio

## 1. Mascota de DuoLio (Lio)
Guardar los archivos en `public/assets/mascots/` en formato PNG con fondo transparente (512x512 px):

1. `mascot_idle.png` — Lio en pose neutral y amigable (pantalla de inicio). Emoji respaldo: 🐶
2. `mascot_happy.png` — Lio saltando y celebrando (pantalla de victoria y acierto). Emoji respaldo: 🎉
3. `mascot_encourage.png` — Lio dando ánimo con expresión empática (cuando se pierden las vidas). Emoji respaldo: 💪

Si algún archivo PNG no existe en `public/assets/mascots/`, el componente `Mascot.jsx` muestra automáticamente el emoji de respaldo correspondiente sin renderizar íconos de imagen rota.

## 2. Favicon e Ícono PWA
- `public/icon.svg` — Ícono vectorial de **Lio** (gatito naranja simpático con nariz coral y pecas sobre fondo turquesa `#17B5C2` con esquinas redondeadas), referenciado desde `index.html` y `public/manifest.webmanifest`.

## 3. Audios de Pronunciación
Guardar en `public/assets/audio/` en formato `.mp3`, nombrados con el `id` de cada ejercicio (por ejemplo `e1.mp3`, `pt_e1.mp3`):

- Generados automáticamente a partir de `unidad_01_en.json` (`en-US-JennyNeural`) y `unidad_01_pt.json` (`pt-BR-FranciscaNeural`) ejecutando `python generar_audios.py` (con `edge-tts`).
- En ejecución, `src/utils/speech.js` reproduce primero `/assets/audio/{exercise.id}.mp3` (con `playbackRate = 0.72` para modo lento) y utiliza Web Speech API como respaldo automático si el archivo no existe.

## Avatares Familiares y Mascotas (`/public/assets/avatars/`)
Formato PNG 512x512 px (estilo busto/retrato ilustrado consistente con Lio). El sufijo `_base` deja lista la estructura para futuras variantes con accesorios (`_gorra`, `_lentes`, etc.).

### Familia
1. `avatar_hugo_base.png` — Hugo (respaldo: 🧔)
2. `avatar_kiara_base.png` — Kiara (respaldo: 👩)
3. `avatar_mathi_base.png` — Mathi (respaldo: ⚽)
4. `avatar_teo_base.png` — Teo (respaldo: 🥝)
5. `avatar_noe_base.png` — Noe (respaldo: 🐼)

### Mascotas
6. `avatar_alfi_base.png` — Alfi (respaldo: 🐕)
7. `avatar_max_base.png` — Max (respaldo: 🐾)
8. `avatar_yaki_base.png` — Yaki (respaldo: 🐩)
9. `avatar_roxy_base.png` — Roxy (respaldo: 🐶)
10. `avatar_lio_base.png` — Lio (respaldo: 🐱 — puede reutilizar el rostro de `mascot_idle.png`)