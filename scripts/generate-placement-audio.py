import asyncio, json, pathlib
from gtts import gTTS
from gtts.tts import gTTSError
ROOT = pathlib.Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / "src/data/placement-listening.json").read_text(encoding="utf-8"))
OUT = ROOT / "public/audio/placement"
OUT.mkdir(parents=True, exist_ok=True)

def generate(item):
    target = OUT / (item["id"] + ".mp3")
    if target.exists() and target.stat().st_size > 1000:
        return target.stat().st_size
    last_error = None
    for attempt in range(4):
        try:
            gTTS(text=item["audio"], lang="zh-CN", tld="com", slow=False).save(str(target))
            size = target.stat().st_size
            if size < 1000:
                raise RuntimeError("Generated MP3 is unexpectedly small")
            print(f"Generated {target.name}: {size} bytes")
            return size
        except Exception as exc:
            last_error = exc
            if attempt < 3:
                import time; time.sleep(2 + attempt * 2)
    raise RuntimeError(f"Could not generate {item['id']}: {last_error}")

async def main():
    sem = asyncio.Semaphore(2)
    async def limited(item):
        async with sem:
            return await asyncio.to_thread(generate, item)
    sizes = await asyncio.gather(*(limited(item) for item in DATA))
    print(f"Verified {len(sizes)} Mandarin MP3 files; total {sum(sizes)} bytes")

if __name__ == "__main__": asyncio.run(main())
