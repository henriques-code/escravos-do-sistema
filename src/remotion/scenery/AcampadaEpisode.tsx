// Episódio passado na acampada do Rossio: a família chega carregada, o Zé monta uma tenda "T3"
// num lugar de estacionamento, o Birra muda-se para lá e no fim anoitece.
// Os acontecimentos vêm do campo `act` das cenas; os planos (geral / médio / grande) do campo `shot`.
import type React from "react";
import { AbsoluteFill, Easing, interpolate, spring } from "remotion";
import { Birra, Ginja, TiaZe, ZeManel } from "../characters";
import { lipsyncMouth, speechEnergy, type Scene, type Speaker } from "../scenes";
import { blocking, gesture, reaction } from "../staging";
import { AcampadaBackground, GINJA_FIST, HeldSign, P, pt, Tent } from "./Acampada";

type Who = Exclude<Speaker, "none">;

/** Onde está cada personagem (px no ecrã 1080x1920) e o tamanho do PNG (para achar a cara). */
const SPOT: Record<Who, { left: number; bottom: number; h: number; rigW: number; rigH: number; face: [number, number] }> = {
  tia: { left: 40, bottom: 20, h: 700, rigW: 489, rigH: 716, face: [244, 190] },
  ze: { left: 150, bottom: 250, h: 560, rigW: 651, rigH: 720, face: [300, 200] },
  ginja: { left: 470, bottom: 380, h: 520, rigW: 472, rigH: 719, face: [279, 127] },
  birra: { left: 650, bottom: 20, h: 300, rigW: 584, rigH: 719, face: [282, 272] },
};

/** Tenda "T3" da família: cúpula grande + cúpula pequena ao lado ("os quartos"). */
const T3 = (() => {
  const z = 2.6;
  const s = 935 / z;
  const base = P(0.6, 0, z);
  const w = 2.5 * s; // enorme: "queres montar uma tenda ou um prédio?!"
  return { cx: base.x, by: base.y, w, door: base.x + w * 0.12, side: { cx: base.x - w * 0.62, w: 1.2 * s } };
})();
/** O Birra deitado à porta da tenda (a porta da cúpula grande está desviada para a direita). */
const BIRRA_DOOR = { cx: T3.door, by: T3.by + 4, h: 140 };

const ease = (x: number) => {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
};
const actStart = (scenes: Scene[], act: NonNullable<Scene["act"]>) => scenes.find((s) => s.act === act)?.start;

/** Lugar de estacionamento pintado no chão e a placa azul "P": a piada da Tia Zé. */
const Parking: React.FC = () => {
  const line = (x1: number, z1: number, x2: number, z2: number) =>
    `M${pt(x1 - 0.04, 0, z1)} L${pt(x2 - 0.04, 0, z2)} L${pt(x2 + 0.04, 0, z2)} L${pt(x1 + 0.04, 0, z1)} Z`;
  const pole = P(2.15, 0, 3.1);
  const signTop = P(2.15, 2.3, 3.1);
  const s = 935 / 3.1;
  return (
    <g>
      <g fill="#f4f1e6" opacity={0.92}>
        <path d={line(-0.3, 2.1, -0.3, 3.6)} />
        <path d={line(2.0, 2.1, 2.0, 3.6)} />
        <path d={`M${pt(-0.3, 0, 3.55)} L${pt(2.0, 0, 3.55)} L${pt(2.0, 0, 3.65)} L${pt(-0.3, 0, 3.65)} Z`} />
      </g>
      <rect x={pole.x - 5} y={signTop.y} width={10} height={pole.y - signTop.y} fill="#9aa0a8" />
      <rect x={pole.x - 0.28 * s} y={signTop.y - 0.56 * s} width={0.56 * s} height={0.56 * s} rx={10} fill="#1f5fbf" stroke="#fff" strokeWidth={5} />
      <text x={pole.x} y={signTop.y - 0.12 * s} textAnchor="middle" fontFamily="Arial Black, Arial" fontWeight={900} fontSize={0.44 * s} fill="#fff">
        P
      </text>
    </g>
  );
};

