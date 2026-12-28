import asyncio
import json
import os
import edge_tts

# Voces neuronales naturales por idioma
VOICES = {
    "en-US": "en-US-JennyNeural",       # Voz femenina cálida y clara en inglés
    "pt-BR": "pt-BR-FranciscaNeural",   # Voz femenina natural en portugués de Brasil
    "fr-FR": "fr-FR-DeniseNeural",      # Voz femenina natural en francés
}

DATA_DIR = os.path.join("public", "data")
COURSES_FILE = os.path.join(DATA_DIR, "courses.json")
OUTPUT_DIR = os.path.join("public", "assets", "audio", "lessons")


async def generate_audio(text: str, voice: str, filepath: str):
    if os.path.exists(filepath) and os.path.getsize(filepath) > 0:
        print(f"  [Saltado - ya existe] {os.path.basename(filepath)}")
        return
    communicate = edge_tts.Communicate(text, voice)
    await communicate.save(filepath)
    print(f"  [Generado] {os.path.basename(filepath)} -> \"{text}\"")


async def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    if not os.path.exists(COURSES_FILE):
        print(f"No se encontró el catálogo {COURSES_FILE}.")
        return

    with open(COURSES_FILE, "r", encoding="utf-8") as f:
        catalog = json.load(f)

    for course in catalog.get("courses", []):
        course_lang = course.get("language", "en-US")
        for unit_meta in course.get("units", []):
            rel_file = unit_meta.get("file")
            if not rel_file:
                continue
            unit_path = os.path.join(DATA_DIR, rel_file)
            if not os.path.exists(unit_path):
                print(f"\n[Aviso] No se encontró {unit_path}, se omite.")
                continue

            print(f"\nProcesando {unit_path}...")
            with open(unit_path, "r", encoding="utf-8") as f:
                data = json.load(f)

            lang = data.get("language") or course_lang
            voice = VOICES.get(lang, VOICES["en-US"])

            for lesson in data.get("lessons", []):
                for ex in lesson.get("exercises", []):
                    ex_id = ex.get("id")
                    audio_text = ex.get("audio_text")
                    if ex_id and audio_text:
                        out_path = os.path.join(OUTPUT_DIR, f"{ex_id}.mp3")
                        await generate_audio(audio_text, voice, out_path)

                    if ex_id and ex.get("type") == "match_pairs":
                        for idx, pair in enumerate(ex.get("pairs", [])):
                            left_text = pair.get("left")
                            if left_text:
                                out_path = os.path.join(OUTPUT_DIR, f"{ex_id}_p{idx}.mp3")
                                await generate_audio(left_text, voice, out_path)

    print("\nProceso terminado. Todos los audios están en public/assets/audio/lessons/")


if __name__ == "__main__":
    asyncio.run(main())
