// Front and rear UVs and distance field are baked from each supplied costume.
// Build only equipped or visible meshes. A rig owns transforms, never the shared buffers.
(() => {
 const assets=window.peelAssets, cache=new Map();
 const group=['Spotlight','Adventures','Soundstage','Midnight','Elements','Horror','Cinema'];
 // Correct boots whose automatic sample landed on a prop or background.
 const boots={0:'eee3dd',48:'483752',52:'444472',62:'352d39',63:'b71932',64:'533c35',68:'342e3c',72:'ce1934',76:'782496',81:'e33532'};
 const soles={16:'ec3447',17:'fa4e90',48:'ff7426',49:'f8bd59',50:'e4a440',51:'efaa32',52:'efaf31',54:'5ce1df',56:'f8be3d',57:'fff3e5',59:'ffc555',66:'244aba',69:'ffbd12',76:'eda632',81:'fffaf6'};
 const roster=assets.map(([n,,d,b],i)=>({
   id:'peel60_'+i,fx:'peel60_'+i,n,t:group[Math.floor(i/12)],sp:'person',
   b,d,k:'#ffffff',v:'human',hs:'none',nocap:1,ds:1,fs:b,leg:boots[i]?'#'+boots[i]:d,sho:boots[i]?'#'+boots[i]:d,hd:b
 }));
 function model(T,key){
   if(cache.has(key))return cache.get(key);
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
   // A distance-field cap keeps thin accessories shallow. Smooth the depth
   // across rows so a loose curl or a gap between props cannot fold the face.
   const surface=new Float32Array(field.length);
   for(let i=0;i<field.length;i++){
     if(!depth(i))continue;
     const y=i/80|0, radius=Math.min(.395,half[y]*1.05);
     const d=Math.min(1,Math.max(0,depth(i)-7)*.0014/radius);
     surface[i]=radius*Math.sqrt(d*(2-d));
   }
   for(let pass=0;pass<4;pass++){
     const prev=surface.slice();
     for(let i=0;i<field.length;i++)if(depth(i)>10){
       surface[i]=.5*prev[i]+.125*(prev[i-1]+prev[i+1]+prev[i-80]+prev[i+80]);
     }
   }
   for(let i=0;i<field.length;i++){
     if(!depth(i))continue;
     const x=i%80,y=i/80|0;
     const thick=depth(i)<=10?0:surface[i];
     const h=(cut-4*y-2)*.00448-.014,z=(158-4*x)*.00394;
     ix[i]=pos.length/3;
     pos.push(thick,h,z,-thick,h,z);
     const u=(4*x+2)/320,v=1-(4*y+2)/380;
     uv.push(u/3,v,(1+u)/3,v);
     const t=thick/Math.max(.18,Math.min(.395,half[y]));
     side.push((2.5+.48*t)/3,v,t,(2.5-.48*t)/3,v,t);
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
   for(const [k,v,n] of [['position',pos,3],['uv',uv,2],['profileUV',side,3]])
     geo.setAttribute(k,new T.Float32BufferAttribute(v,n));
   geo.setIndex(front.concat(rear));

   geo.computeVertexNormals();
   const image=new Image(),map=new T.Texture(image);
   map.colorSpace=T.SRGBColorSpace;
   const face=new T.MeshBasicMaterial({color:data[3]});
   // Bind the artwork to the surface. Only the seam uses the middle
   // of the profile, so turning the camera never dissolves one face into another.
   face.onBeforeCompile=shader=>{
     shader.vertexShader='attribute vec3 profileUV; varying vec3 vProfile; varying float vLight;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       vProfile=profileUV;
       vec3 N=normalize(normalMatrix*normal);
       vLight=.84+.20*max(0.,dot(N,normalize(vec3(-.4,.55,.8))))+.12*pow(1.-abs(N.z),3.);
     `);
     shader.fragmentShader='varying vec3 vProfile; varying float vLight;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
       #ifdef USE_MAP
         vec4 fabric=texture2D(map,vMapUv);
         vec4 seam=texture2D(map,vProfile.xy);
         diffuseColor *= mix(seam,fabric,smoothstep(.34,.63,vProfile.z));
         diffuseColor.rgb *= vLight;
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
   // The foot follows the knee. Bake the cuff, toe and outsole into one draw.
   const points=[[0,-.18],[.13,-.18],[.148,-.16],[.148,-.13],[.146,-.12],[.145,-.093],[.132,-.06],[.124,-.046],[.127,.065],[.14,.07],[.14,.096],[.132,.106],[0,.106]];
   const shoeGeo=new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(r,h)),16);
   const xyz=shoeGeo.attributes.position,colors=[],id=Number(key.slice(7));
   const leather=new T.Color(roster[id].sho),rubber=soles[id]?new T.Color('#'+soles[id]):leather.clone().multiplyScalar(.48);
   for(let i=0;i<xyz.count;i++){
     const y=xyz.getY(i),toe=Math.max(0,Math.min(1,(-y-.05)/.065));
     xyz.setX(i,xyz.getX(i)*(1+.34*toe)+.063*toe);
     const color=y<-.125?rubber:leather.clone().multiplyScalar(y>.068?1.24:1);
     colors.push(color.r,color.g,color.b);
   }
   shoeGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   shoeGeo.computeVertexNormals();
   const boot=new T.Mesh(shoeGeo,new T.MeshPhongMaterial({vertexColors:true,shininess:20}));
   const entry={shell,ready,boot};
   cache.set(key,entry);
   return entry;
 }
 window.peelModels={roster,model};
})();
