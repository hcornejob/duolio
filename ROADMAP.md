# ROADMAP — DuoLio (Plan hacia el 20 de enero)

## 1. Arquitectura de Trabajo
- **Cuaderno `DuoLio_Proyecto`:** `ROADMAP.md`, `PRD.md`, `DESIGN_SYSTEM.md`, `schema.json`, `assets_manifest.md`.
- **Cuadernos de Contenido (3):** `Curriculo_Ingles` (ruta General y ruta Avanzada FinTech & IA), `Curriculo_Portugues`, `Curriculo_Frances`.
- **Desarrollo:** Repositorio en GitHub + edición quirúrgica en laptop Lenovo (Linux) con Antigravity CLI.

---

## 2. Cronograma de Ejecución

### Día 1 (Vacaciones) — Descubrimiento y Personalización
- [ ] Conversar con Kiara sobre sus intereses específicos para su ruta de Francés.
- [ ] Definir los temas clave de la ruta **Inglés Avanzado (FinTech + IA)** para Hugo.
- [ ] Cerrar el archivo `Contexto_Familiar.md` (Noe, Teo, Mathi, Kiara, Hugo y mascotas) y cargarlo en los cuadernos de idiomas.

### Semana 1 (20 al 26 de diciembre) — Base Técnica, Lio Vivo y Primer Contenido
- [ ] Subir el proyecto actual desde Windows a GitHub y clonarlo en la laptop Lenovo (Linux).
- [ ] En Antigravity CLI: implementar soporte **multi-unidad y multi-ruta** (`courses.json`) para `en_general`, `en_fintech_ai`, `pt_general` y `fr_general`.
- [ ] Actualizar `generar_audios.py` para incluir francés (`fr-FR-DeniseNeural`) y generar el **banco de voz de Lio** (16 clips `.mp3` con tono agudo de gatito en ES/EN/PT/FR).
- [ ] Implementar **animaciones CSS de Lio** (reposo, rebote de acierto, sacudida de error y celebración) + reproducción de su voz en reacciones clave.
- [ ] Producir en Notebook el primer lote jugable y generar sus `.mp3`:
  - Inglés General: 2 a 3 unidades (foco inicial en chicos / Mathi).
  - Inglés FinTech & IA: 1 a 2 unidades para Hugo.
  - Portugués: 2 unidades.
  - Francés: 1 a 2 unidades para Kiara.
- [ ] Crear en Flow las intros cinematográficas cortas y sumar el **rescate simbólico de racha** en Antigravity CLI.

### Semana 2 (27 de diciembre al 2 de enero) — Nube y Lanzamiento Suave
- [ ] Publicar PWA en GitHub Pages.
- [ ] Conectar **Supabase** (capa gratuita) únicamente para sincronizar perfiles, XP, lecciones completadas y rachas entre dispositivos.
- [ ] **Hito — Beta Familiar:** Instalar DuoLio en los celulares/tablets de la casa (aún con Super Duolingo activo como respaldo).

### Semanas 3 y 4 (3 al 19 de enero) — Pruebas Reales y Ajuste de Personalización
- [ ] Uso diario en casa: observar qué les engancha y dónde se traban o aburren.
- [ ] Ajustar dificultad, agregar nuevas unidades en Notebook y afinar la personalización según el feedback real de los chicos y Kiara.
- [ ] Corregir bugs de audio, diseño móvil o sincronización.

### 20 de enero — Transición Oficial
- [ ] Cierre de Super Duolingo y uso 100% en DuoLio con rachas activas y contenido probado.

---

## 3. Fase 2 (Post 20 de enero — Sin presión de fecha)
- [ ] **Micro-animaciones de Lio con Flow:** Reemplazar poses estáticas por clips cortos en WebP animado o `<video>` mudo en bucle.
- [ ] **Práctica de pronunciación (micrófono):** Prototipo comparativo entre **Azure Pronunciation Assessment** y **Gemini Audio multimodal** vía Supabase Edge Functions.
- [ ] **Panel de Papá + Personalización Semanal con IA:** Registro de errores por perfil y generación asistida de misiones semanales a medida mediante Gemini API.
- [ ] **Accesorios de avatares:** Variantes desbloqueables en Flow por metas cumplidas.