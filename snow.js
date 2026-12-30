'use strict';
const T=THREE,$=s=>document.querySelector(s),scene=new T.Scene(),cam=new T.PerspectiveCamera(64,1,.1,650),r=new T.WebGLRenderer({antialias:false});
document.body.append(r.domElement);
onresize=()=>{window.dispatchEvent(new Event('rallyResize'));cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();r.setPixelRatio(Math.min(devicePixelRatio,1.25,1050/innerWidth));r.setSize(innerWidth,innerHeight)};onresize();
const {sin,cos,abs,min,max,atan}=Math,clamp=(x,a,b)=>min(b,max(a,x)),road=z=>26*sin(z/76)+13*sin(z/35)+6*sin(z/22),angle=z=>atan((road(z+1)-road(z-1))/2);
let seed=732;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
function mesh(geo,mat,parent=scene){let m=new T.Mesh(geo,typeof mat==='object'?mat:new T.MeshStandardMaterial({color:mat}));parent.add(m);return m}
const cube=new T.BoxGeometry(),car=new T.Group();scene.add(car);
function box(x,y,z,w,h,l,c,p=car){const m=mesh(cube,c,p);m.scale.set(w,h,l);m.position.set(x,y,z);return m}
const sun=new T.DirectionalLight(0xffdfb5,2),skyLight=new T.HemisphereLight(0xe5f6ff,0x8493b0,1.6);sun.position.set(-45,32,-80);scene.add(sun,skyLight);
scene.fog=new T.FogExp2(0xffe9d6,.0046);
const sky=mesh(new T.SphereGeometry(530,40,24),new T.ShaderMaterial({side:T.BackSide,uniforms:{night:{value:0}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform float night;void main(){vec3 v=normalize(d);float a=distance(v,normalize(vec3(-.33,.21-night*.12,-1.)));vec3 c=mix(mix(vec3(1.,.83,.69),vec3(1.,.5,.38),night),mix(vec3(.15,.51,.8),vec3(.07,.09,.29),night),smoothstep(.0,.56,v.y));gl_FragColor=vec4(c+vec3(1.,.76,.43)*(.21*exp(-a*5.)+1.-smoothstep(.045,.048,a)),1.);}`}));
const tex=document.createElement('canvas');tex.width=tex.height=512;const ctx=tex.getContext('2d');
ctx.fillStyle='#e8eff8';ctx.fillRect(0,0,512,512);
for(let i=0;i<35000;i++){ctx.fillStyle=rand()<.5?'#8194bb32':'#ffffff91';ctx.fillRect(rand()*512,rand()*512,rand()*3,rand()*7)}
const noise=new T.CanvasTexture(tex);noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.repeat.set(32,240);
const ground=mesh(new T.PlaneGeometry(350,2600),new T.MeshStandardMaterial({map:noise,bumpMap:noise,bumpScale:.09}));ground.rotation.x=-Math.PI/2;ground.position.z=-1200;
function strip(start,end,width,y,color,offset=0,ice=false){
 const pts=[],idx=[],uv=[];
 for(let z=start,i=0;z<=end;z+=2,i+=2){
 for(let s of [-1,1]){pts.push(road(z)+offset+s*width,y,-z);uv.push(s*.012,z*.0004)}
 if(i)idx.push(i-2,i-1,i,i,i-1,i+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 mesh(g,new T.MeshStandardMaterial({color,map:noise,bumpMap:noise,bumpScale:ice?.003:.06,roughness:ice?.08:.94,roughnessMap:noise,metalness:ice?.25:0}))
}
strip(-40,2480,6,.02,0xb3c9de);
for(let side of [-1,1]){strip(-40,2480,.19,.03,0x94b6cf,side*1.15);strip(-40,2480,.24,.03,0xffffff,side*5.8)}
const iceZones=[450,980,1430,2020];for(let z of iceZones)strip(z,z+98,6,.04,0x70bade,0,true);
const cone=new T.ConeGeometry(1,1,8),disc=new T.CircleGeometry(1,12);disc.rotateX(-Math.PI/2);
function batch(geo,c,n,opacity=1){
 const b=new T.InstancedMesh(geo,new T.MeshLambertMaterial({color:c,transparent:opacity<1,opacity}),n);if(opacity<1){b.material.map=softMap;b.material.depthWrite=false}scene.add(b);b.count=0;
 const obj=new T.Object3D();return(x,y,z,w,h,l,rot=0)=>{obj.position.set(x,y,-z);obj.scale.set(w,h,l);obj.rotation.y=rot;obj.updateMatrix();b.setMatrixAt(b.count++,obj.matrix)}
}
const soft=document.createElement('canvas');soft.width=soft.height=64;
const brush=soft.getContext('2d'),fade=brush.createRadialGradient(32,32,0,32,32,32);
fade.addColorStop(0,'white');fade.addColorStop(.52,'#ffffffc0');fade.addColorStop(1,'#ffffff00');brush.fillStyle=fade;brush.fillRect(0,0,64,64);
const softMap=new T.CanvasTexture(soft);
const trunk=batch(cube,0x41374a,2000),fir=batch(cone,0x113d4c,6000),snow=batch(cone,0xe5f4ff,6000),shade=batch(disc,0x405882,2000,.28),pole=batch(cube,0xf3481b,600),reflect=batch(cube,0xffffff,600);
for(let z=-24;z<2460;z+=3)for(let s of [-1,1]){
 if(z%12===0){pole(road(z)+s*6.3,.68,z,.12,1.36,.12);reflect(road(z)+s*6.3,1,z,.14,.25,.14)}
 if(s===1&&z>680&&z<1160)continue;
 const x=road(z)+s*(10+rand()**2*43),h=5+rand()*11;
 trunk(x,h*.21,z,.48,h*.42,.48);shade(x+h*.22,.048,z-h*.53,h*.27,1,h*.96,.4);
 for(let j=0;j<3;j++){let w=h*(.24-j*.047),y=h*(.4+j*.21);fir(x,y,z,w,h*.5,w);snow(x,y+h*.066,z,w*.92,h*.43,w*.92)}
}
const peak=batch(cone,0x657d9a,140),cap=batch(cone,0xffffff,140);
for(let i=0;i<120;i++){let z=rand()*2820,x=(rand()<.5?1:-1)*(140+rand()*140),h=60+rand()*130;peak(x,0,z,110,h,110);cap(x,h*.34,z,37,h*.34,37)}
const mirror=new T.WebGLRenderTarget(384,216),refCam=cam.clone();
const surface=new T.ShaderMaterial({
 uniforms:{viewSize:{value:new T.Vector2()},lake:{value:mirror.texture}},
 vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec2 viewSize;uniform sampler2D lake;void main(){vec2 uv=gl_FragCoord.xy/viewSize;uv.y=1.-uv.y+.002*sin(uv.y*490.);gl_FragColor=vec4(mix(vec3(.08,.34,.48),texture2D(lake,uv).rgb,.65),1.);}'});
const water=mesh(new T.PlaneGeometry(200,480),surface);water.rotation.x=-Math.PI/2;water.position.set(154,.06,-920);
for(let z of [300,600,900,1200,1500,1800,2100,2400]){
 for(let s of [-1,1])box(road(z)+s*6,3,-z,.34,6,.34,0x142438,scene);
 for(let j=-6;j<=6;j++)box(road(z)+j,5.8,-z,1,.83,.36,z===2400?(j%2?0xffffff:0x111827):j%2?0xff5022:0xffc343,scene)
}
// Wide-track rally coupe
const ink=0x101625,red=0xf23912,glass=new T.MeshStandardMaterial({color:0x16304a,metalness:.45,roughness:.19});
box(0,.52,0,2.13,.52,4.26,red);box(0,.84,0,2.09,.32,4.11,red);
box(0,1.23,.13,1.84,.57,2.21,glass);box(0,1.55,.13,1.88,.12,2.2,0xffffff);
box(0,1.67,-.27,.68,.15,.53,ink);box(0,.33,2.14,2.15,.22,.15,ink);box(0,.78,2.07,2,.32,.17,ink);
box(0,.58,2.17,.53,.15,.05,0xffd339);box(0,1.37,1.94,2.34,.09,.37,ink);
const lamps=new T.MeshBasicMaterial({color:0xff251b});
for(let s of [-1,1]){
 box(s*.77,.79,2.17,.52,.17,.07,lamps);box(s*.74,1.18,1.94,.08,.38,.24,ink);
 box(s*.9,1.25,1.22,.11,.57,.1,red);box(s*1.13,1.1,-.73,.28,.15,.22,red);
 box(s*1.08,.56,0,.05,.19,3.75,0xffffff);box(s*.78,.32,2.24,.23,.14,.14,0x495367);
 for(let z of [-1.39,1.39]){const wheel=mesh(new T.CylinderGeometry(.44,.44,.36,20),ink,car);wheel.rotation.z=Math.PI/2;wheel.position.set(s*.99,.44,z)}
 const beam=mesh(new T.ConeGeometry(2.7,13,16,1,true),new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
 vertexShader:'varying float a;void main(){a=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying float a;void main(){gl_FragColor=vec4(1.,.88,.64,.085*a*a);}'
 }),car);beam.position.set(s*.85,.66,-8.5);beam.rotation.x=Math.PI/2-.036;
 const light=new T.SpotLight(0xffecba,76,35,.36,.65,1);car.add(light,light.target);light.position.set(s*.75,.88,-2);light.target.position.set(s*1.6,0,-15);
}
const shadow=mesh(disc,new T.MeshBasicMaterial({color:0x142746,transparent:true,opacity:.82,map:softMap,depthWrite:false}),car);shadow.position.y=.055;shadow.scale.set(1.54,1,2.52);
const tracks=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0x7296b5}),420),stamp=new T.Object3D();tracks.frustumCulled=false;scene.add(tracks);
const dust=new T.BufferGeometry(),pos=new Float32Array(300*3);dust.setAttribute('position',new T.BufferAttribute(pos,3));
const spray=new T.Points(dust,new T.PointsMaterial({size:.135,color:0xffffff,transparent:true,opacity:.85,map:softMap,depthWrite:false}));spray.frustumCulled=false;scene.add(spray);
let audio,engine,gain;
function sound(){
 if(!audio&&window.AudioContext){audio=new AudioContext();engine=audio.createOscillator();gain=audio.createGain();engine.type='triangle';engine.connect(gain);gain.connect(audio.destination);gain.gain.value=0;engine.start()}
 audio?.resume()
}
let z,x,v,yaw,time,mode,mark,count,steer,prev=performance.now(),best=0;
try{best=+localStorage.frostpine||0}catch{}
const fmt=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0'),keys={};
function start(){sound();mode='race';$('section').hidden=true;$('section').style.display='none';$('#pause').textContent='Pause'}
function reset(){z=x=v=time=count=mark=steer=0;yaw=angle(0);tracks.count=0;pos.fill(0);start()}
function stop(done){
 mode=done?'finish':'pause';if(gain)gain.gain.value=0;
 if(done&&(!best||time<best)){best=time;try{localStorage.frostpine=time}catch{}}
 $('section').hidden=false;$('section').style.display='flex';$('h1').textContent=done?fmt(time):'PAUSED';$('#label').textContent=done?'STAGE COMPLETE':'FROSTPINE PASS';$('#info').textContent=best?'Personal best · '+fmt(best):'2.4 km time trial';$('#go').textContent=done?'RACE AGAIN':'RESUME';$('#pause').textContent='▶'
}
$('#go').onclick=()=>mode==='pause'?start():reset();$('#reset').onclick=reset;
$('#pause').onclick=()=>mode==='race'?stop(false):$('#go').click();
$('#exit').onclick=()=>{audio?.close();if(frameElement)frameElement.remove();else location.href='./'};
function key(e,on){const k=({ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d',Space:' '})[e.code]||e.key.toLowerCase();keys[k]=on;
 if(['w','s','a','d',' '].includes(k))e.preventDefault();
 if(on&&!e.repeat){if(k==='escape')$('#pause').click();if(k==='r')reset();if(mode==='ready'&&k==='w')reset()}}
onkeydown=e=>key(e,true);onkeyup=e=>key(e,false);
for(const b of document.querySelectorAll('[data-k]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.k]=true;b.classList.add('pressed');if(mode==='ready')reset()};
 b.onlostpointercapture=()=>{keys[b.dataset.k]=false;b.classList.remove('pressed')}
}
onblur=()=>{for(let k in keys)keys[k]=false;if(mode==='race')stop(false)};
if(matchMedia('(pointer:coarse)').matches)$('#info').textContent='Hold Gas · Steer with ◀ ▶ · Drift through bends';
function step(dt){
 const ice=iceZones.some(a=>z>=a&&z<a+98),drift=keys[' ']&&v>7,turn=(+!!keys.d)-(+!!keys.a),off=abs(x-road(z))>5.65;
 if(v||keys.w)time+=dt;
 v=clamp(v+dt*((keys.w?12:0)-(keys.s?24:0)-2-v*v*.004-(off?min(16,v*.75):0)-(drift?5:0)),0,48);
 steer+=(turn-steer)*min(1,dt*7);
 const target=angle(z-v*.16)-clamp((x-road(z))*.006,-.05,.05)+steer*(drift?.89:.64);
 yaw+=(target-yaw)*min(1,dt*(ice?1.8:drift?3:5));
 let ox=x,oz=z;
 z+=cos(yaw)*v*dt;x+=sin(yaw)*v*dt;
 if(abs(x-road(z))>7.2){x=road(z)+Math.sign(x-road(z))*7.2;v=min(v,13);yaw=angle(z)-Math.sign(x-road(z))*.38}
 if(v>0){
 const len=Math.hypot(x-ox,z-oz),a=Math.atan2(x-ox,z-oz);
 for(const s of [-1,1]){
 stamp.position.set((x+ox)/2+s*.94*cos(a)-sin(a)*1.4,.054,-(z+oz)/2+s*.94*sin(a)+cos(a)*1.4);
 stamp.scale.set(.23,.009,len+.075);stamp.rotation.y=-a;stamp.updateMatrix();tracks.setMatrixAt(count++%420,stamp.matrix)}
 tracks.count=min(count,420);tracks.instanceMatrix.needsUpdate=true;
 for(let i=0;i<(drift||off?16:4);i++){
 const j=mark++%300*3,s=i%2?1:-1,h=i%4<2?1.4:-1.4;
 pos[j]=x+s*(1+Math.random()*.38)*cos(yaw)-sin(yaw)*h;pos[j+1]=.12+Math.random()*(drift?.65:.22);pos[j+2]=-z+cos(yaw)*h+s*sin(yaw)+Math.random()*.5}
 }
 for(let i=1;i<pos.length;i+=3)pos[i]-=dt*.55;
 dust.attributes.position.needsUpdate=true;
 const bend=angle(z+38)-angle(z);
 $('#cue').textContent=(ice?'ICE · ':off?'DEEP SNOW · ':'')+(abs(bend)>.24?(bend>0?'RIGHT ↗':'↖ LEFT'):max(0,Math.ceil(2400-z))+' m');
 if(gain){gain.gain.value=.042;engine.frequency.value=46+v*2+(v%12)*4}
 if(z>=2400){z=2400;stop(true)}
}
let frozen=false;addEventListener('rallyResize',()=>frozen=false);function frame(now){
 if(mode!=='race'&&frozen===mode){prev=now;requestAnimationFrame(frame);return}frozen=mode;
 let dt=min(.2,(now-prev)/1000);prev=now;
 if(mode==='race'){while(dt>0&&mode==='race'){step(min(dt,.02));dt-=.02}}
 const a=angle(z),night=z/2400;
 if(v>38&&!matchMedia('(prefers-reduced-motion: reduce)').matches)r.domElement.style.filter='contrast(1.07) saturate(1.12) blur('+((v-38)*.045)+'px)';
 else r.domElement.style.filter='';
 car.position.set(x,.014,-z);car.rotation.y=-yaw-steer*.19;car.rotation.z=-steer*v*.0017;
 lamps.color.setHex(keys.s?0xffb492:0xff2710);
 const back=cam.aspect<.8?9:6.8;
 cam.position.set(x-sin(a)*back,3.35,-z+cos(a)*back);cam.lookAt(x+sin(a)*9,1,-z-cos(a)*9);
 cam.fov=61+v*.27;cam.updateProjectionMatrix();
 sky.position.copy(cam.position);sky.material.uniforms.night.value=night;
 skyLight.intensity=1.65-night*1.23;sun.intensity=2-night*1.75;scene.fog.color.setRGB(1-night*.76,.82-night*.63,.71-night*.36);
 $('#clock').textContent=fmt(time);$('#speed').textContent=Math.round(v*3.6);$('progress').value=z;
 if(z>475&&z<1170){
  refCam.copy(cam);refCam.position.y=.12-cam.position.y;refCam.rotation.x=-cam.rotation.x;
  refCam.lookAt(x+sin(a)*9,-.88,-z-cos(a)*9);
  ground.visible=water.visible=car.visible=false;r.getDrawingBufferSize(surface.uniforms.viewSize.value);
  r.setRenderTarget(mirror);r.render(scene,refCam);r.setRenderTarget(null);
  ground.visible=water.visible=car.visible=true
 }
 r.render(scene,cam);requestAnimationFrame(frame)
}
z=x=v=time=steer=0;yaw=angle(0);mode='ready';frame(prev);
