// Public-domain film editions. Palette order: face, coat, trim, footwear.
window.studioCinema = (() => {
 const cast = [
 ['Robin Hood','1922','ffb867','248449','d9ef67','643423','cap feather belt quiver'],
 ['Zorro','1920','ef9d61','252134','ec253b','181624','brim mask cape belt'],
 ['Nosferatu','1922','abbda4','342842','92517e','231933','ears fang collar'],
 ['Phantom','1925','ffdfb0','28223a','c92044','181628','half cape bow hat'],
 ['Cleopatra','1912','bf693c','149d98','ffc043','117271','bob crown necklace'],
 ['Sherlock Holmes','1922','ffb586','9f5e35','e7bd7b','462737','check hunter scarf'],
 ['Peter Pan','1924','ffbc7c','60ac38','ef5523','26582a','ears cap feather belt'],
 ['Captain Hook','1924','ffc598','b3163a','ffca50','351930','curls pirate plume hook moustache'],
 ['Cinderella','1914','ffd1a3','7cbadc','ffeb96','4780bf','bun tiara gown necklace'],
 ['Alice','1915','ffc588','449ce6','fff6dd','252441','goldhair apron ribbon'],
 ['Mad Hatter','1915','ffc798','65247f','48e1aa','4b2441','ginger hat bow card'],
 ['White Rabbit','1915','fff6e3','b72839','f9be45','723739','rabbit bow watch'],
 ['Red Queen','1915','ffccab','981338','ffc13b','391927','ginger crown gown heart'],
 ['Cheshire Cat','1915','bb80ed','7936ab','f599c8','843eae','cat stripes tail'],
 ['D’Artagnan','1921','ffbe88','23458b','ffbc42','643224','brim plume sash moustache'],
 ['Black Pirate','1926','e89756','293154','fe6d28','4e2930','band patch sash belt'],
 ['Blackbeard','1924','de8a50','713040','e8a342','291827','pirate beard belt'],
 ['The Sheik','1921','bf6c41','fff1db','2399a3','69432f','veil band sash'],
 ['Quasimodo','1923','f49555','76423d','dfa243','483136','ginger hump belt'],
 ['Maria Robot','1927','edb854','bd8539','fff1ba','976324','robot rings'],
 ['Scrooge','1913','ffbc88','38405b','b63043','251f30','hat scarf grey'],
 ['Santa Claus','1898','ffb388','dc2336','fff8e9','291b26','santa white belt'],
 ['Joan of Arc','1900','fcb081','8194b0','f6c552','465577','bob armor halo'],
 ['The Golem','1920','ba5e37','9a492d','ffb550','773f2b','stone belt star']
 ];
 // One indexed mesh per costume shared across the picker and player rigs.
 function make(T,key,i){
  const [,,skin,coat,trim,boot,features]=cast[i],has=s=>features.split(' ').includes(s);
  const p=[],n=[],c=[],idx=[],dark='201829',gold='ffbb34',white='fff7ed';
  function piece(g,col,x,y,z,a=0,b=0,d=0){
   g.rotateX(a);g.rotateY(b);g.rotateZ(d);g.translate(x,y,z);
   const base=p.length/3,color=new T.Color('#'+col);
   p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);
   for(let j=0;j<g.attributes.position.count;j++)c.push(color.r,color.g,color.b);
   for(const j of g.index.array)idx.push(base+j);
   g.dispose();
  }
  function ball(col,x,y,z,w,h=w,r=w,a=0){
   piece(new T.SphereGeometry(1,14,10).scale(w,h,r),col,x,y,z,a);
  }
  function ring(col,y,w,h,t=w,x=0,z=0,d=0){
   piece(new T.CylinderGeometry(t,w,h,24),col,x,y,z,0,0,d);
  }
  const gem=(col,x,y,z,r)=>ball(col,x,y,z,r*.6,r,r);
  ball(coat,0,.39,0,.427,.43,.446);
  ball(skin,0,.835,0,.391,.382,.408);
  ring(trim,.62,.433,.055,.422);
  for(const s of [-1,1]){
   ball(coat,0,.412,s*.434,.132,.195,.104,s*.19);
   ball(has('hook')&&s===1?gold:skin,.039,.272,s*.46,.09);
   if(has('ears'))ring(skin,1,.087,.23,0,0,s*.39);
   if(has('rabbit')){ball(skin,0,1.27,s*.154,.085,.242,.095,s*.29);ball('ff9999',.058,1.27,s*.154,.04,.19,.055,s*.29)}
   if(has('cat')){ring(coat,1.17,.125,.25,0,0,s*.223);ball(trim,.074,1.15,s*.223,.04,.089,.055)}
   if(has('fang'))ring(white,.687,0,.081,.032,.378,s*.062);
   if(has('bow'))ball(trim,.437,.56,s*.072,.04,.069,.083,-s*.3);
  }
  if(has('mask'))ring(dark,.858,.413,.166,.413);
  if(has('half'))ball(white,.335,.871,-.133,.114,.192,.17);
  if(has('robot')){ring(boot,.852,.416,.18);ring(trim,1.038,.36,.065,.325)}
  for(const s of [-1,1]){
   const patch=has('patch')&&s<0;
   ball(patch?dark:white,.385,.862,s*.119,.073,.08,.08);
   if(!patch){ball(dark,.454,.86,s*.119,.03,.038,.034);ball(white,.481,.874,s*.119+.009,.009)}
  }
  piece(new T.TorusGeometry(.081,.015,6,16,Math.PI).rotateZ(Math.PI).rotateY(Math.PI/2),dark,.377,.761,0);
  if(has('moustache'))for(const s of [-1,1])ball(dark,.398,.75,s*.071,.034,.036,.085,s*.26);
  if(has('belt')||has('rings')){ring(boot,.33,.458,.089);gem(gold,.46,.33,0,.057)}
  if(has('sash'))piece(new T.CylinderGeometry(.45,.45,.09,24),trim,0,.41,0,.47);
  if(!has('belt'))for(let j=0;j<3;j++)gem(trim,.425,.485-j*.116,0,.023);
  if(has('stripes')||has('rings')||has('armor'))for(let j=0;j<3;j++)ring(trim,.21+j*.14,[.412,.451,.44][j],.042);
  if(has('cape')||has('collar')){ball(trim,-.321,.353,0,.17,.392,.465);ring(trim,.55,.423,.095,.483)}
  if(has('hump'))ball(coat,-.352,.529,0,.216,.297,.29);
  if(has('quiver')){ring(boot,.564,.103,.639,.12,-.422);for(let s=-1;s<=1;s++)ring(trim,.946,.02,.26,.03,-.428,s*.067)}
  if(has('tail'))for(let j=0;j<9;j++)ball(j%2?trim:coat,-.32-j*.03,.24+j*.058,.26+j*.031,.084);
  if(has('gown'))ring(coat,.225,.55,.4,.381);
  if(has('apron'))ball(trim,.353,.326,0,.106,.241,.286);
  if(has('heart'))for(const s of [-1,1])gem(trim,.429,.425,s*.05,.079);
  if(has('watch')||has('star')){gem(gold,.46,.387,0,.105);gem(has('watch')?white:'ef5029',.497,.387,0,.066)}
  if(has('scarf')){ring(trim,.54,.453,.11,.449);ball(trim,-.42,.418,.12,.049,.236,.088,.21)}
  const hair=has('ginger')?'c45221':has('goldhair')||has('bun')?'f9bd46':has('grey')?'beb6b5':has('veil')?coat:dark;
  if(['ginger','bob','goldhair','curls','grey','bun','veil','stone'].some(has)){
   ball(hair,-.162,.928,0,.292,.334,.439);
   for(let j=-4;j<=4;j++){
    const a=j*.478;
    ball(has('stone')?boot:hair,-.338*Math.cos(a),.927,.336*Math.sin(a),.109,.245,.112);
   }
   if(!has('grey'))ball(has('stone')?boot:hair,0,1.117,0,.347,.151,.354);
  }
  if(has('bun'))ball(hair,-.212,1.251,0,.153);
  if(has('beard')||has('white'))for(let j=-4;j<=4;j++)ball(has('white')?white:dark,.339*Math.cos(j*.29),.557+.021*Math.abs(j),.353*Math.sin(j*.29),.108,.161,.106);
  if(has('ribbon'))for(const s of [-1,1])ball(dark,.025,1.284,s*.088,.062,.073,.099);
  if(has('hat')||has('brim')||has('pirate')){
   ring(coat,1.149,.493,.05);
   ring(coat,1.286,.301,has('hat')?.334:.241,has('hat')?.336:.26);
   ring(trim,1.218,.313,.068);
   if(has('pirate'))for(let j=0;j<3;j++){let a=j*2.094;piece(new T.BoxGeometry(.062,.214,.682),coat,.327*Math.cos(a),1.236,.327*Math.sin(a),0,-a)}
   if(has('card'))piece(new T.BoxGeometry(.028,.164,.128),white,.32,1.302,.064,.17);
  }
  if(has('feather')||has('plume'))ball(has('feather')?'e93a36':white,0,1.321,.292,.049,.192,.065,.57);
  if(has('cap')||has('santa')){ring(coat,1.255,.36,.335,.04,-.068,0,.45);ring(has('santa')?white:coat,1.118,.36,.105,.381);ball(trim,-.204,1.399,0,.072)}
  if(has('band')||has('hunter')){ball(coat,0,1.096,0,.364,.212,.38);ring(trim,1.079,.387,.091);if(has('hunter'))ball(coat,.289,1.064,0,.188,.04,.295)}
  if(has('halo'))piece(new T.TorusGeometry(.32,.028,8,28),gold,0,1.353,0,Math.PI/2);
  if(has('crown')||has('tiara')||has('necklace')){
   ring(gold,1.153,.317,.092,.341);
   for(let j=0;j<8;j++){let a=j*Math.PI/4;ring(gold,1.258,.093,.178,0,.285*Math.cos(a),.285*Math.sin(a))}
   gem('14d5d4',.343,1.181,0,.055);
   if(has('necklace'))for(let j=0;j<18;j++)ball(gold,.43*Math.cos(j*.349),.572,.43*Math.sin(j*.349),.043);
  }
  if(has('hook'))piece(new T.TorusGeometry(.08,.022,6,16,4.8).rotateY(Math.PI/2),gold,.12,.194,.46);
  if(has('check')){
   for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    ball('643423',.34*Math.cos(a),1.124,.34*Math.sin(a),.024,.065,.024);
   }
   ring('6d4227',.263,.44,.034);
  }
  if(has('pirate')){gem(white,.366,1.248,0,.078);for(const z of [-.025,.025])gem(dark,.411,1.25,z,.017)}
  if(has('ribbon'))for(const s of [-1,1])ball(trim,-.422,.36,s*.094,.068,.084,.115,s*.3);
  if(has('gown'))for(let j=0;j<16;j++)ball(trim,.514*Math.cos(j*.393),.055,.514*Math.sin(j*.393),.045);
  if(has('belt'))for(let j=1;j<12;j++)gem(gold,.456*Math.cos(j*.524),.33,.456*Math.sin(j*.524),.018);
  const geo=new T.BufferGeometry();
  for(const [k,v] of [['position',p],['normal',n],['color',c]])geo.setAttribute(k,new T.Float32BufferAttribute(v,3));
  geo.setIndex(idx);
  geo.scale(.9,.88,.9);
  const shell=new T.Mesh(geo,new T.MeshPhongMaterial({vertexColors:true,shininess:18}));
  shell.name=key;
  return {shell,ready:Promise.resolve(true)};
 }
 return {cast,make};
})();
