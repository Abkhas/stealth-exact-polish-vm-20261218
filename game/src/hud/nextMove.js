// Round 2: NEXT MOVE is a numbered, priced forecast panel on the cover.
// Three options only: BANK, CARRY, WAIT for shade with exact seen%.
export const NEXT_MOVE_TITLE='NEXT MOVE — CHOOSE AT THE DESK';
export const HEADLINE='WAIT 1.6s: seen 76%\u21929% — or BANK $180, CARRY $360';
export const NEXT_MOVE_TONES={gold:'#7a4d00',green:'#0f5c28',cyan:'#0a5f6e'}; // r7 dark inks on sepia
export function nextMoveLine(opt){return `${opt.n}  ${opt.label} · ${opt.detail}`;}
