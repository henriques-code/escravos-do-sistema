"""Música de fundo original de um episódio (comédia urbana leve), sintetizada aqui mesmo: sem samples nem
músicas de terceiros, por isso não há direitos de autor de ninguém.

Uso: python tools/musica.py [id-do-episódio]
Lê os tempos das cenas em content/queue.json (correr depois de tools/voices.py) e escreve
public/<pasta-das-vozes>/musica.wav com a mesma duração do episódio. Põe "music" nas props.

- Dia: grupo ligeiro (baixo pizzicato, ukulele a contratempo, assobio, bateria de escovas), 112 bpm,
  harmonia I–vi–IV–V em dó maior.
- Noite (cena com act "night"): só baixo, acordes suaves, caixinha de música e grilos.
- Cartão final: pára o grupo e toca um "tchan-tchan" de remate.
- Baixa sozinha (-11 dB) enquanto alguém fala, para as falas ficarem sempre por cima.
"""

import json
import sys
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SR = 44100
BPM = 112
BEAT = 60 / BPM
BAR = 4 * BEAT
rng = np.random.default_rng(7)

CHORDS = [  # (fundamental do baixo, notas do acorde) em MIDI
    (36, [60, 64, 67]),  # C
    (33, [57, 60, 64]),  # Am
    (29, [57, 60, 65]),  # F
    (31, [55, 59, 62]),  # G
]
# Melodia do assobio: duas frases de 4 compassos (tempo no compasso, nota MIDI, duração em tempos).
PHRASE_A = [
    [(0, 64, .5), (.5, 67, .5), (1, 69, .5), (1.5, 67, .5), (2, 64, 1), (3, 62, .5), (3.5, 60, .5)],
    [(0, 64, 1.5), (1.5, 60, .5), (2, 57, 1), (3, 60, 1)],
    [(0, 65, .5), (.5, 69, .5), (1, 72, 1), (2, 69, .5), (2.5, 65, .5), (3, 67, 1)],
    [(0, 67, .5), (.5, 71, .5), (1, 74, 1), (2, 71, 1), (3, 67, .5), (3.5, 62, .5)],
]
PHRASE_B = [
    [(0, 72, 1), (1, 71, .5), (1.5, 69, .5), (2, 67, 1.5), (3.5, 64, .5)],
    [(0, 69, .5), (.5, 67, .5), (1, 64, 1), (2, 60, .5), (2.5, 62, .5), (3, 64, 1)],
    [(0, 65, 1), (1, 64, .5), (1.5, 62, .5), (2, 60, 1), (3, 62, 1)],
    [(0, 59, .5), (.5, 62, .5), (1, 67, 1), (2, 65, .5), (2.5, 62, .5), (3, 59, 1)],
]


def hz(midi: float) -> float:
    return 440 * 2 ** ((midi - 69) / 12)


def pluck(freq: float, seconds: float, damp: float = 0.996, bright: float = 0.5) -> np.ndarray:
    """Corda dedilhada (Karplus-Strong)."""
    n = int(seconds * SR)
    period = max(2, int(SR / freq))
    buf = rng.uniform(-1, 1, period)
    buf = bright * buf + (1 - bright) * np.convolve(buf, np.ones(3) / 3, mode="same")
    out = np.empty(n)
    for i in range(n):
        j = i % period
        out[i] = buf[j]
        buf[j] = damp * 0.5 * (buf[j] + buf[(j + 1) % period])
    return out


def env(n: int, attack: float, release: float) -> np.ndarray:
    t = np.arange(n) / SR
    e = np.minimum(t / attack, 1)
    tail = int(release * SR)
    if tail and n > tail:
        e[-tail:] *= np.linspace(1, 0, tail)
    return e


def whistle(freq: float, seconds: float) -> np.ndarray:
    n = int(seconds * SR)
    t = np.arange(n) / SR
    vib = 1 + 0.012 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(t / 0.25, 1)
    phase = 2 * np.pi * np.cumsum(freq * vib) / SR
    tone = np.sin(phase) + 0.08 * np.sin(2 * phase)
    breath = np.convolve(rng.standard_normal(n), np.ones(6) / 6, mode="same") * 0.03
    return (tone + breath) * env(n, 0.03, min(0.08, seconds / 3))


def music_box(freq: float, seconds: float) -> np.ndarray:
    n = int(seconds * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(2 * np.pi * freq * 4.2 * t) * np.exp(-t * 9)) * np.exp(-t * 2.6)


