# -*- coding: utf-8 -*-
"""重做使用說明的 12 支童聲配音（2026-12-20 老師試聽定案：羅小東＝男2、蘿絲＝女1）。

台詞直接讀 src/guide.js，不另存一份。Gemini TTS 走 Vertex（憑證 ~/.vertexai.env），
每支生 2 版，用 Groq 聽寫（環境變數 GROQ_API_KEY）挑最接近台詞的一版。
VOICES 的語氣說明一個字都不要改，改了聲音會跑掉。
用法：python tools/gen_guide_audio.py <輸出資料夾> [只做哪幾支，如 rose_3 luodong_2]
"""
import base64, difflib, json, os, re, subprocess, sys, threading, time
import urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from google.oauth2 import service_account
import google.auth.transport.requests
from zhconv import convert

ROOT = Path(__file__).resolve().parents[1]
VOICES = {
    "luodong": ("Leda", "台灣國小五年級、十一歲的小男孩，童聲，活潑好奇、有精神，咬字清楚，自然的台灣國語口音"),
    "rose": ("Zephyr", "台灣國小五年級、十一歲的小女孩，童聲，細心可愛、有精神，咬字清楚，自然的台灣國語口音"),
}
TAKES = 2
groq_lock, groq_last = threading.Lock(), [0.0]


def load_texts():
    js = (ROOT / "src/guide.js").read_text(encoding="utf-8").split("function injectStyles")[0]
    js += "\nconsole.log(JSON.stringify({g:Object.fromEntries(Object.entries(MASCOT_META).map(([k,v])=>[k,v.greetings])),s:PAGES.map(p=>p.speech)}))"
    d = json.loads(subprocess.run(["node", "-"], input=js.encode("utf-8"), capture_output=True, check=True).stdout)
    return {f"{k}_{i+1}": (k, g[i] + d["s"][i]) for k, g in d["g"].items() for i in range(len(g))}


def spoken(t):
    """只改念法、不改意思：引號會讓模型漏念，按鍵名要念得出來。"""
    t = re.sub(r"[「」]", "", t)
    return t.replace("W A S D", "W、A、S、D").replace("Ctrl 加", "Control 加").replace("Esc ", "Escape 鍵")


def post(req, tries=7):
    for k in range(tries):
        try:
            with urllib.request.urlopen(req, timeout=240) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 503) or k == tries - 1:
                raise RuntimeError(f"{e.code} {e.read()[:300]}")
        time.sleep(15 * (k + 1))


def tts(text, voice, style, out, token, project):
    body = {"contents": [{"role": "user", "parts": [{"text": text,
                "speechMetadata": {"style": style + "。只念一次，不要加字。"}}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"voice": voice}}}}
    url = (f"https://aiplatform.googleapis.com/v1/projects/{project}"
           "/locations/global/publishers/google/models/gemini-3.8-flash-tts:generateContent")
    res = post(urllib.request.Request(url, json.dumps(body).encode(),
               {"Authorization": "Bearer " + token, "Content-Type": "application/json"}))
    out.write_bytes(base64.b64decode(res["candidates"][0]["content"]["parts"][0]["inlineData"]["data"]))


def hear(path):
    for k in range(8):
        with groq_lock:                      # 免費版每分鐘 10 次
            time.sleep(max(0, groq_last[0] + 6.2 - time.time()))
            groq_last[0] = time.time()
        r = subprocess.run(["curl", "-4", "-s", "https://api.groq.com/openai/v1/audio/transcriptions",
                            "-H", "Authorization: Bearer " + os.environ["GROQ_API_KEY"],
                            "-F", "model=whisper-large-v3-turbo", "-F", "language=zh",
                            "-F", f"file=@{path.name}"], capture_output=True, cwd=path.parent)
        d = json.loads(r.stdout or b"{}")
        if d.get("text"):
            return d["text"]
        time.sleep(10)
    raise RuntimeError(f"聽寫失敗 {path.name}: {d}")


def norm(s):
    return re.sub(r"[\W_]", "", convert(s, "zh-tw")).upper()


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    out = Path(sys.argv[1]).resolve()
    (out / "takes").mkdir(parents=True, exist_ok=True)
    texts = load_texts()
    names = sys.argv[2:] or list(texts)
    env = dict(l.strip().split("=", 1) for l in Path("~/.vertexai.env").expanduser()
               .read_text(encoding="utf-8").splitlines() if "=" in l and not l.startswith("#"))
    env = {k: v.strip('"') for k, v in env.items()}
    cred = service_account.Credentials.from_service_account_file(
        env["GOOGLE_APPLICATION_CREDENTIALS"], scopes=["https://www.googleapis.com/auth/cloud-platform"])
    cred.refresh(google.auth.transport.requests.Request())

    def one(job):
        name, t = job
        who, text = texts[name]
        wav = out / "takes" / f"{name}_{t}.wav"
        if not wav.exists():
            tts(spoken(text), *VOICES[who], wav, cred.token, env["GOOGLE_CLOUD_PROJECT"])
        a, b = norm(spoken(text)), norm(hear(wav))
        m = difflib.SequenceMatcher(None, a, b, autojunk=False)
        diff = [f"{a[i:j] or '∅'}→{b[k:l] or '∅'}" for op, i, j, k, l in m.get_opcodes() if op != "equal"]
        return name, t, m.ratio(), diff, wav

    with ThreadPoolExecutor(4) as ex:
        rows = list(ex.map(one, [(n, t) for n in names for t in range(1, TAKES + 1)]))
    for n in names:
        mine = sorted((r for r in rows if r[0] == n), key=lambda r: -r[2])
        for r in mine:
            print(f"{n} #{r[1]} {r[2]:.3f} {'｜'.join(r[3])}")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(mine[0][4]),
                        "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "24000", "-ac", "1",
                        "-b:a", "64k", str(out / f"{n}.mp3")], check=True)


if __name__ == "__main__":
    main()