/** Tralhas da família: geleira, televisão antiga, sacos, mantas, cadeiras e o saco da tenda. */
const Gear: React.FC<{ dx: number; packed: boolean }> = ({ dx, packed }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <g transform={`translate(${dx} 0)`}>
      {/* sombra */}
      <ellipse cx={905} cy={1672} rx={210} ry={22} fill="#000" opacity={0.2} />
      {/* televisão antiga de tubo, com antena */}
      <g>
        <path d="M985 1462 L955 1400 M1005 1462 L1040 1404" stroke="#555" strokeWidth={5} strokeLinecap="round" />
        <rect x={930} y={1460} width={140} height={118} rx={14} fill="#5a524a" />
        <rect x={944} y={1474} width={96} height={86} rx={18} fill="#22303a" />
        <path d="M952 1484 Q975 1478 990 1490" stroke="#6f8796" strokeWidth={4} fill="none" opacity={0.7} />
        <circle cx={1054} cy={1494} r={6} fill="#c9b98f" />
        <circle cx={1054} cy={1516} r={6} fill="#c9b98f" />
      </g>
      {/* geleira enorme */}
      <g>
        <rect x={780} y={1540} width={170} height={118} rx={12} fill="#2f6fc0" />
        <rect x={772} y={1528} width={186} height={30} rx={10} fill="#f2f4f7" />
        <rect x={835} y={1515} width={60} height={14} rx={7} fill="#d6dbe2" />
        <rect x={780} y={1600} width={170} height={10} fill="#245798" />
      </g>
      {!packed && (
        <>
          {/* cadeiras de praia dobradas, encostadas */}
          <g stroke="#7b5b3a" strokeWidth={7} strokeLinecap="round">
            <path d="M700 1660 L760 1470 M745 1660 L705 1480" />
          </g>
          <path d="M704 1500 L758 1492 L748 1590 L712 1596 Z" fill="#e0533f" opacity={0.95} />
          {/* sacos */}
          <ellipse cx={690} cy={1650} rx={70} ry={34} fill="#3f8a4d" />
          <path d="M650 1625 Q690 1590 730 1625" stroke="#2c6237" strokeWidth={6} fill="none" />
          <ellipse cx={1010} cy={1640} rx={62} ry={36} fill="#c78b2b" />
          <path d="M975 1612 Q1010 1580 1045 1612" stroke="#8f611b" strokeWidth={6} fill="none" />
          {/* mantas enroladas */}
          <rect x={800} y={1474} width={110} height={52} rx={26} fill="#b0456b" />
          <rect x={800} y={1474} width={110} height={52} rx={26} fill="none" stroke="#7d2c4b" strokeWidth={4} strokeDasharray="10 12" />
          {/* saco da tenda */}
          <rect x={860} y={1652} width={150} height={44} rx={22} fill="#476b3b" />
          <rect x={905} y={1652} width={10} height={44} fill="#2f4a27" />
        </>
      )}
    </g>
  </svg>
);

/** Placa de cartão pendurada na tenda: "T3 · VISTA PARA O TEJO". `fall` 0–1 = a cair. */
const Plaque: React.FC<{ show: number; fall: number }> = ({ show, fall }) => {
  if (show <= 0) return null;
  const x = T3.door;
  const y = T3.by - T3.w * 0.47;
  const drop = fall * (T3.by - y - 36);
  const rot = fall * 82 + Math.sin(fall * 9) * 10 * (1 - fall);
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <g opacity={show} transform={`translate(${x} ${y + drop}) rotate(${rot}) scale(${(0.6 + 0.4 * show) * 1.35})`}>
        {fall === 0 && <path d="M-70 -48 L0 -92 L70 -48" stroke="#5b4630" strokeWidth={3} fill="none" />}
        <rect x={-120} y={-50} width={240} height={96} rx={8} fill="#d9a865" stroke="#9c6b31" strokeWidth={4} />
        <text x={0} y={-6} textAnchor="middle" fontFamily='"Segoe Print", "Comic Sans MS", cursive' fontWeight={900} fontSize={40} fill="#1b1b1b">
          T3
        </text>
        <text x={0} y={30} textAnchor="middle" fontFamily='"Segoe Print", "Comic Sans MS", cursive' fontWeight={900} fontSize={22} fill="#c62828">
          VISTA PARA O TEJO
        </text>
      </g>
    </svg>
  );
};

