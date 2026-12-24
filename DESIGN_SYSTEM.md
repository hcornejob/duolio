# DESIGN_SYSTEM — DuoLio

## 1. Identidad Visual
- **Nombre de la app:** DuoLio
- **Concepto:** App educativa cálida, táctil y moderna inspirada en libros ilustrados, alejada del estilo plano con bordes duros de Duolingo.
- **Personalización:** El usuario puede elegir entre 7 temas de color predefinidos. Mientras no existan perfiles múltiples, incluir un selector discreto (ícono de paleta 🎨) en la barra superior para cambiar y guardar el tema activo en `localStorage`.

## 2. Tipografía (Google Fonts)
- **Display / Títulos:** `Fredoka` (weights: 600, 700)
- **UI / Cuerpo / Ejercicios:** `Plus Jakarta Sans` (weights: 500, 600, 700)

## 3. Componentes y Formas (Soft Tactile UI)
- **Botones principales (Comprobar / Continuar / Reintentar):** Forma píldora (`rounded-full`), sin borde inferior duro 3D. Usar sombra suave teñida con el color primario (`shadow-lg`) y micro-interacción táctil (`active:scale-95 transition-all`).
- **Tarjetas y opciones de ejercicio:** Bordes redondeados generosos (`rounded-2xl`), fondo `--surface`, borde sutil `1px solid var(--border)` y sombra difusa ligera. Al seleccionarse, destacar con anillo de color primario (`ring-2 ring-[var(--primary)]`) y tinte suave de fondo.
- **Fichas de `word_order`:** Forma píldora (`rounded-xl`), elevación suave, sensación de imán/ficha táctil.
- **Mapa de lecciones:** Medallones circulares (`rounded-full`) con anillo de estado (completada con check, activa con pulso suave, bloqueada en tono neutro).

## 4. Sistema de Temas (CSS Variables en `html[data-theme="..."]`)
Todas las pantallas deben consumir exclusivamente estas variables:
- `--bg`: fondo general de pantalla
- `--surface`: fondo de tarjetas y botones de opción
- `--text`: texto principal
- `--text-muted`: texto secundario
- `--border`: borde sutil de tarjetas
- `--primary`: color de botones principales y progreso
- `--primary-text`: color del texto sobre `--primary`
- `--accent`: color secundario (insignias, rachas, detalles)

### Paletas oficiales (7 temas)
1. **`duolio` (DuoLio (Base) - Claro):** bg `#FAF6EE`, surface `#FFFFFF`, text `#2A211C`, muted `#6E6259`, border `#EAE0D0`, primary `#F07B1E`, primary-text `#FFFFFF`, accent `#17B5C2`
2. **`rojinegro` (Rojinegro - Oscuro):** bg `#141418`, surface `#1F1F26`, text `#F4F4F5`, muted `#A1A1AA`, border `#2E2E38`, primary `#DC2626`, primary-text `#FFFFFF`, accent `#E4E4E7`
3. **`amarillo_azul` (Sol y Mar - Claro):** bg `#FFFDF5`, surface `#FFFFFF`, text `#172554`, muted `#52607A`, border `#FDE68A`, primary `#F5B800`, primary-text `#172554`, accent `#1D4ED8`
4. **`morado_oscuro` (Morado Real - Claro):** bg `#F5F3FF`, surface `#FFFFFF`, text `#2E1065`, muted `#6B5B8E`, border `#DDD6FE`, primary `#4C1D95`, primary-text `#FFFFFF`, accent `#27AA36`
5. **`negro_morado` (Sombra Violeta - Oscuro):** bg `#0D0D12`, surface `#181822`, text `#F5F3FF`, muted `#A19CB8`, border `#2D2A3E`, primary `#8B5CF6`, primary-text `#FFFFFF`, accent `#C4B5FD`
6. **`rosa` (Rosa Brisa - Claro):** bg `#FFF5F7`, surface `#FFFFFF`, text `#3B1D2A`, muted `#855A6C`, border `#F8DCE4`, primary `#E85D88`, primary-text `#FFFFFF`, accent `#38B2AC`
7. **`oceano` (Océano - Claro):** bg `#F0F9FF`, surface `#FFFFFF`, text `#0F2940`, muted `#4E6E8A`, border `#D4EBFA`, primary `#0284C7`, primary-text `#FFFFFF`, accent `#06B6D4`

## 5. Colores Semánticos Fijos (Invariables en todos los temas)
- **Acierto:** Verde esmeralda (`#10B981`) + ícono ✓
- **Error:** Coral alerta (`#F43F5E`) + ícono ✕ (en tema `rojinegro`, usar panel oscuro con borde e ícono coral/ámbar claro para distinguirlo del rojo primario)