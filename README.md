# DuoLío

Aplicación Web Progresiva (PWA) ligera y *mobile-first* para el aprendizaje de idiomas (**Inglés `en-US`**, **Portugués `pt-BR`** y **Francés `fr-FR`**), diseñada con contenido desacoplado en JSON, acceso por perfiles sin contraseña, sincronización en la nube y evaluación de pronunciación con IA.

---

## Características principales

* **Multi-idioma y contenido desacoplado:** Cursos configurables mediante `public/data/courses.json` y unidades independientes en `public/data/units/*.json` validadas con `schema.json`.
* **4 tipos de ejercicio:** Opción múltiple (`multiple_choice`), orden de palabras (`word_order`), emparejar pares (`match_pairs`) y pronunciación con micrófono (`speak`, con botón *"No puedo hablar ahora"*).
* **Audio híbrido y mascota:** Audios de ejercicios pre-generados en `.mp3` con `edge-tts` (velocidad normal `1.0x` y lenta `0.72x`, con respaldo en Web Speech API), clips de voz de la mascota y efectos de sonido con control de silencio independiente.
* **Perfiles y sincronización ligera:** Acceso directo para 5 perfiles con progreso independiente, tablero compartido informativo, sincronización en Supabase y respaldo automático en `localStorage`.
* **Interfaz *Editorial Pop* y PWA:** 7 temas configurables (`data-theme`), tipografía *Space Grotesk* + *Plus Jakarta Sans*, instalación en móvil y Service Worker con caché versionado automáticamente en cada compilación.

---

## Stack técnico

* **Frontend:** React + Vite + Tailwind CSS
* **Backend y sincronización:** Supabase (tablas `profiles` y `family_settings` con RLS)
* **Evaluación de pronunciación (IA):** Supabase Edge Function (`evaluate-pronunciation`, `--no-verify-jwt`) conectada a Gemini API (`gemini-3.5-flash-lite`)
* **Síntesis de audio:** Python (`.venv`) + `edge-tts` (`generar_audios.py`)
* **Despliegue:** GitHub Pages (`/duolio/`) vía GitHub Actions

---

## Desarrollo local

### 1. Requisitos previos
* Node.js (v20 o superior; CI usa v22 LTS) y `npm`
* Python 3 con entorno virtual (`.venv`) para la generación de audios

### 2. Instalación y ejecución
```bash
npm install
npm run dev
```

Para generar la compilación de producción:
```bash
npm run build
```

### 3. Variables de entorno y secretos
* **Frontend (`.env` local / GitHub Actions Secrets):** Configurar las credenciales públicas `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (copiables desde `.env.example`).
* **Edge Function (Supabase Secrets):** La clave `GEMINI_API_KEY` reside exclusivamente en Supabase Secrets y nunca se expone en el cliente.

### 4. Generación de audios de lecciones
Activar el entorno virtual Python del proyecto y ejecutar el script de síntesis:
```bash
source .venv/bin/activate
python generar_audios.py
```
El script utiliza `edge-tts` (`en-US-JennyNeural`, `pt-BR-FranciscaNeural`, `fr-FR-DeniseNeural`) y omite archivos `.mp3` existentes mayores a `0` bytes. Para regenerar un audio tras editar un ejercicio, eliminar únicamente ese `.mp3` antes de ejecutar el script.

---

## Estructura relevante

```text
public/
  data/
    courses.json          # Catálogo de idiomas y unidades
    units/*.json          # Unidades de contenido validadas contra schema.json
  assets/
    audio/
      lessons/            # Audios de ejercicios ({id}.mp3 y {exerciseId}_p{indice}.mp3)
      lio/                # Clips de voz de la mascota
      sfx/                # Efectos de sonido de UI
    avatars/              # Avatares optimizados (PNG)
    mascots/              # Ilustraciones de la mascota (PNG)
  sw.js                   # Service Worker con caché auto-versionado
src/                      # Componentes React, temas y lógica de sincronización
generar_audios.py         # Generador de audios con edge-tts
```

---

## Documentación técnica del repositorio

* `PRD.md` — Especificación funcional vigente y límites de alcance.
* `DESIGN_SYSTEM.md` — Tokens CSS, temas (`data-theme`) y patrones de interfaz (*Editorial Pop*).
* `assets_manifest.md` — Convenciones e inventario de imágenes, íconos y audios.
* `schema.json` — Esquema JSON Draft-07 para validación de unidades.
* `AGENTS.md` — Reglas técnicas, convenciones y flujo de build/releases para agentes de código.
