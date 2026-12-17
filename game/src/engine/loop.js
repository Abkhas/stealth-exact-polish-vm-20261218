export function tickLoop(step,draw){let last=performance.now();function f(t){step(Math.min(.05,(t-last)/1000));draw();last=t;requestAnimationFrame(f)}requestAnimationFrame(f)}
