// Front and rear UVs and distance field are baked from each supplied costume.
// Build only equipped or visible meshes. A rig owns transforms, never the shared buffers.
(() => {
 const assets=window.peelAssets, cache=new Map();
 const group=['Spotlight','Adventures','Soundstage','Midnight','Elements','Horror','Cinema'];
 const roster=assets.map(([n,,d,b],i)=>({
   id:'peel60_'+i,fx:'peel60_'+i,n,t:group[Math.floor(i/12)],sp:'person',
   b,d,k:'#ffffff',v:'human',hs:'none',nocap:1,ds:1,fs:b,leg:d,sho:d,hd:b
 }));
 const offset=assets.length;
 for(const [n,year,b,, ,d] of window.studioCinema.cast){
  const id="peel60_"+roster.length;
  roster.push({...roster[0],id,fx:id,n,t:"Cinema · "+year,b:"#"+b,d:"#"+d,fs:"#"+b,hd:"#"+b,leg:"#"+d,sho:"#"+d});
 }
 function model(T,key){
   if(cache.has(key))return cache.get(key);
   const i=Number(key.slice(7))-offset;
   if(i>=0&&i<window.studioCinema.cast.length){
     const model=window.studioCinema.make(T,key,i);cache.set(key,model);return model;
   }
   const data=assets[Number(key.slice(7))];
   if(!data)return;
   const [,cut,,,packed,webp,profile]=data;
   const field=atob(packed),width=atob(profile);
   const pos=[],uv=[],front=[],rear=[],side=[],ix=new Int32Array(field.length).fill(-1);
   const depth=i=>field.charCodeAt(i)||0;
   // Fit each section to the profile's measured width. Smooth the transition
   // between shoulders, head and hat, keeping small detached props shallow.
   const half=Array.from(width,(_,y)=>{
     let w=0,weight=0;
     for(let k=-4;k<=4;k++){
       const n=width.charCodeAt(y+k);
       if(n>20){w+=n*(5-Math.abs(k));weight+=5-Math.abs(k)}
     }
     return Math.max(.06,w/(weight||1)*.00178);
   });
   for(let i=0;i<field.length;i++){
     if(!depth(i))continue;
     const x=i%80,y=i/80|0;
     let l=i,r=i;
     while(l%80&&depth(l-1))l--;
     while(r%80!==79&&depth(r+1))r++;
     const span=r-l;
     const edge=!depth(i-80)||!depth(i+80)||!span;
     const f=edge?0:2*Math.sqrt((i-l)*(r-i))/span;
     const reach=Math.min(1,span/18,Math.sqrt(depth(i)/35));
     const thick=half[y]*f*reach;
     const h=(cut-4*y-2)*.00465-.014,z=(158-4*x)*.00339;
     ix[i]=pos.length/3;
     pos.push(thick,h,z,-thick,h,z);
     const u=(4*x+2)/320,v=1-(4*y+2)/380;
     uv.push(u/3,v,(1+u)/3,v);
     const t=f*reach;
     const du=.498*t; const center=2.5+.21*(1-t*t);
     side.push((center+du)/3,v,(center-du)/3,v);
   }
   function tri(i,j,k){
     const a=ix[i],b=ix[j],c=ix[k];
     if(a>=0&&b>=0&&c>=0){front.push(a,b,c);rear.push(a+1,c+1,b+1)}
   }
   for(let i=0;i<field.length-81;i++){
     if(ix[i]<0||ix[i+81]<0){tri(i,i+80,i+1);tri(i+1,i+80,i+81)}
     else{tri(i,i+81,i+1);tri(i,i+80,i+81)}
   }
   const geo=new T.BufferGeometry();
   for(const [k,v,n] of [['position',pos,3],['uv',uv,2],['profileUV',side,2]])
     geo.setAttribute(k,new T.Float32BufferAttribute(v,n));
   geo.setIndex(front.concat(rear));

   geo.computeVertexNormals();
   const image=new Image(),map=new T.Texture(image);
   map.colorSpace=T.SRGBColorSpace;
   const face=new T.MeshBasicMaterial({color:data[3]});
   // Project the profile atlas from either side. Use local camera direction
   // so every instance can turn independently while sharing the material.
   face.onBeforeCompile=shader=>{
     shader.vertexShader='attribute vec2 profileUV; varying vec2 vProfile; varying float vSide;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       vProfile=profileUV;
       vec3 eye=normalize(-modelViewMatrix[3].xyz);
       float x=abs(dot(eye,normalize(modelViewMatrix[0].xyz)));
       float z=abs(dot(eye,normalize(modelViewMatrix[2].xyz)));
       vSide=smoothstep(.51,.83,z/max(.001,length(vec2(x,z))));
     `);
     shader.fragmentShader='varying vec2 vProfile; varying float vSide;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
       #ifdef USE_MAP
         diffuseColor *= mix(texture2D(map,vMapUv), texture2D(map,vProfile), vSide);
       #endif
     `);
   };
   const ready=new Promise(resolve=>{
     image.onload=()=>{
      map.needsUpdate=true;face.color.set(0xffffff);face.map=map;face.needsUpdate=true;resolve(true)};
     image.onerror=()=>resolve(false);
   });
   image.src=webp;
   const shell=new T.Mesh(geo,face);
   shell.name=key;
   const entry={shell,ready};
   cache.set(key,entry);
   return entry;
 }
 window.peelModels={roster,model};
})();
