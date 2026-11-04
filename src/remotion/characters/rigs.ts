// Gerado por tools/cutout.py. Não editar à mão.
import type { Rig } from "./types";

export const RIGS = {
  "ze-manel": {
    "width": 651,
    "height": 720,
    "base": "personagens/ze-manel/base.png",
    "arms": [
      {
        "src": "personagens/ze-manel/arm-l.png",
        "x": 3,
        "y": 31,
        "w": 129,
        "h": 246,
        "px": 117,
        "py": 215
      },
      {
        "src": "personagens/ze-manel/arm-r.png",
        "x": 498,
        "y": 81,
        "w": 154,
        "h": 229,
        "px": 522,
        "py": 230
      }
    ],
    "mouthHalf": {
      "src": "personagens/ze-manel/mouth-half.png",
      "x": 200,
      "y": 118,
      "w": 215,
      "h": 175
    }
  },
  "tia-ze": {
    "width": 489,
    "height": 716,
    "base": "personagens/tia-ze/base.png",
    "jaw": {
      "src": "personagens/tia-ze/jaw.png",
      "x": 196,
      "y": 173,
      "w": 105,
      "h": 75
    },
    "seam": {
      "x": 244,
      "y": 193,
      "rx": 26,
      "drop": 10
    }
  },
  "ginja": {
    "width": 472,
    "height": 719,
    "base": "personagens/ginja/base.png",
    "jaw": {
      "src": "personagens/ginja/jaw.png",
      "x": 241,
      "y": 117,
      "w": 79,
      "h": 82
    },
    "seam": {
      "x": 279,
      "y": 127,
      "rx": 19,
      "drop": 9
    }
  },
  "birra": {
    "width": 584,
    "height": 719,
    "base": "personagens/birra/base.png",
    "jaw": {
      "src": "personagens/birra/jaw.png",
      "x": 144,
      "y": 251,
      "w": 279,
      "h": 103
    },
    "seam": {
      "x": 282,
      "y": 272,
      "rx": 95,
      "drop": 18
    }
  }
} satisfies Record<string, Rig>;
