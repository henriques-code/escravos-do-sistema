import { CharacterPng, type CharacterPngProps } from "./CharacterPng";
import { BLINKS } from "./blinks";
import { RIGS } from "./rigs";

export type { CharacterPngProps };

export const ZeManel: React.FC<CharacterPngProps> = (props) => (
  <CharacterPng rig={RIGS["ze-manel"]} motion={{ sway: 0.8, breath: 14, seed: 1, eyes: BLINKS["ze-manel"] }} {...props} />
);

export const TiaZe: React.FC<CharacterPngProps> = (props) => (
  <CharacterPng rig={RIGS["tia-ze"]} motion={{ sway: 1.2, breath: 16, seed: 4, eyes: BLINKS["tia-ze"] }} {...props} />
);

export const Ginja: React.FC<CharacterPngProps> = (props) => (
  <CharacterPng rig={RIGS["ginja"]} motion={{ sway: 1.5, breath: 13, seed: 8, eyes: BLINKS["ginja"] }} {...props} />
);

// O Birra arfa em repouso: o maxilar sobe e desce um pouco e a língua mexe.
export const Birra: React.FC<CharacterPngProps> = (props) => (
  <CharacterPng
    rig={RIGS["birra"]}
    motion={{ sway: 0.6, breath: 5, seed: 12, idleOpen: (f) => 0.15 + 0.15 * Math.sin(f / 3) }}
    {...props}
  />
);
