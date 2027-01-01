# Design System — DuoLío (Editorial Pop)

**Rol del documento:** Contrato visual y de interfaz (Capa 3). Documento técnico publicable en el repositorio. Define tokens CSS, tipografía, temas y patrones de componentes vigentes.

---

## 1. Dirección Visual y Marca

* **Estilo (Editorial Pop):** Alto contraste, superficies limpias, bordes gráficos de `2px solid var(--ink)` y sombras sólidas desplazadas (`--shadow`) sin difuminado. Sin adornos decorativos innecesarios.
* **Marca visible:** **DuoLío** (con tilde), renderizada vía componente React (`src/components/BrandLogo.jsx`) para adaptarse automáticamente a los 7 temas claros y oscuros.
* **Enfoque:** *Mobile-first*, navegación compacta y sin scroll innecesario en pantallas de selección.

---

## 2. Tipografía

* **Display / Títulos / Marca:** `Space Grotesk` (cargada en `index.html`).
* **Cuerpo / UI / Ejercicios:** `Plus Jakarta Sans` (con respaldo `sans-serif` del sistema).

---

## 3. Sistema Multi-Tema (`html[data-theme="..."]`)

La app soporta **7 temas** persistidos por perfil (`src/index.css` y `src/utils/themes.js`). Todos conservan las 8 variables base (`--bg`, `--surface`, `--text`, `--text-muted`, `--border`, `--primary`, `--primary-text`, `--accent`) más `--ink` (borde protagonista `2px`) y `--shadow` (sombra sólida).

| `data-theme` | Modo | `--bg` | `--surface` | `--text` | `--text-muted` | `--primary` (`--primary-text`) | `--accent` | `--ink` (borde 2px) | `--shadow` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **duolio** *(Base)* | Claro | `#FAF7F2` | `#FFFFFF` | `#18181B` | `#52525B` | `#FF6B2C` (`#FFFFFF`) | `#A3E635` | `#18181B` | `#18181B` |
| **rojinegro** | Oscuro | `#141418` | `#1F1F26` | `#F4F4F5` | `#A1A1AA` | `#DC2626` (`#FFFFFF`) | `#E4E4E7` | `#3F3F46` | `#000000` |
| **amarillo_azul** | Claro | `#FFFDF5` | `#FFFFFF` | `#172554` | `#52607A` | `#F5B800` (`#172554`) | `#1D4ED8` | `#172554` | `#172554` |
| **morado_oscuro** | Claro | `#F5F3FF` | `#FFFFFF` | `#2E1065` | `#6B5B8E` | `#4C1D95` (`#FFFFFF`) | `#27AA36` | `#2E1065` | `#2E1065` |
| **negro_morado** | Oscuro | `#0D0D12` | `#181822` | `#F5F3FF` | `#A19CB8` | `#8B5CF6` (`#FFFFFF`) | `#C4B5FD` | `#4C1D95` | `#000000` |
| **rosa** | Claro | `#FFF5F7` | `#FFFFFF` | `#3B1D2A` | `#855A6C` | `#E85D88` (`#FFFFFF`) | `#38B2AC` | `#3B1D2A` | `#3B1D2A` |
| **oceano** | Claro | `#F0F9FF` | `#FFFFFF` | `#0F2940` | `#4E6E8A` | `#0284C7` (`#FFFFFF`) | `#06B6D4` | `#0F2940` | `#0F2940` |

* **Uso de `--border`:** Se reserva para divisores internos suaves (tablas, separadores en modales); `--ink` se usa para contornos principales.
* **Colores semánticos fijos (invariables en los 7 temas):**
  * **Acierto:** `#10B981` + ícono `✓` (borde `2px solid var(--ink)` y sombra sólida).
  * **Error:** `#F43F5E` + ícono `✕` *(en `rojinegro`, panel oscuro con borde/ícono coral-ámbar claro para distinguirlo del rojo primario)*.

---

## 4. Clases Utilitarias y Componentes

* **Utilidades base (`src/index.css`):** `.pop-card`, `.pop-btn`, `.pop-badge`, `.pop-selected`, `.btn-primary-pill` y `.card-soft` (borde `2px solid var(--ink)` + sombra sólida).
* **Botones principales (`Comprobar`, `Continuar`, `Reintentar`):** Fondo `var(--primary)`, texto `var(--primary-text)`, borde `2px solid var(--ink)`, sombra `3px 3px 0px var(--shadow)`. Al presionar: desplazamiento táctil `translate(2px, 2px)` y `box-shadow: 1px 1px 0px var(--shadow)`.
* **Tarjetas de ejercicio (`MultipleChoice`, `MatchPairs`, `SpeakExercise`):** Fondo `var(--surface)`, borde `2px solid var(--ink)`, sombra `3px 3px 0px var(--shadow)`, `rounded-xl`. Estado seleccionado (`.pop-selected`): borde `3px solid var(--accent)`, fondo `var(--accent-soft)` y sombra `0 0 0 2px var(--ink), 4px 4px 0px var(--shadow)`. En `MultipleChoice`, insignias numéricas `[1]`–`[4]`.
* **Fichas (`WordOrder`):** Estilo etiqueta táctil con borde `2px solid var(--ink)`, sombra `2px 2px 0px var(--shadow)`, `rounded-lg`.
* **Barra superior (`TopBar.jsx`):** Marca `DuoLío` a la izquierda; controles agrupados a la derecha: selector de idioma, botón de silencio independiente (`🔊`/`🔇`), píldora única clickable `🔥 · ⚡` hacia el Tablero Familiar y avatar del perfil activo (abre `ProfileSettingsModal`).
* **Selector de perfiles (`ProfileSelector.jsx`):** 5 filas horizontales compactas que evitan scroll en móvil y mantienen visible el acceso al Tablero Familiar.
* **Mapa de lecciones (`LessonMap.jsx`):** Cabeceras de unidad con borde `2px` y sombra sólida; medallones circulares (`✓` completada en verde fijo `#10B981`, `★` activa con `--primary` y etiqueta clickable `EMPEZAR`, bloqueada con `--border` sin sombra dura). Mascota Lio espejada hacia la izquierda.
* **Tablero (`FamilyBoard.jsx`):** Barra superior con `DuoLío` + `← Volver` y título en una línea; filas estrictamente informativas (no disparan cambio de perfil).

---

## 5. Mascota e Íconos PWA

* **Integración de Lio (`Mascot.jsx`):** Ilustración vectorial minimalista de contorno negro monolínea uniforme, compatible nativamente con `2px solid var(--ink)`. Globos de diálogo estilo viñeta limpia (`border-2 border-[var(--ink)]`, sombra `2px 2px 0px`).
* **Íconos PWA (`public/`):** Generados en PNG desde `mascot_face.png` sobre fondo blanco sólido (`#FFFFFF`) con ~15 % de margen (`apple-touch-icon.png` 180×180, `icon-192.png` con propósito `any`, e `icon-512.png` con propósitos `any` y `maskable`).

---

## 6. Integración con Barras del Sistema Móvil *(Objetivo S7.1)*

* `manifest.webmanifest`: color neutro (`#18181B`) en `theme_color` y `background_color` para evitar choques con temas oscuros o alternos en WebAPK.
* `meta name="theme-color"`: sincronizado dinámicamente a `--surface` en `src/utils/themes.js` para fundir la barra superior con el encabezado.
* `color-scheme` (`light` / `dark`) declarado por tema y `background-color: var(--bg)` explícito en `html` y `body`.
