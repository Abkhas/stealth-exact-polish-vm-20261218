export function alarmOf(ws){return Math.round(Math.max(...ws.map(w=>w.suspicion)))}