/** Saco pendurado na mão (coordenadas do PNG; a pega entra no punho). */
const HangingBag: React.FC<{ x: number; y: number; color: string; dark: string; w?: number; swing: number }> = ({ x, y, color, dark, w = 120, swing }) => (
  <svg width={10} height={10} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <g transform={`rotate(${swing} ${x} ${y})`}>
      <path d={`M${x - w * 0.22} ${y + 95} Q${x} ${y - 10} ${x + w * 0.22} ${y + 95}`} stroke={dark} strokeWidth={9} fill="none" />
      <rect x={x - w / 2} y={y + 90} width={w} height={w * 0.95} rx={w * 0.2} fill={color} />
      <rect x={x - w / 2} y={y + 90 + w * 0.3} width={w} height={10} fill={dark} opacity={0.6} />
      <rect x={x - w * 0.3} y={y + 90 + w * 0.55} width={w * 0.6} height={w * 0.22} rx={8} fill={dark} opacity={0.35} />
    </g>
  </svg>
);

/** Telemóvel agarrado no punho direito do Zé (o ecrã acende quando chega a mensagem). */
const PhoneInFist: React.FC<{ glow: number }> = ({ glow }) => (
  <svg width={10} height={10} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <g transform="rotate(-12 600 130)">
      <rect x={574} y={18} width={54} height={118} rx={10} fill="#1d1f24" />
      <rect x={579} y={26} width={44} height={96} rx={6} fill="#7fc4ff" opacity={0.35 + 0.65 * glow} />
      <rect x={585} y={40} width={30} height={9} rx={4} fill="#fff" opacity={0.8 * glow} />
      <rect x={585} y={56} width={22} height={7} rx={3} fill="#fff" opacity={0.6 * glow} />
    </g>
  </svg>
);

/** Frente de uma cadeira de praia (tapa as pernas de quem está sentado). */
const BeachChair: React.FC<{ cx: number; seatY: number; floorY: number; w: number }> = ({ cx, seatY, floorY, w }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <g stroke="#7b5b3a" strokeWidth={9} strokeLinecap="round">
      <path d={`M${cx - w * 0.46} ${seatY} L${cx - w * 0.36} ${floorY}`} />
      <path d={`M${cx + w * 0.46} ${seatY} L${cx + w * 0.36} ${floorY}`} />
      <path d={`M${cx - w * 0.3} ${floorY - 6} L${cx + w * 0.3} ${seatY + 30}`} opacity={0.8} />
    </g>
    <path
      d={`M${cx - w / 2} ${seatY - 18} Q${cx} ${seatY + 4} ${cx + w / 2} ${seatY - 18} L${cx + w / 2 - 6} ${seatY + 34} Q${cx} ${seatY + 52} ${cx - w / 2 + 6} ${seatY + 34} Z`}
      fill="#e0533f"
    />
    {[0.25, 0.5, 0.75].map((k) => (
      <path key={k} d={`M${cx - w / 2 + w * k} ${seatY - 12} L${cx - w / 2 + w * k} ${seatY + 40}`} stroke="#f6e7c8" strokeWidth={10} opacity={0.85} />
    ))}
    <rect x={cx - w / 2 - 8} y={seatY - 24} width={w + 16} height={12} rx={6} fill="#8a6440" />
    {/* braços da cadeira, de lado */}
    <g stroke="#8a6440" strokeWidth={12} strokeLinecap="round">
      <path d={`M${cx - w * 0.62} ${seatY - 70} L${cx - w * 0.5} ${seatY - 70} L${cx - w * 0.5} ${seatY - 18}`} fill="none" />
      <path d={`M${cx + w * 0.62} ${seatY - 70} L${cx + w * 0.5} ${seatY - 70} L${cx + w * 0.5} ${seatY - 18}`} fill="none" />
    </g>
  </svg>
);

