### BACKLOG — DuoLio (Vertical Slices hacia Beta Familiar)

> **Regla de trabajo:** Tomamos una historia a la vez, la refinamos justo antes de implementarla (sin diseñar en cascada), la construimos en pasos cortos con `agy` y validamos en pantalla antes de pasar a la siguiente.
> **Meta de transición oficial:** Sábado 23 de enero.
> **Idiomas del primer release:** Portugués (`pt-BR`, ancla Noe), Inglés (`en-US`, ancla Teo/Mathi) y Francés (`fr-FR`, ancla Kiara), bajo principio de puertas abiertas.

---

#### 1. Slices Prioritarios (Beta Familiar — PT, EN y FR)

| ID | Estado | Slice / Historia | Objetivo concreto |
| :--- | :--- | :--- | :--- |
| **S0** | `[x] Completado` | **QA rápido de la v1.0** | Verificar en local que perfiles, temas, audios, vidas, cola de repaso y Tablero Familiar funcionen sin errores críticos antes de sumar cambios. |
| **S0.1** | `[x] Completado` | **Audios `.mp3` para `match_pairs`** | Generar y reproducir audios `.mp3` naturales (`edge-tts`) para los pares de ejercicios `match_pairs` (`<exerciseId>_p<indice>.mp3`), manteniendo Web Speech API como respaldo. |
| **S1** | `[x] Completado` | **Personalización Familiar y Fábrica Curricular** | Cerrados `Contexto_Familiar.md` (Noe, Teo, Mathi, Kiara, Hugo + Núcleo Transversal) y `Fabrica_Curricular.md` (protocolo operativo común para los 3 cuadernos de idiomas). |
| **S2** | `[x] Completado` | **Soporte Multi-unidad y 3 Idiomas (`pt`, `en`, `fr`)** | Implementado `courses.json`, selector de 3 idiomas en `TopBar` (Francés en estado "Próximamente"), integración del Bloque 1 de Inglés (`en_u1`–`en_u3`) con sus 96 audios `.mp3` y `generar_audios.py` conectado a `courses.json`. |
| **S3** | `[ ] Pendiente` | **Supabase base** | Conectar Supabase (capa gratuita) para sincronizar perfiles, XP, lecciones completadas y rachas entre dispositivos (sin login ni contraseñas, manteniendo `localStorage` como respaldo), y habilitar el entorno de Edge Functions. |
| **S4** | `[ ] Pendiente` | **Pronunciación Nivel 2 (Micrófono + IA)** | Como estudiante, quiero grabar mi voz en ejercicios de pronunciación y recibir corrección real con IA vía Supabase Edge Function (incluyendo opción *"No puedo hablar ahora"* y actualización de `schema.json` / `schema.txt`). |
| **S5** | `[~] En progreso` | **Fábrica de Contenido (PT, EN, FR) + Audios** | Producir el primer lote de unidades personalizadas en los 3 cuadernos curriculares y generar sus `.mp3` con `generar_audios.py` (incluyendo `fr-FR-DeniseNeural`).<br>• **[x] Inglés (`en-US`) Bloque 1 (U1–U3):** Completado, integrado en la app y con sus 96 audios `.mp3` generados (`en_u1` *Player One, Ready!*, `en_u2` *Squad Goals & Skills*, `en_u3` *Summer in Ilo & Movie Night*).<br>• **[ ] Portugués (`pt-BR`) Bloque 1:** Pendiente (replicar estándar + evaluar formato 4×4 vs. 4×5 para Noe).<br>• **[ ] Francés (`fr-FR`) Bloque 1:** Pendiente (replicar estándar). |
| **S6** | `[ ] Pendiente` | **Lio vivo + SFX** | Como jugador, quiero ver a Lio reaccionar con animaciones CSS, banco completo de voz en ES/EN/PT/FR (16 clips) y efectos de sonido `.mp3` para que la app se sienta viva y divertida. |
| **S7** | `[ ] Pendiente` | **Despliegue Beta Familiar** | Como familia, queremos abrir DuoLio desde celulares/tablets (GitHub Pages + Supabase) para probarla en Ilo y Arequipa antes del 23 de enero. |

---

#### 2. En paralelo (Experiencia — Reto de Mathi)
* **[x] Descubrimiento inicial (en `Contexto_Familiar.md`):** Definidas palancas de entrada orgánica (privacidad en su cuarto, rol de co-diseñador, pique sano en Tablero Familiar y opción de estilo sobrio).
* **[ ] Validación en Beta:** Observar reacción real en Ilo y evaluar si priorizar el **"Modo Sobrio / Pro"** (CSS minimalista + ocultar mascota por perfil).

---

#### 3. Pospuesto (Evaluar cerca del 23 de enero o Fase 2)
* Ruta de Inglés Avanzado FinTech & IA para Hugo.
* Rescate simbólico de racha e intros en Flow.
* Celebración de cumpleaños por perfil (`I-01` en `IDEAS.md`, meta: antes del 22 de febrero).