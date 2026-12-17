export function lightAt(p,lamps){return lamps.some(l=>l.on&&Math.hypot(p.x-l.x,p.y-l.y)<95)}