def kick() -> np.ndarray:
    n = int(0.18 * SR)
    t = np.arange(n) / SR
    f = 50 + 70 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 18)


def brush() -> np.ndarray:
    n = int(0.14 * SR)
    noise = np.diff(rng.standard_normal(n + 1))
    return np.convolve(noise, np.ones(3) / 3, mode="same") * np.exp(-np.arange(n) / SR * 28) * 0.35


def shaker() -> np.ndarray:
    n = int(0.05 * SR)
    return np.diff(rng.standard_normal(n + 1)) * env(n, 0.01, 0.03) * 0.12


def pad(notes: list[int], seconds: float) -> np.ndarray:
    n = int(seconds * SR)
    t = np.arange(n) / SR
    out = sum(np.sin(2 * np.pi * hz(m) * t) + 0.15 * np.sin(4 * np.pi * hz(m) * t) for m in notes)
    return out * env(n, 0.4, 0.5) / len(notes)


def add(track: np.ndarray, sound: np.ndarray, at: float, gain: float = 1.0) -> None:
    i = int(at * SR)
    if i >= len(track):
        return
    j = min(len(track), i + len(sound))
    track[i:j] += sound[: j - i] * gain


def laugh(seed: int = 3) -> np.ndarray:
    """Risada sintetizada (vozes de "ha-ha-ha" com vogal /a/): 3 vozes sobrepostas, sem direitos de terceiros."""
    r = np.random.default_rng(seed)
    out = np.zeros(int(2.4 * SR))
    for f0, shift, vol in [(180, 0.0, 1.0), (240, 0.07, 0.8), (140, 0.13, 0.7)]:
        for k in range(6):
            at = max(0.0, shift + k * 0.27 + r.uniform(-0.015, 0.015))
            n = int(0.17 * SR)
            tt = np.arange(n) / SR
            f = f0 * (1.12 - 0.05 * k) * (1 + 0.04 * np.sin(2 * np.pi * 6 * tt))
            ph = 2 * np.pi * np.cumsum(f) / SR
            src = sum(np.sin(h * ph) / h for h in range(1, 18))
            vowel = sum(np.sin(h * ph) / h * np.exp(-((h * f0 - c) / 250) ** 2) for h in range(1, 18) for c in (800, 1250)) * 3
            sig = (src * 0.4 + vowel + r.normal(0, 0.05, n)) * np.sin(np.pi * tt / tt[-1]) ** 1.5
            i = int(at * SR)
            out[i:i + n] += sig * vol * (1 - 0.1 * k)
    return out / (np.abs(out).max() + 1e-9)


