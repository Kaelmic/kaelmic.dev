const $=id=>document.getElementById(id);
const projects=[
 ['Wedding RSVP','Web app','A guest album and a dashboard for the couple.','wedding'],
 ['PrimeRidge Studios','Business site','My studio website, from services to enquiries.','ridge'],
 ['JD Auto','Concept','A detailing website with a full-screen photo gallery.','auto']
];
const modal=document.querySelector('dialog');
document.querySelectorAll('.shots button').forEach(button=>{
 const source=button.querySelector('img');
 button.setAttribute('aria-label','Enlarge '+source.alt);
 button.onclick=()=>{
  const image=modal.querySelector('img');
  image.src=source.src; image.alt=source.alt;
  modal.showModal();
 };
});
modal.onclick=e=>{if(e.target.tagName!=='IMG') modal.close()};
const emailButton=$('copy'), address=$('address'), confirmation=$('confirmation');
function showCopied(success){
 emailButton.classList.toggle('copied',success);
 address.setAttribute('aria-hidden',String(success));
 confirmation.setAttribute('aria-hidden',String(!success));
}
let resetFeedback;
emailButton.onclick=async()=>{
 const email=address.textContent.trim();
 clearTimeout(resetFeedback);
 let copied=false;
 try{
  await navigator.clipboard.writeText(email);
  copied=true;
 }catch{
  const field=document.createElement('textarea');
  field.value=email;field.readOnly=true;
  field.style.cssText='position:fixed;left:0;top:0;opacity:0';
  document.body.append(field);field.select();field.setSelectionRange(0,email.length);
  try{copied=document.execCommand('copy')}catch{}
  field.remove();emailButton.focus({preventScroll:true});
 }
 showCopied(copied);
 if(!copied){
  const selection=getSelection(),range=document.createRange();
  range.selectNodeContents(address);selection.removeAllRanges();selection.addRange(range);
 }
 if(copied)resetFeedback=setTimeout(()=>showCopied(false),2000);
};

