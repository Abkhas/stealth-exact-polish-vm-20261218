// Round 2: NEXT MOVE is a numbered, priced forecast panel on the cover.
// Three options only: BANK, CARRY, WAIT for shade with exact seen%.
export const NEXT_MOVE_TITLE='NEXT MOVE — CHOOSE AT THE DESK';
export const HEADLINE='WAIT 1.6s \u2192 seen 9% \u00b7 BANK $180 \u00b7 CARRY $360'; // r15 text cut
export const NEXT_MOVE_TONES={gold:'#ffd98a',green:'#7ee787',cyan:'#7df3ff'}; // r8 bright inks on mid-tone sepia-brown
export function nextMoveLine(opt){return `${opt.n}  ${opt.label} · ${opt.detail}`;}
