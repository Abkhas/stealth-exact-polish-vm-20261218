export function relight(lamps,dt){lamps.forEach(l=>{if(!l.on){l.relight=(l.relight||8)-dt;if(l.relight<=0)l.on=true}})}
