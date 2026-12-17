export function glow(ctx,x,y,r,c){const g=ctx.createRadialGradient(x,y,4,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
