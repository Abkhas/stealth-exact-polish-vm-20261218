export function hitWalls(p,walls,r=14){return walls.some(w=>p.x+r>w.x&&p.x-r<w.x+w.w&&p.y+r>w.y&&p.y-r<w.y+w.h)}
