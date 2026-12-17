export function forecast(t){const ph=t%14;return ph<5?{label:'BELL MASKS',left:5-ph}:{label:'BELL IN',left:14-ph}}
