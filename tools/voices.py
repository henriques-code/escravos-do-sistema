"""Gera as vozes provisórias de um episódio e acerta os tempos e o lip sync no content/queue.json.

Uso:
  python tools/voices.py [id-do-episódio] [--lipsync rhubarb|volume]
      Gera as vozes Piper (substitui os WAV em public/audio), os tempos e o lip sync.
  python tools/voices.py [id-do-episódio] --so-lipsync [--lipsync rhubarb|volume]
      NÃO mexe no áudio nem nos tempos: só recalcula o lip sync a partir dos WAV que já existem
      (usar quando o áudio veio de outro motor, ex. ElevenLabs).

- Falas: Piper (voz local pt_PT-tugão), com tom e ritmo por personagem (content/vozes.json).
- Birra: latidos sintetizados. Ação "canOpen": som de lata a abrir ("Tshhh") antes da fala.
- Tempos: cada cena dura o seu áudio + uma pausa; a seguinte começa logo a seguir.
- Lip sync -> "0" fechada, "1" meio aberta, "2" aberta, um carácter por frame (30 fps):
    volume  = volume do áudio frame a frame (método antigo);
    rhubarb = Rhubarb Lip Sync, reconhecedor fonético (fecha nas consoantes p/b/m e nas pausas).
  O Birra usa sempre o volume (latidos não são fala).

PROTÓTIPO: as vozes Piper servem para testar ritmo e sincronismo, não para publicar.
"""

import argparse
import json
import os
import subprocess
import sys
import wave
from pathlib import Path

import tempfile

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
RHUBARB = Path(r"C:\Users\Joaop\CasaCriativa-Vozes\rhubarb\rhubarb.exe")
# Formas do Rhubarb -> 3 bocas das personagens.
# X repouso, A lábios fechados (p/b/m) -> fechada; B dentes, F "u/o" arredondado, G f/v -> meio aberta;
# C, D vogais abertas, E "ó", H "l" -> aberta.
RHUBARB_TO_MOUTH = {"X": "0", "A": "0", "B": "1", "F": "1", "G": "1", "C": "2", "D": "2", "E": "2", "H": "2"}
PIPER_DIR = Path(r"C:\Users\Joaop\CasaCriativa-Vozes\piper")
PIPER_PY = PIPER_DIR / "venv" / "Scripts" / "python.exe"
PIPER_MODEL = PIPER_DIR / "vozes" / "pt_PT-tugao-medium.onnx"

SR = 22050
FPS = 30
GAP = 0.35  # pausa entre falas (s)
END_HOLD = 1.2  # tempo extra no fim do vídeo para o remate respirar (s)


def piper(text: str, length: float, noise_w: float) -> np.ndarray:
    result = subprocess.run(
        [str(PIPER_PY), "-m", "piper", "-m", str(PIPER_MODEL), "--output-raw",
         "--length-scale", str(length), "--noise-w-scale", str(noise_w), "--sentence-silence", "0.25"],
        input=text.encode("utf-8"),
        capture_output=True,
        check=True,
        # Sem isto, o Python do Piper no Windows lê o texto em cp1252 e diz "a til" em vez de "ó".
        env={**os.environ, "PYTHONUTF8": "1", "PYTHONIOENCODING": "utf-8"},
    )
    return np.frombuffer(result.stdout, dtype=np.int16).astype(np.float32) / 32768


def pitch_shift(audio: np.ndarray, factor: float) -> np.ndarray:
    """Muda o tom por reamostragem (também muda a duração; compensa-se no length do Piper)."""
    n = int(len(audio) / factor)
    return np.interp(np.linspace(0, len(audio) - 1, n), np.arange(len(audio)), audio).astype(np.float32)


def speak(text: str, cfg: dict) -> np.ndarray:
    # Gera com length * pitch para que, depois de mudar o tom, o ritmo final seja `length`.
    raw = piper(text, cfg["length"] * cfg["pitch"], cfg["noise_w"])
    out = pitch_shift(raw, cfg["pitch"]) * cfg["volume"]
    return np.clip(out, -1, 1)


