// Insertos de ecrã inteiro: o telemóvel do Zé (mensagens do senhorio) e o cartão final em fundo preto.
// A app de mensagens é genérica (sem logótipo nem cores de nenhuma app real).
import type React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import type { Cutaway } from "../scenes";
import { AcampadaBackground } from "./Acampada";

type Message = NonNullable<Cutaway["messages"]>[number];

export const PhoneInsert: React.FC<{
  frame: number;
  fps: number;
  messages?: Message[];
  /** Segundos (desde o início do inserto) em que a última mensagem do Zé acaba de se escrever. */
  typeUntil: number;
}> = ({ frame, fps, messages, typeUntil }) => {
  const t = frame / fps;
  const enter = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.4)) });
  // Sem mensagens: chegou uma notificação e o telemóvel vibra.
  const buzz = !messages?.length && (t < 0.9 || (t > 1.3 && t < 2.0)) ? Math.sin(frame * 2.7) * 9 : 0;

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, filter: "blur(10px) brightness(0.55)", transform: "scale(1.08)" }}>
        <AcampadaBackground mainTent={false} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 190,
          top: 640,
          width: 700,
          height: 1240,
          borderRadius: 74,
          background: "#15171c",
          boxShadow: "0 30px 80px rgba(0,0,0,0.55)",
          transform: `translate(${buzz}px, ${(1 - enter) * 500}px) rotate(${buzz * 0.25 - 2}deg)`,
          padding: 22,
        }}
      >
        <div style={{ width: "100%", height: "100%", borderRadius: 54, overflow: "hidden", background: "#eef1f5", position: "relative" }}>
          {/* barra de estado */}
          <div style={{ display: "flex", justifyContent: "space-between", padding: "18px 40px 0", fontSize: 26, fontWeight: 700, color: "#222" }}>
            <span>11:47</span>
            <span>▂▄▆ 37%</span>
          </div>
          {!messages?.length ? (
            <>
              <div style={{ textAlign: "center", marginTop: 90, fontSize: 130, fontWeight: 300, color: "#1d2330" }}>11:47</div>
              <div style={{ textAlign: "center", fontSize: 32, color: "#4a5263" }}>sábado · Lisboa</div>
              <div
                style={{
                  margin: "70px 34px 0",
                  background: "white",
                  borderRadius: 30,
                  padding: "26px 30px",
                  boxShadow: "0 6px 20px rgba(0,0,0,0.12)",
                  transform: `scale(${interpolate(frame, [4, 12], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`,
                }}
              >
                <div style={{ fontSize: 26, color: "#6b7280", fontWeight: 700 }}>MENSAGENS · agora</div>
                <div style={{ fontSize: 38, fontWeight: 800, color: "#111", marginTop: 6 }}>Senhorio</div>
                <div style={{ fontSize: 32, color: "#333", marginTop: 4 }}>1 nova mensagem</div>
              </div>
              {buzz !== 0 && (
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 160, textAlign: "center", fontSize: 72, fontWeight: 900, color: "#ffb020", WebkitTextStroke: "3px #1b1b1b" }}>
                  BZZZ!
                </div>
              )}
            </>
          ) : (
            <>
              {/* cabeçalho da conversa */}
              <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "22px 30px", borderBottom: "2px solid #d9dee6", background: "#f8f9fb" }}>
                <div style={{ width: 70, height: 70, borderRadius: 35, background: "#8a94a6", color: "white", fontSize: 36, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  S
                </div>
                <div>
                  <div style={{ fontSize: 36, fontWeight: 800, color: "#111" }}>Senhorio</div>
                  <div style={{ fontSize: 24, color: "#6b7280" }}>visto há 1 minuto</div>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 22, padding: "30px 28px" }}>
                {messages.map((m, i) => {
                  const mine = m.from === "ze";
                  const last = i === messages.length - 1;
                  // A resposta do Zé escreve-se letra a letra enquanto ele a lê.
                  const shown = mine && last ? Math.round(m.text.length * Math.min(1, t / Math.max(0.5, typeUntil))) : m.text.length;
                  const appear = last ? interpolate(frame, [0, 6], [0, 1], { extrapolateRight: "clamp" }) : 1;
                  return (
                    <div
                      key={i}
                      style={{
                        alignSelf: mine ? "flex-end" : "flex-start",
                        maxWidth: "84%",
                        background: mine ? "#cfe3ff" : "white",
                        borderRadius: 28,
                        borderBottomRightRadius: mine ? 6 : 28,
                        borderBottomLeftRadius: mine ? 28 : 6,
                        padding: "20px 26px",
                        fontSize: 33,
                        lineHeight: 1.3,
                        color: "#1b1f27",
                        boxShadow: "0 3px 10px rgba(0,0,0,0.08)",
                        opacity: appear,
                      }}
                    >
                      {m.text.slice(0, shown)}
                      {mine && last && shown < m.text.length && <span style={{ opacity: frame % 16 < 8 ? 1 : 0 }}>|</span>}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Cartão final: corte para preto e a frase da moral. */
export const EndCard: React.FC<{ frame: number; text: string }> = ({ frame, text }) => {
  const opacity = interpolate(frame, [8, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rise = interpolate(frame, [8, 30], [30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  return (
    <AbsoluteFill style={{ backgroundColor: "black", alignItems: "center", justifyContent: "center", padding: 90 }}>
      <div style={{ opacity, transform: `translateY(${rise}px)`, color: "white", fontSize: 74, fontWeight: 900, lineHeight: 1.25, textAlign: "center", letterSpacing: 1 }}>
        {text}
      </div>
      <div style={{ position: "absolute", bottom: 220, opacity: opacity * 0.7, color: "#00c2ff", fontSize: 34, fontWeight: 800, letterSpacing: 6 }}>
        ESCRAVOS DO SISTEMA
      </div>
    </AbsoluteFill>
  );
};
