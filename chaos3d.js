/* chaos3d: Codex preview scenes, sandboxed. Built by c3gen.py */
window.MK3={};
MK3.Aftershock=function(T,root,ST){"use strict";const S=root,V=T.Vector3,{sin,cos,PI}=Math,C=new T.PerspectiveCamera(39,1.6,.1,170),R=ST.R,sun=new T.DirectionalLight(0xffffff,1),document=ST.doc,Audio=ST.Audio,addEventListener=ST.nop,requestAnimationFrame=ST.nop,setTimeout=ST.nop,setInterval=ST.nop,pause=ST.el,sound=ST.el,blast=ST.el,view=ST.el,hint=ST.el;S.background=new T.Color(0x91d2ff);S.fog=new T.Fog(0xc4e5ef,28,87);let onresize,onkeydown,onkeyup,onpointerdown,onpointerup,onpointermove,onblur,onfocus;
const mats={},sphere=new T.SphereGeometry(1,16,12),cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,9)
function at(p,m,x,y,z){m.position.set(x,y,z);p.add(m);return m}
function group(p,...a){return at(p,new T.Group,...a)}
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){let m=at(p,new T.Mesh(g,mats[c]??=new T.MeshLambertMaterial({color:c,side:T.DoubleSide})),x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;return m}
const oval=(p,c,...a)=>mesh(p,sphere,c,...a),box=(p,c,...a)=>mesh(p,cube,c,...a)
function link(p,c,a,b,r,s){let u=new V(...a),v=new V(...b),m=mesh(p,new T.CylinderGeometry(s,r,u.distanceTo(v),10),c,...u.clone().lerp(v,.5).toArray());m.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return m}
function form(p,c,rows){let pts=[],idx=[],n=16
rows.forEach(([x,y,h,w],i)=>{for(let j=0;j<n;j++){let t=j*2*PI/n,k=i*n+j,l=i*n+(j+1)%n;pts.push(x,y+h*cos(t),w*sin(t));if(i)idx.push(k-n,l-n,k,k,l-n,l)}})
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,c,0,0,0)}
let tick=[],dark=0x242624,ivory=0xffedc7
function beat(t,a,b){
 let u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
let cart=group(S,6,0,1.4),roof=group(cart,0,0,0),driver=group(S,0,0,0),rider=group(driver,.32,-1.04,-.25),blue=0x1969cf
box(cart,blue,0,.46,0,2.24,.32,1.22);box(cart,blue,.82,.73,0,.6,.32,1.2);box(cart,ivory,-.32,.72,0,.9,.19,1.06);box(cart,ivory,-.68,1,0,.15,.57,1.04)
for(let i of [-1,1])for(let j of [-1,1]){
link(roof,dark,[i*.77,.6,j*.54],[i*.84,1.9,j*.54],.035,.035)
link(cart,dark,[i*.76,.3,j*.51],[i*.76,.3,j*.72],.295,.295)
link(cart,ivory,[i*.76,.3,j*.72],[i*.76,.3,j*.73],.14,.14)}
box(roof,0xfffdf0,0,1.91,0,2.12,.112,1.4)
oval(rider,blue,-.32,1.04,.25,.245,.36,.236);oval(rider,0xe6ad81,-.24,1.47,.25,.243,.251,.235);oval(rider,blue,-.24,1.62,.25,.265,.14,.25);oval(rider,blue,-.04,1.59,.25,.24,.034,.24)
link(rider,0xe6ad81,[-.3,1.19,.43],[.22,1.06,.41],.085,.064)
box(S,0x4a983e,0,-.17,0,600,.3,600)
box(S,0xe5d7ae,0,0,-16,200,.03,2.4)
let seed=76,rand=()=>((seed=seed*16807%2147483647)/2147483647)
for(let i=0;i<20;i++){
let row=group(S,0,0,0);box(row,i%2?0x86cc51:0x77be47,0,0,-2,6.01,.03,22)
for(let s of [-1,1]){
let tree=group(row,rand()*4,0,s*(18+rand()*7));tree.scale.setScalar(.7+rand()*.68)
link(tree,0x76563c,[0,0,0],[0,6,0],.24,.1)
for(let j=0;j<6;j++){let a=j*2.4;oval(tree,[0x28633e,0x347e42,0x448c3d,0x528f39,0x569e44,0x65a543][j],cos(a)*1.2,4.5+j*.48,sin(a)*1.2,1.87,1.34,1.75)}
oval(row,0x316b3d,0,1,s*32,6,4+rand()*4,5)}
tick.push(t=>row.position.x=(i*6+120-travel(t)%120)%120-60)}
let limbs=[]
for(let side of [-1,1]){
 let leg=group(rider,-.26,.86,.25+.11*side)
 link(leg,0x20304f,[0,0,0],[.39,0,0],.11,.1)
 link(leg,0x20304f,[.39,0,0],[.43,-.32,0],.1,.085)
 oval(leg,ivory,.49,-.32,0,.15,.08,.09)
 limbs.push(leg)
}
link(rider,0xe6ad81,[-.3,1.19,.07],[.22,1.06,.09],.085,.064)
oval(rider,dark,-.064,1.48,.39,.035,.044,.023)
function travel(t){return Math.min(t,won?13:8.36)*5}
cart.add(driver);driver.position.set(-.32,1.04,.25)
const jet=group(S,0,0,0),shade=group(S,0,.06,0)
function face(g,c,...pts){
 let geom=new T.BufferGeometry().setFromPoints(pts.map(p=>new V(...p)))
 geom.computeVertexNormals()
 let m=mesh(g,geom,c,0,0,0)
 if(g===shade)m.material=new T.MeshBasicMaterial({color:0x253628,side:T.DoubleSide})
}
for(let d of [-1,1]){
 let nose=[9,0,0],tip=[-5,0,d*6.7],aft=[-6,0,d*2.6],tail=[-8,0,0],edge=[1,.56,d*1.8],ridge=[-3,1,0],cab=[4,1.45,0]
 face(shade,0,nose,tip,aft);face(shade,0,nose,aft,tail)
 for(let [c,a,b,e] of [[0x151923,nose,tip,edge],[0x282f39,tip,edge,aft],[0x252a35,edge,ridge,aft],[0x191d28,ridge,aft,tail],[0x101620,nose,cab,edge],[0x303948,cab,edge,ridge],[0x0c1019,nose,tip,tail],[0x20242b,tip,aft,tail]])face(jet,c,a,b,e)
 let a=[-2,.6,d*1.4],b=[-7,.2,d*1.5],c=[-7,2.55,d*3.55],e=[-5,2.55,d*3.3]
 face(jet,0x161920,a,b,c);face(jet,0x252c36,a,c,e)
 face(jet,0x4d7991,[5.9,.92,0],[4,1.5,0],[3.5,1.04,d*.91])
 box(jet,0x090b10,-5,.54,d*1.23,1.3,.19,1.02)
}
for(let i=0;i<17;i++){
 let g=group(S,0,0,0),x=rand()*9-4,z=rand()*4-4
 oval(g,dark,0,0,0,.19,.09,.09)
 for(let d of [-1,1]){
 let w=group(g,0,0,0);face(w,0x262634,[-.16,0,0],[.12,0,0],[-.18,0,d*.51])
 tick.push(t=>w.rotation.x=d*sin(21*t+i)*.9)}
 tick.push(t=>{let u=Math.max(0,t-.39-i*.026);g.position.set(x+u*(i%2?5:-6),.13+u*(3+i*.15),z-u*2)})}
let flare=at(S,new T.PointLight(0xff8c31,0,13),0,2,0)
for(let i=0;i<6;i++){
 let when=6.2+i*.54,x=(i-4)*3.6,z=i===4?0:-2.6+1.7*sin(i*2)
 let ring=mesh(S,new T.RingGeometry(2.28,2.43,64),0,0,.083,z)
 ring.material=new T.MeshBasicMaterial({color:0xff3510,side:T.DoubleSide});ring.rotation.x=-PI/2
 let g=group(S,0,0,z)
 tick.push(t=>{let u=t-when;g.position.x=ring.position.x=x+5*(8.36-t);ring.visible=u>=-1.6&&u<0;ring.material.color.setHex(sin(t*21)>0?0xff3012:0xffb617)})
 let scar=group(g,0,.09,0),size=i===4?4:3
 ring.scale.setScalar(size/2.43)
 oval(scar,0x281e1b,0,0,0,size,.082,size)
 let wave=mesh(g,new T.RingGeometry(.92,1,48),ivory,0,.25,0)
 wave.rotation.x=-PI/2
 wave.material=new T.MeshBasicMaterial({color:0xffdb98,transparent:true,side:T.DoubleSide})
 tick.push(t=>{
 let u=t-when;g.position.x=ring.position.x=x+41.8-travel(t)
 scar.visible=u>0;scar.scale.setScalar(beat(u,0,.19))
 wave.visible=u>0&&u<.56;wave.scale.setScalar(Math.max(.01,17*u));wave.material.opacity=.66*(1-u/.56)})
 for(let j=0;j<26;j++){
 let a=j*2.4,v=rand(),b=rand(),w=.14+.32*v
 let chunk=box(g,j%2?0x452d1e:0x313420,0,0,0,w,w*.62,w*1.5)
 let flame=mesh(scar,cone,ivory,(.4+b*2)*cos(a),0,(.4+b*2)*sin(a))
 flame.material=new T.MeshBasicMaterial({color:j%3?0xff5214:0xffc441})
 tick.push(t=>{let u=t-when,life=Math.max(0,1-u/5),f=Math.min(1,Math.max(0,u/(.48+v)))
 chunk.visible=u>0;chunk.rotation.z=f*11;chunk.rotation.y=a
 let d=1+(4+5*b)*f;chunk.position.set(d*cos(a),.11+(12+23*v)*f*(1-f),d*sin(a))
 flame.scale.set(.28,life*(1+.47*sin(t*15+j)),.29);flame.position.y=.5*flame.scale.y})
 }
 for(let j=0;j<27;j++){
 let fire=j<12,angle=j*2.4,h=rand()*4+1,rad=rand()*2.65
 let m=oval(g,fire?0xff7500:0x24232a,0,0,0)
 if(fire)m.material=new T.MeshBasicMaterial({color:j%3?0xff7112:0xffe58a})
 tick.push(t=>{let u=t-when-.014*(j%10);m.visible=u>=0&&u<3
 if(!m.visible)return
 let k=fire?sin(PI*Math.min(1,u/.97)):beat(u,.16,.73)*(1-beat(u,1.7,3))
 m.scale.setScalar(k*(fire?1.74:2.12));m.position.set(rad*cos(angle)+u*.6,.32+h*u*(fire?1.95:1.4),rad*sin(angle))})}
}
let angle=.39,elev=.31,time=0,run=true,down=false,prev=0
R.domElement.onpointerdown=e=>{down=true;e.target.setPointerCapture(e.pointerId)}
R.domElement.onpointerup=()=>down=false
R.domElement.onpointermove=e=>{if(down){angle-=e.movementX*.008;elev=Math.max(.07,Math.min(1.5,elev+e.movementY*.007))}}
view.onclick=()=>{let high=elev<.8;elev=high?1.13:.31;angle=high?.94:.49;view.textContent=high?'Chase':'Overhead'}
pause.onclick=()=>{run=!run;pause.textContent=run?'Pause':'Play'}
let won=false,p=0,start=0
function evade(){if(run&&p>=6.88&&p<8.03&&!won){won=true;start=p}}
blast.onclick=evade;onkeydown=e=>{if(e.code==='Space'&&!e.repeat)evade()}
function render(t){
 t%=13;if(t<p)won=false;p=t
 for(let f of tick)f(t)
 let drift=won?beat(t,start,start+.38):0,hit=won?0:beat(t,8.36,9.8)
 cart.position.set(0,.04+6.6*sin(PI*hit)+1.1*hit,7*drift+6*hit)
 cart.rotation.y=-.73*sin(PI*drift);cart.rotation.z=hit*5.5*PI
 if(roof.parent!==S)S.add(roof);roof.position.set(-4*hit,.04+5*sin(hit*PI),cart.position.z-3*hit);roof.rotation.x=hit*2*PI
 let dim=beat(t,4.8,6.3)
 S.background.setHex(0x91d2ff).lerp(new T.Color(0x6a584e),dim);S.fog.color.copy(S.background);sun.intensity=2.1-1.4*dim
 
 let x=17*(t-5.56)
 jet.position.set(x,10+Math.max(0,x)*.39,0);jet.rotation.x=-.36*sin(t*2);jet.rotation.z=.35*beat(t,5.6,6.2)
 shade.position.x=x;shade.visible=t<7
 flare.intensity=t>6.2&&t<9.3?190*Math.exp(-((t-6.2)%.54)*6):0
 blast.hidden=won||t<6.88||t>=8.03
 hint.textContent=won?'CLEAR':t<1.88?'ACORN HILLS':t<5.3?'INCOMING':t<6.88?'BLAST ZONE':t<8.03?'DRIFT NOW':t<8.36?'LOCKED':'−1 ♥'
 let r=Math.max(14,18/C.aspect),shake=.12*flare.intensity/48
 if(t<1.88){C.position.set(6,2,Math.max(8,9/C.aspect));C.lookAt(0,1.5,-1)}
 else if(t<4.72){let k=beat(t,1.88,4.72),d=Math.max(22-5*k,22/C.aspect);C.position.set(x+d*.69,10+d*.51,d*.69);C.lookAt(x,10,0)}
 else if(t<5.28){C.position.set(2,Math.max(24,24/C.aspect),7);C.lookAt(0,0,0)}
 else if(t<6.14){C.position.set(3,.52,4);C.lookAt(-1,4,-2)}
 else {let wide=beat(t,7.76,9.42),up=beat(t,9.7,12.9)
 C.position.set(2+r*sin(angle)-up*9,1.9+wide*6+up*11+shake*sin(51*t)+r*(elev-.31),r*cos(angle)+wide*5+drift*4);C.lookAt(-2-5*up,2.1+2.4*wide-4*up,cart.position.z*.6)}
 R.render(S,C)}
const full=new Audio("audio/Aftershock-10474.mp3"),escapeTrack=new Audio("audio/Aftershock-219563.mp3")
let track=full,enabled=false
function sync(){if(enabled&&run){track.currentTime=time;track.play()}else track.pause()}
sound.onclick=()=>{enabled=!enabled;sound.textContent=enabled?'Mute':'Sound off';sync()}
pause.addEventListener('click',sync)
function loop(now){
 if(run)time+=Math.min(.06,(now-prev)/1000)
 if(time>=(13)){time=0;won=false}
 if(track!==(won?escapeTrack:full)){track.pause();track=won?escapeTrack:full;sync()}
 if(enabled&&run&&(track.ended||Math.abs(track.currentTime-time)>.28))sync()
 prev=now;render(time);requestAnimationFrame(loop)
}loop(0)
;return {tick:typeof tick!=="undefined"?tick:[],render:typeof render==="function"?render:null,N:{cart:typeof cart!=="undefined"?cart:null,driver:typeof driver!=="undefined"?driver:null,flare:typeof flare!=="undefined"?flare:null,g:typeof g!=="undefined"?g:null,jet:typeof jet!=="undefined"?jet:null,ring:typeof ring!=="undefined"?ring:null,row:typeof row!=="undefined"?row:null,shade:typeof shade!=="undefined"?shade:null}}};
MK3.Bear=function(T,root,ST){"use strict";const S=root,V=T.Vector3,{sin,cos,PI}=Math,C=new T.PerspectiveCamera(39,1.6,.1,170),R=ST.R,sun=new T.DirectionalLight(0xffffff,1),document=ST.doc,Audio=ST.Audio,addEventListener=ST.nop,requestAnimationFrame=ST.nop,setTimeout=ST.nop,setInterval=ST.nop,view=ST.el,pause=ST.el,sound=ST.el;S.background=new T.Color(0x91d2ff);S.fog=new T.Fog(0xc4e5ef,28,87);let onresize,onkeydown,onkeyup,onpointerdown,onpointerup,onpointermove,onblur,onfocus;
const mats={},sphere=new T.SphereGeometry(1,16,12),cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,9)
function at(p,m,x,y,z){m.position.set(x,y,z);p.add(m);return m}
function group(p,...a){return at(p,new T.Group,...a)}
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){let m=at(p,new T.Mesh(g,mats[c]??=new T.MeshLambertMaterial({color:c,side:T.DoubleSide})),x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;return m}
const oval=(p,c,...a)=>mesh(p,sphere,c,...a),box=(p,c,...a)=>mesh(p,cube,c,...a)
function link(p,c,a,b,r,s){let u=new V(...a),v=new V(...b),m=mesh(p,new T.CylinderGeometry(s,r,u.distanceTo(v),10),c,...u.clone().lerp(v,.5).toArray());m.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return m}
function form(p,c,rows){let pts=[],idx=[],n=16
rows.forEach(([x,y,h,w],i)=>{for(let j=0;j<n;j++){let t=j*2*PI/n,k=i*n+j,l=i*n+(j+1)%n;pts.push(x,y+h*cos(t),w*sin(t));if(i)idx.push(k-n,l-n,k,k,l-n,l)}})
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,c,0,0,0)}
let tick=[],dark=0x242624,ivory=0xffedc7
function beat(t,a,b){
 let u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
let cart=group(S,6,0,1.4),roof=group(cart,0,0,0),driver=group(S,0,0,0),rider=group(driver,.32,-1.04,-.25),blue=0x1969cf
box(cart,blue,0,.46,0,2.24,.32,1.22);box(cart,blue,.82,.73,0,.6,.32,1.2);box(cart,ivory,-.32,.72,0,.9,.19,1.06);box(cart,ivory,-.68,1,0,.15,.57,1.04)
for(let i of [-1,1])for(let j of [-1,1]){
link(roof,dark,[i*.77,.6,j*.54],[i*.84,1.9,j*.54],.035,.035)
link(cart,dark,[i*.76,.3,j*.51],[i*.76,.3,j*.72],.295,.295)
link(cart,ivory,[i*.76,.3,j*.72],[i*.76,.3,j*.73],.14,.14)}
box(roof,0xfffdf0,0,1.91,0,2.12,.112,1.4)
oval(rider,blue,-.32,1.04,.25,.245,.36,.236);oval(rider,0xe6ad81,-.24,1.47,.25,.243,.251,.235);oval(rider,blue,-.24,1.62,.25,.265,.14,.25);oval(rider,blue,-.04,1.59,.25,.24,.034,.24)
link(rider,0xe6ad81,[-.3,1.19,.43],[.22,1.06,.41],.085,.064)
box(S,0x4a983e,0,-.17,0,200,.3,200)
box(S,0xe5d7ae,0,0,-16,200,.03,2.4)
let seed=76,rand=()=>((seed=seed*16807%2147483647)/2147483647)
for(let i=0;i<20;i++){
let row=group(S,0,0,0);box(row,i%2?0x86cc51:0x77be47,0,0,-2,6.01,.03,22)
for(let s of [-1,1]){
let tree=group(row,rand()*4,0,s*(18+rand()*7));tree.scale.setScalar(.7+rand()*.68)
link(tree,0x76563c,[0,0,0],[0,6,0],.24,.1)
for(let j=0;j<6;j++){let a=j*2.4;oval(tree,[0x28633e,0x347e42,0x448c3d,0x528f39,0x569e44,0x65a543][j],cos(a)*1.2,4.5+j*.48,sin(a)*1.2,1.87,1.34,1.75)}
oval(row,0x316b3d,0,1,s*32,6,4+rand()*4,5)}
tick.push(t=>row.position.x=(i*6+120-travel(t)%120)%120-60)}
let limbs=[]
for(let side of [-1,1]){
 let leg=group(rider,-.26,.86,.25+.11*side)
 link(leg,0x20304f,[0,0,0],[.39,0,0],.11,.1)
 link(leg,0x20304f,[.39,0,0],[.43,-.32,0],.1,.085)
 oval(leg,ivory,.49,-.32,0,.15,.08,.09)
 limbs.push(leg)
}
link(rider,0xe6ad81,[-.3,1.19,.07],[.22,1.06,.09],.085,.064)
oval(rider,dark,-.064,1.48,.39,.035,.044,.023)
cart.rotation.order="YXZ";cart.add(driver);driver.position.set(-.32,1.04,.25)
function travel(t){let p=t%9;return Math.floor(t/9)*30+6*Math.min(p,4.5)+3*(1-(1-Math.min(1,Math.max(0,p-4.5)))**2)}
let bear=group(S,0,0,0),body=group(bear,-.97,1.52,0),fur=0x563727,shade=0x39251e,honey=0x805236
bear.scale.setScalar(1.24)
form(body,fur,[[-1,0,0,0],[-.84,0,.59,.53],[-.4,0,.87,.78],[.2,0,.94,.81],[1,0,.85,.78],[1.66,.12,1.08,.93],[2,.1,1,.84],[2.54,0,.63,.58],[2.83,0,0,0]])
oval(body,honey,1.63,.67,0,.78,.59,.74)
let head=group(body,2.48,.09,0),jaw=group(head,.32,-.17,0)
oval(head,fur,.11,0,0,.79,.71,.735)
oval(head,honey,.74,-.055,0,.56,.327,.42)
oval(head,0x17171a,1.15,.045,0,.226,.203,.318)
oval(head,0x301817,.82,-.255,0,.46,.105,.36)
oval(jaw,shade,.43,-.2,0,.54,.18,.33)
oval(jaw,0xae4e50,.51,-.079,0,.39,.08,.245)
let legs=[]
for(let s of [-1,1]){
oval(head,shade,-.18,.55,.49*s,.205,.23,.17)
oval(head,0x211716,-.05,.56,.525*s,.113,.14,.1)
oval(head,0x211816,.624,.166,.422*s,.16,.108,.118)
oval(head,0xe8a947,.736,.158,.47*s,.049,.045,.05)
oval(head,dark,.77,.157,.494*s,.023,.031,.026)
oval(head,shade,.55,.302,.436*s,.33,.126,.19).rotation.z=-.38
for(let i=0;i<5;i++){
mesh(head,cone,ivory,.65+i*.108,-.36,.28*s,.062,i===3?.32:.144,.06).rotation.z=PI
mesh(jaw,cone,ivory,.36+i*.108,-.026,.242*s,.046,i===4?.215:.125,.046)}
for(let i=0;i<8;i++){
let a=i*.36
link(body,i%2?fur:honey,[1.94,.28+.6*cos(a),s*(.53+.31*sin(a))],[1.38,.06+.72*cos(a),s*(.58+.35*sin(a))],.215,.013)}
for(let front of [0,1]){
let leg=group(body,front?1.84:0,0,.56*s),shin=group(leg,0,-.73,0),paw=group(shin,0,-.68,0)
oval(leg,fur,0,-.16,0,front?.49:.59,.83,.43)
link(leg,fur,[0,-.25,0],[0,-.8,0],.415,.32)
oval(shin,shade,0,-.24,0,.33,.55,.306)
oval(paw,shade,.11,0,0,.41,.185,.32)
for(let i=-2;i<=2;i++)link(paw,0xd4bf94,[.4-.028*i*i,.028,i*.115],[.65-.045*i*i,-.11,i*.124],.062,.003)
legs.push({leg,shin,paw,s,front})
}}
for(let i=0;i<36;i++){
let m=box(S,i%2?0x54412c:0x447829,0,0,0,.12,.09,.14),v=rand(),w=rand()
tick.push(t=>{let f=(t%9-4.87)*1.32;m.visible=f>0&&f<1;m.position.set(2+(v-.55)*6*f,.1+9*f*(1-f)*w,1+4*f*v);m.rotation.x=f*15})}
tick.push(t=>{
let p=t%9,rise=beat(p,3.48,4.39)-beat(p,4.58,5.21),strike=beat(p,4.57,4.96)-beat(p,5,5.42),run=1-beat(p,3.3,4),roar=beat(p,5.49,6.24)-beat(p,7.1,7.84),q=p*10
bear.position.set(-4+3.35*beat(p,0,3.9)+.38*strike,-6+5.96*beat(p,0,4),0)
bear.position.z=bear.position.y;bear.position.y=0
bear.rotation.y=-.68+.56*beat(p,1,3.7)-.21*strike-.53*roar
body.rotation.z=.91*rise+.044*roar+.05*sin(q)*run
body.position.y=1.52+.12*sin(q+.3)*run+.04*sin(6*p)
head.rotation.z=-.19-.73*rise+.42*roar+.06*sin(q)
head.rotation.y=-.32-.31*roar+.64*strike
jaw.rotation.z=-.14-.16*run*(1+sin(q*.5))-.64*rise-.63*roar
for(let {leg,shin,paw,s,front} of legs){
let phase=q+(s>0?1.35:0)+3.2*front,swipe=front&&s===1?strike:0
leg.rotation.z=(front?-.32:.32)+.66*sin(phase)*run-body.rotation.z+front*rise*(s===1?2.48:1.67)+.88*swipe
shin.rotation.z=(front?.62:-.62)+.31*cos(phase)*run-.54*front*rise-.44*swipe
paw.rotation.z=-(leg.rotation.z+shin.rotation.z+body.rotation.z)*(1-.9*front*rise-.83*swipe)
}
let impact=beat(p,4.96,5.52),slide=1-(1-Math.max(0,Math.min(1,(p-4.96)/1.57)))**2
cart.rotation.x=impact*PI/2+.19*sin(23*(p-5.52))*(beat(p,5.52,5.62)-beat(p,5.65,6.19))
cart.rotation.y=-.31*sin(p*3)*run+-.4*slide
cart.position.set(3.84 -1.38*beat(p,2,4.7)+.9*slide,.74*impact+1.3*sin(PI*impact),1.22+.63*beat(p,3.65,4.7)+.55*sin(p*3)*run+2*slide)
})
let angle=.39,elev=.31,time=0,run=true,down=false,prev=0
R.domElement.onpointerdown=e=>{down=true;e.target.setPointerCapture(e.pointerId)}
R.domElement.onpointerup=()=>down=false
R.domElement.onpointermove=e=>{if(down){angle-=e.movementX*.008;elev=Math.max(.07,Math.min(1.5,elev+e.movementY*.007))}}
view.onclick=()=>{let high=elev<.8;elev=high?1.13:.31;angle=high?.94:.49;view.textContent=high?'Chase':'Overhead'}
pause.onclick=()=>{run=!run;pause.textContent=run?'Pause':'Play'}
function render(t){for(let fn of tick)fn(t);let r=Math.max(14,19/C.aspect)+11*Math.max(0,elev-.31);C.position.set(1+r*sin(angle)*cos(elev),1.7+r*sin(elev),-1+r*cos(angle)*cos(elev));let b=beat(t%9,4,6);C.position.z+=1+2*b;C.lookAt(.5,1.65,1.4*b);R.render(S,C)}
const audio=new Audio("audio/Bear-8755.mp3")
audio.loop=true
let enabled=false
function sync(){if(enabled&&run){audio.currentTime=time%9;audio.play()}else audio.pause()}
sound.onclick=()=>{enabled=!enabled;sound.textContent=enabled?'Mute':'Sound off';sync()}
pause.addEventListener('click',sync)
function loop(now){if(enabled&&run&&!audio.paused)time=audio.currentTime-Math.min(.05,(now-prev)/1000);if(run)time+=Math.min(.05,(now-prev)/1000);prev=now;render(time);requestAnimationFrame(loop)}loop(0)

;return {tick:typeof tick!=="undefined"?tick:[],render:typeof render==="function"?render:null,N:{bear:typeof bear!=="undefined"?bear:null,cart:typeof cart!=="undefined"?cart:null,driver:typeof driver!=="undefined"?driver:null,m:typeof m!=="undefined"?m:null,row:typeof row!=="undefined"?row:null}}};
MK3.Caldera=function(T,root,ST){"use strict";const S=root,V=T.Vector3,{sin,cos,PI}=Math,C=new T.PerspectiveCamera(39,1.6,.1,170),R=ST.R,sun=new T.DirectionalLight(0xffffff,1),document=ST.doc,Audio=ST.Audio,addEventListener=ST.nop,requestAnimationFrame=ST.nop,setTimeout=ST.nop,setInterval=ST.nop,view=ST.el,pause=ST.el,sound=ST.el;S.background=new T.Color(0x91d2ff);S.fog=new T.Fog(0xc4e5ef,28,87);let onresize,onkeydown,onkeyup,onpointerdown,onpointerup,onpointermove,onblur,onfocus;
const mats={},sphere=new T.SphereGeometry(1,16,12),cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,9)
function at(p,m,x,y,z){m.position.set(x,y,z);p.add(m);return m}
function group(p,...a){return at(p,new T.Group,...a)}
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){let m=at(p,new T.Mesh(g,mats[c]??=new T.MeshLambertMaterial({color:c,side:T.DoubleSide})),x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;return m}
const oval=(p,c,...a)=>mesh(p,sphere,c,...a),box=(p,c,...a)=>mesh(p,cube,c,...a)
function link(p,c,a,b,r,s){let u=new V(...a),v=new V(...b),m=mesh(p,new T.CylinderGeometry(s,r,u.distanceTo(v),10),c,...u.clone().lerp(v,.5).toArray());m.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return m}
function form(p,c,rows){let pts=[],idx=[],n=16
rows.forEach(([x,y,h,w],i)=>{for(let j=0;j<n;j++){let t=j*2*PI/n,k=i*n+j,l=i*n+(j+1)%n;pts.push(x,y+h*cos(t),w*sin(t));if(i)idx.push(k-n,l-n,k,k,l-n,l)}})
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,c,0,0,0)}
let tick=[],dark=0x242624,ivory=0xffedc7
function beat(t,a,b){
 let u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
let cart=group(S,6,0,1.4),roof=group(cart,0,0,0),driver=group(S,0,0,0),rider=group(driver,.32,-1.04,-.25),blue=0x1969cf
box(cart,blue,0,.46,0,2.24,.32,1.22);box(cart,blue,.82,.73,0,.6,.32,1.2);box(cart,ivory,-.32,.72,0,.9,.19,1.06);box(cart,ivory,-.68,1,0,.15,.57,1.04)
for(let i of [-1,1])for(let j of [-1,1]){
link(roof,dark,[i*.77,.6,j*.54],[i*.84,1.9,j*.54],.035,.035)
link(cart,dark,[i*.76,.3,j*.51],[i*.76,.3,j*.72],.295,.295)
link(cart,ivory,[i*.76,.3,j*.72],[i*.76,.3,j*.73],.14,.14)}
box(roof,0xfffdf0,0,1.91,0,2.12,.112,1.4)
oval(rider,blue,-.32,1.04,.25,.245,.36,.236);oval(rider,0xe6ad81,-.24,1.47,.25,.243,.251,.235);oval(rider,blue,-.24,1.62,.25,.265,.14,.25);oval(rider,blue,-.04,1.59,.25,.24,.034,.24)
link(rider,0xe6ad81,[-.3,1.19,.43],[.22,1.06,.41],.085,.064)
box(S,0x4a983e,0,-.17,0,200,.3,200)
box(S,0xe5d7ae,0,0,-16,200,.03,2.4)
let seed=76,rand=()=>((seed=seed*16807%2147483647)/2147483647)
for(let i=0;i<20;i++){
let row=group(S,0,0,0);box(row,i%2?0x86cc51:0x77be47,0,0,-2,6.01,.03,22)
for(let s of [-1,1]){
let tree=group(row,rand()*4,0,s*(33+rand()*7));tree.scale.setScalar(.7+rand()*.68)
link(tree,0x76563c,[0,0,0],[0,6,0],.24,.1)
for(let j=0;j<6;j++){let a=j*2.4;oval(tree,[0x28633e,0x347e42,0x448c3d,0x528f39,0x569e44,0x65a543][j],cos(a)*1.2,4.5+j*.48,sin(a)*1.2,1.87,1.34,1.75)}
oval(row,0x316b3d,0,1,s*46,6,4+rand()*4,5)}
tick.push(t=>row.position.x=(i*6+120-travel(t)%120)%120-60)}
let limbs=[]
for(let side of [-1,1]){
 let leg=group(rider,-.26,.86,.25+.11*side)
 link(leg,0x20304f,[0,0,0],[.39,0,0],.11,.1)
 link(leg,0x20304f,[.39,0,0],[.43,-.32,0],.1,.085)
 oval(leg,ivory,.49,-.32,0,.15,.08,.09)
 limbs.push(leg)
}
link(rider,0xe6ad81,[-.3,1.19,.07],[.22,1.06,.09],.085,.064)
oval(rider,dark,-.064,1.48,.39,.035,.044,.023)
function travel(){return 0}
cart.add(driver);driver.position.set(-.32,1.04,.25)
const lava=[0xff3911,0xff8b09,0xffe04a].map(color=>new T.MeshBasicMaterial({color}))
const stone=new T.DodecahedronGeometry(1),spark=new T.IcosahedronGeometry(1)
let mount=group(S,-2,0,-22),ring=[],ridge=[]
for(let i=0;i<44;i++){
 let a=2*PI*i/44
 ring.push([cos(a),sin(a),rand()*.38,rand()*.8])
}
function pt(i,j){
 let [x,z,h,r]=ring[i%44],radius=[5.2+r,3.4+r*.7,2.22+r*.47,1.43+r*.32,1.05][j]
 return [radius*x,[0,.97+h,2.23+h,3.76+h,3.36][j],radius*z]}
for(let i=0;i<44;i++)for(let j=0;j<4;j++){
 let a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1)
 ridge.push(...a,...d,...c,...a,...c,...b)}
let geo=new T.BufferGeometry;geo.setAttribute('position',new T.Float32BufferAttribute(ridge,3));geo.computeVertexNormals()
mesh(mount,geo,0x48373b,0,0,0)
let molten=oval(mount,0xff4911,0,3.69,0,1.35,.22,1.35);molten.material=lava[1]
let light=at(S,new T.PointLight(0xff5500,0,11),-2,4.6,-4)
for(let i=0;i<44;i++){
 let [x,z,h,r]=ring[i],m=mesh(mount,stone,i%2?0x352934:0x60433b,x*(5+r),.14,z*(5+r),.39+r,.25+r*.48,.56)
 m.rotation.y=i
}
for(let i of [2,7,11,16,21,28,36,41]){
 let route=[new V(0,3.89,0)]
 for(let j=3;j>=0;j--){let a=new V(...pt((i+(j===1?1:0))%44,j));a.y+=.075;route.push(a)}
 let [x,z]=ring[i];route.push(new V(x*6.2,.08,z*6.2))
 for(let j=0;j<5;j++){
 let m=link(mount,0xff4911,route[j].toArray(),route[j+1].toArray(),.14,.22);m.material=lava[0]
 let l=link(mount,0xff4911,route[j].toArray(),route[j+1].toArray(),.07,.093);l.position.y+=.08;l.material=lava[1]
 tick.push(t=>{let f=beat(t%11,1.63+j*.46,2.23+j*.46);m.scale.x=m.scale.z=l.scale.x=l.scale.z=f*(1+.18*sin(t*5+i+j))})
 }}
let particles=[]
for(let i=0;i<118;i++){
 let m=at(mount,new T.Mesh(spark,lava[i%3]),0,0,0)
 particles.push({m,v:rand(),a:i*2.4,k:rand()})}
let ash=[]
for(let i=0;i<38;i++){
 let m=mesh(mount,sphere,[0x544c53,0x6b6160,0x897977][i%3],0,0,0)
 m.castShadow=false;ash.push({m,k:rand(),a:i*2.4})}
let hits=[[2.05,-4,2.3],[2.36,3,-2],[2.98,-1.48,2.42],[3.88,5,-1.32],[4.33,2.8,5.7],[5.4,8,-3.55],[5.94,6.3,5.55]]
for(let [start,x,z] of hits){
 let boulder=group(S,0,0,0)
 at(boulder,new T.Mesh(stone,lava[1]),0,0,0).scale.setScalar(.41)
 for(let i=0;i<10;i++){let a=rand()*6.28,k=rand()*2-1
 mesh(boulder,stone,0x40272c,.34*cos(a)*Math.sqrt(1-k*k),k*.34,.34*sin(a)*Math.sqrt(1-k*k),.22,.23,.22)}
 let sparks=Array.from({length:9},(_,j)=>at(S,new T.Mesh(spark,lava[j%3]),0,0,0))
 let patch=group(S,x,.04,z)
 oval(patch,0x36202a,0,0,0,1.27,.075,1.07)
 oval(patch,0xff4911,0,.04,0,1.04,.075,.86).material=lava[0]
 let flames=Array.from({length:12},(_,j)=>at(patch,new T.Mesh(spark,lava[j%3]),.68*cos(j*2.4),0,.53*sin(j*2.4)))
 let spot=oval(S,0x363028,x,.05,z,1,.016,1)
 function arc(m,u){m.position.set(-2+(x+2)*u,16*(1-u)+34*u*(1-u)+.28*u,-22+(z+22)*u)}
 tick.push(t=>{
 let u=(t%11-start)/1.48
 boulder.visible=u>=0&&u<1;spot.visible=boulder.visible;spot.scale.x=spot.scale.z=.18+.94*beat(u,.25,1)
 arc(boulder,u);boulder.rotation.set(u*7,u*11,u*3)
 sparks.forEach((m,j)=>{let v=u-.014*j;m.visible=v>=0&&v<1;arc(m,v);m.scale.setScalar(.32-.029*j)})
 patch.visible=u>=1;patch.scale.setScalar(beat(u,.98,1.13))
 flames.forEach((m,j)=>{let f=(t*1.83+j*.31)%1;m.position.y=.12+f*.96;m.scale.set(.29*(1-f),.51*(1-f),.32*(1-f));m.rotation.z=.32*sin(t*8+j)})
 })}
function lane(p){return 2.26+2.91*beat(p,1.65,3.22)-3.98*beat(p,4.41,5.63)+1.35*beat(p,6.25,7.35)-2.65*beat(p,7.4,8.61)}
tick.push(t=>{
 let p=t%11,g=beat(p,.51,2.14),power=beat(p,1.76,2.3)-beat(p,8.4,10.75)
 mount.scale.set(3.6*g,4.3*g,3.6*g);light.intensity=power*(74+15*sin(17*t))
 for(let {m,v,a,k} of particles){let f=(v+t*.88)%1,r=(.19+f*1.92)*k;m.position.set(r*cos(a),3.7+power*(2+13*k)*f*(1-f),r*sin(a));m.scale.set(.16,.39,.16).multiplyScalar(power*(1-f*.73))}
 for(let {m,a,k} of ash){let f=(k+t*.31)%1;m.position.set(-3.6*f+cos(a)*f*1.8,4.3+f*7,-.5-2.4*f+sin(a)*f);m.scale.setScalar((.45+2*f)*sin(PI*f)*beat(p,1.85,2.5)*beat(p,1.7+f*2,2.25+f*2))}
 let dz=(lane(p+.01)-lane(p-.01))*50
 cart.position.set(-9+2.03*p,.06,lane(p));cart.rotation.y=-Math.atan2(dz,2.03);cart.rotation.x=-dz*.018
})
let angle=.17,elev=.14,time=0,run=true,down=false,prev=0
R.domElement.onpointerdown=e=>{down=true;e.target.setPointerCapture(e.pointerId)}
R.domElement.onpointerup=()=>down=false
R.domElement.onpointermove=e=>{if(down){angle-=e.movementX*.008;elev=Math.max(.07,Math.min(1.5,elev+e.movementY*.007))}}
view.onclick=()=>{let high=elev<.8;elev=high?1.13:.31;angle=high?.94:.49;view.textContent=high?'Chase':'Overhead'}
pause.onclick=()=>{run=!run;pause.textContent=run?'Pause':'Play'}
let blast=document.createElement('button');document.body.append(blast);blast.style='position:absolute;right:5%;bottom:23%;background:#ffce53;font-size:16px;padding:13px';blast.textContent='BOOST'
let p=0,won=false,start=0
function dash(){if(run&&p>=6.43&&p<7.86&&!won){won=true;start=p}}
blast.onclick=dash;onkeydown=e=>{if(e.code==='Space'&&!e.repeat)dash()}
let sky=S.background.clone()
for(let j=0;j<3;j++)for(let i=0;i<25;i++){
 let z=i*.65-7,x=[-9,-2,6.8][j]+.63*sin(i*.42+j),m=oval(S,0xff3911,x,.041,z,1.2,.09,.88),core=oval(S,0xffab23,x,.11,z,.7,.064,.76)
 m.material=lava[0];core.material=lava[1]
 tick.push(t=>{let k=beat(t,4.2+i*.23,4.84+i*.23)
 m.scale.x=k*(1.35+.2*sin(3*t+i));core.scale.x=k*(.76+.23*sin(5*t+i));m.visible=core.visible=k>.01})}
for(let i=0;i<42;i++){
 let a=rand(),x=rand()*40-20,m=mesh(S,sphere,[0x685853,0x634f48,0x948073][i%3],0,0,0)
 tick.push(t=>{let u=beat(t,5.8+a,10.9);m.position.set(x+sin(i+t),a*3,-19+27*u-3*a);m.scale.setScalar(u*(3+a*3))})}
function render(t){
 t%=11;if(t<p)won=false;p=t
 for(let fn of tick)fn(t)
 let u=beat(t,.5,2.7),close=beat(t,4.2,7.23),escape=won?beat(t,start,start+1.29):0,hit=won?0:beat(t,7.96,9.43)
 S.background.copy(sky).lerp(new T.Color(0xf67843),u);S.fog.color.copy(S.background)
 blast.hidden=won||t<6.43||t>=7.86
 cart.position.set(-9+2.03*p+escape*9, .07+sin(escape*PI)*2.66+hit*2.7,2.1+hit*6)
 cart.rotation.z=hit*9+.36*sin(escape*PI*2)
 let r=Math.max(25-10*close,(40-19*close)/C.aspect),x=cart.position.x*(.34+.56*close),y=6.8-4.8*close
 C.position.set(x+r*sin(angle),y+r*sin(elev)+.12*sin(t*47)*u,r*cos(angle));C.lookAt(x,y,-5+6*close);R.render(S,C)}
const full=new Audio("audio/Caldera-10767.mp3"),escapeTrack=new Audio("audio/Caldera-188092.mp3")
let track=full,enabled=false
function sync(){if(enabled&&run){track.currentTime=time;track.play()}else track.pause()}
sound.onclick=()=>{enabled=!enabled;sound.textContent=enabled?'Mute':'Sound off';sync()}
pause.addEventListener('click',sync)
function loop(now){
 if(run)time+=Math.min(.06,(now-prev)/1000)
 if(time>=(11)){time=0;won=false}
 if(track!==(won?escapeTrack:full)){track.pause();track=won?escapeTrack:full;sync()}
 if(enabled&&run&&(track.ended||Math.abs(track.currentTime-time)>.28))sync()
 prev=now;render(time);requestAnimationFrame(loop)
}loop(0)
;return {tick:typeof tick!=="undefined"?tick:[],render:typeof render==="function"?render:null,N:{boulder:typeof boulder!=="undefined"?boulder:null,cart:typeof cart!=="undefined"?cart:null,core:typeof core!=="undefined"?core:null,driver:typeof driver!=="undefined"?driver:null,light:typeof light!=="undefined"?light:null,m:typeof m!=="undefined"?m:null,mount:typeof mount!=="undefined"?mount:null,patch:typeof patch!=="undefined"?patch:null,row:typeof row!=="undefined"?row:null,spot:typeof spot!=="undefined"?spot:null}}};
MK3.Cinderhorn=function(T,root,ST){"use strict";const S=root,V=T.Vector3,{sin,cos,PI}=Math,C=new T.PerspectiveCamera(39,1.6,.1,170),R=ST.R,sun=new T.DirectionalLight(0xffffff,1),document=ST.doc,Audio=ST.Audio,addEventListener=ST.nop,requestAnimationFrame=ST.nop,setTimeout=ST.nop,setInterval=ST.nop,view=ST.el,pause=ST.el,sound=ST.el;S.background=new T.Color(0x91d2ff);S.fog=new T.Fog(0xc4e5ef,28,87);let onresize,onkeydown,onkeyup,onpointerdown,onpointerup,onpointermove,onblur,onfocus;
const mats={},sphere=new T.SphereGeometry(1,16,12),cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,9)
function at(p,m,x,y,z){m.position.set(x,y,z);p.add(m);return m}
function group(p,...a){return at(p,new T.Group,...a)}
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){let m=at(p,new T.Mesh(g,mats[c]??=new T.MeshLambertMaterial({color:c,side:T.DoubleSide})),x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;return m}
const oval=(p,c,...a)=>mesh(p,sphere,c,...a),box=(p,c,...a)=>mesh(p,cube,c,...a)
function link(p,c,a,b,r,s){let u=new V(...a),v=new V(...b),m=mesh(p,new T.CylinderGeometry(s,r,u.distanceTo(v),10),c,...u.clone().lerp(v,.5).toArray());m.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return m}
function form(p,c,rows){let pts=[],idx=[],n=16
rows.forEach(([x,y,h,w],i)=>{for(let j=0;j<n;j++){let t=j*2*PI/n,k=i*n+j,l=i*n+(j+1)%n;pts.push(x,y+h*cos(t),w*sin(t));if(i)idx.push(k-n,l-n,k,k,l-n,l)}})
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,c,0,0,0)}
let tick=[],dark=0x242624,ivory=0xffedc7
function beat(t,a,b){
 let u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
let cart=group(S,6,0,1.4),roof=group(cart,0,0,0),driver=group(S,0,0,0),rider=group(driver,.32,-1.04,-.25),blue=0x1969cf
box(cart,blue,0,.46,0,2.24,.32,1.22);box(cart,blue,.82,.73,0,.6,.32,1.2);box(cart,ivory,-.32,.72,0,.9,.19,1.06);box(cart,ivory,-.68,1,0,.15,.57,1.04)
for(let i of [-1,1])for(let j of [-1,1]){
link(roof,dark,[i*.77,.6,j*.54],[i*.84,1.9,j*.54],.035,.035)
link(cart,dark,[i*.76,.3,j*.51],[i*.76,.3,j*.72],.295,.295)
link(cart,ivory,[i*.76,.3,j*.72],[i*.76,.3,j*.73],.14,.14)}
box(roof,0xfffdf0,0,1.91,0,2.12,.112,1.4)
oval(rider,blue,-.32,1.04,.25,.245,.36,.236);oval(rider,0xe6ad81,-.24,1.47,.25,.243,.251,.235);oval(rider,blue,-.24,1.62,.25,.265,.14,.25);oval(rider,blue,-.04,1.59,.25,.24,.034,.24)
link(rider,0xe6ad81,[-.3,1.19,.43],[.22,1.06,.41],.085,.064)
box(S,0x4a983e,0,-.17,0,200,.3,200)
box(S,0xe5d7ae,0,0,-16,200,.03,2.4)
let seed=76,rand=()=>((seed=seed*16807%2147483647)/2147483647)
for(let i=0;i<20;i++){
let row=group(S,0,0,0);box(row,i%2?0x86cc51:0x77be47,0,0,-2,6.01,.03,22)
for(let s of [-1,1]){
let tree=group(row,rand()*4,0,s*(18+rand()*7));tree.scale.setScalar(.7+rand()*.68)
link(tree,0x76563c,[0,0,0],[0,6,0],.24,.1)
for(let j=0;j<6;j++){let a=j*2.4;oval(tree,[0x28633e,0x347e42,0x448c3d,0x528f39,0x569e44,0x65a543][j],cos(a)*1.2,4.5+j*.48,sin(a)*1.2,1.87,1.34,1.75)}
oval(row,0x316b3d,0,1,s*32,6,4+rand()*4,5)}
tick.push(t=>row.position.x=(i*6+120-travel(t)%120)%120-60)}
let limbs=[]
for(let side of [-1,1]){
 let leg=group(rider,-.26,.86,.25+.11*side)
 link(leg,0x20304f,[0,0,0],[.39,0,0],.11,.1)
 link(leg,0x20304f,[.39,0,0],[.43,-.32,0],.1,.085)
 oval(leg,ivory,.49,-.32,0,.15,.08,.09)
 limbs.push(leg)
}
link(rider,0xe6ad81,[-.3,1.19,.07],[.22,1.06,.09],.085,.064)
oval(rider,dark,-.064,1.48,.39,.035,.044,.023)
function travel(t){return 10*beat(t%9,0,2.6)}
cart.add(driver);driver.position.set(-.32,1.04,.25)
const rock=0x323340,plate=0x494858,coal=0x22212d,horn=0xe5be86,hot=0xff5310
let beast=group(S,-4,2.62,-2),neck=group(beast,1.33,.32,0),skull=group(neck,1.52,.67,0),jaw=group(skull,.18,-.33,0),tail=group(beast,-1.84,0,0)
form(beast,rock,[[-2.6,0,.55,.5],[-1.87,0,1.24,1.19],[-.65,0,1.38,1.39],[.7,.13,1.54,1.52],[1.46,.27,1.45,1.37],[2,.32,.81,.74],[2.2,.4,0,0]])
form(tail,rock,[[-5.4,.56,0,0],[-4.7,.05,.2,.2],[-3.6,-.35,.28,.34],[-2,-.46,.52,.58],[0,0,1,1]])
link(neck,rock,[0,0,0],[1.62,.67,0],1.17,.8)
form(skull,rock,[[-.87,0,0,0],[-.42,.1,.91,.96],[.38,.06,.83,.95],[.84,0,.52,.67],[1.64,-.09,.38,.59],[1.82,-.14,.24,.42],[1.86,-.19,0,0]])
form(jaw,coal,[[-.28,-.14,0,0],[0,-.18,.32,.76],[1.37,-.11,.19,.51],[1.59,-.08,0,0]])
oval(jaw,hot,.72,.018,0,.73,.086,.46)
oval(skull,hot,.58,-.39,0,.69,.17,.52)
let legs=[]
for(let s of [-1,1]){
 link(skull,horn,[-.22,.42,.62*s],[-1.07,1.23,1.21*s],.38,.21)
 link(skull,horn,[-1.07,1.23,1.21*s],[-1.22,2.26,1.55*s],.215,0)
 link(skull,plate,[0,0,.75*s],[-1.12,.23,1.61*s],.38,0)
 link(skull,plate,[0,-.23,.69*s],[-.73,-.38,1.32*s],.25,0)
 oval(skull,hot,.56,.18,.81*s,.265,.135,.113).rotation.z=-.25
 oval(skull,coal,.61,.185,.912*s,.038,.115,.029)
 oval(skull,plate,.4,.416,.795*s,.61,.215,.22).rotation.z=-.38
 oval(skull,coal,1.53,.06,.516*s,.126,.09,.066)
 for(let j=0;j<6;j++){let x=.57+j*.204
 link(skull,ivory,[x,-.37,s*(.65-j*.032)],[x-.06,j===4?-.96:-.68,s*(.65-j*.032)],.11,0)
 link(jaw,ivory,[x-.12,-.03,s*(.58-j*.029)],[x-.05,j===5?.39:.21,s*(.58-j*.029)],.088,0)}
 for(let i=0;i<6;i++){
 let x=1.38-i*.59
 link(beast,hot,[x,.86,1.07*s],[x-.39,-.32,1.35*s],.075,.042)
 link(beast,plate,[x,1,.76*s],[x-.64,1.89,1.56*s],.37,0)}
 for(let f of [-1,1]){
 let thigh=group(beast,1.45*f,-.12,1.09*s),shin=group(thigh,-.26*f,-1.25,.28*s)
 oval(thigh,rock,0,-.38,0,.82,1.17,.7)
 oval(thigh,plate,0,.1,s*.17,.88,.73,.69)
 link(shin,coal,[0,0,0],[.28*f,-1.06,0],.48,.34)
 oval(shin,rock,.28*f,-1.06,0,.67,.231,.52)
 for(let k=-1;k<=1;k++)link(shin,horn,[.28*f+.31,-1.05,.25*k],[.28*f+.99,-1.24,.32*k],.176,0)
 legs.push({thigh,shin,f,s})}}
for(let i=0;i<8;i++)link(tail,plate,[-.54*i,.48-.14*i+.013*i*i-.23*sin(i*.45),0],[-.54*i-.46,1.16-.14*i+.013*i*i-.23*sin(i*.45),0],.22,0)
const fire=group(S,0,0,0),light=at(S,new T.PointLight(0xff6411,1,10),0,0,0)
let flames=[0xff4811,0xff9111,0xffee85].map(color=>new T.MeshBasicMaterial({color}))
let axis=new V(0,1,0)
for(let i=0;i<3;i++){
 let m=at(fire,new T.Mesh(new T.CylinderGeometry(.58-i*.16,.19-i*.046,1,13),flames[i].clone()),0,.5,0)
 if(i<2){m.material.transparent=true;m.material.opacity=.45;m.material.depthWrite=false}}
for(let j=0;j<63;j++){
 let a=rand()*6.28,v=rand(),m=at(fire,new T.Mesh(new T.IcosahedronGeometry(1),flames[j%3]),0,0,0)
 tick.push(t=>{let f=(t*1.68+v)%1,r=(.1+.58*f)*(1-.36*(j%3));m.position.set(r*cos(a+f*4),f,r*sin(a+f*4));m.scale.set(.08+f*.16,.074,.09+f*.18)})}
function target(f){return new V(5.5-1.8*f,.08,-5+10*f)}
for(let i=0;i<36;i++){
 let v=i/36,P=target(v),ash=oval(S,0x462d23,P.x,.029,P.z,.88+rand()*.41,.044,.55)
 ash.castShadow=false
 let m=at(S,new T.Mesh(new T.IcosahedronGeometry(1),flames[i%3]),P.x+rand()-.5,.25,P.z)
 tick.push(t=>{let p=t%9,h=beat(p,3.4,6.32)-v
 ash.visible=h>=0&&p>3.39;let a=h<0||p<3.4?0:Math.max(0,1-h*.86-beat(p,6.3,8.9))
 m.scale.set(.29*a,a*(.45+.23*sin(16*t+i)),.27*a);m.position.y=m.scale.y*.85;m.rotation.z=.32*sin(i+8*t)})}
tick.push(t=>{
 let p=t%9,walk=1-beat(p,1.75,2.52),charge=beat(p,2,3.1)-beat(p,3.1,3.49),burn=beat(p,3.23,3.51)-beat(p,6.32,6.59),f=beat(p,3.4,6.32),roar=beat(p,6.52,7.18)-beat(p,7.38,8.46)
 beast.position.x=-6.9+2.9*beat(p,0,2.52);beast.position.y=2.62+.09*sin(10*p)*walk+.044*sin(4*p)
 tail.rotation.y=.59+.32*sin(p*2)
 for(let {thigh,shin,f,s} of legs){let q=p*5+(s*f===1?0:PI)
 thigh.rotation.z=.32*sin(q)*walk;shin.rotation.z=-thigh.rotation.z;thigh.position.y=-.12+.44*Math.max(0,cos(q))*walk}
 neck.rotation.order="YXZ";neck.rotation.y=-.42+(1-f)*.78*burn-.36*f*burn
 neck.rotation.z=.42*charge-.22*burn+.51*roar+.05*sin(p*4)
 skull.rotation.z=-.21+.18*charge+.35*roar
 jaw.rotation.z=-.13-.55*burn-.66*roar-.23*charge
 mats[hot].emissive.setHex(0xff4000);mats[hot].emissiveIntensity=.25+charge+burn
 let start=skull.localToWorld(new V(1.26,-.8,0)),end=target(f),d=end.clone().sub(start)
 fire.visible=burn>.001;fire.position.copy(start);fire.scale.set(burn,d.length()*burn,burn);fire.quaternion.setFromUnitVectors(axis,d.normalize())
 light.position.copy(start).lerp(end,burn*.87);light.intensity=55*burn+25*charge
 cart.position.set(4.6-4.8*beat(p,4.56,5.62)+4*beat(p,6.79,8.98),.036,2.6+1.72*beat(p,4.43,5.7)-1.5*beat(p,7,8.9))
 cart.rotation.y=.57*(beat(p,4.43,4.94)-beat(p,4.98,5.72));cart.rotation.x=-.17*sin(6*p)*(beat(p,4.54,4.79)-beat(p,5,5.66))
})
let angle=.39,elev=.31,time=0,run=true,down=false,prev=0
R.domElement.onpointerdown=e=>{down=true;e.target.setPointerCapture(e.pointerId)}
R.domElement.onpointerup=()=>down=false
R.domElement.onpointermove=e=>{if(down){angle-=e.movementX*.008;elev=Math.max(.07,Math.min(1.5,elev+e.movementY*.007))}}
view.onclick=()=>{let high=elev<.8;elev=high?1.13:.31;angle=high?.94:.49;view.textContent=high?'Chase':'Overhead'}
pause.onclick=()=>{run=!run;pause.textContent=run?'Pause':'Play'}
function render(t){for(let fn of tick)fn(t);let r=Math.max(17,28/C.aspect)+8*Math.max(0,elev-.31);C.position.set(-1+r*sin(angle)*cos(elev),2.8+r*sin(elev),r*cos(angle)*cos(elev));C.lookAt(-1,2.8,0);R.render(S,C)}
const audio=new Audio("audio/Cinderhorn-10104.mp3")
audio.loop=true
let enabled=false
function sync(){if(enabled&&run){audio.currentTime=time%9;audio.play()}else audio.pause()}
sound.onclick=()=>{enabled=!enabled;sound.textContent=enabled?'Mute':'Sound off';sync()}
pause.addEventListener('click',sync)
function loop(now){if(enabled&&run&&!audio.paused)time=audio.currentTime-Math.min(.05,(now-prev)/1000);if(run)time+=Math.min(.05,(now-prev)/1000);prev=now;render(time);requestAnimationFrame(loop)}loop(0)

;return {tick:typeof tick!=="undefined"?tick:[],render:typeof render==="function"?render:null,N:{ash:typeof ash!=="undefined"?ash:null,beast:typeof beast!=="undefined"?beast:null,cart:typeof cart!=="undefined"?cart:null,driver:typeof driver!=="undefined"?driver:null,fire:typeof fire!=="undefined"?fire:null,light:typeof light!=="undefined"?light:null,m:typeof m!=="undefined"?m:null,row:typeof row!=="undefined"?row:null}}};
MK3.Deep=function(T,root,ST){"use strict";const S=root,V=T.Vector3,{sin,cos,PI}=Math,C=new T.PerspectiveCamera(39,1.6,.1,170),R=ST.R,sun=new T.DirectionalLight(0xffffff,1),document=ST.doc,Audio=ST.Audio,addEventListener=ST.nop,requestAnimationFrame=ST.nop,setTimeout=ST.nop,setInterval=ST.nop,blast=ST.el,view=ST.el,pause=ST.el,sound=ST.el;S.background=new T.Color(0x91d2ff);S.fog=new T.Fog(0xc4e5ef,28,87);let onresize,onkeydown,onkeyup,onpointerdown,onpointerup,onpointermove,onblur,onfocus;
const mats={},sphere=new T.SphereGeometry(1,16,12),cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,9)
function at(p,m,x,y,z){m.position.set(x,y,z);p.add(m);return m}
function group(p,...a){return at(p,new T.Group,...a)}
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){let m=at(p,new T.Mesh(g,mats[c]??=new T.MeshLambertMaterial({color:c,side:T.DoubleSide})),x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;return m}
const oval=(p,c,...a)=>mesh(p,sphere,c,...a),box=(p,c,...a)=>mesh(p,cube,c,...a)
function link(p,c,a,b,r,s){let u=new V(...a),v=new V(...b),m=mesh(p,new T.CylinderGeometry(s,r,u.distanceTo(v),10),c,...u.clone().lerp(v,.5).toArray());m.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return m}
function form(p,c,rows){let pts=[],idx=[],n=16
rows.forEach(([x,y,h,w],i)=>{for(let j=0;j<n;j++){let t=j*2*PI/n,k=i*n+j,l=i*n+(j+1)%n;pts.push(x,y+h*cos(t),w*sin(t));if(i)idx.push(k-n,l-n,k,k,l-n,l)}})
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,c,0,0,0)}
let tick=[],dark=0x242624,ivory=0xffedc7
function beat(t,a,b){
 let u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
let cart=group(S,6,0,1.4),roof=group(cart,0,0,0),driver=group(S,0,0,0),rider=group(driver,.32,-1.04,-.25),blue=0x1969cf
box(cart,blue,0,.46,0,2.24,.32,1.22);box(cart,blue,.82,.73,0,.6,.32,1.2);box(cart,ivory,-.32,.72,0,.9,.19,1.06);box(cart,ivory,-.68,1,0,.15,.57,1.04)
for(let i of [-1,1])for(let j of [-1,1]){
link(roof,dark,[i*.77,.6,j*.54],[i*.84,1.9,j*.54],.035,.035)
link(cart,dark,[i*.76,.3,j*.51],[i*.76,.3,j*.72],.295,.295)
link(cart,ivory,[i*.76,.3,j*.72],[i*.76,.3,j*.73],.14,.14)}
box(roof,0xfffdf0,0,1.91,0,2.12,.112,1.4)
oval(rider,0xf6f3df,-.32,1.04,.25,.245,.36,.236);oval(rider,0xe6ad81,-.24,1.47,.25,.243,.251,.235);oval(rider,blue,-.24,1.62,.25,.265,.14,.25);oval(rider,blue,-.04,1.59,.25,.24,.034,.24)
link(rider,0xe6ad81,[-.3,1.19,.43],[.22,1.06,.41],.085,.064)
box(S,0x4a983e,0,-.17,0,200,.3,200)
box(S,0xe5d7ae,0,0,-16,200,.03,2.4)
let seed=76,rand=()=>((seed=seed*16807%2147483647)/2147483647)
for(let i=0;i<20;i++){
let row=group(S,0,0,0);box(row,i%2?0x86cc51:0x77be47,0,0,-2,6.01,.03,22)
for(let s of [-1,1]){
let tree=group(row,rand()*4,0,s*(32+rand()*7));tree.scale.setScalar(.7+rand()*.68)
link(tree,0x76563c,[0,0,0],[0,6,0],.24,.1)
for(let j=0;j<6;j++){let a=j*2.4;oval(tree,[0x28633e,0x347e42,0x448c3d,0x528f39,0x569e44,0x65a543][j],cos(a)*1.2,4.5+j*.48,sin(a)*1.2,1.87,1.34,1.75)}
oval(row,0x316b3d,0,1,s*32,6,4+rand()*4,5)}
tick.push(t=>row.position.x=(i*6+120-0%120)%120-60)}
let limbs=[]
for(let side of [-1,1]){
 let leg=group(rider,-.26,.86,.25+.11*side)
 link(leg,0x20304f,[0,0,0],[.39,0,0],.11,.1)
 link(leg,0x20304f,[.39,0,0],[.43,-.32,0],.1,.085)
 oval(leg,ivory,.49,-.32,0,.15,.08,.09)
 limbs.push(leg)
}
link(rider,0xe6ad81,[-.3,1.19,.07],[.22,1.06,.09],.085,.064)
oval(rider,dark,-.064,1.48,.39,.035,.044,.023)
cart.add(driver);driver.position.set(-.18,1.04,0)
for(let d of [-1,1])oval(cart,0xffa622,0,.34,d*.7,1.38,.23,.24)
oval(S,0x087da0,0,-.11,0,45,.33,28)
for(let i=0;i<210;i++){
 let a=rand()*6.28,r=rand()**.5,x=21*r*cos(a),z=12*r*sin(a)
 let w=oval(S,i%3?0x369eb1:0x99dfdf,x,.221-r*r*.135,z,.09+rand()*.4,.004,.026)
 tick.push(t=>w.scale.x=.25+.21*sin(3*t+i))}
link(S,ivory,[-6,0,-17],[-6,3,-17],.045,.045);box(S,0xee3232,-5.5,2.7,-17,1,.57,.04)
let shark=group(S,0,0,0),steel=0x314759,white=0xe0eee9,tail=group(shark,-1.55,0,0),jaw=group(shark,1.12,-.19,0)
form(shark,steel,[[-1.62,0,.37,.32],[-1,0,.59,.53],[0,0,.79,.72],[.86,0,.74,.66],[1.54,.12,.51,.55],[2.19,.11,.27,.34],[2.5,.05,0,0]])
form(shark,white,[[-1.59,-.17,.21,.27],[-.6,-.36,.36,.56],[.3,-.39,.43,.66],[1.13,-.34,.32,.55],[1.56,-.21,0,0]])
form(tail,steel,[[-2,0,.13,.08],[-1.38,0,.17,.15],[0,0,.38,.33]])
function fin(obj,pts){let g=new T.Shape();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();return mesh(obj,new T.ExtrudeGeometry(g,{depth:.065,bevelSize:.035,bevelThickness:.04,bevelSegments:2}),steel,0,0,-.03)}
fin(shark,[[.34,.65],[-.21,1.51],[-.64,1.79],[-.52,1.12],[-.78,.52]])
fin(tail,[[-1.65,0],[-2.63,1.27],[-2.54,.7],[-2.17,.04],[-2.58,-.83],[-2.1,-.57]])
oval(jaw,white,.51,-.13,0,.66,.19,.48);oval(jaw,0x832c39,.56,.004,0,.59,.082,.43)
oval(shark,0x581f2a,1.76,-.18,0,.59,.12,.45)
for(let d of [-1,1]){
 let f=fin(shark,[[.64,0],[-.82,1.82],[-.5,.12]])
 f.position.set(.4,-.22,d*.45);f.rotation.x=d*1.83
 oval(shark,0x08101a,1.68,.22,d*.485,.095,.096,.055)
 oval(shark,white,1.715,.25,d*.535,.021,.021,.012)
 for(let i=0;i<5;i++)link(shark,0x142531,[.43+i*.116,.23,d*(.686-i*.012)],[.35+i*.116,-.22,d*(.69-i*.012)],.016,.025)
 for(let i=0;i<9;i++){
 let z=d*.424*Math.sqrt(1-((i-3)/6)**2)
 mesh(jaw,cone,ivory,.26+i*.104,.105,z,.067,.212,.059)
 mesh(shark,cone,ivory,1.38+i*.104,-.31+i*.012,z,.078,.26,.068).rotation.z=PI}
}
let p=0,won=false,start=0
function boost(){if(run&&p>=4.24&&p<5.18&&!won){won=true;start=p}}
blast.onclick=boost;onkeydown=e=>{if(e.code==='Space'){e.preventDefault();boost()}}
let angle=.29,elev=.31,time=0,run=true,down=false,prev=0
R.domElement.onpointerdown=e=>{down=true;e.target.setPointerCapture(e.pointerId)}
R.domElement.onpointerup=()=>down=false
R.domElement.onpointermove=e=>{if(down){angle-=e.movementX*.008;elev=Math.max(.07,Math.min(1.5,elev+e.movementY*.007))}}
view.onclick=()=>{let high=elev<.8;elev=high?1.13:.31;angle=high?.94:.49;view.textContent=high?'Chase':'Overhead'}
pause.onclick=()=>{run=!run;pause.textContent=run?'Pause':'Play'}
shark.scale.setScalar(6.25)
let pieces=cart.children.filter(m=>m!==driver).map(m=>[m,m.position.clone(),m.rotation.clone(),rand()*6.28,3+rand()*4])
for(let i=0;i<320;i++){
 let m=oval(S,i%3?0xbaeffc:0xffffff,0,0,0,.08,.19,.08),a=rand()*6.28,v=rand()*6+2,h=rand()*10+3
 tick.push(t=>{let q=t-[4.48,5.94,7.11][i%3]-i%17*.03
 m.position.set([-7,0,3][i%3]+v*q*cos(a),.23+q*(h-8*q),v*q*sin(a));m.visible=q>0&&m.position.y>.22})}
for(let i=0;i<52;i++){
 let m=oval(S,i%2?0xa8f2ef:0xffffff,0,0,0,.28,.025,.08)
 tick.push(t=>{let u=(t*.84+i/52)%1,d=(i%2?1:-1)*(u*3+.38)
 m.position.set(shark.position.x-(2+u*5)*cos(shark.rotation.y)+sin(shark.rotation.y)*d,.247,shark.position.z+(2+u*5)*sin(shark.rotation.y)+cos(shark.rotation.y)*d);m.visible=t<5.3})}
for(let i=0;i<40;i++){
 let a=rand()*PI*2,r=rand()*3.8,m=oval(S,0x8c1428,0,0,0)
 m.material=new T.MeshBasicMaterial({color:i%2?0x971430:0xb61f32,transparent:true,depthWrite:false})
 tick.push(t=>{let k=beat(t,7.25,10.7)
 m.visible=!won&&k>0;m.material.opacity=.23*k;m.position.set(3+k*r*cos(a),.238+i*.0002,k*r*.72*sin(a));m.scale.set(k*1.82,.002,k*.94)})}
for(let i=0;i<4;i++){
 let ring=mesh(S,new T.TorusGeometry(1,.009,5,80),0xa8faff,0,.25,0);ring.rotation.x=PI/2
 tick.push(t=>{let u=t-7.1-i*.29;ring.visible=u>0&&u<3;ring.scale.setScalar(.6+u*3);ring.position.x=3})}
function render(t){
 t%=12;if(t<p)won=false;p=t
 let approach=beat(t,0,5.51),up=beat(t,3.13,5.87),snap=beat(t,5.93,6.19),dive=beat(t,6.26,8.32),rush=beat(t,3.65,5.94)
 shark.position.set(-17+5.4*rush+13*dive,-10.35+6.7*approach+8.65*up-21*dive,-21+21*approach)
 shark.rotation.y=-1.33*(1-beat(t,2.85,4.86))
 shark.rotation.z=.09*up-.28*dive
 tail.rotation.y=.41*sin(6*t);jaw.rotation.z=-1.04*(beat(t,4.35,5.47)-snap)-.32*sin(PI*beat(t,6.39,6.86))
 let l=won?beat(t,start,start+.69):0
 cart.position.set(7*l,.01+.04*sin(5*t),8*l)
 cart.rotation.y=-.78*l
 let q=Math.max(0,t-6.04)
 for(let [m,pos,rot,a,v] of pieces){
 m.position.copy(pos);m.rotation.copy(rot)
 if(!won&&q>0){let u=1-Math.exp(-q*1.64)
 m.position.x+=cos(a)*u*v;m.position.z+=sin(a)*u*v
 m.position.y=Math.max(.27+.081*sin(4*t+a),pos.y+q*(v*1.51-8*q))
 m.rotation.z+=u*a;m.rotation.x+=v*u}}
 driver.visible=won||t<6.16
 driver.position.set(-.18+snap*.46,1.04+snap*.61,0)
 blast.hidden=t<4.24||t>7.9;blast.textContent=won?'ESCAPED':t<5.18?'BOOST NOW':t<6.1?'MEGALODON':'−1 ♥'
 for(let fn of tick)fn(t)
 let wide=beat(t,1.4,4.96)-beat(t,7.65,9.88),x=-6*wide+2.4*dive,y=1.34+3.8*wide,e=.13+elev-.31+.15*wide+.5*dive,r=Math.max(10+20*wide+5*dive,(12+29*wide)/C.aspect)
 C.position.set(x+r*sin(angle)*cos(e),y+r*sin(e),r*cos(angle)*cos(e));C.lookAt(x,y,-2*(1-approach));R.render(S,C)}
const full=new Audio("audio/Deep-9909.mp3"),escapeTrack=new Audio("audio/Deep-203114.mp3")
let track=full,enabled=false
function sync(){if(enabled&&run){track.currentTime=time;track.play()}else track.pause()}
sound.onclick=()=>{enabled=!enabled;sound.textContent=enabled?'Mute':'Sound off';sync()}
pause.addEventListener('click',sync)
function loop(now){
 if(run)time+=Math.min(.06,(now-prev)/1000)
 if(time>=(12)){time=0;won=false}
 if(track!==(won?escapeTrack:full)){track.pause();track=won?escapeTrack:full;sync()}
 if(enabled&&run&&(track.ended||Math.abs(track.currentTime-time)>.28))sync()
 prev=now;render(time);requestAnimationFrame(loop)
}loop(0)
;return {tick:typeof tick!=="undefined"?tick:[],render:typeof render==="function"?render:null,N:{cart:typeof cart!=="undefined"?cart:null,driver:typeof driver!=="undefined"?driver:null,m:typeof m!=="undefined"?m:null,ring:typeof ring!=="undefined"?ring:null,row:typeof row!=="undefined"?row:null,shark:typeof shark!=="undefined"?shark:null,w:typeof w!=="undefined"?w:null}}};
MK3.Eagle=function(T,root,ST){"use strict";const S=root,V=T.Vector3,{sin,cos,PI}=Math,C=new T.PerspectiveCamera(39,1.6,.1,170),R=ST.R,sun=new T.DirectionalLight(0xffffff,1),document=ST.doc,Audio=ST.Audio,addEventListener=ST.nop,requestAnimationFrame=ST.nop,setTimeout=ST.nop,setInterval=ST.nop,view=ST.el,pause=ST.el,jump=ST.el,sound=ST.el;S.background=new T.Color(0x91d2ff);S.fog=new T.Fog(0xc4e5ef,28,87);let onresize,onkeydown,onkeyup,onpointerdown,onpointerup,onpointermove,onblur,onfocus;
const mats={},sphere=new T.SphereGeometry(1,16,12),cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,9)
function at(p,m,x,y,z){m.position.set(x,y,z);p.add(m);return m}
function group(p,...a){return at(p,new T.Group,...a)}
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){let m=at(p,new T.Mesh(g,mats[c]??=new T.MeshLambertMaterial({color:c,side:T.DoubleSide})),x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;return m}
const oval=(p,c,...a)=>mesh(p,sphere,c,...a),box=(p,c,...a)=>mesh(p,cube,c,...a)
function link(p,c,a,b,r,s){let u=new V(...a),v=new V(...b),m=mesh(p,new T.CylinderGeometry(s,r,u.distanceTo(v),10),c,...u.clone().lerp(v,.5).toArray());m.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return m}
function form(p,c,rows){let pts=[],idx=[],n=16
rows.forEach(([x,y,h,w],i)=>{for(let j=0;j<n;j++){let t=j*2*PI/n,k=i*n+j,l=i*n+(j+1)%n;pts.push(x,y+h*cos(t),w*sin(t));if(i)idx.push(k-n,l-n,k,k,l-n,l)}})
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,c,0,0,0)}
let tick=[],dark=0x242624,ivory=0xffedc7
function beat(t,a,b){
 let u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
let cart=group(S,6,0,1.4),roof=group(cart,0,0,0),driver=group(S,0,0,0),rider=group(driver,.32,-1.04,-.25),blue=0x1969cf
box(cart,blue,0,.46,0,2.24,.32,1.22);box(cart,blue,.82,.73,0,.6,.32,1.2);box(cart,ivory,-.32,.72,0,.9,.19,1.06);box(cart,ivory,-.68,1,0,.15,.57,1.04)
for(let i of [-1,1])for(let j of [-1,1]){
link(roof,dark,[i*.77,.6,j*.54],[i*.84,1.9,j*.54],.035,.035)
link(cart,dark,[i*.76,.3,j*.51],[i*.76,.3,j*.72],.295,.295)
link(cart,ivory,[i*.76,.3,j*.72],[i*.76,.3,j*.73],.14,.14)}
box(roof,0xfffdf0,0,1.91,0,2.12,.112,1.4)
oval(rider,blue,-.32,1.04,.25,.245,.36,.236);oval(rider,0xe6ad81,-.24,1.47,.25,.243,.251,.235);oval(rider,blue,-.24,1.62,.25,.265,.14,.25);oval(rider,blue,-.04,1.59,.25,.24,.034,.24)
link(rider,0xe6ad81,[-.3,1.19,.43],[.22,1.06,.41],.085,.064)
box(S,0x4a983e,0,-.17,0,200,.3,200)
box(S,0xe5d7ae,0,0,-16,200,.03,2.4)
let seed=76,rand=()=>((seed=seed*16807%2147483647)/2147483647)
for(let i=0;i<20;i++){
let row=group(S,0,0,0);box(row,i%2?0x86cc51:0x77be47,0,0,-2,6.01,.03,22)
for(let s of [-1,1]){
let tree=group(row,rand()*4,0,s*(36+rand()*7));tree.scale.setScalar(.7+rand()*.68)
link(tree,0x76563c,[0,0,0],[0,6,0],.24,.1)
for(let j=0;j<6;j++){let a=j*2.4;oval(tree,[0x28633e,0x347e42,0x448c3d,0x528f39,0x569e44,0x65a543][j],cos(a)*1.2,4.5+j*.48,sin(a)*1.2,1.87,1.34,1.75)}
oval(row,0x316b3d,0,1,s*49,6,4+rand()*4,5)}
tick.push(t=>row.position.x=(i*6+120-travel(t)%120)%120-60)}
let limbs=[]
for(let side of [-1,1]){
 let leg=group(rider,-.26,.86,.25+.11*side)
 link(leg,0x20304f,[0,0,0],[.39,0,0],.11,.1)
 link(leg,0x20304f,[.39,0,0],[.43,-.32,0],.1,.085)
 oval(leg,ivory,.49,-.32,0,.15,.08,.09)
 limbs.push(leg)
}
link(rider,0xe6ad81,[-.3,1.19,.07],[.22,1.06,.09],.085,.064)
oval(rider,dark,-.064,1.48,.39,.035,.044,.023)
function travel(){return 0}
cart.position.set(-8.6,0,-1.6)
const brown=0x593629,umber=0x302429,tan=0x91603d,cream=0xffefd0,gold=0xffac1c
const nest=group(S,5,4.5,0)
link(S,0x654732,[5,0,0],[5,4.5,0],.72,.45)
for(let s of [-1,1]){
 link(S,0x654732,[5,2,0],[5+1.56*s,4.2,0],.37,.21)
 for(let i=0;i<4;i++)oval(S,i%2?0x407b39:0x589445,5+s*(1+rand()),3.54,rand()*2-2,1.18,.69,1.15)}
oval(nest,0x67432e,0,-.1,0,2.12,.43,1.75)
for(let i=0;i<65;i++){
 let a=i*2.4,b=a+.82+rand()*.38,h=rand()*.45
 link(nest,[0x805437,0xa2764a,0x553529][i%3],[2.4*cos(a),h,1.95*sin(a)],[2.38*cos(b),h+.18,1.96*sin(b)],.099,.048)}
oval(S,0xe3c58b,9,.035,2.3,2.4,.064,1.64)
let eagle=group(S,0,0,0)
form(eagle,brown,[[-1.9,.1,0,0],[-1,0,.48,.48],[0,0,.78,.71],[.78,.06,.72,.6],[1.33,.33,.42,.36],[1.47,.38,0,0]])
for(let i=-3;i<=3;i++)oval(eagle,cream,-1.93,.08,i*.157,1.12,.09,.18).rotation.y=.12*i
function face(p){
 oval(p,cream,0,0,0,.69,.61,.56)
 for(let s of [-1,1]){
 oval(p,umber,.31,.089,s*.464,.121,.132,.066)
 oval(p,gold,.344,.09,s*.516,.069,.074,.02)
 oval(p,0x17131a,.366,.09,s*.53,.036,.058,.017)
 oval(p,cream,.26,.24,s*.448,.35,.103,.109).rotation.z=-.35
 for(let j=0;j<3;j++)link(p,cream,[-.21,.1-j*.19,s*.3],[-.85,-.21-j*.29,s*.4],.242,0)}
 form(p,gold,[[.39,-.057,.21,.28],[.78,-.07,.21,.24],[.95,-.15,.14,.16],[1.01,-.37,0,0]])
 link(p,umber,[.53,-.23,0],[.9,-.22,0],.105,.016)
}
let head=group(eagle,1.37,.37,0);face(head)
let wings=[],feet=[],chicks=[]
for(let s of [-1,1]){
 let wing=group(eagle,.16,.26,s*.39),tip=group(wing,.14,0,s*2.12)
 oval(wing,brown,0,0,s*1.08,.89,.245,1.49)
 for(let j=0;j<9;j++){
 let m=oval(wing,j%2?tan:brown,-.47,.02,s*(.13+j*.251),1.02,.129,.208);m.rotation.y=.25*s
 let f=oval(tip,j%2?umber:0x423036,-.05-j*.182,0,s*(1.27-j*.065),.216,.105,1.48-j*.044)
 f.rotation.y=-s*(.03+j*.081)}
 oval(tip,brown,-.31,.019,s*.437,.99,.19,.778)
 wings.push({wing,tip,s})
 let foot=group(eagle,.02,-.39,s*.31)
 oval(foot,brown,-.12,-.21,0,.29,.44,.261)
 link(foot,gold,[-.13,-.41,0],[.15,-.94,0],.103,.09)
 for(let j=-1;j<=1;j++){link(foot,gold,[.15,-.94,0],[.32+j*.22,-1.04,-s*.14],.061,.05);link(foot,umber,[.32+j*.22,-1.04,-s*.14],[.26+j*.21,-1.2,-s*.17],.059,0)}
 feet.push({foot,s})
 let chick=group(nest,s*1.06,.71,-.53)
 oval(chick,0x99826a,0,0,0,.52,.55,.46)
 oval(chick,0xe6d6ad,0,.53,0,.47,.44,.45)
 for(let k of [-1,1])oval(chick,umber,.3,.63,k*.285,.087,.092,.086)
 link(chick,gold,[.29,.6,0],[.82,.78,0],.202,0)
 link(chick,gold,[.33,.44,0],[.79,.24,0],.164,0)
 chick.rotation.y=s===1?-2.07:-1.03;chicks.push(chick)
}
let escaped=null,prevPhase=0,phase=0,auto=false
function leap(){if(run&&phase>=6.15&&phase<=8.6&&escaped===null)escaped=phase}
jump.onclick=leap
onkeydown=e=>{if(e.code==='Space'){e.preventDefault();leap()}}
tick.push(t=>{
 let p=t%12;phase=p
 if(p<prevPhase)escaped=null
 prevPhase=p
 if(auto&&p>=7.13&&escaped===null)escaped=7.13
 let dive=beat(p,0,2.1),lift=beat(p,2.17,3.86),land=beat(p,4.05,6),release=beat(p,6,7.7)
 let q=7*p,carry=lift-land
 eagle.position.set(-13+6.78*dive+11.02*beat(p,2.17,6)+10*release,8.5-5.94*dive+6.1*lift-1.26*land+4*release+.17*sin(q)*carry,-2+2*dive+.57*land-5*release)
 head.rotation.z=-.12-.48*(dive-lift+land-release)
 for(let {wing,tip,s} of wings){
 wing.rotation.x=-s*(.18+(.29+.45*(dive-release))*sin(q))
 tip.rotation.x=-s*(.46*sin(q-1.02)-.17)}
 for(let {foot,s} of feet)foot.rotation.x=s*(.34-.37*(beat(p,1.74,2.15)-beat(p,5.7,6.05)))
 let caught=beat(p,1.94,2.12)-beat(p,5.81,6.02)
 driver.position.set(-6,.83,0).lerp(new V(5,5.63,.57),land).lerp(eagle.position.clone().add(new V(.2,-1.74,0)),caught)
 driver.rotation.z=-.24*sin(q*.54)*carry
 limbs.forEach((l,i)=>l.rotation.z=-1.16+.36*sin(11*p+i*PI)*carry)
 let f=escaped===null?0:Math.min(1,(p-escaped)/1.64)
 if(f>0){driver.position.set(5+4.1*f,5.63+5.2*f-9.92*f*f,.57+1.73*f);driver.rotation.z=-.49*sin(PI*f)}
 let miss=escaped===null?beat(p,8.61,9.57):0
 driver.position.y-=.47*miss;driver.rotation.z-=1.4*miss
 chicks.forEach((m,i)=>{m.position.y=.83+.14*sin(10*p+i)+miss*.42;m.position.x=(i?1:-1)*(1.06-.46*miss);m.position.z=-.53+miss*.65})
 jump.hidden=p<6.15
 jump.disabled=escaped!==null||p>8.6
 jump.textContent=escaped!==null?(f===1?'ESCAPED!':'JUMP!'):p>8.6?'CAUGHT • RETRY NEXT LOOP':'JUMP  ·  '+(8.6-p).toFixed(1)+'s'
})
let angle=.39,elev=.31,time=0,run=true,down=false,prev=0
R.domElement.onpointerdown=e=>{down=true;e.target.setPointerCapture(e.pointerId)}
R.domElement.onpointerup=()=>down=false
R.domElement.onpointermove=e=>{if(down){angle-=e.movementX*.008;elev=Math.max(.07,Math.min(1.5,elev+e.movementY*.007))}}
view.onclick=()=>{let high=elev<.8;elev=high?1.13:.31;angle=high?.94:.49;view.textContent=high?'Chase':'Overhead'}
pause.onclick=()=>{run=!run;pause.textContent=run?'Pause':'Play'}
function render(t){for(let fn of tick)fn(t);let p=t%12,b=beat(p,2.17,6),f=escaped===null?0:beat(p,escaped+.42,escaped+1.78),x=-6+11*b+4*f,y=2.81+5.97*beat(p,2.18,3.9)-2.49*beat(p,4.15,6.34)-4.95*f,r=Math.max(15,23/C.aspect)+3.25*(beat(p,2.1,3.46)-beat(p,5.27,6.25))-3*beat(p,5.92,6.97)+4*(escaped===null?0:beat(p,escaped,escaped+.66));C.position.set(x+r*sin(angle)*cos(elev),y+r*sin(elev),r*cos(angle)*cos(elev));C.lookAt(x,y,0);R.render(S,C)}
const audio=new Audio("audio/Eagle-9948.mp3")
audio.loop=true
let enabled=false
function sync(){if(enabled&&run){audio.currentTime=time%12;audio.play()}else audio.pause()}
sound.onclick=()=>{enabled=!enabled;sound.textContent=enabled?'Mute':'Sound off';sync()}
pause.addEventListener('click',sync)
function loop(now){if(enabled&&run&&!audio.paused)time=audio.currentTime-Math.min(.05,(now-prev)/1000);if(run)time+=Math.min(.05,(now-prev)/1000);prev=now;render(time);requestAnimationFrame(loop)}loop(0)

;return {tick:typeof tick!=="undefined"?tick:[],render:typeof render==="function"?render:null,N:{cart:typeof cart!=="undefined"?cart:null,driver:typeof driver!=="undefined"?driver:null,eagle:typeof eagle!=="undefined"?eagle:null,nest:typeof nest!=="undefined"?nest:null,row:typeof row!=="undefined"?row:null}}};
MK3.Geese=function(T,root,ST){"use strict";const S=root,V=T.Vector3,{sin,cos,PI}=Math,C=new T.PerspectiveCamera(39,1.6,.1,170),R=ST.R,sun=new T.DirectionalLight(0xffffff,1),document=ST.doc,Audio=ST.Audio,addEventListener=ST.nop,requestAnimationFrame=ST.nop,setTimeout=ST.nop,setInterval=ST.nop,blast=ST.el,view=ST.el,pause=ST.el,sound=ST.el;S.background=new T.Color(0x91d2ff);S.fog=new T.Fog(0xc4e5ef,28,87);let onresize,onkeydown,onkeyup,onpointerdown,onpointerup,onpointermove,onblur,onfocus;
const mats={},sphere=new T.SphereGeometry(1,16,12),cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,9)
function at(p,m,x,y,z){m.position.set(x,y,z);p.add(m);return m}
function group(p,...a){return at(p,new T.Group,...a)}
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){let m=at(p,new T.Mesh(g,mats[c]??=new T.MeshLambertMaterial({color:c,side:T.DoubleSide})),x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;return m}
const oval=(p,c,...a)=>mesh(p,sphere,c,...a),box=(p,c,...a)=>mesh(p,cube,c,...a)
function link(p,c,a,b,r,s){let u=new V(...a),v=new V(...b),m=mesh(p,new T.CylinderGeometry(s,r,u.distanceTo(v),10),c,...u.clone().lerp(v,.5).toArray());m.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return m}
function form(p,c,rows){let pts=[],idx=[],n=16
rows.forEach(([x,y,h,w],i)=>{for(let j=0;j<n;j++){let t=j*2*PI/n,k=i*n+j,l=i*n+(j+1)%n;pts.push(x,y+h*cos(t),w*sin(t));if(i)idx.push(k-n,l-n,k,k,l-n,l)}})
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,c,0,0,0)}
let tick=[],dark=0x242624,ivory=0xffedc7
function beat(t,a,b){
 let u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
let cart=group(S,6,0,1.4),roof=group(cart,0,0,0),driver=group(S,0,0,0),rider=group(driver,.32,-1.04,-.25),blue=0x1969cf
box(cart,blue,0,.46,0,2.24,.32,1.22);box(cart,blue,.82,.73,0,.6,.32,1.2);box(cart,ivory,-.32,.72,0,.9,.19,1.06);box(cart,ivory,-.68,1,0,.15,.57,1.04)
for(let i of [-1,1])for(let j of [-1,1]){
link(roof,dark,[i*.77,.6,j*.54],[i*.84,1.9,j*.54],.035,.035)
link(cart,dark,[i*.76,.3,j*.51],[i*.76,.3,j*.72],.295,.295)
link(cart,ivory,[i*.76,.3,j*.72],[i*.76,.3,j*.73],.14,.14)}
box(roof,0xfffdf0,0,1.91,0,2.12,.112,1.4)
oval(rider,0xf6f3df,-.32,1.04,.25,.245,.36,.236);oval(rider,0xe6ad81,-.24,1.47,.25,.243,.251,.235);oval(rider,blue,-.24,1.62,.25,.265,.14,.25);oval(rider,blue,-.04,1.59,.25,.24,.034,.24)
link(rider,0xe6ad81,[-.3,1.19,.43],[.22,1.06,.41],.085,.064)
box(S,0x4a983e,0,-.17,0,200,.3,200)
box(S,0xe5d7ae,0,0,-16,200,.03,2.4)
let seed=76,rand=()=>((seed=seed*16807%2147483647)/2147483647)
for(let i=0;i<20;i++){
let row=group(S,0,0,0);box(row,i%2?0x86cc51:0x77be47,0,0,-2,6.01,.03,22)
for(let s of [-1,1]){
let tree=group(row,rand()*4,0,s*(32+rand()*7));tree.scale.setScalar(.7+rand()*.68)
link(tree,0x76563c,[0,0,0],[0,6,0],.24,.1)
for(let j=0;j<6;j++){let a=j*2.4;oval(tree,[0x28633e,0x347e42,0x448c3d,0x528f39,0x569e44,0x65a543][j],cos(a)*1.2,4.5+j*.48,sin(a)*1.2,1.87,1.34,1.75)}
oval(row,0x316b3d,0,1,s*32,6,4+rand()*4,5)}
tick.push(t=>row.position.x=(i*6+120-travel(t)%120)%120-60)}
let limbs=[]
for(let side of [-1,1]){
 let leg=group(rider,-.26,.86,.25+.11*side)
 link(leg,0x20304f,[0,0,0],[.39,0,0],.11,.1)
 link(leg,0x20304f,[.39,0,0],[.43,-.32,0],.1,.085)
 oval(leg,ivory,.49,-.32,0,.15,.08,.09)
 limbs.push(leg)
}
link(rider,0xe6ad81,[-.3,1.19,.07],[.22,1.06,.09],.085,.064)
oval(rider,dark,-.064,1.48,.39,.035,.044,.023)
function travel(){return 0}
const black=0x20222a,white=0xfffcef,feather=0x705e4e,foam=0xccfaff
box(S,0x2086ac,0,.084,-10,80,.143,14)
box(S,0x64c3cc,0,.084,-3.15,80,.146,.31)
for(let i=0;i<69;i++){
 let x=rand()*33-16,m=oval(S,i%2?0x9adddf:0x49adc8,x,.163,-3.3-rand()*12,.17+rand()*.62,.009,.035)
 m.castShadow=false;tick.push(t=>m.position.x=x+.28*sin(3*t+i))}
let p=0,shots=0,last=-10,won=false
function fire(){if(run&&p>=3.3&&p<5.86&&shots<3&&p-last>.23){shots++;last=p;if(enabled)new Audio("audio/Geese-5159.mp3").play();won=shots===3}}
blast.onclick=fire;onkeydown=e=>{if(e.code==='Space'){e.preventDefault();if(!e.repeat)fire()}}
let polo=oval(rider,blue,-.32,1.04,.25,.263,.377,.249)
let cap=group(S,0,0,0);cap.attach(rider.children[2]);cap.attach(rider.children[2])
// Put the original cap meshes back into a local rig centered above the golfer.
cap.children[0].position.set(0,0,0);cap.children[1].position.set(.2,-.03,0)
let leadHat=group(S,0,0,0)
let flock=[]
function goose(size){
 let root=group(S,0,0,0),neck=group(root,.38,.05,0),head=group(neck,.16,.87,0),jaw=group(head,.14,-.05,0),wings=[]
 root.scale.setScalar(size)
 oval(root,white,-.035,-.073,0,.625,.302,.31)
 oval(root,feather,-.09,.035,0,.666,.318,.34)
 link(root,black,[-.44,.09,0],[-.99,.21,0],.228,.053)
 link(neck,black,[0,0,0],[.07,.48,0],.195,.119)
 link(neck,black,[.07,.46,0],[.16,.88,0],.123,.141)
 oval(head,black,.021,0,0,.279,.224,.211)
 oval(head,black,.33,-.032,0,.235,.067,.116)
 oval(jaw,black,.18,-.047,0,.22,.044,.11)
 oval(jaw,0xef7969,.152,-.012,0,.164,.024,.088)
 for(let s of [-1,1]){
 oval(head,white,-.022,-.092,.164*s,.149,.087,.046).rotation.z=.39
 oval(head,0xa46125,.127,.038,.18*s,.049,.046,.031)
 oval(head,0x10141a,.137,.04,.205*s,.032,.033,.018)
 oval(head,black,.103,.092,s*.179,.118,.034,.033).rotation.z=-.33
 let w=group(root,.09,.105,.203*s),tip=group(w,.09,0,.74*s)
 oval(w,feather,-.123,0,s*.34,.48,.108,.598)
 for(let j=0;j<6;j++){
 let a=oval(tip,j%2?black:0x3f3937,-.12-j*.134,0,s*(.41-.063*j),.105,.054,.62-.037*j)
 a.rotation.y=-s*(.08+j*.154)}
 wings.push({w,tip,s})
 link(root,black,[-.1,-.19,.147*s],[-.08,-.52,.17*s],.036,.028)
 oval(root,black,.002,-.521,.17*s,.155,.04,.079)}
 let g={root,neck,head,jaw,wings};flock.push(g);return g}
let chief=goose(1.17)
for(let i=0;i<10;i++)goose(i<4?.86:.72)
let honks=[.48,1.17,2.03]
let rings=honks.map(()=>{let m=at(S,new T.Mesh(new T.TorusGeometry(1,.036,6,39),new T.MeshBasicMaterial({color:0xffdc65,transparent:true})),0,0,0);m.rotation.y=1.12;return m})
let droplets=[]
for(let i=0;i<135;i++){
 let m=oval(S,foam,0,0,0,.055,.15,.055);m.castShadow=false
 droplets.push({m,k:rand(),a:rand()*PI*2})}
let cloth=[]
for(let i=0;i<15;i++){
 let m=box(S,i%2?blue:0x2850a4,0,0,0,.28,.026,.102);cloth.push(m)}
function fly(g,q,f){
 g.neck.rotation.z=-1.18*f
 for(let {w,tip,s} of g.wings){
 w.rotation.x=-s*(.2+sin(q)*.91)*f
 w.rotation.y=-s*1.15*(1-f)
 w.scale.z=.29+.71*f
 tip.rotation.x=-s*.47*sin(q-1.1)*f}}
tick.push(t=>{
 if(t%15<p){won=false;shots=0;last=-10}
 p=t%15
 blast.hidden=p<3.3||p>6.5
 blast.disabled=won||p>=5.86
 blast.textContent=won?'FLOCK REPELLED':p>=5.86?'CART STOLEN!':'BLAST  '+shots+'/3'
 let lift=won?0:beat(p,7.41,8.96),move=beat(p,8.13,11.45),fall=beat(p,10.84,11.77)
 cart.position.set(-2.8+lift*move*4.4,.03+lift*(3.64-4.44*fall),-.27-6.16*move*lift)
 cart.rotation.set(lift*(.12*sin(p*6)+.84*fall),lift*move*.77,lift*(.081*sin(p*5)-.33*fall))
 driver.position.set(.35,.795,1.14);driver.rotation.z=won?0:-.25*sin(p*16)*(beat(p,5.45,5.9)-beat(p,6.87,7.28))
 for(let l of limbs)l.rotation.z=-1.2
 let tug=won?0:beat(p,5.9,6.66)
 polo.scale.set(.263+.18*sin(PI*tug),.377*(1-tug),.249*(1-tug))
 cloth.forEach((m,i)=>{let u=(p-5.92-.045*i)/1.24;m.visible=!won&&u>0&&u<1;m.position.set(.36+(i%2?1:-1)*u*(1+i*.16),.82+u*(2+i%4)-5*u*u,1.14+sin(i)*u);m.rotation.set(u*9,i+u*7,u*11)})
 let cry=0
 honks.forEach((t,i)=>{let f=(p-t)/.49,m=rings[i];m.visible=f>0&&f<1;m.position.set(1.81-f,1.72+.57*f,1.51);m.scale.setScalar(.09+.56*f);m.material.opacity=1-f;if(m.visible)cry=Math.max(cry,sin(PI*f))})
 let steal=won?0:beat(p,6.4,7.23),returning=beat(p,11.44,13.27)
 chief.root.position.set(2.67-1.36*steal+.88*returning+(won?beat(p,last,last+1.4)*9:0),.63+.11*cry+.65*sin(steal*PI),1.52)
 chief.root.rotation.y=PI+.19-.68*returning
 chief.jaw.rotation.z=-.72*cry-.33*steal
 fly(chief,12*p,cry*.56+sin(steal*PI)*.85)
 chief.neck.rotation.z+=.27*cry-.64*steal*(1-returning)
 let hat=won?0:beat(p,7.12,7.88)
 cap.position.copy(driver.localToWorld(new V(0,.58,0))).lerp(chief.head.localToWorld(new V(0,.205,0)),hat);cap.position.y+=1.12*sin(PI*hat);cap.rotation.y=hat*chief.root.rotation.y
 for(let i=0;i<10;i++){
 let g=flock[i+1],s=i%2?1:-1,q=p*12+i*.84,start=2.33+i*.103,a=beat(p,start,start+2.89),join=beat(p,5.76,7.42),away=won?beat(p,last,last+1.52):beat(p,10.84,12.9)
 let v=new V(i<5?-6+i*2.6:s*8,i<5?.24:10+i%3,i<5?-5.62:-2)
 v.lerp(new V(.35+s*(1.1+.32*(i%3)),1.24+.48*sin(q*.36),1.18+1.41*cos(i*2.4)),a)
 v.y+=sin(PI*a)*(i<5?3.48:1)+.12*sin(q)*a
 let attack=beat(p,5.28,5.96)-beat(p,6.13,6.73)
 if(i===4||i===5)v.lerp(new V(.35+s*1.03,.74,1.14),attack)
 if(i<4){
 let anchor=cart.localToWorld(new V(s*.9,2.41,i<2?.68:-.68))
 v.lerp(anchor,join)
 }else v.lerp(new V(cart.position.x+s*(2+i*.14),cart.position.y+2.73+.57*sin(q*.4),cart.position.z+sin(i)*1.84),join)
 v.lerp(new V(s*12,10+i*.51,-11),away)
 g.root.position.copy(v);g.root.rotation.y=(s===1?PI:0)+.38*cos(i)*a+join*.98+away*2.1
 g.root.visible=p>start-.24
 fly(g,q,beat(p,start-.12,start+.42));g.jaw.rotation.z=-.34*attack
 }
 droplets.forEach(({m,k,a},i)=>{
 let pond=i<55,jet=i>=100,j=i%5,u=pond?(p-2.31-j*.103)/.86:jet?(p-last)/.46:(p-11.47)/1.2
 m.visible=u>0&&u<1&&(pond||jet||!won)
 if(!m.visible)return
 let r=u*(1+2*k)
 m.position.set((pond?-6+j*2.6:jet?.35:1.6)+r*cos(a),.16+(jet?.79:0)+4*u*(1-u)*(pond?1:jet?.8:2.65)*k,(pond?-5.62:jet?1.14:-6.43)+r*sin(a))
 m.rotation.z=u*4+a})
})
let angle=.39,elev=.31,time=0,run=true,down=false,prev=0
R.domElement.onpointerdown=e=>{down=true;e.target.setPointerCapture(e.pointerId)}
R.domElement.onpointerup=()=>down=false
R.domElement.onpointermove=e=>{if(down){angle-=e.movementX*.008;elev=Math.max(.07,Math.min(1.5,elev+e.movementY*.007))}}
view.onclick=()=>{let high=elev<.8;elev=high?1.13:.31;angle=high?.94:.49;view.textContent=high?'Chase':'Overhead'}
pause.onclick=()=>{run=!run;pause.textContent=run?'Pause':'Play'}
function render(t){for(let fn of tick)fn(t);let wide=beat(p,2.04,3.49)-beat(p,4.24,5.55),carry=won?0:beat(p,6.87,8.9)-beat(p,12,13.77),end=beat(p,12,14),x=1.31-wide*1.55-1.68*carry,y=1.04+1.82*wide+1.96*carry,z=1.1-2.36*wide-6*carry*beat(p,8,11.23),r=Math.max(6.63+wide*10+carry*8.2+end,13/C.aspect);C.position.set(x+r*sin(angle)*cos(elev),y+r*sin(elev),z+r*cos(angle)*cos(elev));C.lookAt(x,y,z);R.render(S,C)}
const failTrack=new Audio("audio/Geese-19108.mp3"), winTrack=new Audio("audio/Geese-260375.mp3")
let audio=failTrack,enabled=false
failTrack.loop=winTrack.loop=true
function sync(){if(enabled&&run){audio.currentTime=time%15;audio.play()}else audio.pause()}
sound.onclick=()=>{enabled=!enabled;sound.textContent=enabled?'Mute':'Sound off';sync()}
pause.addEventListener('click',sync)
function loop(now){if(audio!==(won?winTrack:failTrack)){audio.pause();audio=won?winTrack:failTrack;sync()}
if(run)time=enabled&&!audio.paused?audio.currentTime:time+Math.min(.05,(now-prev)/1000)
prev=now;render(time);requestAnimationFrame(loop)}loop(0)

;return {tick:typeof tick!=="undefined"?tick:[],render:typeof render==="function"?render:null,N:{cap:typeof cap!=="undefined"?cap:null,cart:typeof cart!=="undefined"?cart:null,driver:typeof driver!=="undefined"?driver:null,leadHat:typeof leadHat!=="undefined"?leadHat:null,m:typeof m!=="undefined"?m:null,root:typeof root!=="undefined"?root:null,row:typeof row!=="undefined"?row:null}}};
MK3.Giant=function(T,root,ST){"use strict";const S=root,V=T.Vector3,{sin,cos,PI}=Math,C=new T.PerspectiveCamera(39,1.6,.1,170),R=ST.R,sun=new T.DirectionalLight(0xffffff,1),document=ST.doc,Audio=ST.Audio,addEventListener=ST.nop,requestAnimationFrame=ST.nop,setTimeout=ST.nop,setInterval=ST.nop,blast=ST.el,view=ST.el,pause=ST.el,sound=ST.el;S.background=new T.Color(0x91d2ff);S.fog=new T.Fog(0xc4e5ef,28,87);let onresize,onkeydown,onkeyup,onpointerdown,onpointerup,onpointermove,onblur,onfocus;
const mats={},sphere=new T.SphereGeometry(1,16,12),cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,9)
function at(p,m,x,y,z){m.position.set(x,y,z);p.add(m);return m}
function group(p,...a){return at(p,new T.Group,...a)}
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){let m=at(p,new T.Mesh(g,mats[c]??=new T.MeshLambertMaterial({color:c,side:T.DoubleSide})),x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;return m}
const oval=(p,c,...a)=>mesh(p,sphere,c,...a),box=(p,c,...a)=>mesh(p,cube,c,...a)
function link(p,c,a,b,r,s){let u=new V(...a),v=new V(...b),m=mesh(p,new T.CylinderGeometry(s,r,u.distanceTo(v),10),c,...u.clone().lerp(v,.5).toArray());m.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return m}
function form(p,c,rows){let pts=[],idx=[],n=16
rows.forEach(([x,y,h,w],i)=>{for(let j=0;j<n;j++){let t=j*2*PI/n,k=i*n+j,l=i*n+(j+1)%n;pts.push(x,y+h*cos(t),w*sin(t));if(i)idx.push(k-n,l-n,k,k,l-n,l)}})
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,c,0,0,0)}
let tick=[],dark=0x242624,ivory=0xffedc7
function beat(t,a,b){
 let u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
let cart=group(S,6,0,1.4),roof=group(cart,0,0,0),driver=group(S,0,0,0),rider=group(driver,.32,-1.04,-.25),blue=0x1969cf
box(cart,blue,0,.46,0,2.24,.32,1.22);box(cart,blue,.82,.73,0,.6,.32,1.2);box(cart,ivory,-.32,.72,0,.9,.19,1.06);box(cart,ivory,-.68,1,0,.15,.57,1.04)
for(let i of [-1,1])for(let j of [-1,1]){
link(roof,dark,[i*.77,.6,j*.54],[i*.84,1.9,j*.54],.035,.035)
link(cart,dark,[i*.76,.3,j*.51],[i*.76,.3,j*.72],.295,.295)
link(cart,ivory,[i*.76,.3,j*.72],[i*.76,.3,j*.73],.14,.14)}
box(roof,0xfffdf0,0,1.91,0,2.12,.112,1.4)
oval(rider,0xf6f3df,-.32,1.04,.25,.245,.36,.236);oval(rider,0xe6ad81,-.24,1.47,.25,.243,.251,.235);oval(rider,blue,-.24,1.62,.25,.265,.14,.25);oval(rider,blue,-.04,1.59,.25,.24,.034,.24)
link(rider,0xe6ad81,[-.3,1.19,.43],[.22,1.06,.41],.085,.064)
box(S,0x4a983e,0,-.17,0,200,.3,200)
box(S,0xe5d7ae,0,0,-16,200,.03,2.4)
let seed=76,rand=()=>((seed=seed*16807%2147483647)/2147483647)
for(let i=0;i<20;i++){
let row=group(S,0,0,0);box(row,i%2?0x86cc51:0x77be47,0,0,-2,6.01,.03,22)
for(let s of [-1,1]){
let tree=group(row,rand()*4,0,s*(32+rand()*7));tree.scale.setScalar(.7+rand()*.68)
link(tree,0x76563c,[0,0,0],[0,6,0],.24,.1)
for(let j=0;j<6;j++){let a=j*2.4;oval(tree,[0x28633e,0x347e42,0x448c3d,0x528f39,0x569e44,0x65a543][j],cos(a)*1.2,4.5+j*.48,sin(a)*1.2,1.87,1.34,1.75)}
oval(row,0x316b3d,0,1,s*32,6,4+rand()*4,5)}
tick.push(t=>row.position.x=(i*6+120-distance(t)%120)%120-60)}
let limbs=[]
for(let side of [-1,1]){
 let leg=group(rider,-.26,.86,.25+.11*side)
 link(leg,0x20304f,[0,0,0],[.39,0,0],.11,.1)
 link(leg,0x20304f,[.39,0,0],[.43,-.32,0],.1,.085)
 oval(leg,ivory,.49,-.32,0,.15,.08,.09)
 limbs.push(leg)
}
link(rider,0xe6ad81,[-.3,1.19,.07],[.22,1.06,.09],.085,.064)
oval(rider,dark,-.064,1.48,.39,.035,.044,.023)
cart.add(driver);driver.position.set(-.18,1.04,0)
let angle=.52,elev=.19,time=0,run=true,down=false,prev=0
R.domElement.onpointerdown=e=>{down=true;e.target.setPointerCapture(e.pointerId)}
R.domElement.onpointerup=()=>down=false
R.domElement.onpointermove=e=>{if(down){angle-=e.movementX*.008;elev=Math.max(.07,Math.min(1.5,elev+e.movementY*.007))}}
view.onclick=()=>{let high=elev<.8;elev=high?1.13:.31;angle=high?.94:.49;view.textContent=high?'Chase':'Overhead'}
pause.onclick=()=>{run=!run;pause.textContent=run?'Pause':'Play'}
let p=0,won=false,start=-1
function distance(t){return 8*Math.min(t,6)+8*(1-Math.exp(-Math.max(0,t-6)))}
function dodge(){if(run&&p>=3.2&&p<5.65&&start<0){start=p;won=p>=4.76}}
blast.onclick=dodge;onkeydown=e=>{if(e.code==='Space'){e.preventDefault();dodge()}}
let note=document.createElement('div');note.style='position:absolute;right:4%;top:19%;background:#111b2dee;color:white;padding:7px 13px;border-radius:14px;font-size:12px';document.body.append(note)
let tractor=group(S,0,0,0),green=0x156042,gold=0xffb91a,iron=0x384555,red=0xce321d,skin=0xc98251
box(tractor,iron,0,.69,0,3.22,.43,1.73)
box(tractor,green,.84,1.19,0,1.64,.91,1.51)
box(tractor,gold,.84,1.39,0,1.68,.14,1.54)
box(tractor,dark,1.68,1.12,0,.08,.64,1.32)
for(let i=-4;i<=4;i++)box(tractor,iron,1.74,1.11,i*.14,.05,.54,.05)
for(let d of [-1,1]){
 box(tractor,ivory,1.71,1.52,d*.54,.11,.18,.34)
 box(tractor,green,-.98,1.69,d*.94,1.83,.16,.69)
 link(tractor,iron,[-1.36,1,d*.81],[-1.36,3.39,d*.81],.073,.073)
 for(let x of [-1,.99]){
 let r=x<0?.79:.54,w=group(tractor,x,r,d*1.04)
 link(w,dark,[0,0,-.255],[0,0,.255],r,r)
 link(w,gold,[0,0,0],[0,0,d*.29],.6*r,.58*r)
 link(w,iron,[0,0,0],[0,0,d*.31],.27*r,.27*r)
 for(let i=0;i<14;i++){let a=i*PI/7;box(w,0x303635,r*cos(a),r*sin(a),0,.09,r*.28,.55).rotation.z=a}
 tick.push(t=>w.rotation.z=-(distance(t)+tractor.position.x)/(2.5*r))}
}
box(tractor,iron,-1.36,3.4,0,.15,.14,1.77)
let beacon=oval(tractor,gold,-1.36,3.61,0,.17,.21,.17)
beacon.material=beacon.material.clone()
link(tractor,iron,[1.1,1,-.56],[1.1,2.44,-.56],.088,.088)
let deck=group(tractor,1.85,.27,0)
box(deck,green,0,.14,0,1.09,.24,4.32)
for(let j=-1;j<=1;j++){
 let reel=group(deck,.5,0,j*1.43)
 link(reel,iron,[0,0,-.64],[0,0,.64],.12,.12)
 for(let i=0;i<6;i++){let a=i*PI/3;box(reel,red,.19*cos(a),.19*sin(a),0,.047,.06,1.21).rotation.z=a}
 tick.push(t=>reel.rotation.z=t*24)
 for(let d of [-1,1])box(deck,gold,.34,.035,j*1.43+d*.64,.82,.48,.09)}
let boss=group(tractor,-.64,1.48,0)
oval(boss,0x203649,0,.4,0,.41,.64,.47);oval(boss,skin,.09,1.07,0,.42,.44,.43)
oval(boss,green,.07,1.38,0,.46,.23,.47);oval(boss,green,.43,1.32,0,.4,.053,.5)
oval(boss,skin,.52,1.02,0,.126,.12,.1)
for(let d of [-1,1]){
 oval(boss,dark,.44,1.13,.19*d,.081,.094,.185).rotation.x=-d*.29
 oval(boss,0x392d23,.47,.94,.116*d,.09,.09,.16).rotation.x=d*.42
 oval(boss,gold,0,1.1,.437*d,.15,.2,.077)
 link(boss,0xef5a20,[0,.71,.29*d],[.32,.45,.49*d],.18,.15)
 link(boss,skin,[.32,.45,.49*d],[.77,.62,.28*d],.13,.094)
 oval(boss,dark,.79,.62,.28*d,.12,.12,.12)
 link(boss,gold,[.12,.89,d*.22],[.37,.21,d*.24],.05,.05)}
link(tractor,iron,[.35,1,0],[.16,2.13,0],.053,.053)
mesh(boss,new T.TorusGeometry(.32,.04,8,20),dark,.81,.59,0).rotation.y=1.23
for(let obj of [cart,tractor])oval(obj,0x49783b,0,.028,0,obj===cart?1.45:2.34,.018,obj===cart?.85:1.45)
let trail=box(S,0x9ad452,0,.021,0,40,.004,4.3)
for(let i=0;i<96;i++){
 let m=box(tractor,i%2?0x42772a:0xc3e565,0,0,0,.115,.035,.054),side=i%2?1:-1,a=rand()
 tick.push(t=>{let q=(t*2.2+a)%1;m.position.set(1.97-q*4,.38+q*(4-4.3*q),side*(2+q*1.8));m.rotation.z=q*12})}
let flag=group(S,0,0,0)
box(flag,ivory,0,1.47,0,.063,2.94,.063);box(flag,red,.43,2.69,0,.86,.49,.03)
let mark=box(S,red,0,.046,0,6,.02,.072)
tractor.scale.setScalar(2.5);boss.scale.setScalar(1.8);boss.position.set(-.97,1.67,0);trail.scale.z=10.75;mark.scale.x=1.5
function render(t){
 t%=11;if(t<p){won=false;start=-1}p=t
 let charge=beat(t,4.76,6.18),hit=beat(t,5.94,7.58),escape=start<0?0:beat(t,start,start+.34),lane=1.15*sin(t*2)*(1-beat(t,4,4.76)),z=lane+7.5*escape
 let mx=-23+11*beat(t,0,3.7)-2.9*beat(t,3.75,4.78)+7.1*charge+beat(t,6,8)*(won?13:1.25)
 tractor.position.set(mx,.023+.018*sin(36*t),lane+(won?0:7.5*escape))
 tractor.rotation.y=-.14*cos(t*2)*(1-charge)
 boss.rotation.z=-.12-.19*charge+.07*sin(14*t)
 beacon.material.emissive.setRGB(1,.3,0).multiplyScalar(.55+.52*cos(15*t))
 deck.rotation.z=won?0:.68*sin(PI*beat(t,5.94,6.76))
 trail.position.set(mx-16,.022,tractor.position.z)
 cart.position.set(won?hit*6:hit*5.72,.04+(won?0:6.8*sin(PI*hit)),z)
 cart.rotation.set(won?0:hit*PI*2,-.73*sin(escape*PI),won?0:-hit*PI*2)
 flag.position.set(62-distance(t),0,0);flag.rotation.z=won?-1.53*beat(t,7.18,7.54):0
 mark.position.set(mx+10,.05,tractor.position.z);mark.visible=t>=3.2&&t<5.94
 blast.hidden=t<3.2||t>=5.65||start>=0;blast.textContent='DODGE';blast.style.background=t>=4.76?'#67ffe3':'#ffd064'
 note.textContent=won?(t>7?'FLAG DOWN • YOU ESCAPED':'CLEAR!'):start>=0&&t<5.94?'TOO EARLY • HE FOLLOWED':t<3.2?'KEEP OFF THE GRASS':t<4.76?'WAIT FOR THE CHARGE':t<5.65?'DODGE NOW!':t<6?'BRACE!':t<7.58?'AIRBORNE':'−1 ♥   •   FRESHLY MOWED'
 for(let fn of tick)fn(t)
 let x=mx*.49+hit*(won?2.5:2.6),y=4.68+1.32*sin(PI*hit),r=Math.max(29-7*beat(t,0,4)+3*charge,(45-17*beat(t,0,4)+5*charge)/C.aspect)
 C.position.set(x+r*sin(angle)*cos(elev),y+r*sin(elev),r*cos(angle)*cos(elev)+z*.6);C.lookAt(x,y,z*.6);R.render(S,C)}
const full=new Audio("audio/Giant-10164.mp3"),escapeTrack=new Audio("audio/Giant-187489.mp3")
let track=full,enabled=false
function sync(){if(enabled&&run){track.currentTime=time;track.play()}else track.pause()}
sound.onclick=()=>{enabled=!enabled;sound.textContent=enabled?'Mute':'Sound off';sync()}
pause.addEventListener('click',sync)
function loop(now){
 if(run)time+=Math.min(.06,(now-prev)/1000)
 if(time>=(11)){time=0;won=false}
 if(track!==(won?escapeTrack:full)){track.pause();track=won?escapeTrack:full;sync()}
 if(enabled&&run&&(track.ended||Math.abs(track.currentTime-time)>.28))sync()
 prev=now;render(time);requestAnimationFrame(loop)
}loop(0)
;return {tick:typeof tick!=="undefined"?tick:[],render:typeof render==="function"?render:null,N:{cart:typeof cart!=="undefined"?cart:null,driver:typeof driver!=="undefined"?driver:null,flag:typeof flag!=="undefined"?flag:null,mark:typeof mark!=="undefined"?mark:null,row:typeof row!=="undefined"?row:null,tractor:typeof tractor!=="undefined"?tractor:null,trail:typeof trail!=="undefined"?trail:null}}};
MK3.Harvest=function(T,root,ST){"use strict";const S=root,V=T.Vector3,{sin,cos,PI}=Math,C=new T.PerspectiveCamera(39,1.6,.1,170),R=ST.R,sun=new T.DirectionalLight(0xffffff,1),document=ST.doc,Audio=ST.Audio,addEventListener=ST.nop,requestAnimationFrame=ST.nop,setTimeout=ST.nop,setInterval=ST.nop,view=ST.el,pause=ST.el,shield=ST.el,sound=ST.el;S.background=new T.Color(0x91d2ff);S.fog=new T.Fog(0xc4e5ef,28,87);let onresize,onkeydown,onkeyup,onpointerdown,onpointerup,onpointermove,onblur,onfocus;
const mats={},sphere=new T.SphereGeometry(1,16,12),cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,9)
function at(p,m,x,y,z){m.position.set(x,y,z);p.add(m);return m}
function group(p,...a){return at(p,new T.Group,...a)}
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){let m=at(p,new T.Mesh(g,mats[c]??=new T.MeshLambertMaterial({color:c,side:T.DoubleSide})),x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;return m}
const oval=(p,c,...a)=>mesh(p,sphere,c,...a),box=(p,c,...a)=>mesh(p,cube,c,...a)
function link(p,c,a,b,r,s){let u=new V(...a),v=new V(...b),m=mesh(p,new T.CylinderGeometry(s,r,u.distanceTo(v),10),c,...u.clone().lerp(v,.5).toArray());m.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return m}
function form(p,c,rows){let pts=[],idx=[],n=16
rows.forEach(([x,y,h,w],i)=>{for(let j=0;j<n;j++){let t=j*2*PI/n,k=i*n+j,l=i*n+(j+1)%n;pts.push(x,y+h*cos(t),w*sin(t));if(i)idx.push(k-n,l-n,k,k,l-n,l)}})
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,c,0,0,0)}
let tick=[],dark=0x242624,ivory=0xffedc7
function beat(t,a,b){
 let u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
let cart=group(S,6,0,1.4),roof=group(cart,0,0,0),driver=group(S,0,0,0),rider=group(driver,.32,-1.04,-.25),blue=0x1969cf
box(cart,blue,0,.46,0,2.24,.32,1.22);box(cart,blue,.82,.73,0,.6,.32,1.2);box(cart,ivory,-.32,.72,0,.9,.19,1.06);box(cart,ivory,-.68,1,0,.15,.57,1.04)
for(let i of [-1,1])for(let j of [-1,1]){
link(roof,dark,[i*.77,.6,j*.54],[i*.84,1.9,j*.54],.035,.035)
link(cart,dark,[i*.76,.3,j*.51],[i*.76,.3,j*.72],.295,.295)
link(cart,ivory,[i*.76,.3,j*.72],[i*.76,.3,j*.73],.14,.14)}
box(roof,0xfffdf0,0,1.91,0,2.12,.112,1.4)
oval(rider,blue,-.32,1.04,.25,.245,.36,.236);oval(rider,0xe6ad81,-.24,1.47,.25,.243,.251,.235);oval(rider,blue,-.24,1.62,.25,.265,.14,.25);oval(rider,blue,-.04,1.59,.25,.24,.034,.24)
link(rider,0xe6ad81,[-.3,1.19,.43],[.22,1.06,.41],.085,.064)
box(S,0x4a983e,0,-.17,0,200,.3,200)
box(S,0xe5d7ae,0,0,-16,200,.03,2.4)
let seed=76,rand=()=>((seed=seed*16807%2147483647)/2147483647)
for(let i=0;i<20;i++){
let row=group(S,0,0,0);box(row,i%2?0x86cc51:0x77be47,0,0,-2,6.01,.03,22)
for(let s of [-1,1]){
let tree=group(row,rand()*4,0,s*(36+rand()*7));tree.scale.setScalar(.7+rand()*.68)
link(tree,0x76563c,[0,0,0],[0,6,0],.24,.1)
for(let j=0;j<6;j++){let a=j*2.4;oval(tree,[0x28633e,0x347e42,0x448c3d,0x528f39,0x569e44,0x65a543][j],cos(a)*1.2,4.5+j*.48,sin(a)*1.2,1.87,1.34,1.75)}
oval(row,0x316b3d,0,1,s*49,6,4+rand()*4,5)}
tick.push(t=>row.position.x=(i*6+120-travel(t)%120)%120-60)}
let limbs=[]
for(let side of [-1,1]){
 let leg=group(rider,-.26,.86,.25+.11*side)
 link(leg,0x20304f,[0,0,0],[.39,0,0],.11,.1)
 link(leg,0x20304f,[.39,0,0],[.43,-.32,0],.1,.085)
 oval(leg,ivory,.49,-.32,0,.15,.08,.09)
 limbs.push(leg)
}
link(rider,0xe6ad81,[-.3,1.19,.07],[.22,1.06,.09],.085,.064)
oval(rider,dark,-.064,1.48,.39,.035,.044,.023)
function travel(){return 0}
const steel=0x566483,night=0x1b223d,mint=0x4dffcb,white=0xf4f5fe,red=0xe93539
const saucer=group(S,0,0,0),rim=group(saucer,0,0,0)
function disk(y,r,b,h,c){return mesh(rim,new T.CylinderGeometry(r,b,h,48),c,0,y,0)}
disk(0,2.46,3.45,.53,steel);disk(-.35,3.45,3.28,.2,night);disk(-.57,3.26,1.53,.34,0x37415b)
disk(-.78,1.54,1.48,.13,night);disk(-.88,1.24,1.24,.092,mint)
oval(saucer,night,0,.21,0,1.89,1.19,1.89)
oval(saucer,0x427791,0,.38,0,1.69,1.12,1.69)
for(let i=0;i<24;i++){
 let a=i*PI/12
 oval(rim,i%3?mint:0xa0b7ff,3.37*cos(a),-.34,3.37*sin(a),.129,.078,.129)
 if(i%3===0)link(rim,night,[2.18*cos(a),.31,2.18*sin(a)],[3.24*cos(a),.019,3.24*sin(a)],.074,.131)}
mats[mint].emissive.setHex(mint)
const beam=group(S,0,0,0)
for(let i=0;i<3;i++){
 let m=new T.Mesh(new T.CylinderGeometry(.96-i*.26,1.76-i*.42,1,48,1,true),new T.MeshBasicMaterial({color:mint,transparent:true,opacity:.112,side:T.DoubleSide,depthWrite:false}))
 at(beam,m,0,.5,0)}
let tint=at(S,new T.PointLight(mint,0,7),0,2,0)
let waves=[]
for(let i=0;i<6;i++){
 let m=at(beam,new T.Mesh(new T.TorusGeometry(1,.006,5,48),new T.MeshBasicMaterial({color:0xc0ffed})),0,0,0)
 m.rotation.x=PI/2;waves.push(m)}
let motes=[]
for(let i=0;i<55;i++){
 let m=box(beam,i%4?mint:0x487241,0,0,0,.037,.016,.042);m.castShadow=false
 motes.push([m,rand(),rand()*6.28])}
let bubble=at(S,new T.Mesh(sphere,new T.MeshBasicMaterial({color:0x32aefa,wireframe:true,transparent:true,opacity:.41})),0,1,0)
let ball=oval(S,white,15,.134,1,.108,.108,.108)
let marker=at(S,new T.Mesh(new T.TorusGeometry(.43,.023,6,40),new T.MeshBasicMaterial({color:white})),15,.06,1);marker.rotation.x=PI/2
link(S,white,[22,0,-2],[22,2.9,-2],.03,.03);box(S,red,22.42,2.65,-2,.84,.46,.034)
let saved=false,p=0,sky=S.background.clone()
function block(){if(run&&p>=1.96&&p<=2.64)saved=true}
shield.onclick=block
onkeydown=e=>{if(e.code==='Space'){e.preventDefault();block()}}
tick.push(t=>{
 if(t%12<p)saved=false
 p=t%12
 shield.hidden=p<1.96||p>2.64||saved
 shield.textContent='DODGE · '+(2.64-p).toFixed(1)+'s'
 let hover=beat(p,0,1.54),leave=beat(p,saved?2.7:5.8,saved?4.25:7.4),power=(beat(p,1.4,1.94)-beat(p,saved?2.64:5.47,saved?3.31:6.06))
 let lift=beat(p,2.8,4.27),drop=beat(p,4.76,5.94),slide=beat(p,2.57,2.98)
 let ride=beat(p,7.22,10.15),unload=beat(p,10.11,10.88)
 let darken=hover-leave
 S.background.copy(sky).lerp(new T.Color(0x415679),.89*darken);sun.intensity=2.1-1.5*darken
 saucer.position.set(-12*(1-hover)+(-3+3.32*hover-.32)*hover+18*leave,6.52+3*(1-hover)+9*leave+.12*sin(4*t),-8*(1-hover)+1.31-8*leave)
 rim.rotation.y=t*1.89;saucer.rotation.z=.27*(1-hover)-.32*leave
 beam.position.set(saucer.position.x,.03,saucer.position.z);beam.scale.set(power,(saucer.position.y-.91),power);beam.visible=power>.01
 tint.position.set(0,1.7,1.29);tint.intensity=22*power
 for(let [m,v,a] of motes){let f=(v+t*.63)%1;m.position.set((1.58-f)*cos(a+t*4),f,(1.58-f)*sin(a+t*4))}
 waves.forEach((m,i)=>{let f=(i/6+t*.36)%1;m.position.y=f;m.scale.setScalar(1.74-f*.8)})
 cart.position.set(-3+3.32*hover-4.48*beat(p,3.04,4.29),.03,-3.94*beat(p,3.04,4.29))
 bubble.visible=saved&&p<4.32;bubble.scale.setScalar(2*(1-leave))
 driver.visible=saved||p<4.26||p>4.77&&p<7.04||p>10.11
 driver.scale.setScalar(saved?1:1-beat(p,4.04,4.27)+beat(p,4.76,4.95))
 driver.position.copy(cart.localToWorld(new V(-.32,1.04,.25)))
 driver.rotation.set(0,0,0)
 if(!saved&&p>2.57){
 driver.position.set(0,1.07+4.67*(lift-drop),.25+1.06*slide)
 driver.rotation.z=.31*sin(p*7)*(lift-drop)+1.57*drop
 driver.rotation.y=PI*2*lift
 if(p>10.11){driver.position.set(12.49+1.84*unload,.82,.48+.52*unload);driver.rotation.set(0,0,0)}
 }
 if(saved){cart.position.x=.32+3*beat(p,1.96,2.82)+10.64*beat(p,3.3,10.52);cart.position.z=.74*beat(p,4,7)}
 limbs.forEach((m,i)=>m.rotation.z=saved?0:beat(p,2.84,3.2)*(-1.12+.59*sin(t*14+i*PI)*(lift-drop)))
 marker.scale.setScalar(1+.15*sin(p*6))
})
let angle=.39,elev=.31,time=0,run=true,down=false,prev=0
R.domElement.onpointerdown=e=>{down=true;e.target.setPointerCapture(e.pointerId)}
R.domElement.onpointerup=()=>down=false
R.domElement.onpointermove=e=>{if(down){angle-=e.movementX*.008;elev=Math.max(.07,Math.min(1.5,elev+e.movementY*.007))}}
view.onclick=()=>{let high=elev<.8;elev=high?1.13:.31;angle=high?.94:.49;view.textContent=high?'Chase':'Overhead'}
pause.onclick=()=>{run=!run;pause.textContent=run?'Pause':'Play'}
let lab=new T.Scene()
lab.background=new T.Color(0x040914)
lab.add(new T.HemisphereLight(0x95bfea,0x38204b,.84))
function glow(o,c){o.material=new T.MeshBasicMaterial({color:c});return o}
function hoop(o,x,y,z,r,c){let m=glow(mesh(o,new T.TorusGeometry(r,.018,6,64),c,x,y,z),c);m.rotation.x=PI/2;return m}
for(let i=0;i<24;i++){
 if(i<5||i>19)continue;let a=i*PI/12,g=group(lab,4.1*sin(a),1.8,4.1*cos(a));g.rotation.y=a
 box(g,0x17243b,0,0,0,1.055,5,.14)
 glow(box(g,mint,0,.3,-.09,.026,3,.04),i%3?0x245579:mint)}
box(lab,night,0,-.12,0,10,.2,10)
for(let i=1;i<6;i++)hoop(lab,0,.01,0,i*.69,0x295672)
let subject=driver.clone();lab.add(subject)
box(lab,steel,0,.88,0,2.46,.24,1.08);box(lab,night,0,.4,0,1.37,.85,.74)
glow(box(lab,mint,0,.89,.554,2.33,.04,.02),mint)
let nurses=[]
for(let d of [-1,1]){
 let g=group(lab,d*1.36,0,-.68),skin=0x77928e
 g.rotation.y=-d*.59
 oval(g,0x223448,0,.8,0,.32,1.02,.25)
 link(g,skin,[0,1.46,0],[0,2,.16],.11,.085)
 let skull=group(g,0,2.15,.18)
 oval(skull,skin,0,.13,0,.389,.49,.37);oval(skull,skin,0,-.14,.098,.245,.32,.253)
 oval(skull,0x111522,0,-.296,.302,.075,.013,.02)
 for(let side of [-1,1]){
 let eye=oval(skull,0x030511,.166*side,-.061,.32,.171,.089,.078);eye.rotation.z=side*.49
 glow(oval(skull,mint,.152*side,-.037,.397,.019,.011,.01),mint)
 let arm=group(g,side*.25,1.55,0)
 link(arm,skin,[0,0,0],[side*.21,-.48,.28],.084,.05)
 link(arm,skin,[side*.21,-.48,.28],[0,-.37,.91],.059,.037)
 for(let j=-1;j<=1;j++)link(arm,skin,[0,-.37,.91],[j*.077,-.48,1.12],.022,.009)
 nurses.push([arm,skull,d])}}
let scan=hoop(lab,0,1.3,0,.56,mint);scan.rotation.y=PI/2
let light=at(lab,new T.PointLight(0x54ffee,4,5),0,1.7,.6)
at(lab,new T.PointLight(0x7d96ff,13,8),0,3,-2)
let watcher=nurses[0][1].parent.clone()
S.add(watcher);watcher.scale.setScalar(1.4)
for(let x of [-3,0,3]){
 link(S,0x46352e,[x,0,-7],[x,6,-7],.38,.23)
 oval(S,0x183d30,x,5,-7,2.3,2,2)
}
const end=new T.Scene(),harvester=nurses[0][1].parent.clone()
end.background=new T.Color(0x030712);end.add(harvester)
harvester.position.set(.39,0,0);harvester.rotation.y=-.32
end.add(new T.HemisphereLight(0xadceff,0x291835,1))
at(end,new T.PointLight(0xffcfab,5,5),-.7,2.5,1.6)
at(end,new T.PointLight(0x34dfff,8,5),1,3,-.4)
for(let i=-6;i<=6;i++)glow(box(end,night,i*.51,2,-1,.018,4,.03),i%3?0x133347:0x327c91)
let palm=group(end,0,0,0),heart=group(palm,0,0,0)
function vessel(g,c,r,pts){
 let curve=new T.CatmullRomCurve3(pts.map(a=>new V(...a)))
 let m=mesh(g,new T.TubeGeometry(curve,24,r,9,false),c,0,0,0)
 m.material=new T.MeshPhongMaterial({color:c,shininess:34,specular:0x653739});return m}
let muscle=new T.SphereGeometry(1,42,32),pos=muscle.attributes.position
for(let i=0;i<pos.count;i++){
 let y=pos.getY(i),k=.36+.12*y
 pos.setXYZ(i,pos.getX(i)*k-.13*y,y*.43,pos.getZ(i)*k*.77)}
muscle.computeVertexNormals()
let vent=mesh(heart,muscle,red,0,0,0)
vent.material=new T.MeshPhongMaterial({color:0xa42235,specular:0x603935,shininess:26})
oval(heart,0x792139,-.29,.19,0,.17,.19,.2)
oval(heart,0xb33746,.19,.24,0,.18,.13,.18)
vessel(heart,0xc93c42,.087,[[-.15,.18,.04],[-.14,.49,0],[.02,.57,-.06],[.16,.46,-.12],[.15,.22,-.18]])
for(let j=-1;j<=1;j++)vessel(heart,0xbb3441,.032,[[-.01+j*.079,.53,-.04],[j*.1,.69,-.08]])
vessel(heart,0x414677,.069,[[-.29,.2,0],[-.32,.51,-.02]])
vessel(heart,0x535585,.071,[[-.08,.2,.21],[.02,.4,.16],[.29,.46,.03]])
for(let [x,z] of [[0,.01],[.034,0]]){
 let c=x?0x46386a:0xe97154
 vessel(heart,c,.014,[[-.13+x,.3,.21],[.01+x,.15,.275],[.12+x,-.08,.237],[.12+x,-.28,.162],[.134,-.39,.079]])
}
for(let j=0;j<4;j++){
 let y=.135-.08*j
 vessel(heart,0xf08a65,.008,[[.079,y,.263-j*.009],[-.04,y-.034,.267-j*.012],[-.21+j*.048,y-.115,.208-j*.021]])}
oval(palm,0x718d8b,0,-.151,-.06,.18,.07,.15)
for(let i=-2;i<=2;i++)vessel(palm,0x83a198,.016,[[i*.059,-.15,0],[i*.067,-.117,.091],[i*.069,-.05,.123]])
harvester.children[3].visible=false
let fore=mesh(end,new T.CylinderGeometry(.052,.076,1,12),0x718d8b,0,0,0)
link(end,0x718d8b,[.15,1.55,-.08],[-.13,1.12,.59],.09,.074)
let mouth=harvester.children[2].children[2]
let clamps=[-.33,.62].map(x=>mesh(lab,new T.TorusGeometry(.38,.05,8,40),steel,x,1.22,0))
let tool=group(lab,0,0,0)
link(tool,steel,[0,.3,0],[0,3,0],.08,.15)
for(let s of [-1,1])link(tool,ivory,[0,.3,0],[.13*s,0,0],.04,.006)
let trace=group(end,0,0,0),line=[]
for(let i=0;i<120;i++)line.push(glow(box(trace,red,(i-60)*.02,1.28,1,.021,.015,.01),0xe64047))
function chamber(u){
 if(u<5.8){
 subject.position.set(.06,1.29,0);subject.rotation.z=PI/2
 clamps.forEach((m,i)=>{m.rotation.y=PI/2;m.position.y=1.22+2*(1-beat(u,.3+i*.25,.69+i*.25))})
 for(let [arm,head,d] of nurses){arm.rotation.x=-.27+.23*sin(3*u+d);head.rotation.x=.56-.57*beat(u,3,4);head.rotation.z=d*.21*sin(1.6*u)}
 scan.position.x=.91-1.7*beat(u,.94,2.84)+.69*beat(u,2.84,3.65)
 light.position.x=scan.position.x
 light.color.setHex(u>3.4?0xff1423:mint);light.intensity=u>3.4?5+3*sin(14*u):4
 tool.position.y=4-2.23*beat(u,3.9,5.24)
 statusBar.textContent=u<1?'RESTRAINTS LOCKED':u<3.4?'SCANNING':'CARDIAC SIGNAL LOCKED'
 C.position.set(1.2-.4*u,2.55,Math.max(5.1-.23*u,5/C.aspect));C.lookAt(0,1.62,0)
 if(u>5.23){R.setClearColor(0);R.clear()}else R.render(lab,C);return}
 let eat=beat(u,9.02,10.37),pulse=Math.max(0,sin((u-6)*PI*3.2))**5
 palm.position.set(-.26+.49*eat,1.68+.48*beat(u,5.8,7)-.3*eat,1.12-.59*eat)
 heart.scale.setScalar((.404-.043*pulse)*(1-beat(u,9.86,10.42)))
 heart.rotation.y=.34*sin(u*2)
 let elbow=new V(-.13,1.12,.59),wrist=palm.position.clone().add(new V(0,-.16,-.09));fore.position.copy(elbow).lerp(wrist,.5);fore.scale.y=elbow.distanceTo(wrist);fore.quaternion.setFromUnitVectors(new V(0,1,0),wrist.sub(elbow).normalize())
 mouth.scale.y=.014+.16*(beat(u,8.91,9.78)-beat(u,10.29,10.58))
 harvester.children[2].rotation.z=.21*(1-eat)
 trace.position.y=.13
 line.forEach((m,i)=>{let a=(i/38+15-u*1.6)%1;m.position.y=1.32+(u>10.46?0:.064*Math.exp(-((a-.52)**2)*430)-.045*Math.exp(-((a-.59)**2)*510))})
 statusBar.textContent=u<10.46?'CARDIAC SIGNAL':'−1 ♥'
 C.position.set(0,2,Math.max(3.25,1.96+1.56/C.aspect));C.lookAt(0,1.99,.55)
 R.render(end,C)}
let statusBar=document.createElement('div');statusBar.style='position:absolute;top:17%;right:3%;background:#061328da;color:#8affee;padding:8px 15px;border-radius:20px;white-space:nowrap;font-size:12px;letter-spacing:1px';document.body.append(statusBar)
function render(real){
 let t=Math.max(0,real%19-2)
 let q=saved?Math.min(t,11.99):Math.min(t,4.24)
 cart.rotation.y=0
 for(let fn of tick)fn(q)
 watcher.visible=real<2
 watcher.position.set(-2.9+3*beat(real,.48,1.68),-.1+.065*sin(real*18),-7.65)
 watcher.rotation.y=.6-1.1*beat(real,.7,1)
 S.background.setHex(0x263650);S.fog.color.copy(S.background);sun.intensity=.55
 statusBar.textContent=saved?'SIGNAL LOST • ESCAPED':real<2?'HOLE 1   /   02:13 AM':t<1.96?'TRACKING YOUR CART':t<2.65?'TARGET LOCKED':t<4.24?'CAPTURED':'THE HARVEST'
 if(real<2){
 C.position.set(-1.5,1.65,-7+Math.max(6,6/C.aspect));C.lookAt(-1.5,1.7,-7);R.render(S,C);return}
 if(!saved&&t>=4.24){chamber(t-4.24);return}
 let x=saved?cart.position.x:0,r=Math.max(16,17/C.aspect)
 C.position.set(x+r*sin(angle)*cos(elev),3+r*sin(elev),r*cos(angle)*cos(elev));C.lookAt(x,3,0);R.render(S,C)}
const full=new Audio("audio/Harvest-16252.mp3"),escapeTrack=new Audio("audio/Harvest-321469.mp3")
let track=full,enabled=false
function sync(){if(enabled&&run){track.currentTime=time;track.play()}else track.pause()}
sound.onclick=()=>{enabled=!enabled;sound.textContent=enabled?'Mute':'Sound off';sync()}
pause.addEventListener('click',sync)
function loop(now){
 if(run)time+=Math.min(.06,(now-prev)/1000)
 if(time>=(saved?14:19)){time=0;saved=false}
 if(track!==(saved?escapeTrack:full)){track.pause();track=saved?escapeTrack:full;sync()}
 if(enabled&&run&&(track.ended||Math.abs(track.currentTime-time)>.28))sync()
 prev=now;render(time);requestAnimationFrame(loop)
}loop(0)
;return {tick:typeof tick!=="undefined"?tick:[],render:typeof render==="function"?render:null,N:{ball:typeof ball!=="undefined"?ball:null,beam:typeof beam!=="undefined"?beam:null,bubble:typeof bubble!=="undefined"?bubble:null,cart:typeof cart!=="undefined"?cart:null,driver:typeof driver!=="undefined"?driver:null,marker:typeof marker!=="undefined"?marker:null,row:typeof row!=="undefined"?row:null,saucer:typeof saucer!=="undefined"?saucer:null,tint:typeof tint!=="undefined"?tint:null}}};
MK3.Intercept=function(T,root,ST){"use strict";const S=root,V=T.Vector3,{sin,cos,PI}=Math,C=new T.PerspectiveCamera(39,1.6,.1,170),R=ST.R,sun=new T.DirectionalLight(0xffffff,1),document=ST.doc,Audio=ST.Audio,addEventListener=ST.nop,requestAnimationFrame=ST.nop,setTimeout=ST.nop,setInterval=ST.nop,pause=ST.el,sound=ST.el,cue=ST.el,view=ST.el,swerve=ST.el;S.background=new T.Color(0x91d2ff);S.fog=new T.Fog(0xc4e5ef,28,87);let onresize,onkeydown,onkeyup,onpointerdown,onpointerup,onpointermove,onblur,onfocus;
const mats={},sphere=new T.SphereGeometry(1,16,12),cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,9)
function at(p,m,x,y,z){m.position.set(x,y,z);p.add(m);return m}
function group(p,...a){return at(p,new T.Group,...a)}
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){let m=at(p,new T.Mesh(g,mats[c]??=new T.MeshLambertMaterial({color:c,side:T.DoubleSide})),x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;return m}
const oval=(p,c,...a)=>mesh(p,sphere,c,...a),box=(p,c,...a)=>mesh(p,cube,c,...a)
function link(p,c,a,b,r,s){let u=new V(...a),v=new V(...b),m=mesh(p,new T.CylinderGeometry(s,r,u.distanceTo(v),10),c,...u.clone().lerp(v,.5).toArray());m.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return m}
function form(p,c,rows){let pts=[],idx=[],n=16
rows.forEach(([x,y,h,w],i)=>{for(let j=0;j<n;j++){let t=j*2*PI/n,k=i*n+j,l=i*n+(j+1)%n;pts.push(x,y+h*cos(t),w*sin(t));if(i)idx.push(k-n,l-n,k,k,l-n,l)}})
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,c,0,0,0)}
let tick=[],dark=0x242624,ivory=0xffedc7
function beat(t,a,b){
 let u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
function rush(t){return beat(t,1.35,2.47)-beat(t,2.7,4.4)}
let muzzle;function rex(x,z,size,c,back,phase){
let root=group(S,x,0,z);root.scale.setScalar(size)
let body=group(root,0,2.62,0)
form(body,c,[[-2.3,.06,.26,.25],[-1.5,.09,.56,.47],[-.6,.06,.82,.66],[.2,0,.9,.72],[1,-.02,.76,.61],[1.55,.14,.6,.47],[1.93,.62,.61,.46],[2.34,.84,.48,.4],[2.55,.78,0,0]])
oval(body,0xc39968,.48,-.44,0,.92,.46,.51)
for(let i=0;i<8;i++){let a=i*.45-1.65;oval(body,back,a,.59+.23*cos(a*1.4)+Math.max(0,a-1)*.7,0,.15,.115,.32).rotation.z=.23}
let tail=group(body,-1.52,.1,0)
form(tail,c,[[-4.6,.31,0,0],[-3.6,.05,.105,.1],[-2.4,-.13,.18,.17],[-1.1,-.08,.32,.3],[0,0,.55,.46],[.2,0,.44,.4]])
let head=group(body,2.04,.81,0),jaw=group(head,.17,-.18,0)
if(!phase)muzzle=head;head.scale.set(1.08,1.12,1.1)
form(head,c,[[-.3,.04,0,0],[.04,.1,.54,.47],[.57,.14,.54,.5],[.94,.095,.38,.4],[1.52,.01,.32,.33],[1.72,-.04,.23,.26],[1.77,-.05,0,0]])
form(jaw,0x95683f,[[-.1,-.06,0,0],[.12,-.13,.22,.38],[.8,-.12,.14,.31],[1.39,-.08,.12,.22],[1.5,-.05,0,0]])
oval(jaw,0x742e32,.81,.007,0,.62,.055,.28)
for(let s of [-1,1]){
oval(head,dark,.56,.24,s*.475,.21,.16,.055)
oval(head,0xff811b,.61,.24,s*.522,.085,.066,.022)
oval(head,dark,.64,.24,s*.542,.023,.052,.012)
oval(head,back,.56,.375,s*.455,.405,.13,.14).rotation.z=-.4
oval(head,dark,1.47,.11,s*.313,.088,.054,.03)
for(let i=0;i<9;i++){let a=i*.126;mesh(head,cone,ivory,.55+a,-.343,s*(.36-a*.12),.061,.226+.065*cos(i*3),.065).rotation.z=PI-.16;mesh(jaw,cone,ivory,.37+a,.046,s*(.31-a*.11),.047,.13,.05)}
let arm=group(body,1.19,-.16,s*.45);link(arm,c,[0,0,0],[-.2,-.55,s*.19],.18,.11);link(arm,c,[-.2,-.55,s*.19],[.19,-.74,s*.17],.11,.07)
for(let j of [-1,1])link(arm,dark,[.17,-.73,s*.17],[.29,-.94,s*.17+j*.08],.05,0)
let thigh=group(body,-.28,0,s*.56),shin=group(thigh,0,-1.24,0),ankle=group(shin,0,-1.18,0),foot=group(ankle,0,-.84,0)
oval(thigh,c,0,-.42,0,.62,.97,.42);link(thigh,c,[0,-.48,0],[0,-1.24,0],.5,.28)
link(shin,c,[0,0,0],[0,-1.18,0],.32,.16);oval(shin,c,0,-.4,0,.32,.55,.26)
link(ankle,back,[0,0,0],[0,-.84,0],.176,.125)
for(let j of [-1,0,1]){oval(foot,back,.21,0,j*.137,.36,.114,.102).rotation.y=-j*.18;link(foot,dark,[.43,0,j*.17],[.69-.07*Math.abs(j),-.08,j*.21],.098,0)}
tick.push(t=>{let q=t*10+phase+(s<0?PI:0),u=sin(q),lift=Math.max(0,cos(q)),dx=.34+1.55*u,dy=body.position.y-.13-.75*lift-.84*.94
let a=Math.atan2(dx,dy),L=Math.hypot(dx,dy),b=Math.acos(Math.min(1,(L*L+1.24**2-1.18**2)/(2*L*1.24))),f=Math.acos(Math.min(1,(L*L+1.18**2-1.24**2)/(2*L*1.18)))
thigh.rotation.z=a+b;shin.rotation.z=-b-f;ankle.rotation.z=f-a+.34;foot.rotation.z=-.34-.38*lift;arm.rotation.z=-.34*u})
}
tick.push(t=>{
 const q=t*10+phase,p=t%9,lead=phase===0
 const attack=lead?rush(p):0
 const flank=beat(p,.08,2.1)-beat(p,3.1,5.95)
 const gape=lead?beat(p,1.28,2.19)-beat(p,2.32,2.47):beat(p,3.3,3.85)-beat(p,3.94,4.1)
 body.position.y=2.61+.099*cos(2*q)
 const dip=lead?(beat(p,4.1,4.93)-beat(p,5.22,5.92)):0
 const up=lead?(beat(p,5.55,5.99)-beat(p,7.36,8.2)):0
 const lift=lead?(beat(p,4.15,4.94)-beat(p,7.48,8.93)):0
 body.rotation.z=-.46*attack-.49*dip+.22*up
 for(const leg of body.children)if(leg.isGroup && leg.position.x===-.28)leg.rotation.z-=body.rotation.z
 tail.rotation.y=.16*sin(q);tail.rotation.z=.055*cos(q)+attack*.26
 head.rotation.z=-.14+.063*sin(2*q)+.23*attack+.14*gape
 head.rotation.y=-.22*attack-.13*dip;head.rotation.z+=.18*dip+.65*up
 jaw.rotation.z=-.215-.09*sin(q*.5)-.64*gape+.14*attack
 if(lead)jaw.rotation.z+=-.61*(beat(p,4.25,4.85)-beat(p,4.94,5.13))-.12*lift-.65*(beat(p,5.89,6.3)-beat(p,7.05,7.19))+.19*(beat(p,7.05,7.19)-beat(p,7.39,7.7))
 root.position.x=2.21*lift+x-9*(1-beat(p,0,2.1))+.28*sin(t*1.6+phase)+(lead?.94*attack:phase===2?2.9*flank:4.3*flank)
 root.position.z=1.29*lift+z+(lead?1.33*sin(PI*beat(p,2.4,4.78)):0)+(lead?.64*attack:phase===4?8.55*flank:1.15*flank)
 root.rotation.y=phase===4?-.54*sin(p*PI/2.1)*(p<2.1)+.38*sin((p-3.1)*PI/2.85)*(p>3.1&&p<5.95):0
})
}
rex(0,0,1,0x674334,0x342224,0);rex(-4,-5,.89,0x525a47,0x303b32,2);rex(3,-10,.8,0x995337,0x532d27,4)
let cart=group(S,6,0,1.4),roof=group(cart,0,0,0),driver=group(S,0,0,0),rider=group(driver,.32,-1.04,-.25),blue=0x1969cf
box(cart,blue,0,.46,0,2.24,.32,1.22);box(cart,blue,.82,.73,0,.6,.32,1.2);box(cart,ivory,-.32,.72,0,.9,.19,1.06);box(cart,ivory,-.68,1,0,.15,.57,1.04)
for(let i of [-1,1])for(let j of [-1,1]){
link(roof,dark,[i*.77,.6,j*.54],[i*.84,1.9,j*.54],.035,.035)
link(cart,dark,[i*.76,.3,j*.51],[i*.76,.3,j*.72],.295,.295)
link(cart,ivory,[i*.76,.3,j*.72],[i*.76,.3,j*.73],.14,.14)}
box(roof,0xfffdf0,0,1.91,0,2.12,.112,1.4)
oval(rider,blue,-.32,1.04,.25,.245,.36,.236);oval(rider,0xe6ad81,-.24,1.47,.25,.243,.251,.235);oval(rider,blue,-.24,1.62,.25,.265,.14,.25);oval(rider,blue,-.04,1.59,.25,.24,.034,.24)
link(rider,0xe6ad81,[-.3,1.19,.43],[.22,1.06,.41],.085,.064)
tick.push(t=>{cart.position.z=1.22+.22*sin(2*t)+1.82*(beat(t%9,2.19,2.96)-beat(t%9,3.12,4.71))
cart.rotation.y=-.08*cos(2*t)-.49*(beat(t%9,2.16,2.5)-beat(t%9,2.5,3))+.24*(beat(t%9,3.1,3.7)-beat(t%9,3.7,4.7))
cart.rotation.x=cart.rotation.y*.16})
box(S,0x4a983e,0,-.17,0,200,.3,200)
box(S,0xe5d7ae,0,0,-16,200,.03,2.4)
let seed=76,rand=()=>((seed=seed*16807%2147483647)/2147483647)
for(let i=0;i<20;i++){
let row=group(S,0,0,0);box(row,i%2?0x86cc51:0x77be47,0,0,-2,6.01,.03,22)
for(let s of [-1,1]){
let tree=group(row,rand()*4,0,s*(18+rand()*7));tree.scale.setScalar(.7+rand()*.68)
link(tree,0x76563c,[0,0,0],[0,6,0],.24,.1)
for(let j=0;j<6;j++){let a=j*2.4;oval(tree,[0x28633e,0x347e42,0x448c3d,0x528f39,0x569e44,0x65a543][j],cos(a)*1.2,4.5+j*.48,sin(a)*1.2,1.87,1.34,1.75)}
oval(row,0x316b3d,0,1,s*32,6,4+rand()*4,5)}
tick.push(t=>row.position.x=(i*6+120-t*10%120)%120-60)}
for(let i=0;i<24;i++){let m=box(S,i%2?0x655336:0x5c8d34,0,0,0,.1,.09,.16),k=rand(),v=rand();tick.push(t=>{let f=(t*1.91+k)%1;m.position.set(-.7-5*f+.94*rush(t%6),.04+v*3*f*(1-f),Math.sign(k-.5)*(.58+v*f)+.64*rush(t%6));m.rotation.z=f*11})}

let limbs=[]
for(let side of [-1,1]){
 let leg=group(rider,-.26,.86,.25+.11*side)
 link(leg,0x20304f,[0,0,0],[.39,0,0],.11,.1)
 link(leg,0x20304f,[.39,0,0],[.43,-.32,0],.1,.085)
 oval(leg,ivory,.49,-.32,0,.15,.08,.09)
 limbs.push(leg)
}
link(rider,0xe6ad81,[-.3,1.19,.07],[.22,1.06,.09],.085,.064)
oval(rider,dark,-.064,1.48,.39,.035,.044,.023)
let sparks=Array.from({length:13},(_,i)=>box(S,i%2?0xffbd22:0xffffda,0,0,0,.37,.08,.08))
function focus(p){return beat(p,4,5.9)-beat(p,7.45,8.85)}
tick.push(t=>{
 let p=t%9,k=beat(p,3.64,4.65)
 roof.position.set(-8*k,3*sin(k*PI),-4*k);roof.rotation.z=4*k;roof.visible=p<4.65||p>8.87
 if(p>8.87){roof.position.set(0,0,0);roof.rotation.z=0}
 cart.position.x=6+3.4*(beat(p,5.28,7)-beat(p,7.9,8.95))
 let grip=beat(p,4.93,5.18),air=Math.max(0,Math.min(1,(p-5.99)/1.12))
 let point=muzzle.localToWorld(new V(1.22,-.49-.32*sin(PI*air),0))
 driver.position.copy(cart.localToWorld(new V(-.32,1.04,.25))).lerp(point,grip)
 driver.position.y+=2.95*4*air*(1-air)
 driver.position.x+=.58*sin(air*PI)
 driver.rotation.z=grip*(-1.12+6.283*air)
 limbs.forEach((leg,i)=>leg.rotation.z=grip*(-.7+.52*sin(t*17+i*PI)))
 driver.visible=p<7.21||p>8.87
 let f=(p-7.13)/.38
 sparks.forEach((m,i)=>{let q=i*6.28/13;m.visible=f>0&&f<1;m.position.copy(point).add(new V(cos(q),sin(q),.5).multiplyScalar(.6+f*1.25));m.rotation.z=q;m.scale.x=.5*(1-f)})
})
let angle=.49,elev=.31,time=0,run=true,down=false,prev=0
R.domElement.onpointerdown=e=>{down=true;e.target.setPointerCapture(e.pointerId)}
R.domElement.onpointerup=()=>down=false
R.domElement.onpointermove=e=>{if(down){angle-=e.movementX*.008;elev=Math.max(.07,Math.min(1.5,elev+e.movementY*.007))}}
view.onclick=()=>{let high=elev<.8;elev=high?1.13:.31;angle=high?.94:.49;view.textContent=high?'Chase':'Overhead'}
pause.onclick=()=>{run=!run;pause.textContent=run?'Pause':'Play'}

let won=false,start=0,last=0
function dodge(){if(run&&!won&&last>=2.36&&last<3.58){won=true;start=last}}
swerve.onclick=dodge;onkeydown=e=>{if(e.code==='Space'&&!e.repeat)dodge()}
function render(t){
 t%=9;if(t<last)won=false;last=t
 swerve.hidden=won||t<2.36||t>=3.58
 cue.textContent=won?'CLEAR • PACK EVADED':t<2.36?'PACK CLOSING':t<3.58?'CUT OFF!':t<5?'ROOF GONE!':t<7.2?'CAUGHT':'−1 ♥'
 for(let fn of tick)fn(t);
 if(won){
 let k=beat(t,start,start+.98)
 cart.position.set(6+3*k,0,cart.position.z*(1-k)+6.22*k);cart.rotation.y=cart.rotation.y*(1-k)-.83*sin(PI*k)
 roof.position.set(0,0,0);roof.rotation.z=0;roof.visible=driver.visible=true
 driver.position.copy(cart.localToWorld(new V(-.32,1.04,.25)));driver.rotation.set(0,cart.rotation.y,0)
 sparks.forEach(m=>m.visible=false);limbs.forEach(m=>m.rotation.z=0)
 }else driver.rotation.y=0
 let r=Math.max(16,22/C.aspect)+11*Math.max(0,elev-.31);C.position.set(1+r*sin(angle)*cos(elev),1.7+r*sin(elev),-1+r*cos(angle)*cos(elev));let b=won?0:focus(t%9);if(won){C.position.x+=5*beat(t,start,start+1);C.position.z+=7*beat(t,start,start+1)};C.position.y+=2.55*b;C.lookAt(1+3*b+(won?5*beat(t,start,start+1):0),1.7+2.55*b,-1+2*b);R.render(S,C)}
const full=new Audio("audio/Intercept-11998.mp3"),escapeTrack=new Audio("audio/Intercept-157139.mp3")
let track=full,enabled=false
function sync(){if(enabled&&run){track.currentTime=time;track.play()}else track.pause()}
sound.onclick=()=>{enabled=!enabled;sound.textContent=enabled?'Mute':'Sound off';sync()}
pause.addEventListener('click',sync)
function loop(now){
 if(run)time+=Math.min(.06,(now-prev)/1000)
 if(time>=(9)){time=0;won=false}
 if(track!==(won?escapeTrack:full)){track.pause();track=won?escapeTrack:full;sync()}
 if(enabled&&run&&(track.ended||Math.abs(track.currentTime-time)>.28))sync()
 prev=now;render(time);requestAnimationFrame(loop)
}loop(0)
;return {tick:typeof tick!=="undefined"?tick:[],render:typeof render==="function"?render:null,N:{cart:typeof cart!=="undefined"?cart:null,driver:typeof driver!=="undefined"?driver:null,m:typeof m!=="undefined"?m:null,root:typeof root!=="undefined"?root:null,row:typeof row!=="undefined"?row:null}}};
MK3.Kraken=function(T,root,ST){"use strict";const S=root,V=T.Vector3,{sin,cos,PI}=Math,C=new T.PerspectiveCamera(39,1.6,.1,170),R=ST.R,sun=new T.DirectionalLight(0xffffff,1),document=ST.doc,Audio=ST.Audio,addEventListener=ST.nop,requestAnimationFrame=ST.nop,setTimeout=ST.nop,setInterval=ST.nop,blast=ST.el,view=ST.el,pause=ST.el,sound=ST.el;S.background=new T.Color(0x91d2ff);S.fog=new T.Fog(0xc4e5ef,28,87);let onresize,onkeydown,onkeyup,onpointerdown,onpointerup,onpointermove,onblur,onfocus;
const mats={},sphere=new T.SphereGeometry(1,16,12),cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,9)
function at(p,m,x,y,z){m.position.set(x,y,z);p.add(m);return m}
function group(p,...a){return at(p,new T.Group,...a)}
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){let m=at(p,new T.Mesh(g,mats[c]??=new T.MeshLambertMaterial({color:c,side:T.DoubleSide})),x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;return m}
const oval=(p,c,...a)=>mesh(p,sphere,c,...a),box=(p,c,...a)=>mesh(p,cube,c,...a)
function link(p,c,a,b,r,s){let u=new V(...a),v=new V(...b),m=mesh(p,new T.CylinderGeometry(s,r,u.distanceTo(v),10),c,...u.clone().lerp(v,.5).toArray());m.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return m}
function form(p,c,rows){let pts=[],idx=[],n=16
rows.forEach(([x,y,h,w],i)=>{for(let j=0;j<n;j++){let t=j*2*PI/n,k=i*n+j,l=i*n+(j+1)%n;pts.push(x,y+h*cos(t),w*sin(t));if(i)idx.push(k-n,l-n,k,k,l-n,l)}})
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,c,0,0,0)}
let tick=[],dark=0x242624,ivory=0xffedc7
function beat(t,a,b){
 let u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
let cart=group(S,6,0,1.4),roof=group(cart,0,0,0),driver=group(S,0,0,0),rider=group(driver,.32,-1.04,-.25),blue=0x1969cf
box(cart,blue,0,.46,0,2.24,.32,1.22);box(cart,blue,.82,.73,0,.6,.32,1.2);box(cart,ivory,-.32,.72,0,.9,.19,1.06);box(cart,ivory,-.68,1,0,.15,.57,1.04)
for(let i of [-1,1])for(let j of [-1,1]){
link(roof,dark,[i*.77,.6,j*.54],[i*.84,1.9,j*.54],.035,.035)
link(cart,dark,[i*.76,.3,j*.51],[i*.76,.3,j*.72],.295,.295)
link(cart,ivory,[i*.76,.3,j*.72],[i*.76,.3,j*.73],.14,.14)}
box(roof,0xfffdf0,0,1.91,0,2.12,.112,1.4)
oval(rider,0xf6f3df,-.32,1.04,.25,.245,.36,.236);oval(rider,0xe6ad81,-.24,1.47,.25,.243,.251,.235);oval(rider,blue,-.24,1.62,.25,.265,.14,.25);oval(rider,blue,-.04,1.59,.25,.24,.034,.24)
link(rider,0xe6ad81,[-.3,1.19,.43],[.22,1.06,.41],.085,.064)
box(S,0x4a983e,0,-.17,0,200,.3,200)
box(S,0xe5d7ae,0,0,-16,200,.03,2.4)
let seed=76,rand=()=>((seed=seed*16807%2147483647)/2147483647)
for(let i=0;i<20;i++){
let row=group(S,0,0,0);box(row,i%2?0x86cc51:0x77be47,0,0,-2,6.01,.03,22)
for(let s of [-1,1]){
let tree=group(row,rand()*4,0,s*(32+rand()*7));tree.scale.setScalar(.7+rand()*.68)
link(tree,0x76563c,[0,0,0],[0,6,0],.24,.1)
for(let j=0;j<6;j++){let a=j*2.4;oval(tree,[0x28633e,0x347e42,0x448c3d,0x528f39,0x569e44,0x65a543][j],cos(a)*1.2,4.5+j*.48,sin(a)*1.2,1.87,1.34,1.75)}
oval(row,0x316b3d,0,1,s*32,6,4+rand()*4,5)}
tick.push(t=>row.position.x=(i*6+120-0%120)%120-60)}
let limbs=[]
for(let side of [-1,1]){
 let leg=group(rider,-.26,.86,.25+.11*side)
 link(leg,0x20304f,[0,0,0],[.39,0,0],.11,.1)
 link(leg,0x20304f,[.39,0,0],[.43,-.32,0],.1,.085)
 oval(leg,ivory,.49,-.32,0,.15,.08,.09)
 limbs.push(leg)
}
link(rider,0xe6ad81,[-.3,1.19,.07],[.22,1.06,.09],.085,.064)
oval(rider,dark,-.064,1.48,.39,.035,.044,.023)
cart.add(driver);driver.position.set(-.18,1.04,0)
for(let d of [-1,1])oval(cart,0xffa622,0,.34,d*.7,1.38,.23,.24)
oval(S,0x086580,0,-.11,0,45,.33,28)
for(let i=0;i<100;i++){
 let a=rand()*6.28,r=rand()**.5,x=21*r*cos(a),z=12*r*sin(a)
 let w=oval(S,i%3?0x369eb1:0x99dfdf,x,.221-r*r*.135,z,.09+rand()*.4,.004,.026)
 tick.push(t=>w.scale.x=.25+.21*sin(3*t+i))}
link(S,ivory,[-6,0,-17],[-6,3,-17],.045,.045);box(S,0xee3232,-5.5,2.7,-17,1,.57,.04)
let angle=.29,elev=.31,time=0,run=true,down=false,prev=0
R.domElement.onpointerdown=e=>{down=true;e.target.setPointerCapture(e.pointerId)}
R.domElement.onpointerup=()=>down=false
R.domElement.onpointermove=e=>{if(down){angle-=e.movementX*.008;elev=Math.max(.07,Math.min(1.5,elev+e.movementY*.007))}}
view.onclick=()=>{let high=elev<.8;elev=high?1.13:.31;angle=high?.94:.49;view.textContent=high?'Chase':'Overhead'}
pause.onclick=()=>{run=!run;pause.textContent=run?'Pause':'Play'}
let p=0,won=false,choice=0,gap=1,when=0
let left=blast.cloneNode(true);left.id='port';document.body.append(left);left.style.right='auto';left.style.left='4%'
left.textContent='◀ LEFT';blast.textContent='RIGHT ▶'
let note=document.createElement('div');note.style='position:absolute;left:50%;transform:translateX(-50%);top:17%;background:#07182edf;padding:7px 14px;border-radius:18px;white-space:nowrap;font-size:13px';document.body.append(note)
function steer(d){if(run&&!choice&&p>=4&&p<5.42){choice=d;when=p;won=d===gap}}
left.onclick=()=>steer(-1);blast.onclick=()=>steer(1)
onkeydown=e=>{if(e.key==='ArrowLeft')steer(-1);if(e.key==='ArrowRight')steer(1)}
let skin=0x692650,lip=0xd16c78,head=group(S,0,0,-5)
oval(head,skin,0,0,0,2.73,3,2.14);oval(head,0x85365e,0,1,-.66,2.36,2.54,1.91)
for(let d of [-1,1]){
 oval(head,0x421b42,d*1.37,.21,1.32,1.08,.96,.85)
 oval(head,0xff9b19,d*1.37,.12,1.78,.72,.61,.59)
 oval(head,0x1b0b24,d*1.37,.12,2.32,.54,.124,.09)
 oval(head,ivory,d*1.26,.3,2.33,.085,.085,.055)
 oval(head,skin,d*1.32,.74,1.83,1,.38,.63).rotation.z=d*.39
 for(let j=0;j<6;j++)oval(head,lip,d*(.2+.23*j),1.61+.28*sin(j),1.82-.09*j,.09,.16,.08)}
let arms=[],count=8*13,cups=new T.InstancedMesh(new T.TorusGeometry(1,.32,6,10),new T.MeshLambertMaterial({color:0xff996f}),count),dummy=new T.Object3D
cups.frustumCulled=false;S.add(cups)
for(let i=0;i<8;i++){
 let geo=new T.PlaneGeometry(12,36,12,36),m=mesh(S,geo,skin,0,0,0)
 m.frustumCulled=false
 let path=new T.CatmullRomCurve3(Array.from({length:6},()=>new V()))
 arms.push([geo,path])
}
function bend(i,pts){
 let [geo,path]=arms[i],attr=geo.attributes.position
 pts.forEach((xyz,j)=>path.points[j].set(...xyz));path.updateArcLengths()
 let frames=path.computeFrenetFrames(36,false),v=new V()
 for(let j=0;j<=36;j++){
 let u=j/36,c=path.getPointAt(u),r=(.59-.54*u)*(i<4?1.32:1),n=frames.normals[j],b=frames.binormals[j]
 for(let k=0;k<=12;k++){let a=k*PI/6
 v.copy(c).addScaledVector(n,r*cos(a)).addScaledVector(b,r*sin(a));attr.setXYZ(j*13+k,v.x,v.y,v.z)}
 if(j>=5&&j<=29&&j%2){
 let a=Math.atan2(b.z,n.z)+.46*sin(j*.5)
 v.copy(n).multiplyScalar(cos(a)).addScaledVector(b,sin(a))
 dummy.position.copy(c).addScaledVector(v,r);dummy.quaternion.setFromUnitVectors(new V(0,0,1),v)
 dummy.scale.setScalar(r*.37);dummy.updateMatrix();cups.setMatrixAt(i*13+(j-5)/2,dummy.matrix)}}
 attr.needsUpdate=true;geo.computeVertexNormals()
}
let signals=[-1,1].map(d=>{let m=mesh(S,new T.TorusGeometry(1.35,.07,6,50),0x44ffba,d*4.8,.27,1.7);m.rotation.x=PI/2;return m})
for(let i=0;i<110;i++){
 let a=rand()*6.28,h=rand()*6+2,m=oval(S,0xc2f5ff,0,0,0,.06,.14,.06)
 tick.push(t=>{let u=t-(i%3===0?2.1:i%3===1?5.7:8.04)-i%17*.034;m.position.set(cos(a)*(1+u*4),.24+u*(h-8*u),(i%3===0?-4:0)+sin(a)*(1+u*4));m.visible=u>0&&m.position.y>.24})}
function render(t){
 t%=11;if(t<p){gap=-gap;choice=0;won=false}p=t
 let rise=beat(t,.9,3.76),sink=beat(t,7.65,9.22),grab=beat(t,5.45,6.38),lift=beat(t,6.21,7.45),move=choice?beat(t,when,when+.68):0
 head.position.y=-4.1+6*rise-6.5*sink+.16*sin(3*t)
 cart.position.set(choice*move*(won?7:1.45)+(!won?.38*lift*sin(6*t):0),.04+.06*sin(5*t)+(won?0:lift*3.12-6.35*sink),move*1.67)
 cart.rotation.set(.08*sin(3*t),choice*move*-.3+(choice<0?PI*move:0),won?0:lift*.55*sin(5*t))
 let target=won?0:cart.position.x,z=won?0:cart.position.z,y=won?0:cart.position.y
 for(let i=0;i<8;i++){
 let d=i%2?1:-1,j=i>>1,a=sin(t*2+i),s=beat(t,.42+j*.61+i%2*.36,2.6+j*.63)-sink
 if(j<3){
 let x=d*[5.6,3.92,5.2][j],w=[-5.4,-2,1.4][j],h=[7.8,6.1,4.6][j]*s-1
 if(j===2&&d===gap)h-=6*beat(t,3.52,4)
 bend(i,[[x,-2,w],[x+d*.6,h*.42-.82,w],[x+d*(.8+a*.49),h*.88,w+.38],[x+d*a*.6,h+.46,w+.65],[x-d*1.05,h-.1+a*.44,w+.7],[x-d*(1.45+a*.52),h-1.23,w+.41]])
 }else{
 let mix=(v,b)=>v*(1-grab)+b*grab,h=4*s-1
 bend(i,[[d*3,-2,-2],[d*3.1,mix(h*.61,y*.54),-.58],[mix(d*3.25,target+d*1.38),mix(h+.7,y+1),z],[mix(d*2.6,target+d*.82),mix(h+1.28,y+1.09),z+.94],[mix(d*2,target),mix(h+.6,y+.71+d*.28),z+1],[mix(d*1.7,target-d*1.21),mix(h-.4,y+.91),z+.18]])}}
 cups.instanceMatrix.needsUpdate=true
 signals.forEach((m,i)=>{m.visible=t>=4&&t<5.42&&gap===2*i-1;m.scale.setScalar(1+.09*sin(12*t))})
 left.hidden=blast.hidden=t<4||t>=5.42||!!choice
 note.textContent=won?'CLEAR • FULL THROTTLE':choice?'BLOCKED':t<2?'SOMETHING BELOW':t<4?'WATCH THE TENTACLES':t<5.42?'STEER THROUGH THE RING':t<7.98?'IN ITS GRIP':'CART LOST   −1 ♥'
 for(let fn of tick)fn(t)
 let wide=beat(t,.15,3.2)-.35*beat(t,5.46,7.36)+.27*sink,x=won?cart.position.x*.7:0,b=1.24+wide*1.25,r=Math.max(10+wide*11,22/C.aspect)
 C.position.set(x+r*sin(angle)*cos(elev),b+r*sin(elev),r*cos(angle)*cos(elev));C.lookAt(x,b,-.85);R.render(S,C)}
const full=new Audio("audio/Kraken-10244.mp3"),escapeTrack=new Audio("audio/Kraken-187569.mp3")
let track=full,enabled=false
function sync(){if(enabled&&run){track.currentTime=time;track.play()}else track.pause()}
sound.onclick=()=>{enabled=!enabled;sound.textContent=enabled?'Mute':'Sound off';sync()}
pause.addEventListener('click',sync)
function loop(now){
 if(run)time+=Math.min(.06,(now-prev)/1000)
 if(time>=(11)){time=0;won=false}
 if(track!==(won?escapeTrack:full)){track.pause();track=won?escapeTrack:full;sync()}
 if(enabled&&run&&(track.ended||Math.abs(track.currentTime-time)>.28))sync()
 prev=now;render(time);requestAnimationFrame(loop)
}loop(0)
;return {tick:typeof tick!=="undefined"?tick:[],render:typeof render==="function"?render:null,N:{cart:typeof cart!=="undefined"?cart:null,driver:typeof driver!=="undefined"?driver:null,head:typeof head!=="undefined"?head:null,m:typeof m!=="undefined"?m:null,row:typeof row!=="undefined"?row:null,w:typeof w!=="undefined"?w:null}}};
MK3.Meteor=function(T,root,ST){"use strict";const S=root,V=T.Vector3,{sin,cos,PI}=Math,C=new T.PerspectiveCamera(39,1.6,.1,170),R=ST.R,sun=new T.DirectionalLight(0xffffff,1),document=ST.doc,Audio=ST.Audio,addEventListener=ST.nop,requestAnimationFrame=ST.nop,setTimeout=ST.nop,setInterval=ST.nop,view=ST.el,pause=ST.el,sound=ST.el;S.background=new T.Color(0x91d2ff);S.fog=new T.Fog(0xc4e5ef,28,87);let onresize,onkeydown,onkeyup,onpointerdown,onpointerup,onpointermove,onblur,onfocus;
const mats={},sphere=new T.SphereGeometry(1,16,12),cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,9)
function at(p,m,x,y,z){m.position.set(x,y,z);p.add(m);return m}
function group(p,...a){return at(p,new T.Group,...a)}
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){let m=at(p,new T.Mesh(g,mats[c]??=new T.MeshLambertMaterial({color:c,side:T.DoubleSide})),x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;return m}
const oval=(p,c,...a)=>mesh(p,sphere,c,...a),box=(p,c,...a)=>mesh(p,cube,c,...a)
function link(p,c,a,b,r,s){let u=new V(...a),v=new V(...b),m=mesh(p,new T.CylinderGeometry(s,r,u.distanceTo(v),10),c,...u.clone().lerp(v,.5).toArray());m.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return m}
function form(p,c,rows){let pts=[],idx=[],n=16
rows.forEach(([x,y,h,w],i)=>{for(let j=0;j<n;j++){let t=j*2*PI/n,k=i*n+j,l=i*n+(j+1)%n;pts.push(x,y+h*cos(t),w*sin(t));if(i)idx.push(k-n,l-n,k,k,l-n,l)}})
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,c,0,0,0)}
let tick=[],dark=0x242624,ivory=0xffedc7
function beat(t,a,b){
 let u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
let cart=group(S,6,0,1.4),roof=group(cart,0,0,0),driver=group(S,0,0,0),rider=group(driver,.32,-1.04,-.25),blue=0x1969cf
box(cart,blue,0,.46,0,2.24,.32,1.22);box(cart,blue,.82,.73,0,.6,.32,1.2);box(cart,ivory,-.32,.72,0,.9,.19,1.06);box(cart,ivory,-.68,1,0,.15,.57,1.04)
for(let i of [-1,1])for(let j of [-1,1]){
link(roof,dark,[i*.77,.6,j*.54],[i*.84,1.9,j*.54],.035,.035)
link(cart,dark,[i*.76,.3,j*.51],[i*.76,.3,j*.72],.295,.295)
link(cart,ivory,[i*.76,.3,j*.72],[i*.76,.3,j*.73],.14,.14)}
box(roof,0xfffdf0,0,1.91,0,2.12,.112,1.4)
oval(rider,blue,-.32,1.04,.25,.245,.36,.236);oval(rider,0xe6ad81,-.24,1.47,.25,.243,.251,.235);oval(rider,blue,-.24,1.62,.25,.265,.14,.25);oval(rider,blue,-.04,1.59,.25,.24,.034,.24)
link(rider,0xe6ad81,[-.3,1.19,.43],[.22,1.06,.41],.085,.064)
box(S,0x4a983e,0,-.17,0,200,.3,200)
box(S,0xe5d7ae,0,0,-16,200,.03,2.4)
let seed=76,rand=()=>((seed=seed*16807%2147483647)/2147483647)
for(let i=0;i<20;i++){
let row=group(S,0,0,0);box(row,i%2?0x86cc51:0x77be47,0,0,-2,6.01,.03,22)
for(let s of [-1,1]){
let tree=group(row,rand()*4,0,s*(18+rand()*7));tree.scale.setScalar(.7+rand()*.68)
link(tree,0x76563c,[0,0,0],[0,6,0],.24,.1)
for(let j=0;j<6;j++){let a=j*2.4;oval(tree,[0x28633e,0x347e42,0x448c3d,0x528f39,0x569e44,0x65a543][j],cos(a)*1.2,4.5+j*.48,sin(a)*1.2,1.87,1.34,1.75)}
oval(row,0x316b3d,0,1,s*32,6,4+rand()*4,5)}
tick.push(t=>row.position.x=(i*6+120-travel(t)%120)%120-60)}
let limbs=[]
for(let side of [-1,1]){
 let leg=group(rider,-.26,.86,.25+.11*side)
 link(leg,0x20304f,[0,0,0],[.39,0,0],.11,.1)
 link(leg,0x20304f,[.39,0,0],[.43,-.32,0],.1,.085)
 oval(leg,ivory,.49,-.32,0,.15,.08,.09)
 limbs.push(leg)
}
link(rider,0xe6ad81,[-.3,1.19,.07],[.22,1.06,.09],.085,.064)
oval(rider,dark,-.064,1.48,.39,.035,.044,.023)
cart.add(driver);driver.position.set(-.32,1.04,.25)
function travel(t){return t%9*4.5}
const hot=[0xff4812,0xff9915,0xfff398].map(color=>new T.MeshBasicMaterial({color}))
const rock=new T.DodecahedronGeometry(1),chip=new T.IcosahedronGeometry(1)
let flare=at(S,new T.PointLight(0xff7821,0,10),0,0,0)
let shake=0
function lane(t){return 1-4*beat(t,.9,1.94)+5.4*beat(t,2.46,3.58)-5*beat(t,4.2,5.29)+5.1*beat(t,5.98,6.94)-1.5*beat(t,7.8,8.9)}
tick.push(t=>{
 let p=t%9,v=(lane(p+.02)-lane(p-.02))/.04
 cart.position.set(0,.025+Math.abs(v)*.009,lane(p));cart.rotation.y=-Math.atan(v/4.5);cart.rotation.x=-v*.021
 flare.intensity=shake=0
})
const hits=[[1.61,1.2,1],[2.37,-8,.86],[3.22,-3.4,1.12],[4.72,-9,.9],[5.08,2.7,1.25],[6.72,-2.7,1.12],[7.13,-7,.82],[7.87,6,.75]]
for(const [impact,z,size] of hits){
 let root=group(S,0,0,z),meteor=group(root,0,0,0),core=group(meteor,0,0,0),blast=group(root,0,0,0)
 let mass=mesh(core,rock,0x392936,0,0,0,.89,.92,.86)
 mass.castShadow=false
 for(let i=0;i<18;i++){
 let a=rand()*6.28,b=Math.acos(2*rand()-1),m=mesh(core,chip,i%3?0x574044:0x251f28,.71*cos(a)*sin(b),.71*cos(b),.71*sin(a)*sin(b),.29,.34,.31)
 m.castShadow=false
 }
 mass.material=new T.MeshBasicMaterial({color:0xff6b13})
 for(let i=0;i<16;i++){
 let a=i*2.4,d=i%3===0?.33:.64,l=2.6+rand()*3.8
 let m=at(meteor,new T.Mesh(cone,hot[i%3]),d*cos(a)-.19*l,.44*l,d*sin(a))
 m.rotation.z=.41;m.scale.set(.32,l,.32)}
 let shade=oval(root,0x152326,0,.036,0,1,.012,1);shade.castShadow=false;shade.material=shade.material.clone();shade.material.transparent=true
 let ring=at(root,new T.Mesh(new T.RingGeometry(.954,1,60),new T.MeshBasicMaterial({color:0xffb33f,side:T.DoubleSide})),0,.064,0);ring.rotation.x=-PI/2
 oval(blast,0x42322a,0,.03,0,1.83,.09,1.83)
 let pulse=at(blast,new T.Mesh(chip,hot[2]),0,.22,0)
 let fragments=[]
 for(let i=0;i<48;i++){
 let a=i*2.4,r=1.38+rand()*.36
 if(i<17){let m=mesh(blast,rock,0x594135,r*cos(a),.07,r*sin(a),.45,.16+rand()*.29,.32);m.rotation.y=a}
 let m=mesh(blast,chip,i%2?0x543330:0x79615c,0,0,0)
 if(i%3===0)m.material=hot[i%3===0&&i%2?1:0]
 m.castShadow=false
 fragments.push({m,a,k:rand(),v:rand()})}
 tick.push(t=>{
 let u=t%9-impact,warning=beat(u,-1.52,0)
 root.position.x=-4.5*u;root.scale.setScalar(size);root.visible=u>-1.52&&u<4
 if(!root.visible)return
 shade.visible=ring.visible=meteor.visible=u<0
 shade.scale.set(1.92*warning,.013,1.92*warning);shade.material.opacity=.22+.62*warning
 ring.scale.setScalar(1.92*warning)
 meteor.position.set(5.2*u,.5-12*u,0);core.rotation.set(4*t,3*t,2*t)
 let strength=size*(u<0?beat(u,-.46,0):Math.exp(-u*5))
 if(strength*95>flare.intensity){flare.position.set(root.position.x,Math.max(1.4,-12*u),z);flare.intensity=strength*95}
 blast.visible=u>=0
 if(u<0)return
 shake=Math.max(shake,Math.exp(-u*9)*.145)
 pulse.scale.setScalar(1.75*(1-beat(u,.02,.29)))
 for(let {m,a,k,v} of fragments){
 let f=u/(.56+v*.94),smoke=k<.32&&m.material.isMeshLambertMaterial
 m.visible=f<1
 let r=smoke?1.6*f:(.44+f*(1.9+3*k))
 m.position.set(r*cos(a),smoke?f*4.7:4*f*(1-f)*(.68+v*3.24),r*sin(a))
 m.rotation.set(a+t*4,a+u,3*t)
 m.scale.setScalar(smoke?1.28*sin(PI*f):(.066+.23*k)*(1-f*f))
 }
 })
}
let angle=.39,elev=.31,time=0,run=true,down=false,prev=0
R.domElement.onpointerdown=e=>{down=true;e.target.setPointerCapture(e.pointerId)}
R.domElement.onpointerup=()=>down=false
R.domElement.onpointermove=e=>{if(down){angle-=e.movementX*.008;elev=Math.max(.07,Math.min(1.5,elev+e.movementY*.007))}}
view.onclick=()=>{let high=elev<.8;elev=high?1.13:.31;angle=high?.94:.49;view.textContent=high?'Chase':'Overhead'}
pause.onclick=()=>{run=!run;pause.textContent=run?'Pause':'Play'}
function render(t){for(let fn of tick)fn(t);let r=Math.max(17,26/C.aspect);C.position.set(r*sin(angle)*cos(elev),2.3+r*sin(elev)+shake*sin(t*91),r*cos(angle)*cos(elev));C.lookAt(0,2.3,0);R.render(S,C)}
const audio=new Audio("audio/Meteor-8392.mp3")
audio.loop=true
let enabled=false
function sync(){if(enabled&&run){audio.currentTime=time%9;audio.play()}else audio.pause()}
sound.onclick=()=>{enabled=!enabled;sound.textContent=enabled?'Mute':'Sound off';sync()}
pause.addEventListener('click',sync)
function loop(now){if(enabled&&run&&!audio.paused)time=audio.currentTime-Math.min(.05,(now-prev)/1000);if(run)time+=Math.min(.05,(now-prev)/1000);prev=now;render(time);requestAnimationFrame(loop)}loop(0)

;return {tick:typeof tick!=="undefined"?tick:[],render:typeof render==="function"?render:null,N:{cart:typeof cart!=="undefined"?cart:null,driver:typeof driver!=="undefined"?driver:null,flare:typeof flare!=="undefined"?flare:null,root:typeof root!=="undefined"?root:null,row:typeof row!=="undefined"?row:null}}};
MK3.Patrol=function(T,root,ST){"use strict";const S=root,V=T.Vector3,{sin,cos,PI}=Math,C=new T.PerspectiveCamera(39,1.6,.1,170),R=ST.R,sun=new T.DirectionalLight(0xffffff,1),document=ST.doc,Audio=ST.Audio,addEventListener=ST.nop,requestAnimationFrame=ST.nop,setTimeout=ST.nop,setInterval=ST.nop,blast=ST.el,view=ST.el,pause=ST.el,sound=ST.el;S.background=new T.Color(0x91d2ff);S.fog=new T.Fog(0xc4e5ef,28,87);let onresize,onkeydown,onkeyup,onpointerdown,onpointerup,onpointermove,onblur,onfocus;
const mats={},sphere=new T.SphereGeometry(1,16,12),cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,9)
function at(p,m,x,y,z){m.position.set(x,y,z);p.add(m);return m}
function group(p,...a){return at(p,new T.Group,...a)}
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){let m=at(p,new T.Mesh(g,mats[c]??=new T.MeshLambertMaterial({color:c,side:T.DoubleSide})),x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;return m}
const oval=(p,c,...a)=>mesh(p,sphere,c,...a),box=(p,c,...a)=>mesh(p,cube,c,...a)
function link(p,c,a,b,r,s){let u=new V(...a),v=new V(...b),m=mesh(p,new T.CylinderGeometry(s,r,u.distanceTo(v),10),c,...u.clone().lerp(v,.5).toArray());m.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return m}
function form(p,c,rows){let pts=[],idx=[],n=16
rows.forEach(([x,y,h,w],i)=>{for(let j=0;j<n;j++){let t=j*2*PI/n,k=i*n+j,l=i*n+(j+1)%n;pts.push(x,y+h*cos(t),w*sin(t));if(i)idx.push(k-n,l-n,k,k,l-n,l)}})
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,c,0,0,0)}
let tick=[],dark=0x242624,ivory=0xffedc7
function beat(t,a,b){
 let u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
let cart=group(S,6,0,1.4),roof=group(cart,0,0,0),driver=group(S,0,0,0),rider=group(driver,.32,-1.04,-.25),blue=0x1969cf
box(cart,blue,0,.46,0,2.24,.32,1.22);box(cart,blue,.82,.73,0,.6,.32,1.2);box(cart,ivory,-.32,.72,0,.9,.19,1.06);box(cart,ivory,-.68,1,0,.15,.57,1.04)
for(let i of [-1,1])for(let j of [-1,1]){
link(roof,dark,[i*.77,.6,j*.54],[i*.84,1.9,j*.54],.035,.035)
link(cart,dark,[i*.76,.3,j*.51],[i*.76,.3,j*.72],.295,.295)
link(cart,ivory,[i*.76,.3,j*.72],[i*.76,.3,j*.73],.14,.14)}
box(roof,0xfffdf0,0,1.91,0,2.12,.112,1.4)
oval(rider,0xf6f3df,-.32,1.04,.25,.245,.36,.236);oval(rider,0xe6ad81,-.24,1.47,.25,.243,.251,.235);oval(rider,blue,-.24,1.62,.25,.265,.14,.25);oval(rider,blue,-.04,1.59,.25,.24,.034,.24)
link(rider,0xe6ad81,[-.3,1.19,.43],[.22,1.06,.41],.085,.064)
box(S,0x4a983e,0,-.17,0,200,.3,200)
box(S,0xe5d7ae,0,0,-16,200,.03,2.4)
let seed=76,rand=()=>((seed=seed*16807%2147483647)/2147483647)
for(let i=0;i<20;i++){
let row=group(S,0,0,0);box(row,i%2?0x86cc51:0x77be47,0,0,-2,6.01,.03,22)
for(let s of [-1,1]){
let tree=group(row,rand()*4,0,s*(32+rand()*7));tree.scale.setScalar(.7+rand()*.68)
link(tree,0x76563c,[0,0,0],[0,6,0],.24,.1)
for(let j=0;j<6;j++){let a=j*2.4;oval(tree,[0x28633e,0x347e42,0x448c3d,0x528f39,0x569e44,0x65a543][j],cos(a)*1.2,4.5+j*.48,sin(a)*1.2,1.87,1.34,1.75)}
oval(row,0x316b3d,0,1,s*32,6,4+rand()*4,5)}
tick.push(t=>row.position.x=(i*6+120-distance(t)%120)%120-60)}
let limbs=[]
for(let side of [-1,1]){
 let leg=group(rider,-.26,.86,.25+.11*side)
 link(leg,0x20304f,[0,0,0],[.39,0,0],.11,.1)
 link(leg,0x20304f,[.39,0,0],[.43,-.32,0],.1,.085)
 oval(leg,ivory,.49,-.32,0,.15,.08,.09)
 limbs.push(leg)
}
link(rider,0xe6ad81,[-.3,1.19,.07],[.22,1.06,.09],.085,.064)
oval(rider,dark,-.064,1.48,.39,.035,.044,.023)
cart.add(driver);driver.position.set(-.18,1.04,0)
let angle=.08,elev=.31,time=0,run=true,down=false,prev=0
R.domElement.onpointerdown=e=>{down=true;e.target.setPointerCapture(e.pointerId)}
R.domElement.onpointerup=()=>down=false
R.domElement.onpointermove=e=>{if(down){angle-=e.movementX*.008;elev=Math.max(.07,Math.min(1.5,elev+e.movementY*.007))}}
view.onclick=()=>{let high=elev<.8;elev=high?1.13:.31;angle=high?.94:.49;view.textContent=high?'Chase':'Overhead'}
pause.onclick=()=>{run=!run;pause.textContent=run?'Pause':'Play'}
let p=0,won=false,start=-1
blast.onclick=dodge;onkeydown=e=>{if(!e.repeat&&e.code==='Space'){e.preventDefault();dodge()}}
let note=document.createElement('div');note.style='position:absolute;right:4%;top:16%;background:#111b2dee;color:white;padding:7px 13px;border-radius:14px;font-size:12px';document.body.append(note)
function distance(t){return 0}
function dodge(){if(run&&p>=4.4&&p<5.76&&!won){won=true;start=p}}
let fleet=[],mint=0x72ffe1,red=0xff2a31
function lit(o,c,opacity=1){o.material=new T.MeshBasicMaterial({color:c,transparent:opacity<1,opacity,depthWrite:opacity===1});return o}
for(let i=0;i<4;i++){
 let d=i%2?1:-1,g=cart.clone();S.add(g);g.remove(g.children.at(-1))
 g.traverse(o=>{if(o.isMesh)o.material=new T.MeshLambertMaterial({color:o.material===mats[blue]?0x33304d:0x24263b})})
 let ghost=group(g,-.24,1.3,0),lamps=group(g,0,0,0),aura=at(g,new T.PointLight(mint,6,5),1.36,.73,0)
 lit(oval(ghost,mint,0,.17,0,.31,.36,.32),mint,.74)
 lit(mesh(ghost,new T.CylinderGeometry(.27,.42,.61,14),mint,0,-.21,0),mint,.56)
 lit(oval(ghost,dark,.31,.08,0,.038,.104,.066),0x101327)
 for(let s of [-1,1]){
 lit(oval(ghost,dark,.273,.24,s*.14,.051,.098,.056),0x12152b).rotation.x=s*.43
 link(ghost,0x8ae6d9,[0,-.06,s*.26],[.43,-.18,s*.21],.075,.042)
 lit(oval(lamps,mint,1.132,.76,s*.37,.052,.108,.166),mint)
 let ray=lit(mesh(lamps,new T.CylinderGeometry(.14,.58,2.7,14),mint,2.49,.52,s*.37),mint,.115);ray.rotation.z=1.4}
 for(let j=0;j<6;j++)lit(oval(ghost,mint,0,-.47,.13*j-.32,.19,.13,.08),mint,.6)
 for(let j=0;j<7;j++)box(g,0xa3a5bd,1.14,.48,(j-3)*.107,.04,.16,.04)
 let glow=lit(mesh(g,new T.TorusGeometry(1.28,.019,6,48),mint,0,-.21,0),mint,.68);glow.rotation.x=PI/2;glow.scale.y=.73
 fleet.push({d,g,ghost,lamps,aura,glow})}
let shade=lit(oval(S,dark,0,.028,0,1.14,.012,1.47),0x0a1329,.54)
let moon=lit(oval(S,mint,-11,8,-33,2.65,2.65,2.65),0xe8f3ff)
for(let j=0;j<80;j++){
 let a=rand()*6.28,h=rand()*7+2,v=rand()*6+2,o=lit(box(S,mint,0,0,0,.035,.17,.043),j%2?mint:0xffba52)
 tick.push(t=>{let u=t-6.21-j%9*.024;o.position.set(v*u*cos(a),.57+u*(h-8*u),v*u*sin(a));o.rotation.z=a+7*u;o.visible=u>0&&o.position.y>0})}
let wanderers=[]
for(let i=0;i<5;i++){
 let w=group(S,0,0,0),lead=i===0,c=lead?0xab81ff:mint
 let robe=mesh(w,new T.CylinderGeometry(.44,.77,1.48,20,6,true),c,0,-.5,0)
 lit(robe,c,.46);robe.material.side=T.DoubleSide
 lit(oval(w,c,0,.39,0,.66,.8,.61),c,.8)
 lit(oval(w,0x23143c,0,.32,.28,.56,.67,.45),0x130f29)
 let maw=lit(oval(w,dark,0,.08,.738,.123,.16,.035),0x070316)
 for(let d of [-1,1]){
 lit(oval(w,c,d*.215,.5,.705,.127,.047,.048),lead?0xff7756:mint).rotation.z=d*.44
 let arm=group(w,.39*d,-.03,0)
 lit(link(arm,c,[0,0,0],[d*.39,-.32,.27],.16,.09),c,.76)
 lit(link(arm,c,[d*.39,-.32,.27],[d*.27,-.31,.91],.093,.067),c,.8)
 for(let j=-1;j<=1;j++)lit(link(arm,c,[d*.27,-.31,.91],[d*.26+j*.105,-.37,1.22-Math.abs(j)*.07],.036,.01),c)
 tick.push(t=>arm.rotation.x=.19*sin(t*3+i+d)-.89*beat(t,3.35,4.69))}
 for(let j=0;j<11;j++){
 let a=j*6.28/11,m=lit(mesh(w,cone,c,.59*cos(a),-1.31,.59*sin(a),.218,.74,.218),c,.5)
 m.rotation.x=PI;tick.push(t=>{m.position.y=-1.26+.18*sin(t*5+a);m.rotation.z=.27*cos(t*4+a)})}
 wanderers.push({w,maw})}
let double=driver.clone();S.add(double)
double.traverse(m=>{if(m.isMesh)lit(m,m.material===mats[blue]?0x52cfff:0xe0ffff,.79)})
let thread=Array.from({length:46},(_,j)=>lit(oval(S,mint,0,0,0,.05,.05,.05),j%2?mint:0xe6cfff,.8))
let pulse=lit(mesh(S,new T.TorusGeometry(1,.023,6,64),mint,0,1,0),mint,.86)
pulse.rotation.x=PI/2
let ghostLight=at(S,new T.PointLight(0x9f61ff,8,6),0,4,0)
function haunt(t){
 let lock=beat(t,1.78,3.85),retreat=won?beat(t,start,start+.61):0,feed=beat(t,5.68,6.55),rise=beat(t,6.54,9.7)
 let pull=(.64*beat(t,3.48,5.66)+.36*feed)*(1-retreat)
 for(let [i,{w,maw}] of wanderers.entries()){
 let a=t*(.6+i*.11)+i*1.46,k=i===0?lock:0
 w.position.set((i===0?-6+sin(a)*2:8*cos(a))*(1-k)+k*(1.6-1.6*rise),1.8+.46*cos(a*3)+k*(2.89+retreat*6+rise*1.9),-6+3*sin(a)+k*(4.86-3*sin(a)-retreat*4+rise*5))
 w.rotation.set(k*.63,-.47*sin(a)*(1-k)-.33*k,.1*sin(2*a))
 w.scale.setScalar(beat(t,.24+i*.18,1.5+i*.18)*(i?.81:1.15+.4*feed)*(1-.93*retreat))
 maw.scale.set(.126+.085*pull,.115+.21*pull,.042)}
 let boss=wanderers[0],dest=boss.maw.getWorldPosition(new V)
 ghostLight.position.copy(dest)
 let origin=new V(0,1.25,.32+(won?cart.position.z:0))
 double.visible=pull>.01&&pull<.99
 double.position.copy(origin).lerp(dest,pull);double.position.x-=.87*sin(PI*pull)
 double.scale.setScalar(1.08+.43*sin(PI*pull)-.94*beat(pull,.8,1))
 double.rotation.set(.24,-.98,.47*sin(PI*pull))
 driver.rotation.z=-.8*pull
 thread.forEach((m,j)=>{
 let u=(j/46+t*.83)%1,r=.32*sin(u*PI)
 m.visible=pull>.04&&pull<.99
 m.position.copy(origin).lerp(dest,u)
 m.position.x+=r*cos(u*11+t*5);m.position.z+=r*sin(u*11+t*5)})
 pulse.visible=won&&retreat<1;pulse.scale.setScalar(.3+8*retreat)
 pulse.material.opacity=1-retreat
}
function render(t){
 t%=11;if(t<p){won=false;start=-1}p=t
 for(let fn of tick)fn(t)
 let night=beat(t,0,1.63)-beat(t,9.4,11),rush=beat(t,5.75,6.36),bounce=beat(t,6.3,7.62),out=beat(t,8,10.52),escape=won?beat(t,start,start+1.1):0
 S.background.set(0x88cfff).lerp(new T.Color(0x1b163c),night);S.fog.color.copy(S.background);S.fog.near=10;S.fog.far=51-19*night
 sun.color.set(0xffffff).lerp(new T.Color(0x859bff),night);sun.intensity=2-.98*night;S.children[0].intensity=1.8-1.38*night
 fleet.forEach(({d,g,ghost,lamps,aura,glow},i)=>{
 let behind=i>1,k=beat(t,.52+i*.63,1.23+i*.63),l=beat(t,1.15+i*.46,4.25),crash=won?.95:1.92
 g.position.set(d*(7.5-3.22*l-(4.28-crash)*rush+2*bounce+9*out),.04+k*(.27+.116*sin(t*5+i))+bounce*(1-bounce)*3,-5+3.96*l+(behind?2.15:0)+bounce*(behind?2:-2))
 g.rotation.y= -PI/2+(d<0?1:-1)*(1.24*l+.33*rush)
 if(behind)g.rotation.y+=d*.65*l*(1-rush)
 g.rotation.z=.045*k*sin(5*t)+bounce*PI*2
 ghost.scale.setScalar(k);ghost.position.y=1.33+.057*sin(6*t+i)
 lamps.visible=glow.visible=t>.53+i*.63
 let c=t>=4.4&&t<6.35?red:mint
 for(let o of [...lamps.children,glow])o.material.color.set(c)
 aura.color.set(c);aura.intensity=lamps.visible?9+4*sin(16*t):0})
 let flip=won?0:beat(t,6.12,8.04)
 cart.position.set(0,.05+4.43*sin(PI*flip),escape*11+flip*4)
 cart.rotation.set(flip*PI*2,-PI/2+flip*PI*2,.08*sin(t*4))
 shade.position.z=cart.position.z;haunt(t)
 blast.hidden=won||t<4.4||t>=5.76;blast.textContent='BOOST';blast.style.background='#ff4545';blast.style.color='white'
 note.textContent=won?'SOUL SAVED':t<4.4?'WAIT FOR RED':t<5.76?'BOOST • BREAK FREE':t<6.3?'TOO LATE':'−1 ♥  •  SOUL STOLEN'
 let z=cart.position.z*(won?.78:.72),r=Math.max(18-2*beat(t,1,4)+5*rush,(26-6*beat(t,1,4)+5*rush)/C.aspect),y=1.08+1.72*beat(t,1.65,3.62)+1.15*sin(PI*flip)
 C.position.set(r*sin(angle)*cos(elev),y+r*sin(elev),z+r*cos(angle)*cos(elev));C.lookAt(0,y,z);R.render(S,C)}
const full=new Audio("audio/Patrol-12000.mp3"),escapeTrack=new Audio("audio/Patrol-189325.mp3")
let track=full,enabled=false
function sync(){if(enabled&&run){track.currentTime=time;track.play()}else track.pause()}
sound.onclick=()=>{enabled=!enabled;sound.textContent=enabled?'Mute':'Sound off';sync()}
pause.addEventListener('click',sync)
function loop(now){
 if(run)time+=Math.min(.06,(now-prev)/1000)
 if(time>=(11)){time=0;won=false}
 if(track!==(won?escapeTrack:full)){track.pause();track=won?escapeTrack:full;sync()}
 if(enabled&&run&&(track.ended||Math.abs(track.currentTime-time)>.28))sync()
 prev=now;render(time);requestAnimationFrame(loop)
}loop(0)
;return {tick:typeof tick!=="undefined"?tick:[],render:typeof render==="function"?render:null,N:{cart:typeof cart!=="undefined"?cart:null,driver:typeof driver!=="undefined"?driver:null,ghostLight:typeof ghostLight!=="undefined"?ghostLight:null,row:typeof row!=="undefined"?row:null,w:typeof w!=="undefined"?w:null}}};
MK3.Pirates=function(T,root,ST){"use strict";const S=root,V=T.Vector3,{sin,cos,PI}=Math,C=new T.PerspectiveCamera(39,1.6,.1,170),R=ST.R,sun=new T.DirectionalLight(0xffffff,1),document=ST.doc,Audio=ST.Audio,addEventListener=ST.nop,requestAnimationFrame=ST.nop,setTimeout=ST.nop,setInterval=ST.nop,view=ST.el,pause=ST.el,dodge=ST.el,sound=ST.el;S.background=new T.Color(0x91d2ff);S.fog=new T.Fog(0xc4e5ef,28,87);let onresize,onkeydown,onkeyup,onpointerdown,onpointerup,onpointermove,onblur,onfocus;
const mats={},sphere=new T.SphereGeometry(1,16,12),cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,9)
function at(p,m,x,y,z){m.position.set(x,y,z);p.add(m);return m}
function group(p,...a){return at(p,new T.Group,...a)}
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){let m=at(p,new T.Mesh(g,mats[c]??=new T.MeshLambertMaterial({color:c,side:T.DoubleSide})),x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;return m}
const oval=(p,c,...a)=>mesh(p,sphere,c,...a),box=(p,c,...a)=>mesh(p,cube,c,...a)
function link(p,c,a,b,r,s){let u=new V(...a),v=new V(...b),m=mesh(p,new T.CylinderGeometry(s,r,u.distanceTo(v),10),c,...u.clone().lerp(v,.5).toArray());m.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return m}
function form(p,c,rows){let pts=[],idx=[],n=16
rows.forEach(([x,y,h,w],i)=>{for(let j=0;j<n;j++){let t=j*2*PI/n,k=i*n+j,l=i*n+(j+1)%n;pts.push(x,y+h*cos(t),w*sin(t));if(i)idx.push(k-n,l-n,k,k,l-n,l)}})
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,c,0,0,0)}
let tick=[],dark=0x242624,ivory=0xffedc7
function beat(t,a,b){
 let u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
let cart=group(S,6,0,1.4),roof=group(cart,0,0,0),driver=group(S,0,0,0),rider=group(driver,.32,-1.04,-.25),blue=0x1969cf
box(cart,blue,0,.46,0,2.24,.32,1.22);box(cart,blue,.82,.73,0,.6,.32,1.2);box(cart,ivory,-.32,.72,0,.9,.19,1.06);box(cart,ivory,-.68,1,0,.15,.57,1.04)
for(let i of [-1,1])for(let j of [-1,1]){
link(roof,dark,[i*.77,.6,j*.54],[i*.84,1.9,j*.54],.035,.035)
link(cart,dark,[i*.76,.3,j*.51],[i*.76,.3,j*.72],.295,.295)
link(cart,ivory,[i*.76,.3,j*.72],[i*.76,.3,j*.73],.14,.14)}
box(roof,0xfffdf0,0,1.91,0,2.12,.112,1.4)
oval(rider,blue,-.32,1.04,.25,.245,.36,.236);oval(rider,0xe6ad81,-.24,1.47,.25,.243,.251,.235);oval(rider,blue,-.24,1.62,.25,.265,.14,.25);oval(rider,blue,-.04,1.59,.25,.24,.034,.24)
link(rider,0xe6ad81,[-.3,1.19,.43],[.22,1.06,.41],.085,.064)
box(S,0x4a983e,0,-.17,0,200,.3,200)
box(S,0xe5d7ae,0,0,-16,200,.03,2.4)
let seed=76,rand=()=>((seed=seed*16807%2147483647)/2147483647)
for(let i=0;i<20;i++){
let row=group(S,0,0,0);box(row,i%2?0x86cc51:0x77be47,0,0,-2,6.01,.03,22)
for(let s of [-1,1]){
let tree=group(row,rand()*4,0,s*(32+rand()*7));tree.scale.setScalar(.7+rand()*.68)
link(tree,0x76563c,[0,0,0],[0,6,0],.24,.1)
for(let j=0;j<6;j++){let a=j*2.4;oval(tree,[0x28633e,0x347e42,0x448c3d,0x528f39,0x569e44,0x65a543][j],cos(a)*1.2,4.5+j*.48,sin(a)*1.2,1.87,1.34,1.75)}
oval(row,0x316b3d,0,1,s*49,6,4+rand()*4,5)}
tick.push(t=>row.position.x=(i*6+120-travel(t)%120)%120-60)}
let limbs=[]
for(let side of [-1,1]){
 let leg=group(rider,-.26,.86,.25+.11*side)
 link(leg,0x20304f,[0,0,0],[.39,0,0],.11,.1)
 link(leg,0x20304f,[.39,0,0],[.43,-.32,0],.1,.085)
 oval(leg,ivory,.49,-.32,0,.15,.08,.09)
 limbs.push(leg)
}
link(rider,0xe6ad81,[-.3,1.19,.07],[.22,1.06,.09],.085,.064)
oval(rider,dark,-.064,1.48,.39,.035,.044,.023)
function travel(){return 0}
cart.add(driver);driver.position.set(-.32,1.04,.25)
const oak=0x663821,tar=0x28212a,brass=0xf1b646,bone=0xffefd1,red=0xab3034
box(S,0x267d9e,0,.04,-13,96,.12,22)
box(S,0x54b4bb,0,.07,-2.31,96,.1,.66)
for(let i=0;i<76;i++){
 let x=rand()*36-18,z=-2.2-rand()*15,m=oval(S,i%3?0x65bcca:0xa2dee2,x,.122,z,.3+rand(),.019,.063)
 m.castShadow=false;tick.push(t=>m.position.x=x+.4*sin(t*2+i))}
const ship=group(S,0,0,-8.4)
form(ship,oak,[[-5.6,1.74,.47,1.12],[-5.3,1.17,1.24,1.5],[-4.6,.98,1.4,1.71],[-3,.61,1.33,1.84],[2.8,.61,1.33,1.8],[4.64,.94,1.11,1.37],[5.94,1.78,.56,.12],[6.16,2.3,0,0]])
box(ship,tar,0,1.83,0,9.32,.27,2.51)
box(ship,oak,-4.32,2.2,0,2.21,1.36,2.63)
for(let i=0;i<4;i++)box(ship,brass,-5.07+i*.5,2.4,1.33,.29,.43,.08)
for(let s of [-1,1]){
 for(let y of [.49,1.52]){
 link(ship,brass,[-4.7,y+.2,1.61*s],[-2.97,y,1.72*s],.064,.064)
 link(ship,brass,[-3,y,1.72*s],[3,y,1.71*s],.064,.064)
 link(ship,brass,[3,y,1.71*s],[5.89,y+1,.07*s],.064,.064)}
 for(let j=-4;j<=4;j++)box(ship,oak,j,2.16,1.2*s,.095,.52,.1)
 box(ship,oak,0,2.42,1.2*s,8.2,.093,.12)}
link(ship,oak,[4.26,1.79,0],[7.4,3.22,0],.15,.066)
function cloth(x,y,w,h,color,flag=false){
 let g=new T.PlaneGeometry(w,h,16,10),p=g.attributes.position,m=mesh(ship,g,color,x,y,.22);m.castShadow=false
 tick.push(t=>{for(let i=0;i<p.count;i++){
 let u=p.getX(i)/w+.5,v=p.getY(i)/h+.5
 p.setZ(i,flag?.31*(1-u)*sin(7*u+5*t):sin(PI*v)*(.5+.14*sin(t*3+u*3))+.07*sin(6*u+t*3))}
 p.needsUpdate=true;g.computeVertexNormals()})}
for(let [x,h,w] of [[-3.46,6.72,2.55],[0,8.64,3.86],[3.36,6.14,2.4]]){
 link(ship,oak,[x,1.6,0],[x,h,0],.13,.075)
 for(let s of [-1,1])link(ship,tar,[x,h-.48,0],[x+s*(w*.54),2,1.16],.025,.025)
 let y=h-.74,b=x===0?3.34:2.52
 link(ship,oak,[x-w*.56,y,.14],[x+w*.56,y,.14],.089,.089)
 cloth(x,y-b/2,w,b,x===0?tar:bone)
 cloth(x-.69,h-.1,1.38,.54,red,true)}
oval(ship,bone,0,6.73,.91,.57,.51,.1)
box(ship,bone,0,6.29,.95,.63,.4,.12)
for(let s of [-1,1]){
 oval(ship,tar,s*.224,6.68,1.012,.134,.157,.04)
 link(ship,bone,[-.82,5.62-.32*s,1],[.82,5.62+.32*s,1],.075,.075)}
let barrels=[]
for(let i=-2;i<=2;i++){
 let gun=group(ship,1.67*i,1.05,1.59)
 box(gun,tar,0,0,0,.91,.84,.35)
 link(gun,0x404352,[0,0,0],[0,.09,1.11],.31,.25)
 link(gun,brass,[0,.08,.94],[0,.09,1.12],.31,.31)
 link(gun,0x121521,[0,.09,1.12],[0,.09,1.14],.207,.207);barrels.push(gun)}
let phase=0,auto=false,active=-1,escaped=new Set(),hits=0
const times=[2.24,4.95,7.72]
function evade(){if(run&&active>=0)escaped.add(active)}
dodge.onclick=evade
onkeydown=e=>{if(e.code==='Space'){e.preventDefault();evade()}}
tick.push(t=>{
 let p=t%9;if(p<phase)escaped.clear();phase=p
 ship.position.y=.12+.086*sin(p*3);ship.rotation.z=.018*sin(p*2);ship.rotation.x=.031*cos(p*2.5)
 active=times.findIndex(h=>p>=h-1.28&&p<h-.21)
 if(auto&&active>=0&&p>times[active]-.74)evade()
 hits=times.filter((h,i)=>p>=h&&!escaped.has(i)).length
 dodge.disabled=active<0||escaped.has(active)
 dodge.textContent=active>=0?(dodge.disabled?'DODGING':'DODGE!'):p>=7.92?(3-hits)+'/3 DODGED':hits?'HIT!  ×'+hits:'WATCH THE CANNONS'
 dodge.style.background=dodge.disabled?'#e9f2ff':'#ffd350'
 cart.position.set(0,.04,2.25);cart.rotation.set(0,0,0)
})
const flash=at(S,new T.PointLight(0xff8e38,0,7),0,0,0)
times.forEach((h,i)=>{
 let sign=i===1?-1:1,mark=group(S,0,.054,2.25)
 let ring=at(mark,new T.Mesh(new T.RingGeometry(1.4,1.49,64),new T.MeshBasicMaterial({color:0xff542b,side:T.DoubleSide})),0,0,0);ring.rotation.x=-PI/2
 let shots=[]
 for(let j=0;j<3;j++){
 let gun=barrels[(i===1?[1,3,4]:[3,1,0])[j]],ball=oval(S,0x20222d,0,0,0,.26,.26,.26)
 let fire=at(S,new T.Mesh(new T.IcosahedronGeometry(1),new T.MeshBasicMaterial({color:0xffc52e})),0,0,0)
 let smoke=Array.from({length:7},(_,n)=>oval(S,n%2?0xc5bcb0:0x969297,0,0,0,1,1,1))
 let dirt=Array.from({length:9},(_,n)=>box(S,n%2?0x65402c:0x438734,0,0,0,.11,.08,.12))
 shots.push({gun,ball,fire,smoke,dirt})}
 tick.push(t=>{
 let d=phase-h,ok=escaped.has(i)
 mark.visible=d>=-1.28&&d<.08
 if(d>=-1.28&&d<1.26){
 let f=beat(d,-.47,0)-beat(d,.38,1.21)
 cart.position.x=sign*(ok?3.53*f:1.17*beat(d,0,.31)*(1-beat(d,.39,1.18)))
 cart.position.y+=ok?.26*f:1.54*sin(PI*beat(d,0,.92))
 cart.rotation.z=ok?sign*.19*f:sign*2*PI*beat(d,0,.92)
 cart.rotation.y=-sign*.3*f}
 shots.forEach(({gun,ball,fire,smoke,dirt},j)=>{
 let u=(d+1.21-.11*j)/1.21,start=gun.localToWorld(new V(0,.09,1.17)),end=-sign*j*2.47
 fire.visible=u>=0&&u<.17;fire.position.copy(start);fire.scale.setScalar(.86*(1-beat(u,.045,.17)))
 if(j===0&&u>=0&&u<.55){flash.position.copy(start);flash.intensity=42*(1-beat(u,.04,.29))}
 smoke.forEach((m,n)=>{m.visible=u>0&&u<.89;if(m.visible){m.position.copy(start).add(new V(.74*cos(n*4)*u,u*(1.6+sin(n*3)),1.06*u));m.scale.setScalar((.29+n*.057)*sin(PI*u/.89))}})
 ball.visible=u>=0&&u<1.85
 ball.position.set(start.x+(end-start.x)*u,u<.72?.29+(start.y-.29)*(1-u/.72)+5*u*(.72-u):.29+Math.abs(sin((u-.72)*5.61))*.74*Math.exp(-Math.max(0,u-1)*2),start.z+(2.25-start.z)*u)
 dirt.forEach((m,n)=>{let v=(u-.72)*3;m.visible=v>0&&v<1;m.position.set(start.x+(end-start.x)*.72+v*cos(n*2),v*(1-v)*(2+n*.26),v*1.3);m.rotation.x=n+7*v})
 })})
})
let angle=.39,elev=.31,time=0,run=true,down=false,prev=0
R.domElement.onpointerdown=e=>{down=true;e.target.setPointerCapture(e.pointerId)}
R.domElement.onpointerup=()=>down=false
R.domElement.onpointermove=e=>{if(down){angle-=e.movementX*.008;elev=Math.max(.07,Math.min(1.5,elev+e.movementY*.007))}}
view.onclick=()=>{let high=elev<.8;elev=high?1.13:.31;angle=high?.94:.49;view.textContent=high?'Chase':'Overhead'}
pause.onclick=()=>{run=!run;pause.textContent=run?'Pause':'Play'}
function render(t){for(let fn of tick)fn(t);let p=t%9,r=Math.max(17,31/C.aspect);C.position.set(r*sin(angle)*cos(elev),3.34+r*sin(elev),r*cos(angle)*cos(elev));C.lookAt(0,3.34,-1.4);R.render(S,C)}
const audio=new Audio("audio/Pirates-10649.mp3")
audio.loop=true
let enabled=false
function sync(){if(enabled&&run){audio.currentTime=time%9;audio.play()}else audio.pause()}
sound.onclick=()=>{enabled=!enabled;sound.textContent=enabled?'Mute':'Sound off';sync()}
pause.addEventListener('click',sync)
function loop(now){if(enabled&&run&&!audio.paused)time=audio.currentTime-Math.min(.05,(now-prev)/1000);if(run)time+=Math.min(.05,(now-prev)/1000);prev=now;render(time);requestAnimationFrame(loop)}loop(0)

;return {tick:typeof tick!=="undefined"?tick:[],render:typeof render==="function"?render:null,N:{ball:typeof ball!=="undefined"?ball:null,cart:typeof cart!=="undefined"?cart:null,driver:typeof driver!=="undefined"?driver:null,fire:typeof fire!=="undefined"?fire:null,flash:typeof flash!=="undefined"?flash:null,m:typeof m!=="undefined"?m:null,mark:typeof mark!=="undefined"?mark:null,row:typeof row!=="undefined"?row:null,ship:typeof ship!=="undefined"?ship:null}}};
MK3.Queen=function(T,root,ST){"use strict";const S=root,V=T.Vector3,{sin,cos,PI}=Math,C=new T.PerspectiveCamera(39,1.6,.1,170),R=ST.R,sun=new T.DirectionalLight(0xffffff,1),document=ST.doc,Audio=ST.Audio,addEventListener=ST.nop,requestAnimationFrame=ST.nop,setTimeout=ST.nop,setInterval=ST.nop,pause=ST.el,sound=ST.el,blast=ST.el,view=ST.el,hint=ST.el;S.background=new T.Color(0x91d2ff);S.fog=new T.Fog(0xc4e5ef,28,87);let onresize,onkeydown,onkeyup,onpointerdown,onpointerup,onpointermove,onblur,onfocus;
const mats={},sphere=new T.SphereGeometry(1,16,12),cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,9)
function at(p,m,x,y,z){m.position.set(x,y,z);p.add(m);return m}
function group(p,...a){return at(p,new T.Group,...a)}
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){let m=at(p,new T.Mesh(g,mats[c]??=new T.MeshLambertMaterial({color:c,side:T.DoubleSide})),x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;return m}
const oval=(p,c,...a)=>mesh(p,sphere,c,...a),box=(p,c,...a)=>mesh(p,cube,c,...a)
function link(p,c,a,b,r,s){let u=new V(...a),v=new V(...b),m=mesh(p,new T.CylinderGeometry(s,r,u.distanceTo(v),10),c,...u.clone().lerp(v,.5).toArray());m.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return m}
function form(p,c,rows){let pts=[],idx=[],n=16
rows.forEach(([x,y,h,w],i)=>{for(let j=0;j<n;j++){let t=j*2*PI/n,k=i*n+j,l=i*n+(j+1)%n;pts.push(x,y+h*cos(t),w*sin(t));if(i)idx.push(k-n,l-n,k,k,l-n,l)}})
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,c,0,0,0)}
let tick=[],dark=0x242624,ivory=0xffedc7
function beat(t,a,b){
 let u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
let cart=group(S,6,0,1.4),roof=group(cart,0,0,0),driver=group(S,0,0,0),rider=group(driver,.32,-1.04,-.25),blue=0x1969cf
box(cart,blue,0,.46,0,2.24,.32,1.22);box(cart,blue,.82,.73,0,.6,.32,1.2);box(cart,ivory,-.32,.72,0,.9,.19,1.06);box(cart,ivory,-.68,1,0,.15,.57,1.04)
for(let i of [-1,1])for(let j of [-1,1]){
link(roof,dark,[i*.77,.6,j*.54],[i*.84,1.9,j*.54],.035,.035)
link(cart,dark,[i*.76,.3,j*.51],[i*.76,.3,j*.72],.295,.295)
link(cart,ivory,[i*.76,.3,j*.72],[i*.76,.3,j*.73],.14,.14)}
box(roof,0xfffdf0,0,1.91,0,2.12,.112,1.4)
oval(rider,blue,-.32,1.04,.25,.245,.36,.236);oval(rider,0xe6ad81,-.24,1.47,.25,.243,.251,.235);oval(rider,blue,-.24,1.62,.25,.265,.14,.25);oval(rider,blue,-.04,1.59,.25,.24,.034,.24)
link(rider,0xe6ad81,[-.3,1.19,.43],[.22,1.06,.41],.085,.064)
box(S,0x4a983e,0,-.17,0,200,.3,200)
box(S,0xe5d7ae,0,0,-16,200,.03,2.4)
let seed=76,rand=()=>((seed=seed*16807%2147483647)/2147483647)
for(let i=0;i<20;i++){
let row=group(S,0,0,0);box(row,i%2?0x86cc51:0x77be47,0,0,-2,6.01,.03,22)
for(let s of [-1,1]){
let tree=group(row,rand()*4,0,s*(18+rand()*7));tree.scale.setScalar(.7+rand()*.68)
link(tree,0x76563c,[0,0,0],[0,6,0],.24,.1)
for(let j=0;j<6;j++){let a=j*2.4;oval(tree,[0x28633e,0x347e42,0x448c3d,0x528f39,0x569e44,0x65a543][j],cos(a)*1.2,4.5+j*.48,sin(a)*1.2,1.87,1.34,1.75)}
oval(row,0x316b3d,0,1,s*32,6,4+rand()*4,5)}
tick.push(t=>row.position.x=(i*6+120-travel(t)%120)%120-60)}
let limbs=[]
for(let side of [-1,1]){
 let leg=group(rider,-.26,.86,.25+.11*side)
 link(leg,0x20304f,[0,0,0],[.39,0,0],.11,.1)
 link(leg,0x20304f,[.39,0,0],[.43,-.32,0],.1,.085)
 oval(leg,ivory,.49,-.32,0,.15,.08,.09)
 limbs.push(leg)
}
link(rider,0xe6ad81,[-.3,1.19,.07],[.22,1.06,.09],.085,.064)
oval(rider,dark,-.064,1.48,.39,.035,.044,.023)
function travel(t){return Math.max(0,t-2)*4}
cart.add(driver);driver.position.set(-.32,1.04,.25)
const tree=group(S,0,0,-3.3),wood=0x634634
link(tree,wood,[-3,0,0],[-3.3,6,0],.62,.34)
link(tree,wood,[-3.2,3.4,0],[-1,5.24,.22],.35,.19)
link(tree,wood,[-1,5.24,.22],[1.6,5.51,.34],.19,.07)
for(let i=0;i<13;i++)oval(tree,i%2?0x418041:0x599442,-2+rand()*6-3,6.55+rand()*1.8,rand()*3-1.5,2.32,1.43,1.8)
const hive=group(tree,-.48,5.27,.3)
for(let i=0;i<8;i++){
 let r=.31+.48*sin(i*.417)
 oval(hive,i%2?0xb47027:0xcc8b35,0,-.19-i*.192,0,r,.252,r)}
oval(hive,0x2c2018,.41,-1.05,.568,.202,.22,.148)
let count=108,dummy=new T.Object3D(),matrix=new T.Matrix4(),parts=[]
const small=new T.SphereGeometry(1,9,7)
function part(g,color,x,y,z,a,b,c,rz=0,wing=0){
 let m=new T.InstancedMesh(g,new T.MeshLambertMaterial({color,transparent:!!wing,opacity:wing?.7:1}),count)
 m.frustumCulled=false;m.castShadow=!wing;S.add(m)
 let obj=new T.Object3D;obj.position.set(x,y,z);obj.scale.set(a,b,c);obj.rotation.z=rz;obj.updateMatrix()
 parts.push({m,obj,wing})
}
let black=0x231c1b,amber=0xf2a216
part(small,black,-.21,0,0,.41,.212,.217)
for(let x of [-.41,-.17])part(new T.CylinderGeometry(1,1,1,12),amber,x,0,0,x<-.3?.198:.223,.12,x<-.3?.198:.223,PI/2)
part(cone,0x171519,-.694,0,0,.073,.26,.073,PI/2)
part(small,0x784019,.17,.037,0,.25,.249,.24)
part(small,black,.44,.018,0,.208,.202,.219)
for(let s of [-1,1]){
 part(small,0x101319,.51,.074,s*.148,.106,.123,.097)
 part(small,0xe6faff,.55,.122,s*.218,.024,.023,.023)
 part(small,0xdaefff,-.058,.26,s*.33,.345,.026,.219,.1,s)
 part(cube,black,.49,.247,s*.105,.027,.24,.029,-.54)
 for(let i=0;i<3;i++)part(cube,black,.22-i*.18,-.19,s*.166,.04,.305,.037,(1-i)*.7)
}
let swarm=Array.from({length:count},(_,i)=>({side:i%2?1:-1,lag:rand()*1.15,phase:rand()*6.28,r:rand(),size:.23+rand()*.13,prev:new V()}))
let p=0,won=false,start=-1
function fire(){if(run&&p>=7.18&&p<8.68&&!won){won=true;start=p}}
blast.onclick=fire;onkeydown=e=>{if(e.code==='Space'&&!e.repeat){e.preventDefault();fire()}}
let nests=[[15,-8],[8,-3],[18,-3.15],[35,-10]].map(([x,z],i)=>{
 let oak=i?tree.clone():tree
 S.add(oak)
 return {oak,x,z,at:Infinity,owner:null,reason:null,nest:oak.children.at(-1)}
})
let ball=oval(S,0xffffff,0,0,0,.18,.18,.18),shot={owner:'blue',end:new V(15,4.25,-8)}
function wake(n,t,id,reason){if(t<n.at)Object.assign(n,{at:t,owner:id,reason})}
function check(t){
 let u=beat(t,.12,1.94),b=new V(.5,.8,0).lerp(shot.end,u);b.y+=11*u*(1-u)
 for(let n of nests){
 if(t<=1.94&&b.distanceTo(new V(n.x,4.25,n.z))<.6)wake(n,t,shot.owner,'ball')
 if(Math.hypot(travel(t)-n.x,n.z)<4.25)wake(n,t,'blue','proximity')
 }}
let spray=[]
for(let i=0;i<110;i++){
 let m=oval(S,i%3?0x47caff:0xedffff,0,0,0,.064,.09,.06)
 spray.push([m,rand()*6.28,rand(),rand()*4])}
let hat=group(S,0,0,0)
oval(hat,blue,0,0,0,.26,.14,.25);oval(hat,blue,.2,-.03,0,.21,.03,.24)
function evaluateBee(b,t,out){
 let n=nests[b.n],q=b.phase,u=t-n.at-b.lag*.62,f=beat(u,0,b.n?1.23:2.34)
 let hit=won?0:beat(t,8.65,9.6),burst=won?beat(t,start,start+.94):0
 let x=-1.47+.39*sin(t*5+b.r*18)+1.1*cos(q+t*3)+1.28*sin(t*1.7+q)+hit*1.45-burst*(6+5*b.r)
 let y=1.58+.28*sin(b.lag*13+t*5)+.8*sin(q+4*t)+.2*sin(13*t+q)+burst*3*b.r+hit*.47
 let z=b.side*(.62+1.34*b.r)*(1-.71*hit)+.36*cos(t*5+q)+burst*5*sin(q)
 if(hit&&b.n===0){x=.15+sin(q+t*4)*.55;y=1.64+hit*1.9+.24*cos(q+t*4);z=1.15*hit+.46*sin(q)}
 if(hit&&b.n){x+=hit*(.88-1.8*beat(t,10,12));z+=hit*1.4;y+=1.45*sin(hit*PI)-.66*hit}
 if(!isFinite(n.at)||n.owner!==shot.owner)return out.set(0,-2,0)
 out.set(n.x+.41-travel(t),4.22,n.z+.57).lerp(new V(x,y,z),f)
}
tick.push(t=>{
 let u=beat(t,.12,1.94)
 ball.position.set(.5+14.5*u-travel(t),.8+3.45*u+11*u*(1-u),-8*u);ball.visible=t<nests[0].at
 for(let n of nests){
 n.oak.position.set(n.x+.48-travel(t),0,n.z-.3)
 let q=t-n.at;n.nest.rotation.z=q>=0?.25*sin(q*17)*Math.exp(-q*1.45):0}
 let h=won?0:beat(t,8.65,9.6)
 cart.position.set(0,.04+.014*sin(t*22),0);cart.rotation.z=.04*h*sin(23*t)
 driver.rotation.z=-.22*h
 hat.visible=h>0;hat.position.set(.08,1.64+h*1.9,1.15*h);hat.rotation.z=.32*sin(6*t)
 rider.children[2].visible=rider.children[3].visible=!hat.visible
 for(let [m,a,delay,v] of spray){let q=t-start-delay*.29;m.visible=won&&q>0&&q<.88;m.position.set(-q*(4+v),1.5+q*6*sin(a)-q*q*2,q*6*cos(a))}
 swarm.forEach((b,i)=>{
 b.n=i%3
 let k=beat(t-nests[b.n].at-b.lag*.62,0,.17)
 let p=t
  evaluateBee(b,p,dummy.position);evaluateBee(b,p-.016,b.prev)
  let v=new V().subVectors(dummy.position,b.prev);v.x+=travel(p)-travel(Math.max(0,p-.016))
  dummy.rotation.set(.22*sin(p*6+b.phase),-Math.atan2(v.z,v.x),Math.atan2(v.y,Math.hypot(v.x,v.z))*.67,'YXZ')
  dummy.scale.setScalar(k*b.size);dummy.updateMatrix()
  for(let {obj,m,wing} of parts){
   if(wing){let a=.46+.69*sin(67*p+b.phase);obj.rotation.x=-wing*a;obj.position.set(-.055,.19+.324*sin(a),wing*(.11+.324*cos(a)));obj.updateMatrix()}
   m.setMatrixAt(i,matrix.multiplyMatrices(dummy.matrix,obj.matrix))
  }
 })
 for(let {m} of parts)m.instanceMatrix.needsUpdate=true
})
let angle=.39,elev=.31,time=0,run=true,down=false,prev=0
R.domElement.onpointerdown=e=>{down=true;e.target.setPointerCapture(e.pointerId)}
R.domElement.onpointerup=()=>down=false
R.domElement.onpointermove=e=>{if(down){angle-=e.movementX*.008;elev=Math.max(.07,Math.min(1.5,elev+e.movementY*.007))}}
view.onclick=()=>{let high=elev<.8;elev=high?1.13:.31;angle=high?.94:.49;view.textContent=high?'Chase':'Overhead'}
pause.onclick=()=>{run=!run;pause.textContent=run?'Pause':'Play'}
const court=new T.Scene(),queen=group(court,0,0,0),crown=group(queen,0,1,0),gold=0xffba18
court.background=new T.Color(0x652708)
court.add(sun.clone(),new T.HemisphereLight(0xffefcf,0xcd7037,1.5))
for(let i=-10;i<=10;i++)for(let j=-6;j<=6;j++){
 let x=i*1.04+(j%2)*.52
 for(let k of [0,1])mesh(court,new T.CylinderGeometry(.6-k*.08,.6-k*.08,.2,6),k?0xac4907:gold,x,j*.9,-3+k*.04).rotation.x=PI/2
}
oval(queen,dark,0,-.64,0,.87,1,.73)
oval(queen,gold,0,-.72,0,.9,.37,.76)
oval(queen,gold,0,.33,0,1,.86,.83)
let brows=[],wings=[]
for(let d of [-1,1]){
 let w=oval(queen,0xffefd2,d*1.04,-.14,-.3,.99,.34,.13);wings.push(w)
 oval(queen,dark,d*.39,.35,.74,.18,.24,.1);oval(queen,ivory,d*.39-.045,.42,.83,.047,.06,.02)
 brows.push(box(queen,dark,d*.39,.65,.78,.47,.095,.08))
 link(queen,dark,[d*.64,.86,0],[d*.97,1.41,0],.035,.022);oval(queen,dark,d*.97,1.41,0,.09,.09,.09)
}
oval(queen,dark,0,.01,.81,.16,.09,.04)
link(crown,0xffcf28,[0,0,0],[0,.28,0],.43,.54)
for(let i=-2;i<=2;i++)mesh(crown,cone,0xffcf28,i*.202,.39,0,.146,.42,.15)
oval(crown,0xdc1841,0,.17,.5,.1,.13,.06)
box(court,0x78340e,0,-1.73,1,8,.6,1.7)
link(court,dark,[1,-1.44,1],[1,-1.28,1],.67,.62)
let alarm=oval(court,0xff1720,1,-1.2,1,.54,.28,.54),fist=oval(queen,dark,1,0,1,.33,.34,.34),orb=oval(court,0xffffff,0,0,0,.28,.28,.28)
function royal(u){
 let bonk=beat(u,.53,1.19),mad=beat(u,.91,1.38),slam=beat(u,1.8,1.97)
 orb.position.set(-5+9*u,1.38-9*Math.max(0,u-.53)**2,.38)
 crown.position.set(3*bonk,1+sin(PI*bonk)*1.38-3*bonk,0);crown.rotation.z=-6*bonk
 queen.rotation.z=-.28*sin(PI*bonk)
 wings.forEach((w,i)=>{w.rotation.z=(i?1:-1)*(.53+.23*sin(33*u));brows[i].rotation.z=(i?1:-1)*(.64*mad-.2)})
 fist.position.y=-.68+1.3*mad-1.58*slam
 alarm.scale.y=.28-.18*slam
 court.background.setHex(0x652708);alarm.material.emissive.setHex(slam&&sin(u*21)>0?0xff4433:0)
 C.position.set(0,.55,Math.max(7.5-mad,6/C.aspect));C.lookAt(0,0,0)
 hint.textContent=u<.56?'INSIDE THE HIVE':u<1.85?'WHO HIT MY HOUSE?!':'SEND EVERYONE!'
 blast.hidden=true;R.render(court,C)
}
let cheek=group(rider,-.219,1.392,.414)
oval(cheek,0xfb8a72,0,0,0,.18,.15,.16)
for(let i=0;i<7;i++)oval(cheek,0xd42d26,.13*cos(i*2.7),.084*sin(i*2.7),.107,.036,.037,.035)
let marks=Array.from({length:5},(_,i)=>oval(rider,0xc82d27,-.29+.11*i,1.21-.03*i,.497,.036,.036,.036))
function render(real){
 real%=17
 if(real>=1.8&&real<4.8)return royal(real-1.8)
 let t=real>=4.8?real-3:real

 if(t<p){for(let n of nests)Object.assign(n,{at:Infinity,owner:null,reason:null});won=false;p=0;start=-1}
 for(let v=p;v<t;v+=.025)check(v);check(t);p=t
 for(let fn of tick)fn(t)

 let pull=won?0:beat(t,8.65,9.6),foot=won?0:beat(t,9.42,10.1),swell=won?0:beat(t,10.55,12.9)
 cart.rotation.z=0;cart.position.x=-8*foot
 driver.position.set(-.32+8*foot+1.32*pull,1.04+1.53*sin(PI*pull)+foot*(.05+.115*Math.abs(sin(t*13))),.25+1.45*beat(pull,0,.4))
 driver.rotation.z=-.23*pull
 limbs.forEach((m,i)=>m.rotation.z=foot*(-1.23+.77*sin(t*13+i*PI)))
 cheek.scale.setScalar(swell);marks.forEach((m,i)=>m.visible=swell>i*.16)
 blast.hidden=won||t<7.18||t>=8.68
 hint.textContent=won?'SWARM DISPERSED':t<nests[0].at?'FORE!':t<nests[1].at?'HIVE HIT • TRACKING YOU':t<nests[2].at?'TOO CLOSE • SECOND HIVE':t<7.18?'THREE SWARMS MERGING':t<8.68?'BLAST NOW': t<9.65?'HANG ON!':t<11?'RUN!':'−1 ♥  •  ALLERGIC REACTION'
 let a=beat(t,1.85,3.36),near=beat(t,4.7,7.45),r=Math.max(25-11*a-5*near,(30-12*a-6*near)/C.aspect),x=7-7.64*a,y=2.48-.59*near,z=-3+3*a
 r*=1-.53*foot;x+=1.5*foot;z+=1.5*foot;y-=.4*foot
 C.position.set(x+r*sin(angle)*cos(elev),y+r*sin(elev),z+r*cos(angle)*cos(elev));C.lookAt(x,y,z);R.render(S,C)}
const full=new Audio("audio/Queen-13890.mp3"),escapeTrack=new Audio("audio/Queen-286927.mp3")
let track=full,enabled=false
function sync(){if(enabled&&run){track.currentTime=time;track.play()}else track.pause()}
sound.onclick=()=>{enabled=!enabled;sound.textContent=enabled?'Mute':'Sound off';sync()}
pause.addEventListener('click',sync)
function loop(now){
 if(run)time+=Math.min(.06,(now-prev)/1000)
 if(time>=(17)){time=0;won=false}
 if(track!==(won?escapeTrack:full)){track.pause();track=won?escapeTrack:full;sync()}
 if(enabled&&run&&(track.ended||Math.abs(track.currentTime-time)>.28))sync()
 prev=now;render(time);requestAnimationFrame(loop)
}loop(0)
;return {tick:typeof tick!=="undefined"?tick:[],render:typeof render==="function"?render:null,N:{ball:typeof ball!=="undefined"?ball:null,cart:typeof cart!=="undefined"?cart:null,driver:typeof driver!=="undefined"?driver:null,hat:typeof hat!=="undefined"?hat:null,m:typeof m!=="undefined"?m:null,row:typeof row!=="undefined"?row:null,tree:typeof tree!=="undefined"?tree:null}}};
MK3.Rider=function(T,root,ST){"use strict";const S=root,V=T.Vector3,{sin,cos,PI}=Math,C=new T.PerspectiveCamera(39,1.6,.1,170),R=ST.R,sun=new T.DirectionalLight(0xffffff,1),document=ST.doc,Audio=ST.Audio,addEventListener=ST.nop,requestAnimationFrame=ST.nop,setTimeout=ST.nop,setInterval=ST.nop,blast=ST.el,view=ST.el,pause=ST.el,sound=ST.el;S.background=new T.Color(0x91d2ff);S.fog=new T.Fog(0xc4e5ef,28,87);let onresize,onkeydown,onkeyup,onpointerdown,onpointerup,onpointermove,onblur,onfocus;
const mats={},sphere=new T.SphereGeometry(1,16,12),cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,9)
function at(p,m,x,y,z){m.position.set(x,y,z);p.add(m);return m}
function group(p,...a){return at(p,new T.Group,...a)}
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){let m=at(p,new T.Mesh(g,mats[c]??=new T.MeshLambertMaterial({color:c,side:T.DoubleSide})),x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;return m}
const oval=(p,c,...a)=>mesh(p,sphere,c,...a),box=(p,c,...a)=>mesh(p,cube,c,...a)
function link(p,c,a,b,r,s){let u=new V(...a),v=new V(...b),m=mesh(p,new T.CylinderGeometry(s,r,u.distanceTo(v),10),c,...u.clone().lerp(v,.5).toArray());m.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return m}
function form(p,c,rows){let pts=[],idx=[],n=16
rows.forEach(([x,y,h,w],i)=>{for(let j=0;j<n;j++){let t=j*2*PI/n,k=i*n+j,l=i*n+(j+1)%n;pts.push(x,y+h*cos(t),w*sin(t));if(i)idx.push(k-n,l-n,k,k,l-n,l)}})
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,c,0,0,0)}
let tick=[],dark=0x242624,ivory=0xffedc7
function beat(t,a,b){
 let u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
let cart=group(S,6,0,1.4),roof=group(cart,0,0,0),driver=group(S,0,0,0),rider=group(driver,.32,-1.04,-.25),blue=0x1969cf
box(cart,blue,0,.46,0,2.24,.32,1.22);box(cart,blue,.82,.73,0,.6,.32,1.2);box(cart,ivory,-.32,.72,0,.9,.19,1.06);box(cart,ivory,-.68,1,0,.15,.57,1.04)
for(let i of [-1,1])for(let j of [-1,1]){
link(roof,dark,[i*.77,.6,j*.54],[i*.84,1.9,j*.54],.035,.035)
link(cart,dark,[i*.76,.3,j*.51],[i*.76,.3,j*.72],.295,.295)
link(cart,ivory,[i*.76,.3,j*.72],[i*.76,.3,j*.73],.14,.14)}
box(roof,0xfffdf0,0,1.91,0,2.12,.112,1.4)
oval(rider,0xf6f3df,-.32,1.04,.25,.245,.36,.236);oval(rider,0xe6ad81,-.24,1.47,.25,.243,.251,.235);oval(rider,blue,-.24,1.62,.25,.265,.14,.25);oval(rider,blue,-.04,1.59,.25,.24,.034,.24)
link(rider,0xe6ad81,[-.3,1.19,.43],[.22,1.06,.41],.085,.064)
box(S,0x4a983e,0,-.17,0,200,.3,200)
box(S,0xe5d7ae,0,0,-16,200,.03,2.4)
let seed=76,rand=()=>((seed=seed*16807%2147483647)/2147483647)
for(let i=0;i<20;i++){
let row=group(S,0,0,0);box(row,i%2?0x86cc51:0x77be47,0,0,-2,6.01,.03,22)
for(let s of [-1,1]){
let tree=group(row,rand()*4,0,s*(32+rand()*7));tree.scale.setScalar(.7+rand()*.68)
link(tree,0x76563c,[0,0,0],[0,6,0],.24,.1)
for(let j=0;j<6;j++){let a=j*2.4;oval(tree,[0x28633e,0x347e42,0x448c3d,0x528f39,0x569e44,0x65a543][j],cos(a)*1.2,4.5+j*.48,sin(a)*1.2,1.87,1.34,1.75)}
oval(row,0x316b3d,0,1,s*32,6,4+rand()*4,5)}
tick.push(t=>row.position.x=(i*6+120-distance(t)%120)%120-60)}
let limbs=[]
for(let side of [-1,1]){
 let leg=group(rider,-.26,.86,.25+.11*side)
 link(leg,0x20304f,[0,0,0],[.39,0,0],.11,.1)
 link(leg,0x20304f,[.39,0,0],[.43,-.32,0],.1,.085)
 oval(leg,ivory,.49,-.32,0,.15,.08,.09)
 limbs.push(leg)
}
link(rider,0xe6ad81,[-.3,1.19,.07],[.22,1.06,.09],.085,.064)
oval(rider,dark,-.064,1.48,.39,.035,.044,.023)
cart.add(driver);driver.position.set(-.18,1.04,0)
let angle=.27,elev=.31,time=0,run=true,down=false,prev=0
R.domElement.onpointerdown=e=>{down=true;e.target.setPointerCapture(e.pointerId)}
R.domElement.onpointerup=()=>down=false
R.domElement.onpointermove=e=>{if(down){angle-=e.movementX*.008;elev=Math.max(.07,Math.min(1.5,elev+e.movementY*.007))}}
view.onclick=()=>{let high=elev<.8;elev=high?1.13:.31;angle=high?.94:.49;view.textContent=high?'Chase':'Overhead'}
pause.onclick=()=>{run=!run;pause.textContent=run?'Pause':'Play'}
blast.onclick=dodge;onkeydown=e=>{if(e.code==='Space'){e.preventDefault();dodge()}}
let note=document.createElement('div');note.style='position:absolute;right:4%;top:19%;background:#111b2dee;color:white;padding:7px 13px;border-radius:14px;font-size:12px';document.body.append(note)
function distance(t){return t*10}
let p=0,won=false,shots=[3.4,7.34],dodges=[0,0]
function dodge(){if(run)shots.forEach((s,i)=>{if(p>=s&&p<s+.84&&!dodges[i])dodges[i]=p})}
S.background.set(0x523b72);S.fog.color.set(0x675784);S.fog.near=13;S.fog.far=46;S.children[0].intensity=.72;sun.intensity=1.04;sun.color.set(0xffc2ac)
let fire=0xff6916,coat=0x202031,black=0x100e19,wine=0x921835
function glow(o,c=fire){o.material=new T.MeshBasicMaterial({color:c,fog:false});return o}
glow(oval(S,fire,-12,8,-35,4,4,4),0xffce89)
let horse=group(S,0,0,0),body=group(horse,0,1.56,0),neck=group(body,.79,.19,0)
oval(body,coat,0,0,0,1.37,.58,.49)
oval(body,coat,-.92,0,0,.61,.62,.54)
oval(body,coat,.87,.04,0,.57,.65,.51)
link(neck,coat,[0,0,0],[.54,1.13,0],.52,.28)
link(neck,coat,[.54,1.09,0],[1.18,.68,0],.328,.192)
oval(neck,black,1.16,.68,0,.21,.2,.205)
for(let j=0;j<9;j++){
 let x=.48-.069*j,y=1.28-.12*j
 link(neck,black,[x,y,0],[x-.56,y-.18,0],.18,.018)}
let tail=group(body,-1.34,.21,0)
for(let j=0;j<6;j++)link(tail,black,[0,0,0],[-1.05-j*.1,-.73+.096*j,.16*sin(j)],.16,.018)
for(let d of [-1,1]){
 mesh(neck,cone,black,.49,1.47,d*.18,.106,.39,.095).rotation.z=.24
 glow(oval(neck,fire,.76,1.09,d*.267,.099,.044,.036))
 link(neck,wine,[.96,.57,d*.184],[1.22,.91,d*.18],.041,.038)
 link(body,black,[.31,1,d*.26],[1.89,.88,d*.22],.018,.018)
 for(let f of [-1,1]){
 let hip=group(body,f*.91,-.06,d*.29),knee=group(hip,0,-.72,0)
 link(hip,coat,[0,0,0],[0,-.72,0],.206,.102)
 link(knee,coat,[0,0,0],[0,-.64,0],.109,.069)
 oval(knee,black,.046,-.68,0,.155,.12,.114)
 glow(oval(knee,fire,.046,-.765,0,.146,.045,.113))
 tick.push(t=>{let q=t*10+f*1.2+d*.58;hip.rotation.z=.77*sin(q);knee.rotation.z=-f*1.14*Math.max(0,cos(q))})}}
let man=group(body,-.17,.58,0),club=group(man,0,.97,.53)
oval(man,wine,0,.51,0,.41,.69,.48)
mesh(man,new T.CylinderGeometry(.51,.31,.81,14),coat,0,.6,0)
mesh(man,new T.CylinderGeometry(.38,.28,.27,14),wine,0,1.12,0)
glow(oval(man,fire,0,1.26,0,.32,.045,.32))
at(man,new T.PointLight(fire,3,3),0,1.52,0)
for(let d of [-1,1]){
 link(man,coat,[0,.13,d*.29],[.38,-.21,d*.55],.19,.16)
 link(man,black,[.38,-.21,d*.55],[.18,-.81,d*.6],.165,.11)
 oval(man,black,.27,-.82,d*.6,.24,.11,.134)}
link(man,coat,[0,.94,-.39],[.58,.57,-.42],.18,.12)
link(club,coat,[0,0,0],[.08,-.72,0],.184,.107)
oval(club,ivory,.08,-.73,0,.136,.139,.13)
link(club,0xc3d5e1,[.08,-.72,0],[.23,-2.28,0],.04,.026)
glow(box(club,fire,.33,-2.28,0,.42,.13,.23))
for(let j=0;j<8;j++){
 let sash=group(man,-.22,.98,j*.103-.36)
 link(sash,wine,[0,0,0],[-1.6-rand()*.68,-.43,0],.135,.025)
 tick.push(t=>sash.rotation.z=.15*sin(t*9+j*.7))}
for(let j=0;j<26;j++){
 let m=glow(oval(man,fire,0,0,0,.05,.115,.046),j%3?fire:0xffce45)
 tick.push(t=>{let q=(t*1.63+j/26)%1;m.position.set(.19*cos(j*4)-q*q*.78,1.28+q*.82,.19*sin(j*4));m.scale.setScalar(.097*(1-q))})}
let ball=glow(oval(S,fire,0,0,0,.19,.19,.19),0xfff19d),flare=at(S,new T.PointLight(fire,12,4),0,0,0)
let target=glow(mesh(S,new T.TorusGeometry(1.45,.044,6,50),fire,0,.08,0))
target.rotation.x=PI/2
function path(u,z){return new V(-4.96+7.96*u,1.18+7*u*(1-u)-.92*u,z*u+.64*(1-u))}
for(let j=0;j<62;j++){
 let m=glow(oval(S,fire,0,0,0),[fire,0xffba36,0xf8320a][j%3]),a=rand()*6.28,v=rand()*5
 tick.push((t,q,z)=>{let h=q-1.24
 m.visible=q>0&&h<.94
 if(h<0){let u=Math.max(0,q/1.24-j*.006);m.position.copy(path(u,z));m.position.y+=.077*sin(j);m.scale.setScalar(.155*(1-j/62))}
 else{m.position.set(3+h*v*cos(a),.3+h*(9-v-8*h),z+h*v*sin(a));m.scale.setScalar(.39*(1-h))}})}
for(let o of [horse,cart])oval(o,0x39452c,0,.038,0,1.56,.017,.69)
function render(t){
 t%=11;if(t<p)dodges=[0,0];p=t
 let i=t<6?0:1,q=t-shots[i],z=i&&dodges[0]?3.9:0,d=dodges[i],side=i?-1:1
 let phase=t*10,launch=beat(q,1.24,2.54),flip=d?0:launch
 horse.position.set(-5.3-7*(1-beat(t,0,2.42))+9*beat(t,9,11),0,0);horse.scale.setScalar(1.32)
 body.position.y=1.56+.112*sin(phase);neck.rotation.z=.1*sin(phase);tail.rotation.z=.22*cos(phase);man.rotation.z=-.16+.06*sin(phase)
 club.rotation.z=-2.48*beat(q,-1.09,-.28)+4.32*beat(q,-.28,.27)-1.84*beat(q,.41,1.52)
 let drift=d?beat(t,d,d+.4):0
 cart.position.set(3,.045+3.66*sin(PI*flip),z+3.9*side*drift);cart.rotation.set(2*PI*flip,-.64*side*sin(PI*drift),.34*sin(PI*flip))
 ball.visible=q>=0&&q<1.24;ball.position.copy(path(Math.min(1,Math.max(0,q/1.24)),z));flare.position.copy(ball.position);flare.intensity=q<0?0:q<1.24?8:46*(1-beat(q,1.24,1.96))
 target.position.set(3,.08,z);target.visible=q>-.83&&q<1.24;target.scale.setScalar(1.12-.41*beat(q,0,1.24))
 for(let fn of tick)fn(t,q,z)
 won=dodges.every(Boolean)
 blast.hidden=q<0||q>=.84||!!d;blast.textContent='DODGE'
 note.textContent=q<-.87?'THE HEADLESS GOLFER':q<0?'WAIT FOR THE SWING':q<1.24?(d?'CLEAR!':'SHOT '+(i+1)+' / 2'):i&&won?'BOTH SHOTS EVADED':d?'CLEAN ESCAPE':'DIRECT HIT  −1 ♥'
 let r=Math.max(17,27/C.aspect),x=-1.72+3*beat(t,9,11)
 C.position.set(x+r*sin(angle)*cos(elev),2+r*sin(elev),r*cos(angle)*cos(elev));C.lookAt(x,2.24,0);R.render(S,C)}
const full=new Audio("audio/Rider-10481.mp3"),escapeTrack=new Audio("audio/Rider-187806.mp3")
let track=full,enabled=false
function sync(){if(enabled&&run){track.currentTime=time;track.play()}else track.pause()}
sound.onclick=()=>{enabled=!enabled;sound.textContent=enabled?'Mute':'Sound off';sync()}
pause.addEventListener('click',sync)
function loop(now){
 if(run)time+=Math.min(.06,(now-prev)/1000)
 if(time>=(11)){time=0;won=false}
 if(track!==(won?escapeTrack:full)){track.pause();track=won?escapeTrack:full;sync()}
 if(enabled&&run&&(track.ended||Math.abs(track.currentTime-time)>.28))sync()
 prev=now;render(time);requestAnimationFrame(loop)
}loop(0)
;return {tick:typeof tick!=="undefined"?tick:[],render:typeof render==="function"?render:null,N:{cart:typeof cart!=="undefined"?cart:null,driver:typeof driver!=="undefined"?driver:null,flare:typeof flare!=="undefined"?flare:null,horse:typeof horse!=="undefined"?horse:null,row:typeof row!=="undefined"?row:null}}};
MK3.Toll=function(T,root,ST){"use strict";const S=root,V=T.Vector3,{sin,cos,PI}=Math,C=new T.PerspectiveCamera(39,1.6,.1,170),R=ST.R,sun=new T.DirectionalLight(0xffffff,1),document=ST.doc,Audio=ST.Audio,addEventListener=ST.nop,requestAnimationFrame=ST.nop,setTimeout=ST.nop,setInterval=ST.nop,blast=ST.el,view=ST.el,pause=ST.el,sound=ST.el;S.background=new T.Color(0x91d2ff);S.fog=new T.Fog(0xc4e5ef,28,87);let onresize,onkeydown,onkeyup,onpointerdown,onpointerup,onpointermove,onblur,onfocus;
const mats={},sphere=new T.SphereGeometry(1,16,12),cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,9)
function at(p,m,x,y,z){m.position.set(x,y,z);p.add(m);return m}
function group(p,...a){return at(p,new T.Group,...a)}
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){let m=at(p,new T.Mesh(g,mats[c]??=new T.MeshLambertMaterial({color:c,side:T.DoubleSide})),x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;return m}
const oval=(p,c,...a)=>mesh(p,sphere,c,...a),box=(p,c,...a)=>mesh(p,cube,c,...a)
function link(p,c,a,b,r,s){let u=new V(...a),v=new V(...b),m=mesh(p,new T.CylinderGeometry(s,r,u.distanceTo(v),10),c,...u.clone().lerp(v,.5).toArray());m.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return m}
function form(p,c,rows){let pts=[],idx=[],n=16
rows.forEach(([x,y,h,w],i)=>{for(let j=0;j<n;j++){let t=j*2*PI/n,k=i*n+j,l=i*n+(j+1)%n;pts.push(x,y+h*cos(t),w*sin(t));if(i)idx.push(k-n,l-n,k,k,l-n,l)}})
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,c,0,0,0)}
let tick=[],dark=0x242624,ivory=0xffedc7
function beat(t,a,b){
 let u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
let cart=group(S,6,0,1.4),roof=group(cart,0,0,0),driver=group(S,0,0,0),rider=group(driver,.32,-1.04,-.25),blue=0x1969cf
box(cart,blue,0,.46,0,2.24,.32,1.22);box(cart,blue,.82,.73,0,.6,.32,1.2);box(cart,ivory,-.32,.72,0,.9,.19,1.06);box(cart,ivory,-.68,1,0,.15,.57,1.04)
for(let i of [-1,1])for(let j of [-1,1]){
link(roof,dark,[i*.77,.6,j*.54],[i*.84,1.9,j*.54],.035,.035)
link(cart,dark,[i*.76,.3,j*.51],[i*.76,.3,j*.72],.295,.295)
link(cart,ivory,[i*.76,.3,j*.72],[i*.76,.3,j*.73],.14,.14)}
box(roof,0xfffdf0,0,1.91,0,2.12,.112,1.4)
oval(rider,0xf6f3df,-.32,1.04,.25,.245,.36,.236);oval(rider,0xe6ad81,-.24,1.47,.25,.243,.251,.235);oval(rider,blue,-.24,1.62,.25,.265,.14,.25);oval(rider,blue,-.04,1.59,.25,.24,.034,.24)
link(rider,0xe6ad81,[-.3,1.19,.43],[.22,1.06,.41],.085,.064)
box(S,0x4a983e,0,-.17,0,200,.3,200)
box(S,0xe5d7ae,0,0,-16,200,.03,2.4)
let seed=76,rand=()=>((seed=seed*16807%2147483647)/2147483647)
for(let i=0;i<20;i++){
let row=group(S,0,0,0);box(row,i%2?0x86cc51:0x77be47,0,0,-2,6.01,.03,22)
for(let s of [-1,1]){
let tree=group(row,rand()*4,0,s*(32+rand()*7));tree.scale.setScalar(.7+rand()*.68)
link(tree,0x76563c,[0,0,0],[0,6,0],.24,.1)
for(let j=0;j<6;j++){let a=j*2.4;oval(tree,[0x28633e,0x347e42,0x448c3d,0x528f39,0x569e44,0x65a543][j],cos(a)*1.2,4.5+j*.48,sin(a)*1.2,1.87,1.34,1.75)}
oval(row,0x316b3d,0,1,s*32,6,4+rand()*4,5)}
tick.push(t=>row.position.x=(i*6+120-0%120)%120-60)}
let limbs=[]
for(let side of [-1,1]){
 let leg=group(rider,-.26,.86,.25+.11*side)
 link(leg,0x20304f,[0,0,0],[.39,0,0],.11,.1)
 link(leg,0x20304f,[.39,0,0],[.43,-.32,0],.1,.085)
 oval(leg,ivory,.49,-.32,0,.15,.08,.09)
 limbs.push(leg)
}
link(rider,0xe6ad81,[-.3,1.19,.07],[.22,1.06,.09],.085,.064)
oval(rider,dark,-.064,1.48,.39,.035,.044,.023)
cart.add(driver);driver.position.set(-.18,1.04,0)
let angle=.29,elev=.31,time=0,run=true,down=false,prev=0
R.domElement.onpointerdown=e=>{down=true;e.target.setPointerCapture(e.pointerId)}
R.domElement.onpointerup=()=>down=false
R.domElement.onpointermove=e=>{if(down){angle-=e.movementX*.008;elev=Math.max(.07,Math.min(1.5,elev+e.movementY*.007))}}
view.onclick=()=>{let high=elev<.8;elev=high?1.13:.31;angle=high?.94:.49;view.textContent=high?'Chase':'Overhead'}
pause.onclick=()=>{run=!run;pause.textContent=run?'Pause':'Play'}
const ink=0x101226,cloth=0x27253d,bone=0xe8dec8,cyan=0x69ffdb
let ghost=group(S,0,0,0),mask=group(ghost,0,3.63,.25),hand=group(ghost,1,2.4,.53)
function neon(m,c=cyan){m.material=new T.MeshBasicMaterial({color:c});return m}
function ring(p,r,c){let m=neon(mesh(p,new T.TorusGeometry(r,.027,6,56),c,0,.066,0),c);m.rotation.x=PI/2;return m}
let halo=ring(mask,.97,0x95a4ee);halo.position.z=-.39;halo.rotation.x=0
mesh(ghost,new T.CylinderGeometry(.58,1.05,2.73,16),ink,0,1.7,0)
for(let i=0;i<17;i++){
 let a=i*6.283/17
 let strip=mesh(ghost,new T.CylinderGeometry(.14,.23,2.7+rand()*.45,6),i%2?cloth:ink,.78*sin(a),1.71,.78*cos(a))
 strip.rotation.z=.15*sin(a);strip.rotation.x=-.15*cos(a)
 tick.push(t=>strip.rotation.x=-.15*cos(a)+.09*sin(t*4+i))}
oval(mask,ink,0,.06,0,.86,1,.75)
oval(mask,0x040712,0,0,.38,.68,.81,.56)
oval(mask,bone,0,.01,.72,.48,.54,.37)
box(mask,bone,0,-.41,.88,.51,.26,.25)
for(let d of [-1,1]){
 oval(mask,ink,d*.19,.014,1.035,.167,.15,.089).rotation.z=.26*d
 neon(oval(mask,cyan,d*.19,0,1.12,.045,.061,.024))
 link(ghost,cloth,[d*.49,2.74,0],[d*1.06,2.19,.46],.34,.53)
 oval(ghost,bone,d*1.05,2.35,.68,.19,.24,.19)
 for(let j=0;j<3;j++)box(mask,ink,d*(.044+j*.078),-.46,1.01,.014,.15,.022)}
oval(mask,ink,0,-.22,1.053,.063,.085,.04)
link(hand,0x685045,[0,-2,.19],[0,2.7,.19],.069,.049)
let blade=new T.Shape();blade.moveTo(.34,2.65);blade.bezierCurveTo(-1,3.12,-2.76,2.84,-3.62,1.26);blade.quadraticCurveTo(-2,2.56,.34,2.26);blade.closePath()
mesh(hand,new T.ExtrudeGeometry(blade,{depth:.075,bevelEnabled:false}),0xcadce7,0,0,.18)
neon(mesh(hand,new T.TubeGeometry(new T.QuadraticBezierCurve3(new V(-3.62,1.26,.26),new V(-2,2.56,.26),new V(.34,2.26,.26)),30,.027,6),cyan,0,0,0))
let lamp=at(ghost,new T.PointLight(cyan,9,6),0,3,1.8)
let shade=driver.clone();S.add(shade);shade.traverse(m=>{if(m.isMesh){neon(m);m.material.transparent=true;m.material.opacity=.55}})
let mark=ring(S,1.72,0xff495c),gate=ring(S,1.6,cyan)
for(let i=0;i<80;i++){
 let a=rand()*6.28,b=rand(),m=neon(oval(ghost,cyan,0,0,0,.018,.05,.018))
 tick.push(t=>{let v=(t*.47+b)%1;m.position.set(1.45*cos(a+t),v*3,1.45*sin(a+t))})}
let label=document.createElement('div');document.body.append(label);label.style='position:absolute;bottom:19%;left:33%;transform:translateX(-50%);white-space:nowrap;background:#101226ed;color:#acfde9;padding:8px 14px;border-radius:16px'
let p=0,dodge=-1,won=false
function dash(){if(run&&p>=4.92&&p<5.74&&!won){dodge=p;won=true}}
blast.onclick=dash;onkeydown=e=>{if(e.code==='Space'){e.preventDefault();dash()}}
function render(t){
 t%=11;if(t<p)won=false;p=t
 for(let fn of tick)fn(t)
 let night=beat(t,.2,3)-beat(t,8.7,10.95),chase=beat(t,1,5.93),cut=beat(t,5.76,6.14),lift=beat(t,6.12,7.92),fade=beat(t,8,9.64),j=won?beat(t,dodge,dodge+.47):0
 S.background.set(0x91d2ff).lerp(new T.Color(0x20203e),night);S.fog.color.copy(S.background);S.fog.near=28-19*night;S.fog.far=87-58*night;sun.intensity=2.1-1.82*night;S.children[0].intensity=1.85-1.24*night
 let x=-5+5*beat(t,0,4.92)
 cart.position.set(x+4.4*j,.02,0);cart.rotation.y=-.35*j
 ghost.position.set(x-.72-5*(1-chase),.26+.17*sin(4*t)-5*fade,-11+9.23*chase)
 ghost.rotation.y=.24+.44*j;ghost.scale.setScalar(beat(t,.45,1.96));mask.rotation.x=.23+.1*sin(3*t)
 hand.rotation.z=-.84*beat(t,3.9,5.4)+2.36*cut-.93*lift
 mark.position.x=x;mark.visible=t>2&&t<6.2;mark.scale.setScalar(1+.15*sin(12*t))
 gate.visible=t>4.9&&t<6.4;gate.position.x=4.4
 shade.visible=!won&&t>6.06&&t<8.1;shade.position.set(-.18-.6*lift,1.04+2.44*lift,-.81*lift);shade.scale.setScalar(1-.96*lift)
 driver.visible=won||t<6.16
 blast.hidden=won||t<4.92||t>=5.74;blast.textContent='DASH →'
 label.textContent=t<2?'♥ 1   •   LOWEST HEALTH':t<4.92?'THE BELL TOLLS FOR YOU':won?'MISSED BY A WHISKER':t<5.74?'DASH NOW':t<6.13?'TIME’S UP':'0 ♥   •   SOUL CLAIMED'
 let r=Math.max(17-1*chase+3*j,14/C.aspect),cx=x-1+2*j
 C.position.set(cx+r*sin(angle)*cos(elev),2+r*sin(elev),r*cos(angle)*cos(elev));C.lookAt(cx,2.74,-1);R.render(S,C)}
const full=new Audio("audio/Toll-9176.mp3"),escapeTrack=new Audio("audio/Toll-186501.mp3")
let track=full,enabled=false
function sync(){if(enabled&&run){track.currentTime=time;track.play()}else track.pause()}
sound.onclick=()=>{enabled=!enabled;sound.textContent=enabled?'Mute':'Sound off';sync()}
pause.addEventListener('click',sync)
function loop(now){
 if(run)time+=Math.min(.06,(now-prev)/1000)
 if(time>=(11)){time=0;won=false}
 if(track!==(won?escapeTrack:full)){track.pause();track=won?escapeTrack:full;sync()}
 if(enabled&&run&&(track.ended||Math.abs(track.currentTime-time)>.28))sync()
 prev=now;render(time);requestAnimationFrame(loop)
}loop(0)
;return {tick:typeof tick!=="undefined"?tick:[],render:typeof render==="function"?render:null,N:{cart:typeof cart!=="undefined"?cart:null,driver:typeof driver!=="undefined"?driver:null,ghost:typeof ghost!=="undefined"?ghost:null,row:typeof row!=="undefined"?row:null}}};
MK3.Tornado=function(T,root,ST){"use strict";const S=root,V=T.Vector3,{sin,cos,PI}=Math,C=new T.PerspectiveCamera(39,1.6,.1,170),R=ST.R,sun=new T.DirectionalLight(0xffffff,1),document=ST.doc,Audio=ST.Audio,addEventListener=ST.nop,requestAnimationFrame=ST.nop,setTimeout=ST.nop,setInterval=ST.nop,view=ST.el,pause=ST.el,sound=ST.el;S.background=new T.Color(0x91d2ff);S.fog=new T.Fog(0xc4e5ef,28,87);let onresize,onkeydown,onkeyup,onpointerdown,onpointerup,onpointermove,onblur,onfocus;
const mats={},sphere=new T.SphereGeometry(1,16,12),cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,9)
function at(p,m,x,y,z){m.position.set(x,y,z);p.add(m);return m}
function group(p,...a){return at(p,new T.Group,...a)}
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){let m=at(p,new T.Mesh(g,mats[c]??=new T.MeshLambertMaterial({color:c,side:T.DoubleSide})),x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;return m}
const oval=(p,c,...a)=>mesh(p,sphere,c,...a),box=(p,c,...a)=>mesh(p,cube,c,...a)
function link(p,c,a,b,r,s){let u=new V(...a),v=new V(...b),m=mesh(p,new T.CylinderGeometry(s,r,u.distanceTo(v),10),c,...u.clone().lerp(v,.5).toArray());m.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return m}
function form(p,c,rows){let pts=[],idx=[],n=16
rows.forEach(([x,y,h,w],i)=>{for(let j=0;j<n;j++){let t=j*2*PI/n,k=i*n+j,l=i*n+(j+1)%n;pts.push(x,y+h*cos(t),w*sin(t));if(i)idx.push(k-n,l-n,k,k,l-n,l)}})
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,c,0,0,0)}
let tick=[],dark=0x242624,ivory=0xffedc7
function beat(t,a,b){
 let u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
let cart=group(S,6,0,1.4),roof=group(cart,0,0,0),driver=group(S,0,0,0),rider=group(driver,.32,-1.04,-.25),blue=0x1969cf
box(cart,blue,0,.46,0,2.24,.32,1.22);box(cart,blue,.82,.73,0,.6,.32,1.2);box(cart,ivory,-.32,.72,0,.9,.19,1.06);box(cart,ivory,-.68,1,0,.15,.57,1.04)
for(let i of [-1,1])for(let j of [-1,1]){
link(roof,dark,[i*.77,.6,j*.54],[i*.84,1.9,j*.54],.035,.035)
link(cart,dark,[i*.76,.3,j*.51],[i*.76,.3,j*.72],.295,.295)
link(cart,ivory,[i*.76,.3,j*.72],[i*.76,.3,j*.73],.14,.14)}
box(roof,0xfffdf0,0,1.91,0,2.12,.112,1.4)
oval(rider,blue,-.32,1.04,.25,.245,.36,.236);oval(rider,0xe6ad81,-.24,1.47,.25,.243,.251,.235);oval(rider,blue,-.24,1.62,.25,.265,.14,.25);oval(rider,blue,-.04,1.59,.25,.24,.034,.24)
link(rider,0xe6ad81,[-.3,1.19,.43],[.22,1.06,.41],.085,.064)
box(S,0x4a983e,0,-.17,0,200,.3,200)
box(S,0xe5d7ae,0,0,-16,200,.03,2.4)
let seed=76,rand=()=>((seed=seed*16807%2147483647)/2147483647)
for(let i=0;i<20;i++){
let row=group(S,0,0,0);box(row,i%2?0x86cc51:0x77be47,0,0,-2,6.01,.03,22)
for(let s of [-1,1]){
let tree=group(row,rand()*4,0,s*(18+rand()*7));tree.scale.setScalar(.7+rand()*.68)
link(tree,0x76563c,[0,0,0],[0,6,0],.24,.1)
for(let j=0;j<6;j++){let a=j*2.4;oval(tree,[0x28633e,0x347e42,0x448c3d,0x528f39,0x569e44,0x65a543][j],cos(a)*1.2,4.5+j*.48,sin(a)*1.2,1.87,1.34,1.75)}
oval(row,0x316b3d,0,1,s*32,6,4+rand()*4,5)}
tick.push(t=>row.position.x=(i*6+120-travel(t)%120)%120-60)}
let limbs=[]
for(let side of [-1,1]){
 let leg=group(rider,-.26,.86,.25+.11*side)
 link(leg,0x20304f,[0,0,0],[.39,0,0],.11,.1)
 link(leg,0x20304f,[.39,0,0],[.43,-.32,0],.1,.085)
 oval(leg,ivory,.49,-.32,0,.15,.08,.09)
 limbs.push(leg)
}
link(rider,0xe6ad81,[-.3,1.19,.07],[.22,1.06,.09],.085,.064)
oval(rider,dark,-.064,1.48,.39,.035,.044,.023)
function travel(t){return 14*(1-Math.pow(1-Math.min(1,t%9/3.4),2))}
let storm=group(S,0,0,0),ball=oval(S,0xffffff,0,0,0,.108,.108,.108)
const path=(y,t)=>.44*sin(y*.61-t*2)-.125*y,rad=y=>.56+.15*y+.009*y*y+.32*Math.exp(-y*2)
function spiral(n,rows,color,alpha,start,len,offset,width){
 let g=new T.PlaneGeometry(1,1,n,rows),pos=g.attributes.position
 let mat=new T.MeshLambertMaterial({color,transparent:alpha<1,opacity:alpha,side:T.DoubleSide,depthWrite:alpha===1})
 let m=at(storm,new T.Mesh(g,mat),0,0,0);m.frustumCulled=false
 tick.push(t=>{
 for(let i=0;i<=rows;i++)for(let j=0;j<=n;j++){
 let u=i/rows,v=j/n,y=start+len*u,theta=offset+v*PI*2-4.6*t+.98*y
 if(width)y+=(v-.5)*width*sin(PI*u)
 let r=rad(y)*(1+.083*sin(3*theta+7*t-y*2)+.046*cos(theta*7+15*t-y*4))+(width?.06+offset*.024:0)
 pos.setXYZ(i*(n+1)+j,path(y,t)+r*cos(theta),y,r*sin(theta))}
 pos.needsUpdate=true;g.computeVertexNormals()})
}
spiral(36,74,0x485363,1,0,18,0,0)
for(let i=0;i<32;i++)spiral(1,30,i%3?0xaebcc6:0x232e42,.36,rand()*10-1,2+rand()*4,rand()*8,.12+rand()*.64)
for(let i=0;i<154;i++){
 let a=rand()*PI*2,k=rand(),w=rand(),large=i%16===0
 let m=box(storm,[0x422f23,0x486632,0x955d33,0x889c32][i%4],0,0,0,large?1.25:.06+.21*w,.038+w*.06,large?.17:.12)
 m.castShadow=large
 tick.push(t=>{let u=(t*(.29+.18*w)+k)%1,y=u*u*13,theta=a-5*t+u*2,r=rad(y)+.12+4*(1-u)**6+1.32*w
 m.position.set(path(y,t)+r*cos(theta),y+.08,r*sin(theta));m.rotation.set(t*6+a,theta,-t*4+k)})}
for(let i=0;i<20;i++){
 let m=oval(storm,0x937858,0,0,0,.7,.45,.52);m.material=m.material.clone();m.material.transparent=true;m.material.opacity=.28;m.material.depthWrite=false;m.castShadow=false
 tick.push(t=>{let f=(i*.372+t*.88)%1,a=i*2.4-5*t;m.position.set(path(0,t)+(1+f)*cos(a),f*.83,(1+f)*sin(a));m.scale.set(.95-f*.8,.57,.54)})}
let sky=S.background.clone()
tick.push(t=>{
 let p=t%9,close=beat(p,0,3),away=beat(p,6.32,9),wind=close*(1-away)
 storm.position.set(-7+6*close-14*away,0,-7+6*close-9*away)
 S.background.copy(sky).lerp(new T.Color(0x63798a),wind);sun.intensity=2.1-1.32*wind
 let lift=beat(p,2.3,5.9),turn=beat(p,2.45,6.34)*2*PI,release=beat(p,6.32,7.99)
 let a=-Math.max(0,p-2.62)*3.398+.32
 let swing=beat(p,2.1,3.14)
 let out=Math.min(1,Math.max(0,(p-6.32)/1.67))
 let h=5.62+3.6*out-9.22*out*out
 let bounce=Math.max(0,p-7.99)
 cart.position.set(3.6-1.1*swing,0,1.6)
 cart.position.lerp(new V(-1+4.2*cos(a),5.62*lift,-1+4.2*sin(a)),swing)
 if(p>=6.32)cart.position.set(2.99+2.5*out,h+.91*Math.abs(sin(bounce*9))*Math.exp(-bounce*4),.32+2.1*out)
 cart.rotation.set(.42*sin(turn)*swing*beat(p,2.85,3.35),-turn*2,-turn*beat(p,2.9,3.6)+.23*sin(p*9)*swing*beat(p,2.85,3.35)*(1-release))
 let sep=beat(p,3,3.82)
 driver.position.copy(cart.localToWorld(new V(-.32,1.04,.25)))
 let b=a+1.42
 if(p<6.32)driver.position.lerp(new V(-1+4.75*cos(b),1.24+lift*5.5,-1+4.75*sin(b)),sep)
 else driver.position.set(-1.76-2*out,6.74+2*out-7.96*out*out+.4*Math.abs(sin(bounce*8))*Math.exp(-bounce*4),3.69-1.9*out)
 driver.rotation.z=sep*PI*4*beat(p,3.1,7.96)
 limbs.forEach((m,i)=>m.rotation.z=sep*(-.65+.55*sin(t*14+i*PI))*(1-release)-1.12*release)
 let v=beat(p,1.15,2.6),c=-7*t
 ball.position.set(2+(storm.position.x+3.7*cos(c)-2)*v,.14+v*(1.9+sin(4*t)),2+v*(storm.position.z+3.7*sin(c)-2))
})
let angle=.39,elev=.31,time=0,run=true,down=false,prev=0
R.domElement.onpointerdown=e=>{down=true;e.target.setPointerCapture(e.pointerId)}
R.domElement.onpointerup=()=>down=false
R.domElement.onpointermove=e=>{if(down){angle-=e.movementX*.008;elev=Math.max(.07,Math.min(1.5,elev+e.movementY*.007))}}
view.onclick=()=>{let high=elev<.8;elev=high?1.13:.31;angle=high?.94:.49;view.textContent=high?'Chase':'Overhead'}
pause.onclick=()=>{run=!run;pause.textContent=run?'Pause':'Play'}
function render(t){for(let fn of tick)fn(t);let b=beat(t%9,1,4)-beat(t%9,6.75,8.7),r=Math.max(16,20/C.aspect)+4*b+8*Math.max(0,elev-.31),y=2.3+1.75*b;C.position.set(r*sin(angle)*cos(elev),y+r*sin(elev),r*cos(angle)*cos(elev));C.lookAt(0,y,0);R.render(S,C)}
const audio=new Audio("audio/Tornado-8528.mp3")
audio.loop=true
let enabled=false
function sync(){if(enabled&&run){audio.currentTime=time%9;audio.play()}else audio.pause()}
sound.onclick=()=>{enabled=!enabled;sound.textContent=enabled?'Mute':'Sound off';sync()}
pause.addEventListener('click',sync)
function loop(now){if(enabled&&run&&!audio.paused)time=audio.currentTime-Math.min(.05,(now-prev)/1000);if(run)time+=Math.min(.05,(now-prev)/1000);prev=now;render(time);requestAnimationFrame(loop)}loop(0)

;return {tick:typeof tick!=="undefined"?tick:[],render:typeof render==="function"?render:null,N:{ball:typeof ball!=="undefined"?ball:null,cart:typeof cart!=="undefined"?cart:null,driver:typeof driver!=="undefined"?driver:null,row:typeof row!=="undefined"?row:null,storm:typeof storm!=="undefined"?storm:null}}};
MK3.Tsunami=function(T,root,ST){"use strict";const S=root,V=T.Vector3,{sin,cos,PI}=Math,C=new T.PerspectiveCamera(39,1.6,.1,170),R=ST.R,sun=new T.DirectionalLight(0xffffff,1),document=ST.doc,Audio=ST.Audio,addEventListener=ST.nop,requestAnimationFrame=ST.nop,setTimeout=ST.nop,setInterval=ST.nop,view=ST.el,pause=ST.el,sound=ST.el;S.background=new T.Color(0x91d2ff);S.fog=new T.Fog(0xc4e5ef,28,87);let onresize,onkeydown,onkeyup,onpointerdown,onpointerup,onpointermove,onblur,onfocus;
const mats={},sphere=new T.SphereGeometry(1,16,12),cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,9)
function at(p,m,x,y,z){m.position.set(x,y,z);p.add(m);return m}
function group(p,...a){return at(p,new T.Group,...a)}
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){let m=at(p,new T.Mesh(g,mats[c]??=new T.MeshLambertMaterial({color:c,side:T.DoubleSide})),x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;return m}
const oval=(p,c,...a)=>mesh(p,sphere,c,...a),box=(p,c,...a)=>mesh(p,cube,c,...a)
function link(p,c,a,b,r,s){let u=new V(...a),v=new V(...b),m=mesh(p,new T.CylinderGeometry(s,r,u.distanceTo(v),10),c,...u.clone().lerp(v,.5).toArray());m.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return m}
function form(p,c,rows){let pts=[],idx=[],n=16
rows.forEach(([x,y,h,w],i)=>{for(let j=0;j<n;j++){let t=j*2*PI/n,k=i*n+j,l=i*n+(j+1)%n;pts.push(x,y+h*cos(t),w*sin(t));if(i)idx.push(k-n,l-n,k,k,l-n,l)}})
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,c,0,0,0)}
let tick=[],dark=0x242624,ivory=0xffedc7
function beat(t,a,b){
 let u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
let cart=group(S,6,0,1.4),roof=group(cart,0,0,0),driver=group(S,0,0,0),rider=group(driver,.32,-1.04,-.25),blue=0x1969cf
box(cart,blue,0,.46,0,2.24,.32,1.22);box(cart,blue,.82,.73,0,.6,.32,1.2);box(cart,ivory,-.32,.72,0,.9,.19,1.06);box(cart,ivory,-.68,1,0,.15,.57,1.04)
for(let i of [-1,1])for(let j of [-1,1]){
link(roof,dark,[i*.77,.6,j*.54],[i*.84,1.9,j*.54],.035,.035)
link(cart,dark,[i*.76,.3,j*.51],[i*.76,.3,j*.72],.295,.295)
link(cart,ivory,[i*.76,.3,j*.72],[i*.76,.3,j*.73],.14,.14)}
box(roof,0xfffdf0,0,1.91,0,2.12,.112,1.4)
oval(rider,blue,-.32,1.04,.25,.245,.36,.236);oval(rider,0xe6ad81,-.24,1.47,.25,.243,.251,.235);oval(rider,blue,-.24,1.62,.25,.265,.14,.25);oval(rider,blue,-.04,1.59,.25,.24,.034,.24)
link(rider,0xe6ad81,[-.3,1.19,.43],[.22,1.06,.41],.085,.064)
box(S,0x4a983e,0,-.17,0,200,.3,200)
box(S,0xe5d7ae,0,0,-16,200,.03,2.4)
let seed=76,rand=()=>((seed=seed*16807%2147483647)/2147483647)
for(let i=0;i<20;i++){
let row=group(S,0,0,0);box(row,i%2?0x86cc51:0x77be47,0,0,-2,6.01,.03,22)
for(let s of [-1,1]){
let tree=group(row,rand()*4,0,s*(18+rand()*7));tree.scale.setScalar(.7+rand()*.68)
link(tree,0x76563c,[0,0,0],[0,6,0],.24,.1)
for(let j=0;j<6;j++){let a=j*2.4;oval(tree,[0x28633e,0x347e42,0x448c3d,0x528f39,0x569e44,0x65a543][j],cos(a)*1.2,4.5+j*.48,sin(a)*1.2,1.87,1.34,1.75)}
oval(row,0x316b3d,0,1,s*32,6,4+rand()*4,5)}
tick.push(t=>row.position.x=(i*6+120-travel(t)%120)%120-60)}
let limbs=[]
for(let side of [-1,1]){
 let leg=group(rider,-.26,.86,.25+.11*side)
 link(leg,0x20304f,[0,0,0],[.39,0,0],.11,.1)
 link(leg,0x20304f,[.39,0,0],[.43,-.32,0],.1,.085)
 oval(leg,ivory,.49,-.32,0,.15,.08,.09)
 limbs.push(leg)
}
link(rider,0xe6ad81,[-.3,1.19,.07],[.22,1.06,.09],.085,.064)
oval(rider,dark,-.064,1.48,.39,.035,.044,.023)
function travel(t){return 4*beat(t%9,0,4)}
const white=0xedffff,ball=oval(S,white,0,0,0,.12,.12,.12)
const front=t=>-4-6*beat(t,0,1.45)+24*beat(t,1.53,7.04)-20*beat(t,7.05,9)
const swell=t=>beat(t,1.18,3.4)-beat(t,4.18,5.74)
function ripple(z,t){return .32*sin(1.4*z+2*t)+.17*cos(3.1*z-t*3)+.08*sin(6*z+5*t)}
const sections=[[-80,0,0x286da0],[-14,.16,0x236f9e],[-8,.37,0x338dae],[-5,.73,0x59bdd3],[-3.4,.94,0x65cfdd],[-2.3,1,0xeaffff],[-1.4,.97,white],[-.89,.88,0xa3f2f2],[-.7,.74,0x48d1db],[-1.15,.83,0x24aaca],[-1.85,.84,0x177fae],[-2.24,.72,0x10568c],[-2.34,.5,0x136ca5],[-2.08,.32,0x198abe],[-1.48,.19,0x35b9d0],[-.38,.09,0x90ecf0],[.25,.04,white],[1,0,0xe6ffff],[1.17,0,0x93ebef]]
let water=new T.PlaneGeometry(1,1,128,sections.length-1),pos=water.attributes.position,colors=[]
for(let [x,h,c] of sections)for(let j=0;j<=128;j++)colors.push(...new T.Color(c).multiplyScalar(.94+.06*sin(j*1.7)).toArray())
water.setAttribute('color',new T.Float32BufferAttribute(colors,3))
let wave=new T.Mesh(water,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));wave.frustumCulled=false;S.add(wave)
function level(p){return .1+1.04*(beat(p,3.5,5.32)-beat(p,6.26,8.5))}
tick.push(t=>{
let p=t%9,k=swell(p),f=front(p)
for(let j=0;j<=128;j++){
 let z=(j-64)*.39,r=ripple(z,p)
 sections.forEach(([x,h],i)=>{
 let d=(i>15?1.4:.5)*r
 let y=level(p)+k*h*(6.55+r)+.054*sin(2*p+x+z)*cos(z*2+x)
 if(i>14)y*=([.88,.73,.43,0][i-15])
 pos.setXYZ(i*129+j,f+x+d,y,z)
 })}
pos.needsUpdate=true
})
const ico=new T.SphereGeometry(1,9,7)
for(let i=0;i<255;i++){
 let z=rand()*35-17.5,v=rand(),w=rand(),lip=i<115,jet=i>=170
 let m=mesh(S,ico,i%4?white:0xe2fafd,0,0,0);m.material=new T.MeshBasicMaterial({color:i%4?0xfaffff:0xc4f4ff});m.castShadow=m.receiveShadow=false
 tick.push(t=>{
 let p=t%9,k=swell(p),r=ripple(z,p),u=(p*1.37+v)%1
 let y=level(p),x=front(p)+r*.48
 if(lip){x+=-2.6+1.67*v;y+=k*(6.34+r+.24*w)}
 else if(jet){x+=-1.56+u*(1.65+w);y+=k*((6.22+r)*(1-u*u)+u*(1-u)*4)}
 else{x+=.52+v+r;y=.4*y+k*.43}
 let a=jet?.04+.122*w:.26+.39*w
 m.scale.set(a,a*(.11+.42*k),a*1.62);m.position.set(x,y,z)
 })}
// Foam streaks along the flooded fairway
for(let i=0;i<100;i++){
 let z=rand()*25-12.5,v=rand(),m=oval(S,i%2?0x81cdde:0x59aaca,0,0,0,.26+rand(),.014,.049)
 m.castShadow=false
 tick.push(t=>{let p=t%9;m.position.set(front(p)-10-(v*26-p*1.5+26)%26,level(p)+.04*sin(z+p*4),z)})}
let pole=link(S,ivory,[6,0,-3],[6,2.7,-3],.032,.032)
let flag=box(S,0xe33829,6.39,2.48,-3,.8,.47,.036)
for(let i=0;i<85;i++){
 let v=rand(),a=rand()*PI*2,m=mesh(S,ico,white,0,0,0,.08,.18,.08);m.castShadow=false
 tick.push(t=>{let p=t%9,u=(p-3.88-v*.45)/1.48;m.visible=u>=0&&u<=1
 m.position.set(1+6*u+u*cos(a)*4,level(p)+u*(1-u)*(12+14*v),1+sin(a)*u*5);m.rotation.z=3*u})}
tick.push(t=>{
 let p=t%9,h=beat(p,3.86,5.72),rise=beat(p,3.86,4.69)-beat(p,4.69,5.82),wash=beat(p,4.1,6.5)
 cart.position.set(-1+3.2*beat(p,0,4)+6.4*wash,level(p)*h+6.94*rise+.09*h*sin(p*9),1+.6*sin(p*2)+wash)
 cart.rotation.set(PI*2*h,-.25*cos(2*p)-1.17*h,.67*sin(2*PI*h))
 let loose=beat(p,4.19,4.94)
 driver.position.copy(cart.localToWorld(new V(-.32,1.04,.25))).lerp(new V(2.6+3.1*wash,level(p)+.72+6.44*(beat(p,4.02,4.97)-beat(p,4.97,6.07)),2.9+sin(p*3)),loose)
 driver.rotation.z=PI*2*beat(p,4.3,6.1)
 limbs.forEach((l,i)=>l.rotation.z=loose*(-.93+.44*sin(p*12+i*PI)))
 ball.position.set(3+9*beat(p,4,6.6),.14+level(p)*h+6*sin(PI*beat(p,4,5.83)),2.2)
 flag.rotation.z=.16*sin(14*p)
})
let angle=.39,elev=.31,time=0,run=true,down=false,prev=0
R.domElement.onpointerdown=e=>{down=true;e.target.setPointerCapture(e.pointerId)}
R.domElement.onpointerup=()=>down=false
R.domElement.onpointermove=e=>{if(down){angle-=e.movementX*.008;elev=Math.max(.07,Math.min(1.5,elev+e.movementY*.007))}}
view.onclick=()=>{let high=elev<.8;elev=high?1.13:.31;angle=high?.94:.49;view.textContent=high?'Chase':'Overhead'}
pause.onclick=()=>{run=!run;pause.textContent=run?'Pause':'Play'}
function render(t){for(let fn of tick)fn(t);let p=t%9,r=Math.max(17,27/C.aspect)+10*Math.max(0,elev-.31),x=-2+9*beat(p,2.68,6.44),y=2+2.46*(beat(p,1.3,3.3)-beat(p,5.1,6.46));C.position.set(x+r*sin(angle)*cos(elev),y+r*sin(elev),r*cos(angle)*cos(elev));C.lookAt(x,y,0);R.render(S,C)}
const audio=new Audio("audio/Tsunami-8740.mp3")
audio.loop=true
let enabled=false
function sync(){if(enabled&&run){audio.currentTime=time%9;audio.play()}else audio.pause()}
sound.onclick=()=>{enabled=!enabled;sound.textContent=enabled?'Mute':'Sound off';sync()}
pause.addEventListener('click',sync)
function loop(now){if(enabled&&run&&!audio.paused)time=audio.currentTime-Math.min(.05,(now-prev)/1000);if(run)time+=Math.min(.05,(now-prev)/1000);prev=now;render(time);requestAnimationFrame(loop)}loop(0)

;return {tick:typeof tick!=="undefined"?tick:[],render:typeof render==="function"?render:null,N:{ball:typeof ball!=="undefined"?ball:null,cart:typeof cart!=="undefined"?cart:null,driver:typeof driver!=="undefined"?driver:null,flag:typeof flag!=="undefined"?flag:null,m:typeof m!=="undefined"?m:null,pole:typeof pole!=="undefined"?pole:null,row:typeof row!=="undefined"?row:null}}};
MK3.Worm=function(T,root,ST){"use strict";const S=root,V=T.Vector3,{sin,cos,PI}=Math,C=new T.PerspectiveCamera(39,1.6,.1,170),R=ST.R,sun=new T.DirectionalLight(0xffffff,1),document=ST.doc,Audio=ST.Audio,addEventListener=ST.nop,requestAnimationFrame=ST.nop,setTimeout=ST.nop,setInterval=ST.nop,blast=ST.el,view=ST.el,pause=ST.el,sound=ST.el;S.background=new T.Color(0x91d2ff);S.fog=new T.Fog(0xc4e5ef,28,87);let onresize,onkeydown,onkeyup,onpointerdown,onpointerup,onpointermove,onblur,onfocus;
const mats={},sphere=new T.SphereGeometry(1,16,12),cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,9)
function at(p,m,x,y,z){m.position.set(x,y,z);p.add(m);return m}
function group(p,...a){return at(p,new T.Group,...a)}
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){let m=at(p,new T.Mesh(g,mats[c]??=new T.MeshLambertMaterial({color:c,side:T.DoubleSide})),x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;return m}
const oval=(p,c,...a)=>mesh(p,sphere,c,...a),box=(p,c,...a)=>mesh(p,cube,c,...a)
function link(p,c,a,b,r,s){let u=new V(...a),v=new V(...b),m=mesh(p,new T.CylinderGeometry(s,r,u.distanceTo(v),10),c,...u.clone().lerp(v,.5).toArray());m.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return m}
function form(p,c,rows){let pts=[],idx=[],n=16
rows.forEach(([x,y,h,w],i)=>{for(let j=0;j<n;j++){let t=j*2*PI/n,k=i*n+j,l=i*n+(j+1)%n;pts.push(x,y+h*cos(t),w*sin(t));if(i)idx.push(k-n,l-n,k,k,l-n,l)}})
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,c,0,0,0)}
let tick=[],dark=0x242624,ivory=0xffedc7
function beat(t,a,b){
 let u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
let cart=group(S,6,0,1.4),roof=group(cart,0,0,0),driver=group(S,0,0,0),rider=group(driver,.32,-1.04,-.25),blue=0x1969cf
box(cart,blue,0,.46,0,2.24,.32,1.22);box(cart,blue,.82,.73,0,.6,.32,1.2);box(cart,ivory,-.32,.72,0,.9,.19,1.06);box(cart,ivory,-.68,1,0,.15,.57,1.04)
for(let i of [-1,1])for(let j of [-1,1]){
link(roof,dark,[i*.77,.6,j*.54],[i*.84,1.9,j*.54],.035,.035)
link(cart,dark,[i*.76,.3,j*.51],[i*.76,.3,j*.72],.295,.295)
link(cart,ivory,[i*.76,.3,j*.72],[i*.76,.3,j*.73],.14,.14)}
box(roof,0xfffdf0,0,1.91,0,2.12,.112,1.4)
oval(rider,0xf6f3df,-.32,1.04,.25,.245,.36,.236);oval(rider,0xe6ad81,-.24,1.47,.25,.243,.251,.235);oval(rider,blue,-.24,1.62,.25,.265,.14,.25);oval(rider,blue,-.04,1.59,.25,.24,.034,.24)
link(rider,0xe6ad81,[-.3,1.19,.43],[.22,1.06,.41],.085,.064)
box(S,0x4a983e,0,-.17,0,200,.3,200)
box(S,0xe5d7ae,0,0,-16,200,.03,2.4)
let seed=76,rand=()=>((seed=seed*16807%2147483647)/2147483647)
for(let i=0;i<20;i++){
let row=group(S,0,0,0);box(row,i%2?0x86cc51:0x77be47,0,0,-2,6.01,.03,22)
for(let s of [-1,1]){
let tree=group(row,rand()*4,0,s*(32+rand()*7));tree.scale.setScalar(.7+rand()*.68)
link(tree,0x76563c,[0,0,0],[0,6,0],.24,.1)
for(let j=0;j<6;j++){let a=j*2.4;oval(tree,[0x28633e,0x347e42,0x448c3d,0x528f39,0x569e44,0x65a543][j],cos(a)*1.2,4.5+j*.48,sin(a)*1.2,1.87,1.34,1.75)}
oval(row,0x316b3d,0,1,s*32,6,4+rand()*4,5)}
tick.push(t=>row.position.x=(i*6+120-distance(t)%120)%120-60)}
let limbs=[]
for(let side of [-1,1]){
 let leg=group(rider,-.26,.86,.25+.11*side)
 link(leg,0x20304f,[0,0,0],[.39,0,0],.11,.1)
 link(leg,0x20304f,[.39,0,0],[.43,-.32,0],.1,.085)
 oval(leg,ivory,.49,-.32,0,.15,.08,.09)
 limbs.push(leg)
}
link(rider,0xe6ad81,[-.3,1.19,.07],[.22,1.06,.09],.085,.064)
oval(rider,dark,-.064,1.48,.39,.035,.044,.023)
cart.add(driver);driver.position.set(-.18,1.04,0)
let angle=.35,elev=.31,time=0,run=true,down=false,prev=0
R.domElement.onpointerdown=e=>{down=true;e.target.setPointerCapture(e.pointerId)}
R.domElement.onpointerup=()=>down=false
R.domElement.onpointermove=e=>{if(down){angle-=e.movementX*.008;elev=Math.max(.07,Math.min(1.5,elev+e.movementY*.007))}}
view.onclick=()=>{let high=elev<.8;elev=high?1.13:.31;angle=high?.94:.49;view.textContent=high?'Chase':'Overhead'}
pause.onclick=()=>{run=!run;pause.textContent=run?'Pause':'Play'}
let p=0,won=false,start=-1
function distance(t){return 7*Math.min(t,4.8)}
function dodge(){if(run&&p>=4.28&&p<5.54&&start<0){start=p;won=true}}
blast.onclick=dodge;onkeydown=e=>{if(e.code==='Space'){e.preventDefault();dodge()}}
let note=document.createElement('div');note.style='position:absolute;right:4%;top:19%;background:#111b2dee;color:white;padding:7px 13px;border-radius:14px;font-size:12px';document.body.append(note)
S.background.set(0xffcf8c);S.fog.color.set(0xe4af78);S.fog.near=34;S.fog.far=72
sun.color.set(0xffc984);sun.position.set(-12,10,6)
let mouth=group(S,0,0,0),rust=0x944a2d,rock=0x63332b,gold=0xd68945
function hoop(g,r,b,c,z){return mesh(g,new T.TorusGeometry(r,b,10,64),c,0,0,z)}
oval(mouth,0x170d17,0,0,-.7,5.11,5.11,.8)
for(let j=0;j<5;j++){
 let radius=4.52-j*.69
 hoop(mouth,radius,.41,[rust,0x7a3023,0x63251e,0x461c1b,0x30101a][j],.86-j*.19)
 let n=44-j*7
 for(let i=0;i<n;i++){
 let a=(i+j*.34)*PI*2/n,g=group(mouth,radius*cos(a),radius*sin(a),1-j*.19)
 g.rotation.z=a+PI/2
 let size=(1.04-j*.107)*(.66+rand()*.55)
 let tooth=mesh(g,cone,j<2?0xffdaa0:0xb87447,0,size*.4,.25,.128,size,.15)
 tooth.rotation.x=.56}}
for(let i=0;i<20;i++){
 let a=i*PI/10,g=group(mouth,5*cos(a),5*sin(a),0);g.rotation.z=a
 let m=oval(g,i%2?gold:0xaf5b30,0,0,.07,.66,.84,1.67)
 m.rotation.y=.31;mesh(g,cone,rock,.77,0,-.41,.54,2,.46).rotation.z=-1.22
 tick.push(t=>g.rotation.y=.15*sin(5*t+i*.63)+.53*beat(t,6.89,7.55))}
let spine=[]
for(let j=0;j<11;j++){
 let g=group(S,0,0,0)
 oval(g,rock,0,0,0,5.19,5.19,2.22)
 hoop(g,4.84,.53,j%2?rust:gold,.11)
 spine.push(g)}
let shadow=oval(S,0x553e28,0,.035,-2,1,.013,1)
let crater=oval(S,0x352023,0,.052,-6,1,.019,1)
for(let i=0;i<36;i++){
 let a=i*.73,r=rand()*3.4,m=oval(S,i%3?0xd59954:0xb3753b,0,0,0,1+rand(),.6+rand(),1.7)
 tick.push(t=>{let q=beat(t,0,4.45)
 m.position.set(-17*(1-q)+r*cos(a),-.64+.64*q+.33*sin(9*t+i),-16+10*q+sin(a)*r);m.scale.x=1+2*q})}
for(let j=0;j<190;j++){
 let a=rand()*6.28,v=rand()*7+2,h=rand()*14+3,m=box(S,[0xd79651,0xffc776,0x906337,0x7b712b][j%4],0,0,0,.14,.27,.2)
 tick.push(t=>{let u=t-(j%2?4.12:7.32)-j%21*.037
 m.position.set((4+v*u)*cos(a),u*(h-9*u),(4+v*u)*sin(a)-(j%2?6:0));m.visible=u>0&&m.position.y>0;m.rotation.set(a,u*8,u*4)})}
for(let j=0;j<34;j++){
 let a=j*2.4,m=oval(S,0xf2c384,0,0,0)
 m.material=new T.MeshBasicMaterial({color:0xe8b673,transparent:true,depthWrite:false})
 tick.push(t=>{let u=t-(j%2?4:7.18)-j%7*.09
 m.visible=u>0&&u<3;m.material.opacity=.23*(1-u/3)
 m.position.set(cos(a)*(4+u*3),u*1.3,sin(a)*(4+u*3)-(j%2?6:0));m.scale.setScalar(1+u*1.8)})}
let cap=group(S,0,0,0)
oval(cap,blue,0,0,0,.28,.15,.25);oval(cap,blue,.21,-.04,0,.24,.032,.23)
function render(t){
 t%=11;if(t<p){won=false;start=-1}p=t
 let rise=beat(t,3.64,5.77),strike=beat(t,6.1,7.84),down=beat(t,7.83,9.6),d=won?beat(t,start,start+1.25):0
 let y=-8+17*rise-9*strike-14*down,z=-8+10*strike
 mouth.position.set(-1.4+1.4*strike,y,z)
 mouth.rotation.set(-1.4+1.98*rise+.91*strike,.25*(1-strike),.16*t,'YXZ')
 mouth.scale.setScalar(1-.26*beat(t,7,7.61))
 spine.forEach((m,i)=>{let f=(i+1)*.195
 m.position.set(-1.4+1.4*strike-f*f,y-3.35-i*1.42-1.6*sin(f),z-3.45-5.7*sin(f))
 m.rotation.x=.87+f*.38})
 crater.scale.set(1+5*rise,.03,1+6*rise);crater.position.z=-6+6*strike
 shadow.scale.set(1+5*rise,.013,1+4*rise)
 let pull=won?0:beat(t,6.35,7.01)
 cart.position.set(11*d, .06+.12*Math.abs(sin(29*t))+4.55*pull,3*d-3.35*pull)
 cart.rotation.set(pull*1.98,-.6*sin(PI*d),pull*2+.06*sin(27*t));cart.visible=won||t<7.04
 let u=t-7;cap.visible=!won&&u>0;cap.position.set(7*beat(u,0,2),Math.max(.19,4+u*(7-5*u)),4);cap.rotation.z=7*Math.min(2,u)
 for(let fn of tick)fn(t)
 blast.hidden=won||t<4.28||t>=5.54;blast.textContent='BOOST'
 note.textContent=won?'OUT OF REACH':t<3?'TREMORS':t<4.28?'GROUND BREAKING':t<5.54?'BOOST NOW':t<7?'CAUGHT IN THE DRAFT':'−1 ♥   •   ONLY THE CAP'
 let w=beat(t,1.84,5.41)-beat(t,7.6,10.6),x=won?7*d:6.7*down-2.5*(1-rise),r=Math.max(13+17*w,(18+12*w)/C.aspect),b=1.7+4.9*w
 C.position.set(x+r*sin(angle)*cos(elev),b+r*sin(elev)+.1*sin(41*t)*w,r*cos(angle)*cos(elev));C.lookAt(x,b,-3+6*down);R.render(S,C)}
const full=new Audio("audio/Worm-9325.mp3"),escapeTrack=new Audio("audio/Worm-186650.mp3")
let track=full,enabled=false
function sync(){if(enabled&&run){track.currentTime=time;track.play()}else track.pause()}
sound.onclick=()=>{enabled=!enabled;sound.textContent=enabled?'Mute':'Sound off';sync()}
pause.addEventListener('click',sync)
function loop(now){
 if(run)time+=Math.min(.06,(now-prev)/1000)
 if(time>=(11)){time=0;won=false}
 if(track!==(won?escapeTrack:full)){track.pause();track=won?escapeTrack:full;sync()}
 if(enabled&&run&&(track.ended||Math.abs(track.currentTime-time)>.28))sync()
 prev=now;render(time);requestAnimationFrame(loop)
}loop(0)
;return {tick:typeof tick!=="undefined"?tick:[],render:typeof render==="function"?render:null,N:{cap:typeof cap!=="undefined"?cap:null,cart:typeof cart!=="undefined"?cart:null,crater:typeof crater!=="undefined"?crater:null,driver:typeof driver!=="undefined"?driver:null,g:typeof g!=="undefined"?g:null,m:typeof m!=="undefined"?m:null,mouth:typeof mouth!=="undefined"?mouth:null,row:typeof row!=="undefined"?row:null,shadow:typeof shadow!=="undefined"?shadow:null}}};
MK3.Wrath=function(T,root,ST){"use strict";const S=root,V=T.Vector3,{sin,cos,PI}=Math,C=new T.PerspectiveCamera(39,1.6,.1,170),R=ST.R,sun=new T.DirectionalLight(0xffffff,1),document=ST.doc,Audio=ST.Audio,addEventListener=ST.nop,requestAnimationFrame=ST.nop,setTimeout=ST.nop,setInterval=ST.nop,pause=ST.el,sound=ST.el,blast=ST.el,view=ST.el,hint=ST.el;S.background=new T.Color(0x91d2ff);S.fog=new T.Fog(0xc4e5ef,28,87);let onresize,onkeydown,onkeyup,onpointerdown,onpointerup,onpointermove,onblur,onfocus;
const mats={},sphere=new T.SphereGeometry(1,16,12),cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,9)
function at(p,m,x,y,z){m.position.set(x,y,z);p.add(m);return m}
function group(p,...a){return at(p,new T.Group,...a)}
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){let m=at(p,new T.Mesh(g,mats[c]??=new T.MeshLambertMaterial({color:c,side:T.DoubleSide})),x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;return m}
const oval=(p,c,...a)=>mesh(p,sphere,c,...a),box=(p,c,...a)=>mesh(p,cube,c,...a)
function link(p,c,a,b,r,s){let u=new V(...a),v=new V(...b),m=mesh(p,new T.CylinderGeometry(s,r,u.distanceTo(v),10),c,...u.clone().lerp(v,.5).toArray());m.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return m}
function form(p,c,rows){let pts=[],idx=[],n=16
rows.forEach(([x,y,h,w],i)=>{for(let j=0;j<n;j++){let t=j*2*PI/n,k=i*n+j,l=i*n+(j+1)%n;pts.push(x,y+h*cos(t),w*sin(t));if(i)idx.push(k-n,l-n,k,k,l-n,l)}})
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,c,0,0,0)}
let tick=[],dark=0x242624,ivory=0xffedc7
function beat(t,a,b){
 let u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
let cart=group(S,6,0,1.4),roof=group(cart,0,0,0),driver=group(S,0,0,0),rider=group(driver,.32,-1.04,-.25),blue=0x1969cf
box(cart,blue,0,.46,0,2.24,.32,1.22);box(cart,blue,.82,.73,0,.6,.32,1.2);box(cart,ivory,-.32,.72,0,.9,.19,1.06);box(cart,ivory,-.68,1,0,.15,.57,1.04)
for(let i of [-1,1])for(let j of [-1,1]){
link(roof,dark,[i*.77,.6,j*.54],[i*.84,1.9,j*.54],.035,.035)
link(cart,dark,[i*.76,.3,j*.51],[i*.76,.3,j*.72],.295,.295)
link(cart,ivory,[i*.76,.3,j*.72],[i*.76,.3,j*.73],.14,.14)}
box(roof,0xfffdf0,0,1.91,0,2.12,.112,1.4)
oval(rider,blue,-.32,1.04,.25,.245,.36,.236);oval(rider,0xe6ad81,-.24,1.47,.25,.243,.251,.235);oval(rider,blue,-.24,1.62,.25,.265,.14,.25);oval(rider,blue,-.04,1.59,.25,.24,.034,.24)
link(rider,0xe6ad81,[-.3,1.19,.43],[.22,1.06,.41],.085,.064)
box(S,0x4a983e,0,-.17,0,200,.3,200)
box(S,0xe5d7ae,0,0,-16,200,.03,2.4)
let seed=76,rand=()=>((seed=seed*16807%2147483647)/2147483647)
for(let i=0;i<20;i++){
let row=group(S,0,0,0);box(row,i%2?0x86cc51:0x77be47,0,0,-2,6.01,.03,22)
for(let s of [-1,1]){
let tree=group(row,rand()*4,0,s*(34+rand()*7));tree.scale.setScalar(.7+rand()*.68)
link(tree,0x76563c,[0,0,0],[0,6,0],.24,.1)
for(let j=0;j<6;j++){let a=j*2.4;oval(tree,[0x28633e,0x347e42,0x448c3d,0x528f39,0x569e44,0x65a543][j],cos(a)*1.2,4.5+j*.48,sin(a)*1.2,1.87,1.34,1.75)}
oval(row,0x316b3d,0,1,s*49,6,4+rand()*4,5)}
tick.push(t=>row.position.x=(i*6+120-travel(t)%120)%120-60)}
let limbs=[]
for(let side of [-1,1]){
 let leg=group(rider,-.26,.86,.25+.11*side)
 link(leg,0x20304f,[0,0,0],[.39,0,0],.11,.1)
 link(leg,0x20304f,[.39,0,0],[.43,-.32,0],.1,.085)
 oval(leg,ivory,.49,-.32,0,.15,.08,.09)
 limbs.push(leg)
}
link(rider,0xe6ad81,[-.3,1.19,.07],[.22,1.06,.09],.085,.064)
oval(rider,dark,-.064,1.48,.39,.035,.044,.023)
function travel(t){return 3.5*(t%14)}
cart.add(driver);driver.position.set(-.32,1.04,.25)
const gold=0xf5b539,white=0xf3f3fa,skin=0xbc784e,bluegrey=0xb6c7e2,navy=0x293b70,shine=0xaffaff
const cloud=group(S,-3,2.85,-5.3),god=group(cloud,0,.12,0)
for(let i=0;i<25;i++){
 let a=i*2.4,r=rand(),m=oval(cloud,[0x51607d,0x7082a2,0x92a7c6][i%3],cos(a)*(1.52+r),r-.66,sin(a)*1.53,1.28,.66+r*.34,1.12)
 tick.push(t=>m.position.y=r-.66+.13*sin(2*t+a))}
link(god,navy,[0,0,0],[0,2.36,0],1.04,1.61)
link(god,gold,[0,.64,0],[0,.85,0],1.24,1.27)
link(god,white,[-1.22,2.53,1.31],[.97,.48,1.18],.49,.36)
link(god,gold,[-1,2.6,1.71],[1.12,.62,1.44],.082,.05)
oval(god,gold,-1.12,2.25,1.75,.34,.35,.1)
let head=group(god,0,3.58,.62)
oval(head,skin,0,0,0,1.04,1.23,.95)
for(let i=0;i<15;i++){
 let a=i*PI*2/15
 oval(head,i%2?bluegrey:white,cos(a),.61,sin(a)*.65-.26,.41,.62,.49)}
for(let s of [-1,1]){
 oval(head,bluegrey,s*.88,-.03,.26,.35,.79,.47)
 oval(head,0x402928,s*.43,.04,.84,.34,.173,.12)
 oval(head,shine,s*.42,.038,.946,.229,.075,.045).rotation.z=s*.24
 oval(head,white,s*.47,.25,.912,.501,.136,.141).rotation.z=s*.38
 oval(head,white,s*.34,-.44,1.01,.51,.188,.18).rotation.z=-s*.36
 for(let i=0;i<4;i++){
 let m=oval(head,i%2?bluegrey:white,s*(.8-i*.218),-.78-i*.136,.61+i*.106,.25,.64,.32);m.rotation.z=-s*.22}
 for(let i=0;i<4;i++)oval(head,gold,s*(.34+i*.257),.83+i*.115,.83-i*.118,.104,.34,.088).rotation.z=-s*.77
}
oval(head,skin,0,-.12,1,.18,.32,.21)
oval(head,0x452424,0,-.61,1.08,.29,.081,.081)
link(head,gold,[-.96,.8,.8],[.96,.8,.8],.086,.086)
mesh(head,new T.OctahedronGeometry(.26),gold,0,.9,.93,1,1.5,.6)
mats[shine].emissive.setHex(shine)
let arm=group(god,1.32,2.18,0),fore=group(arm,1.38,0,0),hand=group(fore,1.27,0,0)
for(let s of [-1,1]){
 oval(god,gold,s*1.33,2.34,0,.74,.47,.88)
 oval(god,skin,s*1.46,2.05,0,.62,.58,.65)}
link(arm,skin,[0,0,0],[1.46,0,0],.55,.39)
oval(arm,skin,1.35,0,0,.427,.43,.43)
link(fore,gold,[.09,0,0],[1.03,0,0],.46,.345)
link(fore,navy,[.74,0,0],[.86,0,0],.391,.384)
oval(hand,skin,0,0,0,.49,.43,.46)
for(let i=0;i<4;i++)oval(hand,skin,.18,.27-i*.18,.31,.29,.13,.18)
let glow=at(S,new T.PointLight(0x72cfff,0,6),0,0,0),impact=at(S,new T.PointLight(0xa7ecff,0,7),0,0,0)
let orb=oval(hand,shine,.51,0,0,.2,.2,.2)

cloud.scale.setScalar(1.36)
head.scale.setScalar(.86)
for(let d of [-1,1]){
 oval(head,skin,d*.66,-.22,.62,.291,.235,.213)
 for(let j=0;j<8;j++){
 let x=d*(.09+j*.114),y=-.65+j*.06
 let curve=new T.CatmullRomCurve3([new V(x,y,1.08),new V(x*1.18,y-.54,1.14),new V(x*.95,y-.98,.98),new V(x*.72,y-1.48+j*.058,.89)])
 let geo=new T.TubeGeometry(curve,14,.136,7,false)
 let attr=geo.attributes.position
 for(let i=0;i<attr.count;i++){let u=Math.floor(i/8)/14,v=new V().fromBufferAttribute(attr,i).lerp(curve.getPointAt(u),u**3);attr.setXYZ(i,v.x,v.y,v.z)}
 geo.computeVertexNormals();mesh(head,geo,[0xb8c9df,0xe4efff,0xbdcce3][j%3],0,0,0)}
 for(let j=0;j<6;j++)link(head,gold,[d*(.2+j*.16),.86,.85-.065*j],[d*(.26+j*.23),1.72-.114*j,.62],.137,.009)
 oval(arm,skin,.72,.12,0,.69,.49,.47)
}
for(let j=0;j<20;j++){
 let a=j*2.4;oval(S,0x232d4e,26*cos(a),16+rand()*6,-25-8*sin(a),12,5,12)}
let rimlight=at(S,new T.DirectionalLight(0x6cafff,2),3,8,-12)
let other=arm.clone();other.scale.x=-1;other.position.x=-1.32;god.add(other)
const eyes=head.children.filter(m=>m.material===mats[shine])
for(let m of eyes)m.material=new T.MeshBasicMaterial({color:0x382038})
let shineEyes=at(head,new T.PointLight(0x008aff,0,2),0,.07,1.18)
let p=0,won=false,dodges=[],strikes=[2.35,4.78,7.21,11.77],sky=S.background.clone()
function dodge(){if(!run)return;strikes.forEach((s,i)=>{if(!dodges[i]&&p>=s-(i===3?1.33:1.05)&&p<s-.28)dodges[i]=p})}
blast.onclick=dodge;onkeydown=e=>{if(e.code==='Space'){e.preventDefault();if(!e.repeat)dodge()}}
const radii=[3.44,3.44,3.44,14.8]
function caught(j){let t=strikes[j];return Math.abs(lane(t)-lane(t-(j===3?1.33:1.05)))<=radii[j]}
function lane(t){
 let x=1+.54*sin(t*2.1)
 dodges.forEach((v,i)=>{if(v)x+=(i===3?18:5.3)*(beat(t,v,v+.28)-beat(t,strikes[i]+.48,strikes[i]+1.16))})
 return x}
tick.push(t=>{
 let storm=beat(p,0,1.2)-beat(p,12.35,14),power=beat(t,7.88,9.75)-beat(t,11.7,12.5)
 let i=strikes.findIndex(s=>s>t),s=strikes[i],big=i===3,d=t-s
 let winding=beat(d,big?-3.55:-1.38,-.34)
 if(i<0)winding=0
 let cast=0,bump=0,miss=0
 strikes.forEach((v,j)=>{let q=t-v;cast+=beat(q,-.32,0)-beat(q,.21,.68)
 if(q>=0&&caught(j)){miss++;bump+=Math.sin(PI*beat(q,0,j===3?1.48:.81))*(j===3?8.4:2.65)}})
 won=t>=11.77&&!miss
 blast.hidden=i<0||d<-(big?1.33:1.05)||d>=-.28||!!dodges[i]
 hint.textContent=i<0?(won?'PERFECT • 4 DODGED':miss+' HIT'+(miss===1?'':'S')+' • '+(4-miss)+' DODGED'):dodges[i]?'CLEAR':!blast.hidden?'LOCKED • DODGE NOW':big?'ZEUS IS CHARGING':'STRIKE '+(i+1)+' / 3'
 S.background.copy(sky).lerp(new T.Color(0x445470),storm).lerp(new T.Color(0x101333),power);S.fog.near=41;S.fog.far=120;S.fog.color.copy(S.background)
 sun.intensity=2-storm-.64*power;S.children[0].intensity=1.3-.89*power
 cloud.position.y=2.9+.16*sin(t*2)+4*(1-storm)+power
 god.rotation.y=.19;head.rotation.x=.27-.29*power+.26*cast
 arm.rotation.y=-.67*cast;arm.rotation.z=-.45+1.03*winding+.22*cast;fore.rotation.z=.7+.45*winding-.9*cast
 other.rotation.z=-.89+1.65*power;other.children[0].rotation.z=.55
 for(let m of eyes){m.material.color.set(0x211b2b).lerp(new T.Color(0x53efff),power);m.scale.y=.075+.065*power}
 shineEyes.intensity=power*4
 orb.scale.setScalar(.12+.29*winding+power*.37)
 glow.position.copy(orb.getWorldPosition(new V));glow.intensity=10*winding+32*power;impact.intensity=0
 cart.position.set(lane(t),.065+bump,1.7);cart.rotation.set(bump*.65,-.19,bump*1.72)
})
const rod=new T.CylinderGeometry(1,1,1,6),up=new V(0,1,0)
function wire(parent,width){
 let core=at(parent,new T.Mesh(rod,new T.MeshBasicMaterial({color:0xfaffff})),0,0,0)
 let aura=at(parent,new T.Mesh(rod,new T.MeshBasicMaterial({color:0x2184ff,transparent:true,opacity:.19,depthWrite:false})),0,0,0)
 return (a,b,k)=>{let v=b.clone().sub(a)
 for(let m of [core,aura]){let r=k*width*(m===core?1:3.4);m.scale.set(r,v.length()+r,r);m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(up,v.clone().normalize())}}}
for(let side of [-1,1]){
 let chain=group(S,0,0,0),segments=Array.from({length:15},()=>wire(chain,.033))
 tick.push(t=>{
 chain.visible=t>8.6&&t<11.78
 if(!chain.visible)return
 let a=(side<0?other:arm).children[0].children[0].getWorldPosition(new V),b=a.clone()
 for(let j=0;j<15;j++){
 let v=b.clone().multiplyScalar(1-(j+1)/15).addScaledVector(new V(-3,14,-5),(j+1)/15)
 v.x+=.22*sin(t*26+j*7);v.z+=.25*cos(t*24+j*9)
 segments[j](a,v,beat(t,8.6,9.6));a=v}
 })}
for(let [id,atTime] of strikes.entries()){let z=1.7,big=id===3,Rd=radii[id],lock=big?1.33:1.05
 let target=group(S,0,.05,z),bolt=group(S,0,0,0),scorch=oval(target,0x38231b,0,0,0,1.3,.043,1.31)
 let wave=at(target,new T.Mesh(new T.RingGeometry(.945,1,80),new T.MeshBasicMaterial({color:shine,transparent:true,side:T.DoubleSide})),0,.11,0);wave.rotation.x=-PI/2
 let rings=[1,.94].map((r,i)=>at(target,new T.Mesh(new T.RingGeometry(r-.048,r,52),new T.MeshBasicMaterial({color:i?0xffdf64:shine,side:T.DoubleSide})),0,.05,0))
 for(let m of rings)m.rotation.x=-PI/2
 let cracks=group(target,0,.115,0)
 for(let j=0;j<12;j++){
 let a=j*PI/6,b=new V()
 for(let m=1;m<=4;m++){
 let v=new V(Rd*m*.24*cos(a),0,Rd*m*.24*sin(a)+Rd*.16*(rand()-.5))
 let g=link(cracks,shine,b.toArray(),v.toArray(),Rd*.009,Rd*.004)
 g.material=new T.MeshBasicMaterial({color:0x58cfff});b=v}}
 let zone=at(target,new T.Mesh(new T.CircleGeometry(Rd,64),new T.MeshBasicMaterial({color:0x1d89ff,opacity:.23,transparent:true,depthWrite:false})),0,.044,0)
 zone.rotation.x=-PI/2
 let main=Array.from({length:14},()=>wire(bolt,.076)),forks=Array.from({length:12},()=>wire(bolt,.022))
 let flecks=Array.from({length:26},()=>[mesh(target,new T.OctahedronGeometry(1),shine,0,0,0),rand()*6.28,rand()])
 tick.push(t=>{
 let d=t%14-atTime
 cracks.visible=d>=0&&d<(big?1.8:.86)
 zone.visible=d>=-(big?2.56:1.58)&&d<0
 zone.scale.setScalar(big?.04+.96*beat(d,-2.56,-1.51):1)
 target.position.x=lane(Math.min(t,atTime-lock))-Math.max(0,d)*3.5;scorch.visible=d>=0
 scorch.scale.set(Rd*.9,.046,Rd*.9);wave.visible=d>=0&&d<1;wave.scale.setScalar(Rd*1.45*beat(d,0,1));wave.material.opacity=1-beat(d,.22,1)
 rings.forEach((m,i)=>{m.visible=d>=-(big?2.56:1.58)&&d<0;m.scale.setScalar(Rd*(i?1-.92*beat(d,-lock,0):1)*(big?.04+.96*beat(d,-2.56,-1.51):1))})
 bolt.visible=d>=0&&d<.53
 for(let [m,a,r] of flecks){let f=d/(.4+.52*r);m.visible=f>=0&&f<1;m.position.set(f*Rd*cos(a),f*(1-f)*(4+6*r),f*Rd*sin(a));m.scale.set(.043,.15,.04);m.rotation.z=a+f*6}
 if(!bolt.visible)return
 let start=big?new V(3,32,1.7):glow.position,end=target.position,k=(big?5:1.5)*(1-beat(d,.24,.53)),points=[start]
 impact.position.copy(end);impact.position.y=1;impact.intensity=k*135
 for(let i=1;i<=14;i++){
 let a=start.clone().lerp(end,i/14)
 if(i<14){a.x+=.53*sin(i*13.9+d*6);a.z+=.43*sin(i*4.3+d*5)}
 main[i-1](points[i-1],a,k);points.push(a)}
 for(let i=0;i<4;i++){
 let a=points[2+i*3]
 for(let j=0;j<3;j++){let b=a.clone().add(new V((i%2?1:-1)*(.6+.32*cos(j*4)),-.62,.48*sin(i+j)));forks[3*i+j](a,b,k);a=b}}
 })
}
let rain=[]
for(let j=0;j<460;j++){let x=rand()*58-29,y=rand()*28,z=rand()*29-15;rain.push(x,y,z,x-.17,y+.7,z)}
let drops=at(S,new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xa8ccff,transparent:true,opacity:.27})),0,0,0)
let buf=new T.Float32BufferAttribute(rain,3);drops.geometry.setAttribute('position',buf)
tick.push(t=>{for(let j=0;j<rain.length;j+=6){let h=(rain[j+1]-t*17+280)%28;buf.array[j+1]=h;buf.array[j+4]=h+.7}buf.needsUpdate=true;drops.visible=t>1&&t<13.7})
for(let j=0;j<7;j++){
 let chain=group(S,0,0,0),arc=Array.from({length:10},()=>wire(chain,.061))
 tick.push(t=>{
 let q=t-11.77;chain.visible=q>=0&&q<.76
 if(!chain.visible)return
 let a=new V(2,21-j,1.7),ang=j*2.4
 for(let i=0;i<10;i++){
 let f=(i+1)/10,b=new V(1+13*f*cos(ang)+.94*sin(i*9+q*17),(21-j)*(1-f),1.7+13*f*sin(ang)+.7*cos(13*i+17*q))
 arc[i](a,b,1.4*(1-beat(q,.22,.76)));a=b}})}
let angle=-.21,elev=.31,time=0,run=true,down=false,prev=0
R.domElement.onpointerdown=e=>{down=true;e.target.setPointerCapture(e.pointerId)}
R.domElement.onpointerup=()=>down=false
R.domElement.onpointermove=e=>{if(down){angle-=e.movementX*.008;elev=Math.max(.07,Math.min(1.5,elev+e.movementY*.007))}}
view.onclick=()=>{let high=elev<.8;elev=high?1.13:.31;angle=high?.94:.49;view.textContent=high?'Chase':'Overhead'}
pause.onclick=()=>{run=!run;pause.textContent=run?'Pause':'Play'}
function render(t){t%=14;if(t<p)dodges=[];p=t
 for(let fn of tick)fn(t)
 let close=beat(t,7.98,8.84)-beat(t,9.17,10.13),wide=beat(t,9.25,10.45),x=-2.84*close+1.54*wide,y=4.12+4.35*close,z=-4*close
 let r=Math.max(24+20*wide-13*close,(30+26*wide-18*close)/C.aspect)
 let e=elev+.31*wide-.13*close;C.position.set(x+r*sin(angle)*cos(e),y+r*sin(e),z+r*cos(angle)*cos(e));C.lookAt(x,y,z);R.render(S,C)}
const full=new Audio("audio/Wrath-15736.mp3"),escapeTrack=full
let track=full,enabled=false
function sync(){if(enabled&&run){track.currentTime=time;track.play()}else track.pause()}
sound.onclick=()=>{enabled=!enabled;sound.textContent=enabled?'Mute':'Sound off';sync()}
pause.addEventListener('click',sync)
function loop(now){
 if(run)time+=Math.min(.06,(now-prev)/1000)
 if(time>=(14)){time=0;won=false}
 if(track!==(won?escapeTrack:full)){track.pause();track=won?escapeTrack:full;sync()}
 if(enabled&&run&&(track.ended||Math.abs(track.currentTime-time)>.28))sync()
 prev=now;render(time);requestAnimationFrame(loop)
}loop(0)
;return {tick:typeof tick!=="undefined"?tick:[],render:typeof render==="function"?render:null,N:{bolt:typeof bolt!=="undefined"?bolt:null,cart:typeof cart!=="undefined"?cart:null,chain:typeof chain!=="undefined"?chain:null,cloud:typeof cloud!=="undefined"?cloud:null,driver:typeof driver!=="undefined"?driver:null,drops:typeof drops!=="undefined"?drops:null,glow:typeof glow!=="undefined"?glow:null,impact:typeof impact!=="undefined"?impact:null,rimlight:typeof rimlight!=="undefined"?rimlight:null,row:typeof row!=="undefined"?row:null,target:typeof target!=="undefined"?target:null}}};