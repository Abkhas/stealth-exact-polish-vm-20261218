export function patrolPoint(wps,t){const i=Math.floor(t)%wps.length,j=(i+1)%wps.length,f=t-Math.floor(t);return{x:wps[i].x+(wps[j].x-wps[i].x)*f,y:wps[i].y+(wps[j].y-wps[i].y)*f}}
