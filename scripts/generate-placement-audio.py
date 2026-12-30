import asyncio, json, pathlib
import edge_tts
ROOT = pathlib.Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / "src/data/placement-listening.json").read_text(encoding="utf-8"))
OUT = ROOT / "public/audio/placement"
OUT.mkdir(parents=True, exist_ok=True)
VOICE = "zh-CN-XiaoxiaoNeural"
async def main():
    sem = asyncio.Semaphore(4)
    async def generate(item):
        async with sem:
            target = OUT / (item["id"] + ".mp3")
            if target.exists() and target.stat().st_size > 1000: return
            for attempt in range(3):
                try:
                    await edge_tts.Communicate(item["audio"], VOICE, rate="-5%").save(str(target))
                    if target.stat().st_size < 1000: raise RuntimeError("MP3 is too small")
                    print(f"Generated {target.name}: {target.stat().st_size} bytes")
                    return
                except Exception:
                    if attempt == 2: raise
                    await asyncio.sleep(2 + attempt)
    await asyncio.gather(*(generate(x) for x in DATA))
    print(f"Verified {len(DATA)} Mandarin MP3 files with {VOICE}")
if __name__ == "__main__": asyncio.run(main())
