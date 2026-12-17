export function rayHit(x,y,a,walls,max=240){for(let d=8;d<max;d+=8){const px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;if(walls.some(w=>px>w.x&&px<w.x+w.w&&py>w.y&&py<w.y+w.h))return d}return max}
