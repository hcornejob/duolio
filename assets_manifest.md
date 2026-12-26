### Inventario de Assets — DuoLio

#### 1. Mascota de DuoLio (Lio)
Guardar los archivos en `public/assets/mascots/` en formato PNG con fondo transparente (512x512 px):
1. `mascot_idle.png` — Lio en pose neutral y amigable (pantalla de inicio). Emoji respaldo: 🐱
2. `mascot_happy.png` — Lio saltando y celebrando (pantalla de victoria y acierto). Emoji respaldo: 🎉
3. `mascot_encourage.png` — Lio dando ánimo con expresión empática (cuando se pierden las vidas). Emoji respaldo: 💪

Si algún archivo PNG no existe en `public/assets/mascots/`, el componente `Mascot.jsx` muestra automáticamente el emoji de respaldo correspondiente sin renderizar íconos de imagen rota.

#### 2. Favicon e Ícono PWA
* `public/icon.svg` — Ícono vectorial de **Lio** (gatito naranja simpático con nariz coral y pecas sobre fondo turquesa `#17B5C2` con esquinas redondeadas), referenciado desde `index.html` y `public/manifest.webmanifest`.

#### 3. Audios de Pronunciación (`/public/assets/audio/`)
Guardar en `public/assets/audio/` en formato `.mp3`:
* **Ejercicios individuales (`multiple_choice`, `word_order`):** nombrados con el `id` del ejercicio (por ejemplo `e1.mp3`, `pt_e1.mp3`, `fr_e1.mp3`).
* **Ejercicios de emparejamiento (`match_pairs`):** un archivo por cada par siguiendo la convención `<exerciseId>_p<indice>.mp3` (con índice empezando en `0`, según el orden del arreglo `pairs` en el JSON).
  * Ejemplos:
    * `e3` → `e3_p0.mp3` (*Hello*), `e3_p1.mp3` (*Goodbye*), `e3_p2.mp3` (*Please*), `e3_p3.mp3` (*Thanks*)
    * `pt_e6` → `pt_e6_p0.mp3` (*Gato*), `pt_e6_p1.mp3` (*Cachorro*), `pt_e6_p2.mp3` (*Água*), `pt_e6_p3.mp3` (*Família*)
* Generados automáticamente a partir de los JSON de unidades (`en-US-JennyNeural`, `pt-BR-FranciscaNeural`, `fr-FR-DeniseNeural`) ejecutando `python generar_audios.py` (con `edge-tts`).
* En ejecución, `src/utils/speech.js` reproduce primero `/assets/audio/{id}.mp3` (o `/assets/audio/{exercise.id}_p{indice}.mp3` en `match_pairs`, con `playbackRate = 0.72` para modo lento) y utiliza Web Speech API como respaldo automático si el archivo no existe.

#### 4. Avatares Familiares y Mascotas (`/public/assets/avatars/`) — Completados
Formato PNG 512x512 px (estilo busto/retrato ilustrado consistente con Lio). El sufijo `_base` deja lista la estructura para futuras variantes con accesorios (`_gorra`, `_lentes`, etc.).

##### Familia
1. `avatar_hugo_base.png` — Hugo (respaldo: 🧔)
2. `avatar_kiara_base.png` — Kiara (respaldo: 👩)
3. `avatar_mathi_base.png` — Mathi (respaldo: ⚽)
4. `avatar_teo_base.png` — Teo (respaldo: 🥝)
5. `avatar_noe_base.png` — Noe (respaldo: 🐼)

##### Mascotas
6. `avatar_alfi_base.png` — Alfi (respaldo: 🐕)
7. `avatar_max_base.png` — Max (respaldo: 🐾)
8. `avatar_yaki_base.png` — Yaki (respaldo: 🐩)
9. `avatar_roxy_base.png` — Roxy (respaldo: 🐶)
10. `avatar_lio_base.png` — Lio (respaldo: 🐱 — puede reutilizar el rostro de `mascot_idle.png`)

#### 5. Voz y Animaciones de Lio (`/public/assets/audio/lio/`)
Separación de audio: los ejercicios usan voces humanas naturales; Lio usa una voz aguda/caricaturesca generada con `edge-tts` (`pitch="+35Hz"`, `rate="+8%"`) únicamente para reacciones y compañía.

##### Estados de animación CSS (Nivel 1 — sobre PNGs actuales)
* `idle`: flotación / respiración suave en bucle.
* `correct`: salto con rebote elástico + destello.
* `encourage`: inclinación / sacudida suave de ánimo tras error.
* `celebrate`: salto repetido + confeti al completar lección o subir racha.

##### Banco de voz inicial (16 archivos `.mp3` — 4 momentos × 4 idiomas)
Convención de nombres: `lio_{momento}_{idioma}.mp3` (`es`, `en`, `pt`, `fr`).

| Momento | Español (`es`) | Inglés (`en`) | Portugués (`pt`) | Francés (`fr`) |
| :--- | :--- | :--- | :--- | :--- |
| **greet** (Saludo) | `lio_greet_es.mp3` — *"¡Miau! ¡Hola, a practicar!"* | `lio_greet_en.mp3` — *"Meow! Ready to play?"* | `lio_greet_pt.mp3` — *"Miau! Vamos praticar?"* | `lio_greet_fr.mp3` — *"Miaou ! On y va ?"* |
| **correct** (Acierto) | `lio_correct_es.mp3` — *"¡Purr-fecto!"* | `lio_correct_en.mp3` — *"Purr-fect! Great job!"* | `lio_correct_pt.mp3` — *"Muito bem!"* | `lio_correct_fr.mp3` — *"Très bien !"* |
| **encourage** (Ánimo) | `lio_encourage_es.mp3` — *"¡Casi! Inténtalo otra vez."* | `lio_encourage_en.mp3` — *"Almost! Try again!"* | `lio_encourage_pt.mp3` — *"Quase lá! Tenta de novo."* | `lio_encourage_fr.mp3` — *"Presque ! Essaie encore."* |
| **celebrate** (Fin/Racha) | `lio_celebrate_es.mp3` — *"¡Miau! ¡Lección completada!"* | `lio_celebrate_en.mp3` — *"Woohoo! You did it!"* | `lio_celebrate_pt.mp3` — *"Incrível! Você conseguiu!"* | `lio_celebrate_fr.mp3` — *"Bravo ! Mission réussie !"* |

#### 6. Efectos de Sonido / SFX (`/public/assets/audio/sfx/`)
Clips ligeros en `.mp3` (< 30 KB cada uno) con botón de silencio independiente en `TopBar.jsx` (sin silenciar la pronunciación de las lecciones):
1. `sfx_tap.mp3` — Toque de ficha o botón ("pop" suave).
2. `sfx_correct.mp3` — Acierto (campanilla brillante ascendente).
3. `sfx_wrong.mp3` — Error (tono grave corto y suave).
4. `sfx_combo.mp3` — 3 aciertos seguidos (destello/acorde rápido).
5. `sfx_complete.mp3` — Fin de lección / Rescate de racha (fanfarria alegre con trompetas, 2–3 s).
6. `sfx_fail.mp3` — Sin vidas (tono descendente cómico suave).