// Animate the content only. Keep the native summary operable during a reversal.
document.querySelectorAll('details').forEach(notes=>{
 const summary=notes.querySelector('summary'),body=notes.querySelector('.notes');
 let animation=null,expanded=notes.open;
 summary.addEventListener('click',event=>{
  event.preventDefault();
  const startHeight=notes.open?body.getBoundingClientRect().height:0;
  expanded=!expanded;
  animation?.cancel();
  notes.open=true;
  notes.classList.toggle('closing',!expanded);
  function finish(){
    notes.open=expanded;
    notes.classList.remove('closing');
    animation=null;
  }
  if(motion.matches||!body.animate){finish();return}
  const endHeight=expanded?body.scrollHeight:0;
  animation=body.animate([{height:startHeight+'px'},{height:endHeight+'px'}],
     {duration:expanded?400:320,easing:'cubic-bezier(.22,.74,.28,1)'});
  animation.onfinish=finish;
 });
});
const tau=Math.PI*2;
const clamp=x=>Math.max(0,Math.min(x,1));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const mix=(a,b,t)=>a+(b-a)*t;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let paused=false,travel=1,selected=0;
const stops=[.48,.69,.91];
function go(i){scrollTo({top:i<0?0:i>2?$('work').offsetTop:travel*stops[i]})}
$('enter').onclick=()=>go(0);
$('prev').onclick=()=>go(selected-1);
$('next').onclick=()=>go(selected+1);
function caption(i){
 const changed=i!==selected;
 selected=i;
 const [n,t,d,id]=projects[i];
 $('name').textContent=n;$('blurb').textContent=d;$('open').href='#'+id;
 $('prev').setAttribute('aria-label',i?'Previous project':'Return to introduction');
 $('prev').textContent=i?'Prev':'Intro';
 $('next').textContent=i===2?'Work':'Next';
 $('next').setAttribute('aria-label',i===2?'All projects':'Next project');
 if(changed&&!motion.matches)for(const id of ['name','open'])$(id).animate?.(
  [{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:480,easing:'cubic-bezier(.22,1,.36,1)'});
}
caption(0);
function paint(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 draw(c.getContext('2d'));return c;
}
// The four portfolio images are also embedded for offline WebGL previews.
async function artworks(){
 const imgs=await Promise.all(window.previewImages.map(async src=>{
  const img=new Image();img.src=src;await img.decode();return img;
 }));
 const tones=['#b796f1','#418acf','#ff6832'];
 const titles=['Wedding RSVP','PrimeRidge Studios','JD Auto'];
 const screens=[];
 for(let i=0;i<12;i++){
  await new Promise(requestAnimationFrame);
  screens.push(paint(900,510,g=>{
  const id=i%3,accent=tones[id],image=imgs[[0,2,3][id]];
  const bg=g.createLinearGradient(0,0,810,510);bg.addColorStop(0,accent);bg.addColorStop(.85,'#11101b');
  g.fillStyle=bg;g.fillRect(0,0,900,510);
  if(i<3||i>=9){
    const framed=i>=9;
    const w=framed?720:900,h=w*image.height/image.width;
    g.shadowBlur=40;g.shadowColor='#080819a0';
    g.drawImage(image,(900-w)/2,(510-h)/2,w,h);
    if(id===0)g.drawImage(imgs[1],580,33,278,440);
  }else if(i<6){
    g.drawImage(image,0,0,900,510);
    g.fillStyle='#04091677';g.fillRect(0,0,900,510);
    g.fillStyle='white';g.font='600 97px Bricolage';g.textAlign='center';g.fillText(titles[id],450,284,830);
  }else if(id===0){
    // Show both states of the invitation in one landscape slot.
    [imgs[4],imgs[1]].forEach((shot,j)=>{
      const w=445*shot.width/shot.height;
      g.drawImage(shot,450+(j?20:-w-20),32,w,445);
    });
  }else{
    const shot=imgs[4+id],h=900*shot.height/shot.width;
    g.drawImage(shot,0,(510-h)/2,900,h);
  }
 }));
 }
 return {screens,images:imgs};
}

function ground(){
 return paint(512,512,g=>{
  const gradient=g.createRadialGradient(256,256,0,256,256,256);
  gradient.addColorStop(0,'#2e464a');gradient.addColorStop(.32,'#1c2126');
  gradient.addColorStop(.86,'#17171b');gradient.addColorStop(1,'#563524');
  g.fillStyle=gradient;g.fillRect(0,0,512,512);
  g.strokeStyle='#e7e2d71a';g.lineWidth=.8;
  for(let i=0;i<512;i+=32){
    g.beginPath();g.moveTo(i,0);g.lineTo(i,512);g.moveTo(0,i);g.lineTo(512,i);g.stroke();
  }
 });
}
// Project the selected homepage above a circular emitter.
function hologram(T,scene,texture,images){
 const rig=new T.Group();scene.add(rig);
 function plane(w,h,map){
   const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
    map:texture(map),transparent:true,depthWrite:false,side:T.DoubleSide
   }));
   rig.add(mesh);return mesh;
 }
 const foot=plane(2.6,2.6,paint(512,512,g=>{
   const light=g.createRadialGradient(256,256,0,256,256,256);
   light.addColorStop(0,'#a8fffbc0');light.addColorStop(.25,'#4ae8e960');light.addColorStop(1,'#22c7e000');
   g.fillStyle=light;g.fillRect(0,0,512,512);
   for(const r of [69,107,112,159]){
    g.strokeStyle='#95fff6';g.lineWidth=r===107?4:1;g.beginPath();g.arc(256,256,r,0,tau);g.stroke();
   }
 }));
 foot.rotation.x=-Math.PI/2;foot.position.y=.018;
 // Two-sided light panel. Each face has correctly oriented text.
 const pivot=new T.Group();rig.add(pivot);
 // Front and rear use the same physical dimensions and opposite normals.
 const plates=images.slice(1,4).map((img,index)=>{
   const card=new T.Group();
   pivot.add(card);
   const ratio=img.width/img.height;
   const height=ratio<1?1.86:1.41;
   const width=height*ratio;
   const h=640,w=Math.round(h*ratio);
   [img,images[index+4]].forEach((shot,side)=>{
   const screen=paint(w+56,h+56,g=>{
     g.shadowBlur=20;g.shadowColor='#69ffed';g.lineWidth=5;
     g.strokeStyle='#9bfff2';g.strokeRect(26,26,w+4,h+4);
     g.shadowBlur=0;
     const fit=Math.min(w/shot.width,h/shot.height);
     const sw=shot.width*fit,sh=shot.height*fit;
     g.fillStyle='#14222a';g.fillRect(28,28,w,h);
     g.drawImage(shot,28+(w-sw)/2,28+(h-sh)/2,sw,sh);
     g.fillStyle='#57ffef15';g.fillRect(28,28,w,h);
     g.fillStyle='#091e3024';
     for(let i=28;i<h+28;i+=5)g.fillRect(28,i,w,1.4);
   });
   const face=plane(width*(1+56/w),height*(1+56/h),screen);
   face.material.opacity=.95;face.renderOrder=3;
   face.material.side=0; // THREE.FrontSide, cull the inward face
   face.rotation.y=side*Math.PI;
   card.add(face);
   });
   return card;
 });
 const beam=plane(2.84,.85,paint(512,192,g=>{
   const color=g.createLinearGradient(0,0,0,192);
   color.addColorStop(0,'#83fff400');color.addColorStop(1,'#73ffe560');
   g.fillStyle=color;g.beginPath();g.moveTo(0,0);g.lineTo(512,0);
   g.lineTo(285,192);g.lineTo(227,192);g.fill();
 }));
 beam.position.y=.43;
 let active=-1,clock=0,previous=0;
 const fade=plates.map((_,i)=>i===selected?1:0);
 return (phase,rise,angle,aspect,dt)=>{
   const compact=1-smooth((aspect-.6)/.55);
   rig.visible=rise>0;
   rig.scale.setScalar(Math.max(.001,rise*(1-.46*compact*angle)));
   rig.position.x=-1.85*(1-compact)*smooth((angle-.32)/.68);
   if(active!==selected){active=selected;clock=0}
   if(angle>.92)clock+=phase-previous;
   previous=phase;
   // Slow near the front, faster through the narrow edge.
   const a=clock*.53;
   const yaw=a-.34*Math.sin(2*a)+.24*(1-compact);
   pivot.rotation.x=-Math.PI/2*(1-angle);
   pivot.position.y=1.28+.048*Math.sin(phase*1.5);
   let fading=false;
   plates.forEach((card,i)=>{
     const goal=i===selected?1:0;
     fade[i]=motion.matches?goal:mix(fade[i],goal,1-Math.exp(-dt*9));
     if(Math.abs(goal-fade[i])<.01)fade[i]=goal;else fading=true;
     card.visible=fade[i]>0;
     card.scale.setScalar(.92+.08*fade[i]);
     for(const face of card.children)face.material.opacity=.95*fade[i];
     if(goal)card.rotation.y=yaw;
   });
   beam.material.opacity=angle*(.6+.12*Math.sin(phase*2));
   return fading;
 };
}
async function gallery(){
 const T=window.THREE;
 const {screens,images}=await artworks();
 const renderer=new T.WebGLRenderer({canvas:$('scene'),alpha:true,antialias:false});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(72,1,.05,160);
 const group=new T.Group();scene.add(group);
 const texture=c=>{
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;return t;
 };
 const maps=screens.map(texture);
 for(const m of maps){m.repeat.x=-1;m.offset.x=1}
 const panels=[],step=tau/12;
 const geometry=new T.CylinderGeometry(10,10,2.88,36,1,true,Math.PI-step/2+.021,step-.042);
 for(let row=0;row<3;row++)for(let k=0;k<12;k++){
   const index=(k+row*5)%12;
   const panel=new T.Mesh(geometry,new T.MeshBasicMaterial({map:maps[index],transparent:true,side:T.BackSide}));
   panel.rotation.y=-k*step;panel.position.y=1.95+row*3.35;
   group.add(panel);panels.push({panel,row,k});
 }
 const floor=new T.Mesh(new T.CircleGeometry(10.3,96),new T.MeshBasicMaterial({map:texture(ground()),transparent:true}));
 floor.rotation.x=-Math.PI/2;scene.add(floor);
 const project=hologram(T,scene,texture,images);
 let elapsed=0,phase=0;
 let width,height,aspect,raf=0,spin=0,progress=0;
 let last=0,velocity=0,warm=false;
 function schedule(){if(warm&&!raf)raf=requestAnimationFrame(draw)}
 function resize(){
  width=$('view').clientWidth;height=$('view').clientHeight;aspect=width/height;
  travel=Math.max(1,$('journey').offsetHeight-height);
  camera.aspect=aspect;
  renderer.setPixelRatio(Math.min(1.5,devicePixelRatio,Math.sqrt(1750000/(width*height))));
  renderer.setSize(width,height,false);schedule();
 }
 function draw(now){
   raf=0;
   // Give every frame a bounded step, even after shader setup or a background tab.
   const dt=last ? Math.min(.053,(now-last)/1000) : .016;
   last=now;
   elapsed+=Math.min(.075,dt*1.2);
   if(!paused&&!motion.matches)phase+=dt;
   const t=motion.matches?3:elapsed;
   const target=motion.matches?0:clamp(scrollY/travel);
   if(t>1.16){
     // Critically damped spring: starts gently, settles gently, never overshoots much.
     const ease=.28,limit=progress<.46?.45:.9;
     const omega=2/ease,x=omega*dt,decay=1/(1+x+.48*x*x+.235*x*x*x);
     const change=Math.max(-limit*ease,Math.min(progress-target,limit*ease));
     const temp=(velocity+omega*change)*dt;
     velocity=(velocity-omega*temp)*decay;
     progress=clamp(progress-change+(change+temp)*decay);
     if(Math.abs(target-progress)<.00025&&Math.abs(velocity)<.002){progress=target;velocity=0}
   }
   if(t>.61)$('boot').hidden=true;
   if(t>1.3 && !document.body.classList.contains('ready'))document.body.classList.add('ready');
   $('boot').style.opacity=1-smooth((t-.05)/.55);
   const p=progress;
   const zoom=smooth(p/.46),turn=smooth((p-.16)/.30);
   const tour=smooth((p-.51)/.15)+smooth((p-.72)/.16);
   const glow=smooth((t-.53)/.92),info=smooth((t-.74)/.53)*(1-smooth(p/.085));
   $('glow').style.opacity=glow;
   $('intro').style.opacity=info;$('sides').style.opacity=info;
   $('intro').style.scale=.94+.06*info;
   $('bar').style.opacity=info;$('bar').style.visibility=p>.09?'hidden':'';
   $('detail').hidden=p<.41;
   $('detail').style.opacity=smooth((p-.41)/.065);
   if(Math.round(tour)!==selected)caption(Math.round(tour));
   const rise=smooth((p-.025)/.126);
   floor.material.opacity=rise;
   const fading=project(phase,rise,turn,aspect,dt);
   if(!paused&&!motion.matches&&p<.1)spin+=dt*.043;
   group.rotation.y=(spin-.18*(1-glow))*(1-zoom)+tour*step;
   for(const {panel,k,row} of panels){
     const u=smooth((t+.12-.032*((k*7+row*5)%12)-.11*(2-row))/.54);
     panel.material.opacity=u;
     panel.rotation.y=-k*step-(1-u)*.13;
     panel.scale.setScalar(.78+.22*u);
   }
   const fov=mix(72,aspect<.8?65:53,turn);
   camera.fov=fov;camera.updateProjectionMatrix();
   const top=10.12+10.98/(Math.tan(Math.PI/5)*Math.min(1,aspect));
   // Follow a continuous arc around the projection, avoiding a sudden lookAt flip.
   const distance=mix(top-.95,aspect<.8?6:5.12,1-(1-zoom)**1.5);
   const angle=turn*1.49+.0001;
   camera.position.set(0,.95+distance*Math.cos(angle),distance*Math.sin(angle));
   camera.lookAt(0,.95,0);
   renderer.render(scene,camera);
   if(t<1.6||(!motion.matches&&!paused&&scrollY<travel+height)||progress!==target||fading)schedule();
 }
 $('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'▷ Play':'Ⅱ Pause';schedule()};

 resize();addEventListener('resize',resize);addEventListener('scroll',schedule,{passive:true});
 motion.addEventListener('change',resize);

 // Warm up behind the spinner: upload one texture per frame, then compile the shaders.
 // Starting the intro before this is done makes it freeze and jump.
 const nextFrame=()=>new Promise(requestAnimationFrame);
 const uploads=new Set();
 scene.traverse(o=>{if(o.material?.map)uploads.add(o.material.map)});
 for(const map of uploads){renderer.initTexture(map);await nextFrame()}
 await renderer.compileAsync(scene,camera);
 renderer.render(scene,camera);renderer.clear(); // warm-up draw, wiped before the browser can show it
 await nextFrame();await nextFrame();
 warm=true;schedule();
}
// Phones get a still hero: the 3D gallery files are never downloaded there.
const phone=matchMedia('(max-width: 600px), (orientation: landscape) and (max-height: 520px)').matches;
function load(src){
 return new Promise((resolve,reject)=>{
  const tag=document.createElement('script');tag.src=src;tag.onload=resolve;tag.onerror=reject;
  document.body.append(tag);
 });
}
async function init(){
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 await load('previews.js');await load('three.js');
 await gallery();
}
if(phone){$('boot').hidden=true;document.body.classList.add('lite','ready')}
else init().catch(error=>{
 $('boot').hidden=true;document.body.classList.add('fallback','ready');
 console.warn('Static gallery enabled',error);
 $('journey').style.height='100svh';$('pause').hidden=true;
 $('glow').style.opacity=.65;
 $('enter').onclick=()=>$('work').scrollIntoView();
});
const syncHeader=()=>document.body.classList.toggle('reading',$('work').getBoundingClientRect().top<=104);
addEventListener('scroll',syncHeader,{passive:true});syncHeader();

// Keep the project presentation usable without motion.
const observer=new IntersectionObserver(entries=>{
 for(const item of entries) if(item.isIntersecting){
   item.target.classList.add('in-view');observer.unobserve(item.target);
 }
},{rootMargin:'0px 0px 80px 0px'});
document.querySelectorAll('article,#about').forEach(el=>observer.observe(el));


// Reveal and parallax for everything below the gallery.
(()=>{
 if(motion.matches||!('IntersectionObserver' in window))return; // content simply stays visible
 const seen=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){e.target.classList.add('on');seen.unobserve(e.target)}
 },{rootMargin:'0px 0px -40px 0px'});
 function reveal(selector,kind='rv'){
  document.querySelectorAll(selector).forEach(el=>{
   el.style.setProperty('--i',[...el.parentElement.children].indexOf(el));
   el.classList.add(kind);seen.observe(el);
  });
 }
 reveal('.heading > *');
 reveal('article > div:last-child > *');
 reveal('.shots','rv-shot');
 reveal('.signature','rv-shot');
 reveal('#about > div:last-child > *');
 reveal('.contact-copy > *');
 reveal('.contact-actions');

 // Parallax: each layer drifts a little as its block crosses the screen.
 const layers=document.querySelectorAll('.shots, .signature, footer');
 let queued=false;
 function drift(){
  queued=false;
  for(const el of layers){
   const box=el.getBoundingClientRect();
   if(box.bottom<-100||box.top>innerHeight+100)continue;
   const p=Math.max(-1,Math.min(1,(box.top+box.height/2-innerHeight/2)/(innerHeight/2+box.height/2)));
   el.style.setProperty('--p',p.toFixed(4));
  }
 }
 const queue=()=>{if(!queued){queued=true;requestAnimationFrame(drift)}};
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);queue();
})();

// Small drop-down menu on phones.
(()=>{
 const button=$('menu'),header=document.querySelector('header');
 function set(open){
  header.classList.toggle('open',open);
  button.setAttribute('aria-expanded',String(open));
  button.textContent=open?'Close':'Menu';
 }
 button.onclick=()=>set(!header.classList.contains('open'));
 $('nav').addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){set(false);button.focus()}});
 matchMedia('(max-width: 600px)').addEventListener('change',()=>set(false));
 // Touching anywhere outside the box closes it straight away. pointerdown is used because
 // iPhones do not send click events for taps on plain parts of the page.
 let swallowUntil=0;
 addEventListener('pointerdown',e=>{
  swallowUntil=0;
  if(header.classList.contains('open')&&!e.target.closest('#nav, #menu')){set(false);swallowUntil=performance.now()+700}
 },true);
 // The same tap must not also press whatever is underneath.
 addEventListener('click',e=>{
  if(performance.now()<swallowUntil){e.preventDefault();e.stopPropagation();swallowUntil=0}
 },true);
 addEventListener('scroll',()=>{if(header.classList.contains('open'))set(false)},{passive:true});
})();
