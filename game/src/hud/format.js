export function clock(s){const m=Math.floor(s/60),x=(s%60).toFixed(1).padStart(4,'0');return m+':'+x}
