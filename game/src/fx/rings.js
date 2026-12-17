export function ring(ctx,x,y,r,c,dash){ctx.save();ctx.strokeStyle=c;ctx.setLineDash(dash||[]);ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke();ctx.restore()}
