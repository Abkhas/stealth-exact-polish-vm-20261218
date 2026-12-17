// Round 14: plate fill dark ink-brown, not green (green-on-green parse).
// Round 3: near-miss badge shows the full cool-down arc 76%->18%
// with timer, matching the internal champion's clearest tell.
export function sceneBadge(shot){
  if(shot===2) return {text:'SEEN — BREAK THE LINE',fill:'#4a1118',col:'#ffb3ba'};
  if(shot===4) return {text:'CLATTER! WARY cools 45%→18%',fill:'#241a10',col:'#a9f2ae'};
  return {text:'BELL-SCENT LIES · cools 76%→18%',fill:'#241a10',col:'#a9f2ae'};
}