/** Encosto da cadeira de praia, por trás de quem está sentado. */
const ChairBack: React.FC<{ cx: number; seatY: number; w: number; h: number }> = ({ cx, seatY, w, h }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <g stroke="#7b5b3a" strokeWidth={10} strokeLinecap="round">
      <path d={`M${cx - w * 0.5} ${seatY} L${cx - w * 0.56} ${seatY - h}`} />
      <path d={`M${cx + w * 0.5} ${seatY} L${cx + w * 0.56} ${seatY - h}`} />
    </g>
    <path d={`M${cx - w * 0.55} ${seatY - h + 8} L${cx + w * 0.55} ${seatY - h + 8} L${cx + w * 0.5} ${seatY - 10} L${cx - w * 0.5} ${seatY - 10} Z`} fill="#c8432f" />
    {[-0.3, 0, 0.3].map((k) => (
      <path key={k} d={`M${cx + w * k} ${seatY - h + 10} L${cx + w * k * 0.92} ${seatY - 12}`} stroke="#f6e7c8" strokeWidth={14} opacity={0.75} />
    ))}
  </svg>
);

/** Almofada do Birra à porta da tenda. */
const DogBed: React.FC<{ cx: number; y: number; w: number }> = ({ cx, y, w }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <ellipse cx={cx} cy={y + 8} rx={w * 0.62} ry={w * 0.2} fill="#000" opacity={0.18} />
    <ellipse cx={cx} cy={y} rx={w * 0.6} ry={w * 0.2} fill="#a3342c" />
    <ellipse cx={cx} cy={y - 4} rx={w * 0.6} ry={w * 0.12} fill="#c4473c" />
  </svg>
);

/** "Zzz" a subir por cima do Birra a dormir. */
const Snore: React.FC<{ x: number; y: number; frame: number }> = ({ x, y, frame }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {[0, 1, 2].map((i) => {
      const u = ((frame / 30 + i * 0.6) % 1.8) / 1.8;
      return (
        <text
          key={i}
          x={x + 20 + u * 50}
          y={y - u * 90}
          fontFamily="Arial Black, Arial"
          fontWeight={900}
          fontSize={26 + i * 8}
          fill="#e8f0ff"
          stroke="#1b2a4a"
          strokeWidth={4}
          paintOrder="stroke"
          opacity={Math.sin(Math.PI * u)}
        >
          Z
        </text>
      );
    })}
  </svg>
);