def envelope(n: int, attack: float, decay: float) -> np.ndarray:
    t = np.arange(n) / SR
    return np.minimum(t / attack, 1) * np.exp(-t / decay)


def bark() -> np.ndarray:
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    freq = 520 - 260 * t / t[-1]  # desce de tom, como um "ão"
    phase = 2 * np.pi * np.cumsum(freq) / SR
    tone = sum(np.sin(phase * h) / h for h in range(1, 6))
    rng = np.random.default_rng(1)
    rough = rng.standard_normal(n) * 0.35
    return (tone * 0.5 + rough) * envelope(n, 0.01, 0.07) * 0.8


def silence(seconds: float) -> np.ndarray:
    return np.zeros(int(seconds * SR), dtype=np.float32)


def two_barks() -> np.ndarray:
    return np.concatenate([silence(0.12), bark(), silence(0.18), bark(), silence(0.3)])


def tshhh() -> np.ndarray:
    rng = np.random.default_rng(2)
    pop = rng.standard_normal(int(0.03 * SR)) * envelope(int(0.03 * SR), 0.001, 0.008)
    n = int(0.7 * SR)
    noise = rng.standard_normal(n)
    hiss = np.diff(noise, prepend=0)  # passa-altos simples: chiado
    return np.concatenate([pop, hiss * envelope(n, 0.01, 0.22) * 0.35, silence(0.25)])


def whoosh() -> np.ndarray:
    """Tenda iglu a abrir de repente: sopro de pano que sobe e acaba num "flap" (0,8 s)."""
    rng = np.random.default_rng(3)
    n = int(0.55 * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    # ruído filtrado cada vez mais agudo (média móvel que encurta)
    out = np.zeros(n)
    for i, w in enumerate(np.linspace(40, 4, 6)):
        seg = slice(i * n // 6, (i + 1) * n // 6)
        out[seg] = np.convolve(noise, np.ones(int(w)) / int(w), mode="same")[seg]
    swell = np.sin(np.pi * t / t[-1]) ** 2
    flap = rng.standard_normal(int(0.06 * SR)) * envelope(int(0.06 * SR), 0.002, 0.02)
    return np.concatenate([out * swell * 1.6, flap * 0.7, silence(0.19)]).astype(np.float32)


SFX = {"canOpen": tshhh, "tentPop": whoosh}


def write_wav(path: Path, audio: np.ndarray) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(audio, -1, 1) * 32767).astype(np.int16).tobytes())


