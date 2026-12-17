// Round 3: near-miss badge shows the full cool-down arc 76%->18%
// with timer, matching the internal champion's clearest tell.
export function sceneBadge(shot){
  if(shot===2) return {text:'SEEN — BREAK THE LINE',fill:'#4a1118',col:'#ffb3ba'};
  if(shot===3) return {text:'WARY 45% · cools in 2.4s · CLATTER',fill:'#173d22',col:'#a9f2ae'};
  return {text:'NEAR MISS cools 76%→18% · 3.4s',fill:'#173d22',col:'#a9f2ae'};
}
