export function recover(p,ws){p.caught++;const lost=p.carrying?360:0;p.carrying=0;ws.forEach(w=>w.suspicion=Math.min(w.suspicion,45));return lost}
