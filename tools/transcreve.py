"""Transcreve ficheiros WAV com o faster-whisper (local, CPU) e devolve JSON {ficheiro: texto}.
Usado pelo QC (tools/qc.ts) para confirmar que cada fala diz o texto da legenda.
O áudio é lido com o módulo wave e passado como array (16 kHz mono): o PyAV instalado não é compatível
com a leitura de ficheiros do faster-whisper 1.2.1 ("metadata_errors"), tal como no tts-lab/saidas/verifica.py.
Uso: python tools/transcreve.py saida.json fala1.wav fala2.wav ..."""
import json
import sys
import wave

import numpy as np
from faster_whisper import WhisperModel


def load_16k(path: str) -> np.ndarray:
    with wave.open(path) as w:
        sr, ch, width = w.getframerate(), w.getnchannels(), w.getsampwidth()
        raw = w.readframes(w.getnframes())
    dtype = {1: np.uint8, 2: np.int16, 4: np.int32}[width]
    x = np.frombuffer(raw, dtype).astype(np.float32)
    x = (x - 128) / 128 if width == 1 else x / float(np.iinfo(dtype).max)
    if ch > 1:
        x = x.reshape(-1, ch).mean(1)
    n = int(len(x) * 16000 / sr)
    return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x).astype(np.float32)


out, files = sys.argv[1], sys.argv[2:]
model = WhisperModel("small", device="cpu", compute_type="int8")
result = {}
for f in files:
    segments, _ = model.transcribe(load_16k(f), language="pt")
    result[f] = "".join(s.text for s in segments).strip()
    print(f"{f}: {result[f]}", flush=True)
with open(out, "w", encoding="utf-8") as fh:
    json.dump(result, fh, ensure_ascii=False, indent=1)
