// Plays a recording in place of the server. Made by build-replay.mjs.
const loaded=fetch('replay.json').then(r=>r.json());let was=0;
window.replay=async u=>{
 const d=await loaded;if(u==='/api/hills')return d.hills;
 document.documentElement.style.setProperty('--glide',d.every+'s');
 document.getElementById('fi').hidden=true;
 const at=Date.now()%d.length,t0=d.frames[0].now;let i=d.frames.findIndex(f=>f.now-t0>at);if(i<0)i=d.frames.length;i--;
 // Back at the start, or after a sleep, put the planes in place without gliding there.
 const jump=i<was||i>was+2;was=i;
 if(jump){document.body.classList.add('still');setTimeout(()=>document.body.classList.remove('still'),150)}
 const until=(i+1<d.frames.length?d.frames[i+1].now-t0:d.length)-at;
 return{...d.same,...d.frames[i],next:until+30}};