def compose(total: float, night: float, end_card: float) -> np.ndarray:
    track = np.zeros(int(total * SR) + SR)
    bar = 0
    while bar * BAR < end_card:
        t0 = bar * BAR
        root, chord = CHORDS[bar % 4]
        is_night = t0 >= night
        phrase = PHRASE_A if (bar // 4) % 2 == 0 else PHRASE_B
        if not is_night:
            # baixo pizzicato: 1, "e" do 2, 3, aproximação no 4
            for beat, note, g in [(0, root, 1), (1.5, root + 7, .7), (2, root + 12, .8), (3, root + 7, .6)]:
                add(track, pluck(hz(note), 0.5, damp=0.993, bright=0.3) * env(int(0.5 * SR), 0.004, 0.1), t0 + beat * BEAT, 0.55 * g)
            # ukulele a contratempo (acordes curtos)
            for beat in (0.5, 1.5, 2.5, 3.5):
                strum = sum(np.pad(pluck(hz(m + 12), 0.22, damp=0.985, bright=0.7), (k * 220, 0))[: int(0.22 * SR)]
                            for k, m in enumerate(chord))
                add(track, strum * env(len(strum), 0.002, 0.06), t0 + beat * BEAT, 0.16)
            # bateria
            for beat in (0, 2):
                add(track, kick(), t0 + beat * BEAT, 0.5)
            for beat in (1, 3):
                add(track, brush(), t0 + beat * BEAT, 0.6)
            for k in range(8):
                add(track, shaker(), t0 + k * BEAT / 2 + (0.02 if k % 2 else 0), 0.8)
            # assobio (descansa um compasso em cada oito para respirar)
            if bar % 8 != 7:
                for beat, note, dur in phrase[bar % 4]:
                    add(track, whistle(hz(note + 12), dur * BEAT * 0.92), t0 + beat * BEAT, 0.09)
        else:
            add(track, pad([m - 12 for m in chord], BAR + 0.5), t0, 0.07)
            add(track, pluck(hz(root), 1.2, damp=0.997, bright=0.2) * env(int(1.2 * SR), 0.004, 0.4), t0, 0.4)
            for beat, note, dur in phrase[bar % 4][::2]:  # caixinha de música: metade das notas, devagar
                add(track, music_box(hz(note + 12), 1.2), t0 + beat * BEAT, 0.07)
        bar += 1
    # grilos na noite
    t = night
    while t < end_card:
        chirp_n = int(0.05 * SR)
        tt = np.arange(chirp_n) / SR
        chirp = np.sin(2 * np.pi * 4300 * tt) * np.sin(np.pi * tt / tt[-1]) ** 2
        for k in range(3):
            add(track, chirp, t + k * 0.075, 0.025)
        t += rng.uniform(0.6, 1.3)
    # remate: "tchan-tchan" (sol7 curto, dó longo)
    for at, notes, dur in [(end_card + 0.15, [55, 59, 62, 65], 0.18), (end_card + 0.45, [48, 60, 64, 67, 72], 1.6)]:
        hit = sum(pluck(hz(m), dur + 0.3, damp=0.998, bright=0.8) for m in notes) / len(notes) * env(int((dur + 0.3) * SR), 0.002, 0.3)
        add(track, hit, at, 0.9)
        add(track, kick(), at, 0.6)
    add(track, laugh(), end_card + 2.0, 0.55)  # risada depois da frase do cartão
    fade = int(0.8 * SR)
    track[int(total * SR) - fade:int(total * SR)] *= np.linspace(1, 0, fade)
    return track[: int(total * SR)]


def duck(track: np.ndarray, speech: list[tuple[float, float]], depth_db: float = -11) -> np.ndarray:
    """Baixa a música enquanto há fala (ataque 80 ms, saída 350 ms)."""
    hop = SR // 100
    target = np.ones(len(track) // hop + 1)
    low = 10 ** (depth_db / 20)
    for a, b in speech:
        target[int((a - 0.08) * 100):int((b + 0.05) * 100) + 1] = low
    g = np.empty_like(target)
    g[0] = target[0]
    for i in range(1, len(target)):
        k = 0.35 if target[i] < g[i - 1] else 0.03  # desce depressa, sobe devagar
        g[i] = g[i - 1] + (target[i] - g[i - 1]) * k
    return track * np.interp(np.arange(len(track)), np.arange(len(g)) * hop, g)


def wav_seconds(path: Path) -> float:
    with wave.open(str(path), "rb") as w:
        return w.getnframes() / w.getframerate()


def main() -> None:
    queue_path = ROOT / "content" / "queue.json"
    queue = json.loads(queue_path.read_text(encoding="utf-8"))
    episode_id = sys.argv[1] if len(sys.argv) > 1 else queue[0]["id"]
    item = next(q for q in queue if q["id"] == episode_id)
    scenes = item["props"]["scenes"]
    total = scenes[-1]["end"]
    night = next((s["start"] for s in scenes if s.get("act") == "night"), total)
    end_card = next((s["start"] for s in scenes if s.get("cutaway", {}).get("place") == "cartao"), total)
    speech = [(s["start"], s["start"] + wav_seconds(ROOT / "public" / s["audio"]))
              for s in scenes if s.get("audio") and s["speaker"] not in ("none", "birra")]

    music = compose(total, night, end_card)
    music = music / (np.sqrt(np.mean(music[: int(min(night, end_card) * SR)] ** 2)) + 1e-9) * 10 ** (-24 / 20)
    music = duck(music, speech)
    music = np.clip(music, -0.9, 0.9)

    folder = Path(scenes[0]["audio"]).parent if scenes[0].get("audio") else Path("audio") / episode_id
    rel = (folder / "musica.wav").as_posix()
    out = ROOT / "public" / rel
    with wave.open(str(out), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((music * 32767).astype(np.int16).tobytes())
    item["props"]["music"] = rel
    queue_path.write_text(json.dumps(queue, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"{rel}: {total:.1f}s (noite aos {night:.1f}s, cartão aos {end_card:.1f}s, {len(speech)} falas com ducking)")


if __name__ == "__main__":
    main()