export const AcampadaEpisode: React.FC<{ scenes: Scene[]; frame: number; fps: number }> = ({ scenes, frame, fps }) => {
  const seconds = frame / fps;
  const scene = scenes.find((s) => seconds >= s.start && seconds < s.end) ?? scenes[scenes.length - 1];
  const frameInScene = frame - Math.round(scene.start * fps);
  const current = scene.speaker;
  const talking = (who: Who) => current === who && scene.action !== "bark2" && !scene.silence;
  const mouthOf = (who: Who) => (current === who ? lipsyncMouth(scene, frameInScene) : undefined);
  const energyOf = (who: Who) => (current === who ? speechEnergy(scene, frameInScene) : undefined);

  // --- chegada: entram todos pela direita, a andar
  const arriveT = actStart(scenes, "arrive");
  const arrival = (delay: number) => {
    if (arriveT == null) return { x: 0, y: 0, tilt: 0 };
    const u = (seconds - arriveT - delay) / 1.6;
    if (u >= 1) return { x: 0, y: 0, tilt: 0 };
    const step = Math.sin(Math.PI * (seconds - arriveT) * 2.4);
    const walking = u > 0;
    return { x: 700 * (1 - ease(u)), y: walking ? -Math.abs(step) * 18 : 0, tilt: walking ? step * 3 : 0 };
  };
  const arr = { ginja: arrival(0), birra: arrival(0.15), ze: arrival(0.35), tia: arrival(0.55) };

  // --- tenda: rebenta aberta na cena "tentPop"
  const popScene = scenes.find((s) => s.action === "tentPop");
  const popT = popScene ? popScene.start + 0.25 : Infinity;
  const popped = seconds >= popT;
  const popScale = popped ? spring({ frame: frame - Math.round(popT * fps), fps, config: { damping: 8, stiffness: 160 } }) : 0;
  const popShake = popped && seconds - popT < 0.5 ? Math.sin((seconds - popT) * 60) * 10 * (1 - (seconds - popT) / 0.5) : 0;

  // --- placa da tenda
  const plaqueT = actStart(scenes, "tentPlaque");
  const plaqueShow = plaqueT == null ? 0 : interpolate(seconds, [plaqueT + 0.3, plaqueT + 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fallT = actStart(scenes, "plaqueFall");
  const plaqueFall = fallT == null ? 0 : interpolate(seconds, [fallT + 0.35, fallT + 1.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });

  // --- cartazes
  const signPop = (act: NonNullable<Scene["act"]>) => {
    const t = actStart(scenes, act);
    return t == null ? 0 : interpolate(seconds, [t, t + 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
  };
  const ginjaSign = signPop("ginjaSign");
  // o Ginja ainda está a acabar o cartaz: as letras aparecem enquanto ele o lê
  const ginjaScene = scenes.find((s) => s.act === "ginjaSign");
  const ginjaReveal = ginjaScene
    ? interpolate(seconds, [ginjaScene.start + 0.35, ginjaScene.start + 0.35 + (ginjaScene.end - ginjaScene.start) * 0.75], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;
  const tiaSign = signPop("tiaSign");

  // --- noite
  const nightT = actStart(scenes, "night");
  const night = nightT == null ? 0 : interpolate(seconds, [nightT, nightT + 1.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // --- Birra: vai para a porta da tenda, dá três voltas e deita-se
  const birraT = actStart(scenes, "birraTent");
  const front = SPOT.birra;
  const frontBox = { cx: front.left + (front.rigW * front.h) / front.rigH / 2, by: 1920 - front.bottom, h: front.h };
  let birra = { ...frontBox, sx: 1, sy: 1, bob: 0 };
  if (birraT != null && seconds >= birraT) {
    const t = seconds - birraT;
    const k = ease(t / 1.4);
    birra = {
      cx: frontBox.cx + (BIRRA_DOOR.cx - frontBox.cx) * k,
      by: frontBox.by + (BIRRA_DOOR.by - frontBox.by) * k,
      h: frontBox.h + (BIRRA_DOOR.h - frontBox.h) * k,
      sx: t > 1.4 && t < 2.6 ? Math.cos(2 * Math.PI * 3 * ((t - 1.4) / 1.2)) : 1,
      sy: 1 - 0.18 * ease((t - 2.6) / 0.4),
      bob: t < 1.4 ? -Math.abs(Math.sin(Math.PI * t * 3)) * 14 * (1 - k * 0.6) : 0,
    };
  }
  const lying = birraT != null && seconds >= birraT + 2.6;
  const lieDrop = lying && birraT != null ? birra.h * 0.2 * ease((seconds - birraT - 2.6) / 0.4) : 0;
  const birraDeep = birra.by < 1540; // já atrás do Ginja (mais fundo na praça)
  const birraWidth = (front.rigW * birra.h) / front.rigH;
  const birraBarking = current === "birra" && scene.action === "bark2";
  const asleep = night > 0.5 && !(fallT != null && seconds >= fallT);

  // --- adereços: sacos na chegada, telemóvel do senhorio
  const carrying = seconds < popT;
  const phoneScene = scenes.find((s) => s.cutaway?.place === "telemovel");
  const phoneOn = phoneScene != null && seconds >= phoneScene.start && (nightT == null || seconds < nightT);
  const phoneGlow = phoneOn ? 0.5 + 0.5 * Math.abs(Math.sin(seconds * 2.2)) : 0;
  const swing = (k: number) => Math.sin(seconds * 6 + k) * (arr.ze.x > 0 ? 10 : 3);

  // --- à noite estão sentados em cadeiras de praia à porta da tenda
  const seated = nightT != null && seconds >= nightT;
  const SEAT = { cut: 0.3, seat: 0.17 }; // corta 30% de baixo; o assento fica a 17% da altura acima do chão

  // --- posições, gestos e sustos
  const pos = (who: Who) => blocking(scenes, who, seconds);
  const ges = (who: Who) => gesture(scenes, who, seconds);
  const rea = (who: Who) => reaction(scenes, who, frame, fps, who === "birra" ? 0.5 : 0.8);
  const P_ = { tia: pos("tia"), ze: pos("ze"), ginja: pos("ginja") };
  const G = { tia: ges("tia"), ze: ges("ze"), ginja: ges("ginja") };
  const R = { tia: rea("tia"), ze: rea("ze"), ginja: rea("ginja") };

  const style = (who: "tia" | "ze" | "ginja"): React.CSSProperties => {
    const s = SPOT[who];
    const a = arr[who];
    const drop = seated ? (SEAT.cut - SEAT.seat) * s.h : 0;
    return {
      position: "absolute",
      left: s.left,
      bottom: s.bottom,
      clipPath: seated ? `inset(-80% -80% ${SEAT.cut * 100}% -80%)` : undefined,
      transform: `translate(${a.x + P_[who].x + G[who].x}px, ${a.y + P_[who].y + R[who].y + G[who].y + drop}px) perspective(1100px) rotateY(${P_[who].turn}deg) rotate(${a.tilt + P_[who].tilt + R[who].tilt + G[who].tilt}deg) scale(${G[who].sx}, ${G[who].sy})`,
      transformOrigin: "50% 100%",
    };
  };

  const chairGeo = (who: "tia" | "ze" | "ginja") => {
    const s = SPOT[who];
    const w = (s.rigW * s.h) / s.rigH;
    const floorY = 1920 - s.bottom;
    return { cx: s.left + w / 2 + P_[who].x + G[who].x, seatY: floorY - SEAT.seat * s.h, floorY, w: w * 0.62, h: s.h };
  };
  const chair = (who: "tia" | "ze" | "ginja") => {
    if (!seated) return null;
    const g = chairGeo(who);
    return <BeachChair cx={g.cx} seatY={g.seatY} floorY={g.floorY} w={g.w} />;
  };
  const chairBack = (who: "tia" | "ze" | "ginja") => {
    if (!seated) return null;
    const g = chairGeo(who);
    return <ChairBack cx={g.cx} seatY={g.seatY} w={g.w * 1.05} h={g.h * 0.42} />;
  };

  // --- câmara: planos com corte seco entre cenas e aproximação lenta dentro da cena
  const faceOf = (who: Speaker) => {
    if (who === "none") return { x: 540, y: 1150 };
    if (who === "birra") return { x: birra.cx, y: birra.by - birra.h * 0.6 };
    const s = SPOT[who];
    const k = s.h / s.rigH;
    return { x: s.left + s.face[0] * k + P_[who].x + arr[who].x, y: 1920 - s.bottom - s.h + s.face[1] * k };
  };
  const shot = scene.shot ?? "geral";
  const progress = Math.min(1, Math.max(0, (seconds - scene.start) / Math.max(0.1, scene.end - scene.start)));
  const base = shot === "grande" ? 1.8 : shot === "medio" ? 1.38 : 1;
  const zoom = base * (1 + 0.035 * progress);
  const target = shot === "grande" ? 1130 : shot === "medio" ? 1080 : 1100;
  const f = faceOf(scene.focus ?? (current === "none" ? "none" : current));
  const winX = Math.min(Math.max(f.x - 540 / zoom, 0), 1080 - 1080 / zoom);
  const winY = Math.min(Math.max(f.y - target / zoom, 0), 1920 - 1920 / zoom);
  const shake = popShake + G.tia.shake + G.ze.shake + G.ginja.shake;

  const birraEl = (
    <Birra
      height={birra.h}
      talking={false}
      mouth={current === "birra" ? lipsyncMouth(scene, frameInScene) : undefined}
      wiggle={birraBarking}
      frameOffset={57}
      style={{
        position: "absolute",
        left: birra.cx - birraWidth / 2 + (birraT == null || seconds < birraT ? arr.birra.x : 0),
        top: birra.by - birra.h,
        clipPath: lying ? "inset(-50% -50% 26% -50%)" : undefined,
        transform: `translateY(${birra.bob + (birraT == null || seconds < birraT ? arr.birra.y : 0) + lieDrop}px) scale(${birra.sx}, ${birra.sy})`,
        transformOrigin: "50% 100%",
      }}
    />
  );

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${-winX * zoom}px, ${-winY * zoom + shake}px) scale(${zoom})`,
          transformOrigin: "0 0",
        }}
      >
        <AcampadaBackground mainTent={false} night={night} frame={frame} />

        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Parking />
          {popped && (
            <g transform={`translate(${T3.cx} ${T3.by}) scale(${0.15 + 0.85 * popScale}, ${popScale}) translate(${-T3.cx} ${-T3.by})`}>
              <Tent cx={T3.side.cx} by={T3.by - 6} w={T3.side.w} color={1} door={1} />
              <Tent cx={T3.cx} by={T3.by} w={T3.w} color={4} door={1} />
            </g>
          )}
          {/* lanterna de campismo à porta, à noite */}
          {night > 0 && (
            <g opacity={night}>
              <rect x={T3.door + 150} y={T3.by - 40} width={26} height={40} rx={6} fill="#3b3b3b" />
              <rect x={T3.door + 154} y={T3.by - 34} width={18} height={24} rx={4} fill="#ffe8a3" />
            </g>
          )}
        </svg>

        <Plaque show={plaqueShow} fall={plaqueFall} />

        {birraDeep && birraEl}
        {birraDeep && lying && <DogBed cx={birra.cx} y={birra.by - 6} w={birraWidth} />}
        {birraDeep && asleep && <Snore x={birra.cx} y={birra.by - birra.h} frame={frame} />}

        {chairBack("ginja")}
        <Ginja
          height={SPOT.ginja.h}
          talking={talking("ginja")}
          mouth={mouthOf("ginja")}
          energy={energyOf("ginja")}
          frameOffset={41}
          behind={
            ginjaSign > 0 ? (
              <HeldSign
                hand={GINJA_FIST}
                width={430}
                lift={200}
                pop={ginjaSign}
                reveal={ginjaReveal}
                lines={[
                  { text: "QUEREMOS CASAS", size: 46 },
                  { text: "PARA VIVER,", size: 46 },
                  { text: "NÃO CASAS PARA", size: 42 },
                  { text: "ESPECULAR!", size: 56, color: "#c62828" },
                ]}
              />
            ) : undefined
          }
          style={style("ginja")}
        />
        {chair("ginja")}

        <Gear dx={arr.ze.x} packed={popped} />

        {chairBack("ze")}
        <ZeManel
          height={SPOT.ze.h}
          talking={talking("ze")}
          mouth={mouthOf("ze")}
          energy={energyOf("ze")}
          armBoost={G.ze.arm}
          armProps={[
            carrying ? { front: <HangingBag x={70} y={95} color="#3f8a4d" dark="#2c6237" swing={swing(0)} /> } : undefined,
            phoneOn
              ? { back: <PhoneInFist glow={phoneGlow} /> }
              : carrying
                ? { front: <HangingBag x={598} y={140} color="#c78b2b" dark="#8f611b" w={110} swing={swing(2)} /> }
                : undefined,
          ]}
          style={style("ze")}
        />
        {chair("ze")}

        {chairBack("tia")}
        <TiaZe
          height={SPOT.tia.h}
          talking={talking("tia")}
          mouth={mouthOf("tia")}
          energy={energyOf("tia")}
          frameOffset={23}
          behind={
            tiaSign > 0 ? (
              <HeldSign
                hand={{ x: 40, y: 228 }}
                width={300}
                lift={185}
                lean={30}
                tilt={-22}
                pop={tiaSign}
                lines={[
                  { text: "UMA CASA", size: 50 },
                  { text: "SEM VENDER", size: 42 },
                  { text: "UM RIM!", size: 58, color: "#c62828" },
                ]}
              />
            ) : carrying ? (
              <HangingBag x={40} y={215} color="#f2f2f2" dark="#c9c9c9" w={95} swing={swing(4)} />
            ) : undefined
          }
          style={style("tia")}
        />
        {chair("tia")}

        {!birraDeep && birraEl}
      </div>

      {/* anoitecer: tudo fica azulado e a lanterna aquece a porta da tenda */}
      {night > 0 && (
        <>
          <AbsoluteFill style={{ backgroundColor: "#13204f", opacity: 0.45 * night, mixBlendMode: "multiply" }} />
          <AbsoluteFill
            style={{
              opacity: 0.55 * night,
              mixBlendMode: "screen",
              background: `radial-gradient(circle at ${(T3.door + 163 - winX) * zoom}px ${(T3.by - 20 - winY) * zoom}px, rgba(255,190,90,0.7), rgba(255,190,90,0) ${420 * zoom}px)`,
            }}
          />
        </>
      )}
    </AbsoluteFill>
  );
};
