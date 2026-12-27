// Front UV, distance field and rear palette are baked from each supplied costume.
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
   const [,cut,,,packed,webp,palette]=data;
   const field=atob(packed),back=atob(palette);
   const pos=[],uv=[],colors=[],front=[],rear=[],ix=new Int32Array(field.length).fill(-1);
   const depth=i=>field.charCodeAt(i)||0;
   const col=new T.Color();
   for(let i=0;i<field.length;i++){
     const d=depth(i);
     if(!d)continue;
     const x=i%80,y=i/80|0;
     const edge=Math.min(depth(i-1),depth(i+1),depth(i-80),depth(i+80))===0;
     // Rounded cross sections capped at the silhouette. The hips sit at local Y=0.
     const r=Math.min(1,d/226);
     const thick=edge?0:.318*Math.sqrt(r*(2-r));
     const h=(cut-4*y-2)*.00465-.014,z=(158-4*x)*.00339;
     const shade=1-.21*(1-r);
     const rgb=j=>{
       let sum=0,total=0;
       for(let a=-4;a<=4;a++){
         const row=y+a;
         if(row<0||row>=95||!back.charCodeAt(3*row))continue;
         sum+=back.charCodeAt(j+3*a)*(5-Math.abs(a));
         total+=5-Math.abs(a);
       }
       return total?sum/total:0;
     };
     const j=3*y;
     col.setRGB(rgb(j)/255,rgb(j+1)/255,rgb(j+2)/255,T.SRGBColorSpace);
     ix[i]=pos.length/3;
     pos.push(thick,h,z,-thick*(.99+.025*Math.cos(y*.94)),h,z);
     const u=(4*x+2)/320,v=1-(4*y+2)/380;
     uv.push(u,v,u,v);
     colors.push(1,1,1,col.r*shade,col.g*shade,col.b*shade);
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
   for(const [k,v,n] of [['position',pos,3],['uv',uv,2],['color',colors,3]])
     geo.setAttribute(k,new T.Float32BufferAttribute(v,n));
   geo.setIndex(front.concat(rear));
   geo.addGroup(0,front.length,0);geo.addGroup(front.length,rear.length,1);
   geo.computeVertexNormals();
   const image=new Image(),map=new T.Texture(image);
   map.colorSpace=T.SRGBColorSpace;
   const face=new T.MeshBasicMaterial({color:data[3]});
   const ready=new Promise(resolve=>{
     image.onload=()=>{
      // Carry the hair, cap, cape, wings and other edge details around the silhouette.
      // Blend into the smoothed rear fabric before reaching any face details.
      const canvas=document.createElement('canvas');
      canvas.width=320;canvas.height=380;
      const ctx=canvas.getContext('2d');
      ctx.drawImage(image,0,0);
      const pixels=ctx.getImageData(0,0,320,380).data;
      const attribute=geo.getAttribute('color');
      const fabric=new T.Color();
      for(let i=0;i<ix.length;i++){
        if(ix[i]<0)continue;
        const x=i%80,y=i/80|0,at=4*((4*y+2)*320+4*x+2);
        const blend=Math.min(1,Math.max(0,(Math.abs(x-40)-12)/10,(21-y)/8,(y-47)/9));
        fabric.fromBufferAttribute(attribute,ix[i]+1);
        col.setRGB(pixels[at]/255,pixels[at+1]/255,pixels[at+2]/255,T.SRGBColorSpace);
        fabric.lerp(col,blend);
        attribute.setXYZ(ix[i]+1,fabric.r,fabric.g,fabric.b);
      }
      attribute.needsUpdate=true;
      map.needsUpdate=true;face.color.set(0xffffff);face.map=map;face.needsUpdate=true;resolve(true)};
     image.onerror=()=>resolve(false);
   });
   image.src='data:image/webp;base64,'+webp;
   const shell=new T.Mesh(geo,[face,new T.MeshLambertMaterial({vertexColors:true})]);
   shell.name=key;
   const entry={shell,ready};
   cache.set(key,entry);
   return entry;
 }
 window.peelModels={roster,model};
})();
