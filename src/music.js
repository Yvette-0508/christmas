// "Jingle Bells" (1857, public domain), synthesised: no audio file or licence needed.
const N={C:523.25,D:587.33,E:659.25,F:698.46,G:783.99};
const S='E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 E1 D1 D1 E1 D2 G2 E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 G1 G1 F1 D1 C4'.split(' ');
let ctx,master,timer,i=0,at=0;
function bell(f,t,d,v){for(const[m,g]of[[1,1],[2,.35],[3.01,.12]]){const o=ctx.createOscillator(),a=ctx.createGain();o.frequency.value=f*m;
 a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v*g,t+.008);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(master);o.start(t);o.stop(t+d)}}
function pump(){while(at<ctx.currentTime+.6){const s=S[i++%S.length],b=parseFloat(s.slice(1))*.34;bell(N[s[0]],at,1.5,.13);if(b>.3)bell(N[s[0]]/2,at,1.8,.05);at+=b}}
export function play(){const A=window.AudioContext||window.webkitAudioContext;if(!A)return false;
 if(!ctx){ctx=new A();master=ctx.createGain();master.gain.value=.6;master.connect(ctx.destination)}
 ctx.resume();clearInterval(timer);at=ctx.currentTime+.1;pump();timer=setInterval(pump,200);return true}
export function stop(){clearInterval(timer);if(ctx)ctx.suspend()}
