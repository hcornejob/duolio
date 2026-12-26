import asyncio
import glob
import json
import os
import edge_tts

# Voces neuronales naturales por idioma
VOICES = {
    "en-US": "en-US-JennyNeural",       # Voz femenina cálida y clara en inglés
    "pt-BR": "pt-BR-FranciscaNeural",   # Voz femenina natural en portugués de Brasil
}

OUTPUT_DIR = os.path.join("public", "assets", "audio")


async def generate_audio(text: str, voice: str, filepath: str):
    if os.path.exists(filepath):
        print(f"  [Saltado - ya existe] {os.path.basename(filepath)}")
        return
    communicate = edge_tts.Communicate(text, voice)
    await communicate.save(filepath)
    print(f"  [Generado] {os.path.basename(filepath)} -> \"{text}\"")


async def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    json_files = sorted(glob.glob("unidad_*.json"))

    if not json_files:
        print("No se encontraron archivos unidad_*.json en la raíz.")
        return

    for jf in json_files:
        print(f"\nProcesando {jf}...")
        with open(jf, "r", encoding="utf-8") as f:
            data = json.load(f)

        lang = data.get("language", "en-US")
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

    print("\nProceso terminado. Todos los audios están en public/assets/audio/")


if __name__ == "__main__":
    asyncio.run(main())