def lipsync(audio: np.ndarray) -> str:
    hop = SR // FPS
    frames = int(np.ceil(len(audio) / hop))
    rms = np.array([np.sqrt(np.mean(audio[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(frames)])
    ref = np.percentile(rms, 95) or 1
    level = rms / ref
    codes = np.where(level < 0.12, 0, np.where(level < 0.5, 1, 2))
    # Tira tremuras de 1 frame: um frame isolado fica igual aos vizinhos.
    for i in range(1, len(codes) - 1):
        if codes[i - 1] == codes[i + 1] != codes[i]:
            codes[i] = codes[i - 1]
    return "".join(map(str, codes))


def rhubarb_lipsync(audio: np.ndarray) -> str:
    """Lip sync com o Rhubarb (reconhecedor fonético, serve para português)."""
    if not RHUBARB.exists():
        sys.exit(f"Rhubarb não encontrado em {RHUBARB}")
    frames = int(np.ceil(len(audio) / (SR // FPS)))
    with tempfile.TemporaryDirectory() as tmp:
        wav, tsv = Path(tmp) / "fala.wav", Path(tmp) / "fala.tsv"
        write_wav(wav, audio)
        subprocess.run([str(RHUBARB), "-r", "phonetic", "-f", "tsv", "-q", "-o", str(tsv), str(wav)], check=True)
        cues = []
        for line in tsv.read_text(encoding="utf-8").splitlines():
            time, shape = line.split("\t")[:2]
            cues.append((float(time), RHUBARB_TO_MOUTH.get(shape.strip(), "0")))
    codes, k = [], 0
    for f in range(frames):
        t = f / FPS
        while k + 1 < len(cues) and cues[k + 1][0] <= t:
            k += 1
        codes.append(cues[k][1] if cues else "0")
    return "".join(codes)


def read_wav(path: Path) -> np.ndarray:
    """Lê um WAV PCM 16 bits e devolve mono a SR (reamostrado se preciso)."""
    with wave.open(str(path), "rb") as w:
        rate, channels, width = w.getframerate(), w.getnchannels(), w.getsampwidth()
        raw = w.readframes(w.getnframes())
    if width != 2:
        sys.exit(f"{path}: só sei ler WAV de 16 bits (tem {width * 8} bits)")
    audio = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768
    audio = audio.reshape(-1, channels).mean(axis=1)
    if rate != SR:
        n = int(len(audio) * SR / rate)
        audio = np.interp(np.linspace(0, len(audio) - 1, n), np.arange(len(audio)), audio).astype(np.float32)
    return audio


def level(audio: np.ndarray, target_db: float = -14.0) -> np.ndarray:
    """Põe as vozes oficiais ao mesmo volume das do Piper (RMS da fala a -14 dBFS, picos limitados)."""
    active = audio[np.abs(audio) > 0.01]
    if not len(active):
        return audio
    gain = 10 ** (target_db / 20) / np.sqrt(np.mean(active ** 2))
    out = audio * gain
    peak = np.abs(out).max()
    if peak > 0.95:  # limitador suave: comprime só os picos
        out = np.tanh(out / 0.95) * 0.95
    return out.astype(np.float32)


def atempo(audio: np.ndarray, factor: float) -> np.ndarray:
    """Muda a velocidade sem mudar o tom (filtro atempo do ffmpeg)."""
    if abs(factor - 1) < 1e-3:
        return audio
    with tempfile.TemporaryDirectory() as tmp:
        src, dst = Path(tmp) / "in.wav", Path(tmp) / "out.wav"
        write_wav(src, audio)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-filter:a", f"atempo={factor}",
                        "-ar", str(SR), "-ac", "1", str(dst)], check=True)
        return read_wav(dst)


def tighten_pauses(audio: np.ndarray, max_pause: float) -> np.ndarray:
    """Encurta as pausas dentro de uma fala (vozes oficiais respiram mais do que o ritmo de um short pede)."""
    hop = SR // 100
    rms = np.array([np.sqrt(np.mean(audio[i:i + hop] ** 2)) for i in range(0, len(audio), hop)])
    quiet = rms < 0.012
    keep = np.ones(len(rms), bool)
    i = 0
    while i < len(rms):
        if quiet[i]:
            j = i
            while j < len(rms) and quiet[j]:
                j += 1
            run = j - i
            limit = int(max_pause * 100)
            if run > limit and i > 0 and j < len(rms):  # só pausas a meio (as pontas já vêm aparadas)
                cut = run - limit
                keep[i + limit // 2:i + limit // 2 + cut] = False
            i = j
        else:
            i += 1
    parts = [audio[k * hop:(k + 1) * hop] for k in range(len(rms)) if keep[k]]
    return np.concatenate(parts) if parts else audio


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("episodio", nargs="?", help="id do episódio em content/queue.json")
    parser.add_argument("--lipsync", choices=["rhubarb", "volume"], default="rhubarb")
    parser.add_argument("--so-lipsync", action="store_true", help="não gera áudio nem mexe nos tempos")
    parser.add_argument("--rate", type=float, default=1.0, help="ritmo das falas: < 1 mais depressa (ex.: 0.85)")
    parser.add_argument("--gap", type=float, default=GAP, help=f"pausa entre falas em segundos (por omissão {GAP})")
    parser.add_argument("--ficheiros", action="append", default=[], metavar="SPEAKER=PASTA[@TEMPO]",
                        help="usa PASTA/<id-da-cena>.wav (voz oficial já gerada) em vez do Piper; @TEMPO acelera só esse")
    parser.add_argument("--tempo-ficheiros", type=float, default=1.0,
                        help="acelera os --ficheiros sem mudar o tom (ffmpeg atempo), ex.: 1.4")
    parser.add_argument("--pausa-max", type=float, default=0.22,
                        help="encurta as pausas dentro das falas dos --ficheiros a este máximo (s)")
    args = parser.parse_args()
    speech_lipsync = rhubarb_lipsync if args.lipsync == "rhubarb" else lipsync
    # --ficheiros ze=PASTA@1.6 : pasta das falas oficiais e (opcional) a velocidade só dessa personagem
    files, tempos = {}, {}
    for f in args.ficheiros:
        who, spec = f.split("=", 1)
        folder, _, tempo = spec.partition("@")
        files[who] = Path(folder)
        tempos[who] = float(tempo) if tempo else args.tempo_ficheiros

    queue_path = ROOT / "content" / "queue.json"
    queue = json.loads(queue_path.read_text(encoding="utf-8"))
    voices = json.loads((ROOT / "content" / "vozes.json").read_text(encoding="utf-8"))
    episode_id = args.episodio or queue[0]["id"]
    item = next(q for q in queue if q["id"] == episode_id)

    if args.so_lipsync:
        for scene in item["props"]["scenes"]:
            if scene["speaker"] == "none" or "audio" not in scene:
                continue
            audio = read_wav(ROOT / "public" / scene["audio"])
            if scene.get("action") == "bark2":
                mouth = lipsync(audio)
            elif scene.get("action") in SFX:
                skip = len(SFX[scene["action"]]())  # o WAV começa com o efeito: boca fechada até à fala
                mouth = "0" * round(skip / SR * FPS) + speech_lipsync(audio[skip:])
            else:
                mouth = speech_lipsync(audio)
            scene["lipsync"] = mouth
            print(f"{scene['id']}: lip sync {args.lipsync}, {len(mouth)} frames")
        queue_path.write_text(json.dumps(queue, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        return

    t = 0.0
    for scene in item["props"]["scenes"]:
        if "silence" in scene:
            # Cena sem fala (reação, ação muda, cartão final): só ocupa tempo.
            scene["start"] = round(t, 2)
            scene["end"] = round(t + scene["silence"], 2)
            t = scene["end"]
            print(f"{scene['id']}: {scene['start']:.2f}s -> {scene['end']:.2f}s (sem fala)")
            continue
        if scene["speaker"] == "none" or "audio" not in scene:
            continue
        if scene.get("action") == "bark2":
            audio = two_barks()
            mouth = lipsync(audio)
        else:
            if scene["speaker"] in files:
                audio = tighten_pauses(read_wav(files[scene["speaker"]] / f"{scene['id']}.wav"), args.pausa_max)
                audio = level(atempo(audio, tempos[scene["speaker"]]))
            else:
                cfg = dict(voices[scene["speaker"]]["piper"])
                cfg["length"] *= args.rate
                audio = speak(scene["text"], cfg)
            mouth = speech_lipsync(audio)
            if scene.get("action") in SFX:
                sfx = SFX[scene["action"]]()
                # A boca fica fechada durante o som da lata; só mexe na fala.
                mouth = "0" * round(len(sfx) / SR * FPS) + mouth
                audio = np.concatenate([sfx, audio])

        write_wav(ROOT / "public" / scene["audio"], audio)
        duration = len(audio) / SR
        scene["start"] = round(t, 2)
        scene["end"] = round(t + duration + args.gap, 2)
        scene["lipsync"] = mouth
        t = scene["end"]
        print(f"{scene['id']}: {scene['start']:.2f}s -> {scene['end']:.2f}s")

    item["props"]["scenes"][-1]["end"] = round(t + END_HOLD, 2)
    queue_path.write_text(json.dumps(queue, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Duração total: {t + END_HOLD:.1f}s")


if __name__ == "__main__":
    main()
