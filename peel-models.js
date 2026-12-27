// Front and rear UVs and distance field are baked from each supplied costume.
// Build only equipped or visible meshes. A rig owns transforms, never the shared buffers.
(() => {
 const assets=window.peelAssets, cache=new Map();
 const group=['Spotlight','Adventures','Soundstage','Midnight','Elements'];
 const roster=assets.map(([n,,d,b],i)=>({
   id:'peel60_'+i,fx:'peel60_'+i,n,t:group[Math.floor(i/12)],sp:'person',
   b,d,k:'#ffffff',v:'human',hs:'none',nocap:1,ds:1,fs:b,leg:d,sho:d,hd:b
 }));
 function model(T,key){
   if(cache.has(key))return cache.get(key);
   const data=assets[Number(key.slice(7))];
   if(!data)return;
   const [,cut,,,packed,webp]=data;
   const field=atob(packed);
   const pos=[],uv=[],front=[],rear=[],ix=new Int32Array(field.length).fill(-1);
   const depth=i=>field.charCodeAt(i)||0;

   const radii=new Float32Array(field.length);
   for(let i=0;i<field.length;i++){
     const d=depth(i);
     // Estimate an elliptical body separately from thin fins and props.
     let l=i,r=i;
     while(depth(l-1)&&l%80)l--;
     while(depth(r+1)&&r%80!==79)r++;
     const chord=Math.sqrt((i-l)*(r-i))/25;
     radii[i]=Math.min(1,chord,Math.sqrt(d/135));
   }
   for(let i=0;i<field.length;i++){
     const d=depth(i);
     if(!d)continue;
     const x=i%80,y=i/80|0;
     const edge=Math.min(depth(i-1),depth(i+1),depth(i-80),depth(i+80))===0;
     // Rounded cross sections capped at the silhouette. The hips sit at local Y=0.
     // Smooth steep changes around accessories without changing the outline.
     let radius=0;
     for(let j=-2;j<=2;j++)for(let n=-2;n<=2;n++)
       radius+=(radii[i+j*80+n]||0)*(3-Math.abs(j))*(3-Math.abs(n));
     const thick=edge?0:.316*radius/81;
     const h=(cut-4*y-2)*.00465-.014,z=(158-4*x)*.00339;
     ix[i]=pos.length/3;
     pos.push(thick,h,z,-thick,h,z);
     const u=(4*x+2)/320,v=1-(4*y+2)/380;
     uv.push(u/2,v,(1+u)/2,v);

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
   for(const [k,v,n] of [['position',pos,3],['uv',uv,2]])
     geo.setAttribute(k,new T.Float32BufferAttribute(v,n));
   geo.setIndex(front.concat(rear));

   geo.computeVertexNormals();
   const image=new Image(),map=new T.Texture(image);
   map.colorSpace=T.SRGBColorSpace;
   const face=new T.MeshBasicMaterial({color:data[3]});
   const ready=new Promise(resolve=>{
     image.onload=()=>{
      map.needsUpdate=true;face.color.set(0xffffff);face.map=map;face.needsUpdate=true;resolve(true)};
     image.onerror=()=>resolve(false);
   });
   image.src='data:image/webp;base64,'+webp;
   const shell=new T.Mesh(geo,face);
   shell.name=key;
   const entry={shell,ready};
   cache.set(key,entry);
   return entry;
 }
 window.peelModels={roster,model};
})();
