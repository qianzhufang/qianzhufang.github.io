import {roomFinishes} from './finishes.js';
import * as THREE from './assets/three.module.js';

export function createModel(canvas) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true, powerPreference:'low-power'}); }
  catch { return null; }
  const modest=typeof navigator!=='undefined'&&((navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4);
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,modest?1.25:1.75));renderer.localClippingEnabled=true;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 100);
  const root = new THREE.Group();
  scene.add(root, new THREE.HemisphereLight(0xfaf7ee, 0x777d78, 1.1));
  const sun = new THREE.DirectionalLight(0xfff7e8, 3.0);
  sun.position.set(2.4,7,5.2); sun.castShadow=true;
  sun.shadow.mapSize.set(modest?1024:2048,modest?1024:2048);
  Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5});
  sun.shadow.normalBias=.016; sun.shadow.bias=-.00015; sun.shadow.radius=3;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xe7edf4, .8);
  fill.position.set(4,3,-1); scene.add(fill);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(18,18),new THREE.ShadowMaterial({opacity:.19}));
  shadow.rotation.x=-Math.PI/2; shadow.position.y=-.33; shadow.receiveShadow=true; scene.add(shadow);

  // Self-contained studio environment. Soft light cards give metal believable
  // reflections without an external HDR image or a network dependency.
  const ew=256,eh=128,envPixels=new Float32Array(ew*eh*4);
  for(let y=0;y<eh;y++)for(let x=0;x<ew;x++){
    const u=x/ew,v=y/eh,k=(y*ew+x)*4;
    const card=(cx,cy,sx,sy,power)=>power*Math.exp(-Math.pow((u-cx)/sx,8)-Math.pow((v-cy)/sy,8));
    const key=card(.23,.31,.075,.19,4.2),rim=card(.73,.38,.028,.23,2.7);
    const ambient=.18+.21*Math.max(0,Math.cos(v*Math.PI));
    envPixels[k]=ambient+key+rim*.83;envPixels[k+1]=ambient+key*.97+rim*.91;envPixels[k+2]=ambient+key*.91+rim;envPixels[k+3]=1;
  }
  const studio=new THREE.DataTexture(envPixels,ew,eh,THREE.RGBAFormat,THREE.FloatType);
  studio.mapping=THREE.EquirectangularReflectionMapping;studio.needsUpdate=true;
  const pmrem=new THREE.PMREMGenerator(renderer),environment=pmrem.fromEquirectangular(studio);
  scene.environment=environment.texture;studio.dispose();pmrem.dispose();

  const materials = new Map();
  function texture(kind='mineral'){
    const n=256,data=new Uint8Array(n*n*4);let seed=23;
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      seed=(seed*1664525+1013904223)>>>0;const noise=(seed/4294967296-.5);
      const cloud=Math.sin(x*.067+Math.sin(y*.041)*2)*Math.sin(y*.052+x*.017);
      const vein=Math.pow(Math.max(0,1-Math.abs(Math.sin(x*.026+y*.043+Math.sin(y*.021)*2.5)) ),16);
      let v=kind==='metal'?174+Math.sin(y*3.1)*15+noise*24:
        kind==='stone'?229+cloud*6-vein*13+noise*8:
        kind==='membrane'?190+Math.sin(y*.82+Math.sin(x*.12)) *3+noise*14:
        kind==='smooth'?244+cloud*3+noise*5:
        178+cloud*17+noise*46;
      if(kind==='mineral'&&seed%93<5)v-=35;
      const k=(y*n+x)*4;data[k]=data[k+1]=data[k+2]=Math.max(0,Math.min(255,v));data[k+3]=255;
    }
    const t=new THREE.DataTexture(data,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.repeat.set(kind==='stone'?1.2:kind==='metal'?2:3,kind==='metal'?7:kind==='stone'?1.2:3);
    t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;
    t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());t.needsUpdate=true;return t;
  }
  const grain=texture(),brushed=texture('metal'),stone=texture('stone'),membrane=texture('membrane'),smooth=texture('smooth');
  // Glazed, painted and fabric finishes stay clean; timber, soil and planting keep the coarse grain.
  const coarse=new Set(['#4f7a52','#5f8a5c','#3f6b4a','#6e9966','#5a4a3c','#8a6a4c','#9a7652','#7d6248','#6b5644','#6f543b','#b5704f','#8d8f86']);let fitout=false;
  const stoneColors=new Set([...Object.values(roomFinishes).flatMap(Object.values),'#e8e4d8','#dcdccf','#e6e5da','#dbdece','#dedbd3','#e5e1d8','#d4d0c6']);
  const membraneColors=new Set(['#4c796c','#547f70','#628a78','#4c8a7a','#479884','#499c88']);
  function material(color,rough=.75,metal=0) {
    const clean=fitout&&!coarse.has(color)&&metal<=.5,key=`${color}/${rough}/${metal}/${clean}`;
    if(!materials.has(key)){
      const isStone=!clean&&stoneColors.has(color),isMembrane=!clean&&membraneColors.has(color);
      const map=metal>.5?brushed:clean?smooth:isStone?stone:isMembrane?membrane:grain;
      const m=new THREE.MeshStandardMaterial({color,roughness:isStone?.43:isMembrane?.66:rough,metalness:metal,
        map:metal>.5?null:map,roughnessMap:map,bumpMap:map,
        bumpScale:metal>.5?.0012:clean?.0015:isStone?.0025:isMembrane?.003:rough>.65?.014:.003,
        envMapIntensity:metal>.5?1.05:isStone?.55:.38});
      materials.set(key,m);
    }
    return materials.get(key);
  }
  function mesh(group,geometry,color,rough=.75,metal=0) {
    const m=new THREE.Mesh(geometry,material(color,rough,metal));
    m.castShadow=true; m.receiveShadow=true; group.add(m); return m;
  }
  function roundedPath(x,z,w,d,r=.03,Path=THREE.Shape) {
    r=Math.min(r,w/2-.0001,d/2-.0001);
    const p=new Path();
    p.moveTo(x+r,z); p.lineTo(x+w-r,z); p.quadraticCurveTo(x+w,z,x+w,z+r);
    p.lineTo(x+w,z+d-r); p.quadraticCurveTo(x+w,z+d,x+w-r,z+d);
    p.lineTo(x+r,z+d); p.quadraticCurveTo(x,z+d,x,z+d-r);
    p.lineTo(x,z+r); p.quadraticCurveTo(x,z,x+r,z); p.closePath();
    return p;
  }
  function extrudeFlat(group,shape,y,t,color,bevel=.004,rough=.7,metal=0) {
    const g=new THREE.ExtrudeGeometry(shape,{depth:t,steps:1,curveSegments:16,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2});
    g.rotateX(-Math.PI/2);
    const m=mesh(group,g,color,rough,metal);m.position.y=y;return m;
  }
  function box(group,x,y,z,w,h,d,color,rough=.75,metal=0,r=.018) {
    const shape=roundedPath(x,-z-d,w,d,Math.min(r,w/4,d/4));
    return extrudeFlat(group,shape,y,h,color,Math.min(.008,h/5,w/10,d/10),rough,metal);
  }
  function circleHole(shape,x,z,r) {
    const hole=new THREE.Path();hole.absarc(x,-z,r,0,Math.PI*2,true);shape.holes.push(hole);
  }
  function plate(group,x,z,w,d,y,t,color,holes=[],r=.025,rough=.7) {
    const shape=roundedPath(x,-z-d,w,d,r);
    for(const [hx,hz,hr] of holes) circleHole(shape,hx,hz,hr);
    return extrudeFlat(group,shape,y,t,color,.004,rough);
  }
  // Subtract the square drain aperture from every tile it intersects, including
  // tiles beside a grout joint. A circle under a flush square frame causes z-fighting.
  function finishedTile(group,x,z,w,d,color,drain,pipeHoles){
    const half=.221,left=drain[0]-half,right=drain[0]+half,back=drain[1]-half,front=drain[1]+half;
    if(right<=x||left>=x+w||front<=z||back>=z+d)return plate(group,x,z,w,d,.115,.028,color,pipeHoles,.012,.34);
    const xs=[x,...[left,right].filter(v=>v>x&&v<x+w),x+w].sort((a,b)=>a-b);
    const zs=[z,...[back,front].filter(v=>v>z&&v<z+d),z+d].sort((a,b)=>a-b);
    const edges=new Map(),key=p=>p.join(',');
    function edge(a,b){const reverse=key(b)+'|'+key(a),forward=key(a)+'|'+key(b);if(edges.has(reverse))edges.delete(reverse);else edges.set(forward,[a,b])}
    for(let ix=0;ix<xs.length-1;ix++)for(let iz=0;iz<zs.length-1;iz++){
      const x0=xs[ix],x1=xs[ix+1],z0=zs[iz],z1=zs[iz+1],mx=(x0+x1)/2,mz=(z0+z1)/2;
      if(mx>left&&mx<right&&mz>back&&mz<front)continue;
      const q=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];for(let i=0;i<4;i++)edge(q[i],q[(i+1)%4]);
    }
    const loops=[];
    while(edges.size){const [id,first]=edges.entries().next().value;edges.delete(id);const points=[first[0]],start=key(first[0]);let next=first[1];
      for(let safe=0;safe<40&&key(next)!==start;safe++){points.push(next);const entry=[...edges].find(([,e])=>key(e[0])===key(next));if(!entry)break;edges.delete(entry[0]);next=entry[1][1]}
      if(points.length>=3)loops.push(points);
    }
    const area=q=>q.reduce((sum,a,i)=>{const b=q[(i+1)%q.length];return sum+a[0]*b[1]-b[0]*a[1]},0);
    const path=(q,Type)=>{const p=new Type();q.forEach(([px,pz],i)=>i?p.lineTo(px,-pz):p.moveTo(px,-pz));p.closePath();return p};
    const outers=loops.filter(q=>area(q)>0),holes=loops.filter(q=>area(q)<0);
    for(const q of outers){const shape=path(q,THREE.Shape);for(const h of holes)shape.holes.push(path(h,THREE.Path));for(const h of pipeHoles)circleHole(shape,...h);extrudeFlat(group,shape,.115,.028,color,.004,.34)}
  }
  function cylinder(group,x,y,z,r,h,color,metal=0) {
    const m=mesh(group,new THREE.CylinderGeometry(r,r,h,40),color,.36,metal);
    m.position.set(x,y+h/2,z);return m;
  }
  function torus(group,x,y,z,r,t,color,metal=0) {
    const m=mesh(group,new THREE.TorusGeometry(r,t,8,48),color,.32,metal);
    m.rotation.x=Math.PI/2;m.position.set(x,y,z);return m;
  }
  function annulus(group,x,y,z,outer,inner,t,color,metal=0) {
    const p=new THREE.Shape();p.absarc(x,-z,outer,0,Math.PI*2,false);circleHole(p,x,z,inner);
    return extrudeFlat(group,p,y,t,color,.002,.43,metal);
  }
  // A true concave cove joins wall to floor, rather than a rectangular strip.
  function cove(group,wall,from,to,y,r,color) {
    const v=[],indices=[],n=14;
    for(let i=0;i<=n;i++) {
      const a=i/n*Math.PI/2,offset=r*(1-Math.cos(a)),height=r*(1-Math.sin(a));
      for(const endpoint of [from,to]) {
        if(wall.axis==='x')v.push(endpoint,y+height,wall.at+offset);
        else v.push(wall.at+offset,y+height,endpoint);
      }
      if(i<n){const k=i*2;indices.push(k,k+2,k+1,k+1,k+2,k+3);}
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(indices);g.computeVertexNormals();
    const mat=material(color,.54).clone();mat.side=THREE.DoubleSide;
    const m=new THREE.Mesh(g,mat);m.userData.ownedMaterial=true;m.receiveShadow=true;m.castShadow=true;group.add(m);
  }
  function screw(group,x,y,z) {
    cylinder(group,x,y,z,.018,.010,'#a8b3ad',.7);
    const slot=mesh(group,new THREE.BoxGeometry(.023,.003,.005),'#596a65',.45,.3);
    slot.position.set(x,y+.011,z);
  }
  function drain(group,x,z,highlight,reinforcement=group) {
    const accent=highlight?'#d0af59':'#9caf87';
    annulus(reinforcement,x,.007,z,.305,.174,.008,accent);
    // Recessed bowl, raised frame and a perforated removable grille.
    const profile=[new THREE.Vector2(.08,-.105),new THREE.Vector2(.08,-.025),new THREE.Vector2(.155,.012),new THREE.Vector2(.175,.024),new THREE.Vector2(.18,.015),new THREE.Vector2(.16,-.005),new THREE.Vector2(.095,-.03),new THREE.Vector2(.095,-.105)];
    const bowl=mesh(group,new THREE.LatheGeometry(profile,48),'#989f9f',.3,.75);bowl.position.set(x,0,z);
    cylinder(group,x,-.101,z,.079,.003,'#31493f');
    const frame=roundedPath(x-.215,-z-.215,.43,.43,.034);
    frame.holes.push(roundedPath(x-.17,-z-.17,.34,.34,.027,THREE.Path));
    extrudeFlat(group,frame,.025,.018,'#bfc3c3',.003,.25,.75);
    const lid=new THREE.Group();lid.name='drain-grille';group.add(lid);const grate=roundedPath(x-.159,-z-.159,.318,.318,.023);
    for(let i=-3;i<=3;i++) grate.holes.push(roundedPath(x+i*.039-.009,-z-.117,.018,.234,.008,THREE.Path));
    extrudeFlat(lid,grate,.031,.014,'#d7dada',.001,.24,.75);
    screw(lid,x-.19,.033,z-.19);screw(lid,x+.19,.033,z+.19);return lid;
  }
  function pipe(group,x,z) {
    // Revolved closed profile has a visible inner wall and an open bore.
    const profile=[[.089,0],[.12,0],[.12,.53],[.128,.55],[.128,.69],[.122,.71],[.090,.71],[.087,.69],[.087,.55],[.089,.53],[.089,0]].map(([r,y])=>new THREE.Vector2(r,y));
    const tube=mesh(group,new THREE.LatheGeometry(profile,48),'#d8ddd6',.46,.02);tube.position.set(x,0,z);
    torus(group,x,.548,z,.124,.010,'#bdc9bb');
    torus(group,x,.68,z,.126,.008,'#c4cec0');
    cylinder(group,x,.007,z,.086,.002,'#3d5648');
  }
  function pipeCollar(group,x,z,highlight) {
    const col=highlight?'#d4b763':'#98b584';
    annulus(group,x,.006,z,.30,.123,.012,col);
    annulus(group,x,.014,z,.188,.122,.019,'#719578');
    torus(group,x,.036,z,.136,.016,'#426e59');
    // Four radial mesh laps express the reinforcement around the penetration.
    for(let i=0;i<4;i++) {
      const a=Math.PI/2*i;const lap=box(group,-.044,.005,-.05,.088,.004,.12,col,.87,0,.01);
      lap.position.set(x+Math.cos(a)*.22,0,z+Math.sin(a)*.22);lap.rotation.y=-a+Math.PI/2;
    }
  }
  function threshold(group,stage,selected) {
    box(group,-.64,.0,1.365,1.28,.185,.27,'#bfc3b4',.75,0,.035);
    if(stage<4)return;
    // One extruded section follows inner face, eased crown and outer face.
    const p=new THREE.Shape();
    p.moveTo(1.342,0);p.lineTo(1.342,.17);p.quadraticCurveTo(1.342,.212,1.382,.212);
    p.lineTo(1.61,.212);p.quadraticCurveTo(1.657,.212,1.657,.17);p.lineTo(1.657,.018);
    p.lineTo(1.637,.018);p.lineTo(1.637,.164);p.quadraticCurveTo(1.637,.19,1.610,.19);
    p.lineTo(1.386,.19);p.quadraticCurveTo(1.364,.19,1.364,.164);p.lineTo(1.364,0);p.closePath();
    const g=new THREE.ExtrudeGeometry(p,{depth:1.31,bevelEnabled:false,curveSegments:16});
    // Profile coordinates are (z,y); extrusion runs along the threshold's x axis.
    const a=g.getAttribute('position');for(let i=0;i<a.count;i++){const z=a.getX(i),y=a.getY(i),x=.655-a.getZ(i);a.setXYZ(i,x,y,z)}
    g.computeVertexNormals();return mesh(group,g,selected?'#d0ad54':'#4c8a7a',.4);
  }
  function aggregate(group,s) {
    const n=modest?160:300,g=new THREE.IcosahedronGeometry(.016,0),m=material('#787d75',.94);
    const grains=new THREE.InstancedMesh(g,m,n),dummy=new THREE.Object3D();
    let seed=21;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
    for(let i=0;i<n;i++){
      if(i%2)dummy.position.set(-s/2+.025+rand()*(s-.05),-.235+rand()*.205,1.552);
      else dummy.position.set(s/2+.002,-.235+rand()*.205,-1.52+rand()*3.04);
      dummy.scale.set(.45+rand()*1.1,.35+rand()*.8,.3+rand()*.6);dummy.rotation.set(rand(),rand(),rand());
      dummy.updateMatrix();grains.setMatrixAt(i,dummy.matrix);
      grains.setColorAt(i,new THREE.Color().setScalar(.72+rand()*.28));
    }
    grains.instanceMatrix.needsUpdate=true;grains.receiveShadow=true;group.add(grains);
  }

  function cutPlate(group,s,y,t,col,holes,cutX,cutZ) {
    const L=-s/2,R=s/2,B=-1.55,F=1.55,p=new THREE.Shape();
    p.moveTo(L,-B);p.lineTo(R,-B);p.lineTo(R,-cutZ);p.lineTo(cutX,-cutZ);p.lineTo(cutX,-F);p.lineTo(L,-F);p.closePath();
    for(const h of holes)if(h[0]+h[2]<cutX||h[1]+h[2]<cutZ)circleHole(p,...h);
    return extrudeFlat(group,p,y,t,col,.002,.62);
  }
  function sectionPlate(group,y,t,col,r=.195) {
    const p=new THREE.Shape();p.moveTo(-.95,0);p.lineTo(-.95,1.12);p.lineTo(.95,1.12);p.lineTo(.95,0);p.lineTo(r,0);p.absarc(0,0,r,0,Math.PI,false);p.lineTo(-.95,0);p.closePath();
    return extrudeFlat(group,p,y,t,col,.001,.68);
  }
  function drainSection() {
    const base=new THREE.Group();root.add(base);sectionPlate(base,-.31,.31,'#aebbbd',.145);
    const layers=[];const colors=['#9faeb3','#499c88','#c7bda5','#e7e3d7'];
    for(let i=0;i<4;i++){const g=new THREE.Group();root.add(g);sectionPlate(g,0,[.035,.04,.075,.028][i],colors[i]);layers.push(g)}
    const tubeProfile=[[.102,-.82],[.139,-.82],[.139,-.12],[.168,-.035],[.19,.025],[.172,.035],[.144,-.04],[.102,-.115],[.102,-.82]].map(([r,y])=>new THREE.Vector2(r,y));
    mesh(root,new THREE.LatheGeometry(tubeProfile,40,Math.PI/2,Math.PI),'#dce3d9',.34,.15);
    // The front half is removed so the pipe bore and membrane downstand remain visible.
    const socketProfile=[[.14,-.58],[.156,-.58],[.156,-.50],[.14,-.50]].map(([r,y])=>new THREE.Vector2(r,y));
    mesh(root,new THREE.LatheGeometry(socketProfile,32,Math.PI/2,Math.PI),'#b4c5b1',.46);
    const drainTop=new THREE.Group();root.add(drainTop);
    const membraneProfile=[[.35,0],[.18,0],[.158,-.10],[.153,-.17],[.142,-.17],[.149,-.10],[.173,.015],[.35,.015]].map(([r,y])=>new THREE.Vector2(r,y));
    mesh(drainTop,new THREE.LatheGeometry(membraneProfile,40,Math.PI/2,Math.PI),'#479884',.42);
    for(let i=0;i<6;i++){
      const a=Math.PI/2+i*Math.PI/5,points=[];
      for(let j=0;j<=16;j++){const t=j/16,rad=.145*Math.cos(t*Math.PI/2);points.push(new THREE.Vector3(Math.sin(a)*rad,.025+.20*Math.sin(t*Math.PI/2),Math.cos(a)*rad))}
      mesh(drainTop,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),20,.009,6,false),'#b5c5bb',.26,.65);
    }
    const lip=mesh(drainTop,new THREE.TorusGeometry(.164,.012,8,48,Math.PI),'#c2cdc1',.3,.6);lip.rotation.x=-Math.PI/2;lip.position.y=.027;
    current={section:true,layers,drainTop,stage:5,size:1.9};
  }
  const clamp=v=>Math.max(0,Math.min(1,v));
  function sweep(group,axis=[0,0,1],lo=-1.6,hi=1.6) {
    const amount={value:1},direction={value:new THREE.Vector3(...axis)},bounds={value:new THREE.Vector2(lo,hi)};
    if(!group)return {amount,set(){}};
    const meshes=[];
    group.traverse(m=>{if(!m.isMesh)return;meshes.push(m);const previous=m.material,owned=m.userData.ownedMaterial;
      m.material=previous.clone();if(owned)previous.dispose();m.userData.ownedMaterial=true;
      m.material.onBeforeCompile=shader=>{
        shader.uniforms.uReveal=amount;shader.uniforms.uDirection=direction;shader.uniforms.uBounds=bounds;
        shader.vertexShader='varying vec3 vConstructionPosition;\n'+shader.vertexShader;
        shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvConstructionPosition=(modelMatrix*vec4(transformed,1.0)).xyz;');
        shader.fragmentShader='uniform float uReveal; uniform vec3 uDirection; uniform vec2 uBounds; varying vec3 vConstructionPosition;\n'+shader.fragmentShader;
        shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
          float constructionPhase=clamp((dot(vConstructionPosition,uDirection)-uBounds.x)/(uBounds.y-uBounds.x),0.0,1.0);
          if(uReveal<0.999){if(uReveal<0.001 || constructionPhase>uReveal)discard;
          float edge=1.0-smoothstep(0.0,0.065,abs(constructionPhase-uReveal));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.89,0.77,0.40),edge*0.7);}`);
      };
      m.material.customProgramCacheKey=()=> 'construction-sweep-v1';
    });
    return {amount,set(v){amount.value=clamp(v);for(const m of meshes)m.castShadow=v>=.999}};
  }
  function waterSurface(s) {
    const uniforms={uTime:{value:0},uOpacity:{value:0}};
    const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms,
      vertexShader:`varying vec2 vUv;uniform float uTime;void main(){vUv=uv;vec3 p=position;p.z+=sin(p.x*7.0+uTime*2.0)*cos(p.y*6.0-uTime)*0.006;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}`,
      fragmentShader:`varying vec2 vUv;uniform float uTime;uniform float uOpacity;void main(){float rings=sin(length(vUv-vec2(.7,.4))*78.0-uTime*4.0);float sparkle=pow(max(0.0,sin(vUv.x*32.0+uTime)*cos(vUv.y*28.0-uTime*.6)),12.0);vec3 c=mix(vec3(.14,.45,.52),vec3(.65,.88,.91),rings*.12+.2)+sparkle*.2;gl_FragColor=vec4(c,uOpacity);}`});
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(s-.08,3.02,24,24),material);mesh.rotation.x=-Math.PI/2;mesh.position.y=.24;mesh.renderOrder=3;mesh.userData.ownedMaterial=true;root.add(mesh);return {mesh,uniforms};
  }
  let signature='',floors=[],wallSet=new THREE.Group(),pipePos,drainPos,current={};
  function clear() {
    root.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.userData.ownedMaterial)o.material.dispose()});root.clear();floors=[];wallSet=new THREE.Group();root.add(wallSet);
  }
  function glassPanel(g,x,y,z,w,h,d){
    const m=box(g,x,y,z,w,h,d,'#d1e4df',.12,0,.004);
    m.material=new THREE.MeshPhysicalMaterial({color:'#dce8e4',transparent:true,opacity:.17,roughness:.09,metalness:.08,envMapIntensity:1.2,depthWrite:false});
    m.userData.ownedMaterial=true;m.userData.baseOpacity=.17;m.castShadow=false;return m;
  }
  function foliage(g,x,y,z,r,n,seed){
    const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
    const greens=['#4f7a52','#5f8a5c','#3f6b4a','#6e9966'];
    for(let i=0;i<n;i++){
      const rr=r*(.5+rand()*.38),m=mesh(g,new THREE.IcosahedronGeometry(rr,1),greens[i%4],.9);
      m.position.set(x+(rand()-.5)*r*1.5,y+rr*.75+rand()*r*.85,z+(rand()-.5)*r*1.5);m.scale.y=.82+rand()*.3;
    }
  }
  function disc(g,x,y,z,r,t,color,rough=.3,metal=0){
    // Upright disc facing the room from the rear wall.
    const m=mesh(g,new THREE.CylinderGeometry(r,r,t,48),color,rough,metal);m.rotation.x=Math.PI/2;m.position.set(x,y,z);return m;
  }
  function wallPanels(g,axis,from,to,y0,y1,cols,rows,colors,rough=.43){
    const j=.006,dw=(to-from)/cols,dh=(y1-y0)/rows,sHalf=current.buildSize/2;
    for(let c=0;c<cols;c++)for(let r=0;r<rows;r++){
      const col=colors[(c+r)%colors.length],a=from+c*dw+j,y=y0+r*dh+j;
      if(axis==='x')box(g,a,y,-1.528,dw-j*2,dh-j*2,.02,col,rough,0,.003);
      else box(g,-sHalf+.018,y,a,.02,dh-j*2,dw-j*2,col,rough,0,.003);
    }
  }
  // Interior elements are visual context only; dimensions are illustrative.
  function pill(g,x,y,z,w,h,d,color,rough=.3,r=.2){
    // Plan-rounded solid for sanitaryware; box() caps its radius for tiles.
    return extrudeFlat(g,roundedPath(x,-z-d,w,d,r),y,h,color,.012,rough);
  }
  function bathDecor(g,s,wh,fy){
    const L=-s/2,R=s/2,f=roomFinishes.bath,showerX=-.5,showerZ=-.35,px=R-.55,pale=['#e3ecee','#dbe6ea','#e8eff0'];
    // Shower zone in deep mist-blue stack tile; dry zone in pale brick-bond tile.
    wallPanels(g,'x',L+.04,showerX,fy,wh,10,3,['#4d7d93','#558599'],.3);
    wallPanels(g,'x',showerX,R,fy,wh,4,6,pale,.36);
    wallPanels(g,'z',-1.51,showerZ,fy,wh,11,3,['#558599','#4d7d93'],.3);
    wallPanels(g,'z',showerZ,1.55,fy,wh,4,6,pale,.36);
    // Walk-in shower: fixed glass screen, rain shower, mixer and hand shower rail.
    glassPanel(g,L+.04,fy+.02,showerZ,.86,1.62,.02);
    box(g,L+.04,fy,showerZ-.007,.86,.02,.034,'#a8ada2',.3,.7,.004);box(g,L+.04,fy+1.64,showerZ-.007,.86,.02,.034,'#a8ada2',.3,.7,.004);
    box(g,-1.062,1.92,-1.51,.024,.024,.46,'#b6beb7',.3,.75,.004);
    const head=mesh(g,new THREE.CylinderGeometry(.16,.16,.02,44),'#bdc6bc',.28,.8);head.position.set(-1.05,1.905,-1.05);
    disc(g,-1.05,fy+.95,-1.5,.055,.03,'#b6beb7',.3,.8);box(g,-1.056,fy+.944,-1.5,.012,.012,.1,'#b6beb7',.3,.8,.002);
    cylinder(g,-.74,fy+.8,-1.48,.011,.62,'#b6beb7',.8);box(g,-.762,fy+1.25,-1.485,.044,.12,.03,'#c9cfca',.3,.7,.008);
    // Recessed-look niche shelf with bottles.
    box(g,-1.5,fy+1.05,-1.512,.3,.014,.07,'#e3ecee',.3,0,.004);cylinder(g,-1.43,fy+1.064,-1.475,.022,.1,'#e9dcc5');cylinder(g,-1.36,fy+1.064,-1.475,.02,.075,'#7d9a8c');
    // Wall-hung vanity, vessel basin, mixer and round mirror.
    box(g,-.32,fy+.44,-1.505,.96,.27,.44,'#8a6a4c',.6,0,.012);box(g,-.32,fy+.57,-1.062,.96,.006,.004,'#6f543b',.6,0,.001);
    box(g,-.34,fy+.71,-1.51,1.0,.034,.47,'#efeadf',.35,0,.012);
    pill(g,-.06,fy+.744,-1.42,.42,.09,.3,'#f3f1ea',.26,.13);pill(g,-.04,fy+.8345,-1.4,.38,.002,.26,'#d6d2c7',.3,.115);
    cylinder(g,.15,fy+.744,-1.47,.013,.22,'#b6beb7',.8);box(g,.143,fy+.95,-1.47,.014,.013,.14,'#b6beb7',.3,.8,.002);
    disc(g,.15,fy+1.3,-1.5,.3,.014,'#cfd8d6',.08,.9);
    const frame=mesh(g,new THREE.TorusGeometry(.3,.012,8,64),'#8a6a4c',.5);frame.position.set(.15,fy+1.3,-1.494);
    // Close-coupled toilet seated over the soil pipe.
    box(g,px-.2,fy,-1.505,.4,.74,.19,'#f1efe8',.3,0,.04);box(g,px-.05,fy+.74,-1.44,.1,.008,.06,'#c5cbc6',.3,.7,.01);
    pill(g,px-.19,fy,-1.315,.38,.2,.5,'#ecebe4',.28,.17);pill(g,px-.2,fy+.2,-1.315,.4,.255,.58,'#f3f1ea',.28,.19);
    pill(g,px-.2,fy+.455,-1.315,.4,.026,.58,'#e8e5dc',.3,.19);
    // Towel rail, towel, bath mat and a plant stool.
    box(g,L+.085,fy+.98,.3,.018,.018,.72,'#b6beb7',.3,.75,.004);box(g,L+.05,fy+.6,.44,.03,.4,.38,'#ece4d2',.9,0,.008);
    box(g,-.3,fy,-.2,.7,.012,.42,'#e6dfd0',.95,0,.03);
    cylinder(g,L+.42,fy,1.02,.14,.34,'#8a6a4c');cylinder(g,L+.42,fy+.34,1.02,.085,.13,'#ddd6c8');foliage(g,L+.42,fy+.45,1.02,.15,7,7);
  }
  function balustrade(g,s,wh){
    const L=-s/2,top=wh+.025,rail='#5c6660';
    for(let i=0;i<=5;i++){const x=L-.09+i*(s+.06)/5;box(g,x-.012,top,-1.64,.024,.14,.024,rail,.4,.6,.005)}
    box(g,L-.13,top+.14,-1.655,s+.13,.026,.055,rail,.4,.6,.01);
    for(let i=1;i<=5;i++){const z=-1.6+i*3.12/5;box(g,L-.102,top,z-.012,.024,.14,.024,rail,.4,.6,.005)}
    box(g,L-.118,top+.14,-1.655,.055,.026,3.2,rail,.4,.6,.01);
  }
  function balconyDecor(g,s,wh,fy){
    const L=-s/2,R=s/2,f=roomFinishes.balcony,px=R-.55;
    wallPanels(g,'x',L+.04,R,fy,wh,1,1,['#ece5d8'],.8);wallPanels(g,'z',-1.51,1.55,fy,wh,1,1,['#e9e1d3'],.8);
    balustrade(g,s,wh);
    // Front-loading washer standing over the drain standpipe.
    box(g,px-.33,fy,-1.5,.66,.78,.72,'#eeece6',.35,0,.03);
    const door=mesh(g,new THREE.TorusGeometry(.2,.028,10,44),'#c9ccc8',.3,.7);door.position.set(px,fy+.4,-.772);
    disc(g,px,fy+.4,-.776,.18,.012,'#2f3b3a',.1);box(g,px-.29,fy+.68,-.784,.58,.055,.006,'#d6d8d2',.4,0,.002);
    // Planter along the parapet, bistro table and stool.
    box(g,L+.1,fy,-1.47,1.5,.3,.3,'#b5704f',.8,0,.03);box(g,L+.125,fy+.285,-1.445,1.45,.02,.25,'#5a4a3c',.95,0,.02);
    for(let i=0;i<4;i++)foliage(g,L+.32+i*.36,fy+.3,-1.32,.15,5,31+i*7);
    cylinder(g,-.55,fy,.25,.16,.016,'#5c6660',.6);cylinder(g,-.55,fy,.25,.022,.5,'#5c6660',.6);cylinder(g,-.55,fy+.5,.25,.27,.028,'#e7dfd0');
    cylinder(g,-1.08,fy,.62,.15,.32,'#9a7652');cylinder(g,-.55,fy+.528,.25,.06,.07,'#ddd6c8');foliage(g,-.55,fy+.59,.25,.07,4,5);
  }
  function terraceDecor(g,s,wh,fy){
    const L=-s/2,R=s/2,f=roomFinishes.terrace,px=R-.55;
    wallPanels(g,'x',L+.04,R,fy,wh,6,1,['#d9d6c9','#d2cfc1'],.7);wallPanels(g,'z',-1.51,1.55,fy,wh,5,1,['#d2cfc1','#d9d6c9'],.7);
    // Raised planter with a small tree conceals the drain riser.
    box(g,px-.42,fy,-1.5,.9,.5,.8,'#8d8f86',.85,0,.04);box(g,px-.385,fy+.48,-1.465,.83,.02,.73,'#5a4a3c',.95,0,.03);
    cylinder(g,px+.08,fy+.5,-1.2,.03,.5,'#6b5644');foliage(g,px+.08,fy+.95,-1.2,.3,9,3);
    foliage(g,px-.2,fy+.5,-.95,.13,5,11);foliage(g,px+.25,fy+.5,-.9,.11,4,17);
    // Timber bench with cushions along the parapet.
    box(g,L+.06,fy,-1.0,.42,.26,.06,'#7d6248',.6,0,.01);box(g,L+.06,fy,.84,.42,.26,.06,'#7d6248',.6,0,.01);
    box(g,L+.05,fy+.26,-1.05,.45,.05,2.0,'#9a7652',.6,0,.015);
    box(g,L+.075,fy+.31,-.98,.4,.07,.9,'#e6dfd0',.9,0,.03);box(g,L+.075,fy+.31,-.02,.4,.07,.9,'#dfd7c6',.9,0,.03);
    // Low stone table and potted shrubs.
    box(g,-.72,fy,-.1,.62,.24,.62,'#c9c4b6',.5,0,.04);cylinder(g,-.41,fy+.24,.21,.07,.09,'#ddd6c8');foliage(g,-.41,fy+.31,.21,.08,4,23);
    cylinder(g,L+.9,fy,-1.3,.16,.3,'#b5704f');foliage(g,L+.9,fy+.3,-1.3,.2,7,41);
    cylinder(g,L+1.45,fy,-1.33,.12,.22,'#c9c4b6');foliage(g,L+1.45,fy+.22,-1.33,.15,6,53);
  }
  function residential(o,s,wh){
    const g=new THREE.Group(),floorY=.271;root.add(g);current.buildSize=s;
    fitout=true;
    try{({bath:bathDecor,balcony:balconyDecor,terrace:terraceDecor})[o.space](g,s,wh,floorY);
      // Finished door sill over the wrapped threshold.
      box(g,-.66,.2,1.34,1.32,.092,.32,'#e2ddd1',.4,0,.012);
    }finally{fitout=false}
    g.traverse(m=>{if(m.isMesh&&!m.userData.ownedMaterial){m.material=m.material.clone();m.userData.ownedMaterial=true}});
    return g;
  }
  const cutHeights=[.045,.045,.11,.028];
  function makeCuts(s,tileColor){
    const entries=[];const group=new THREE.Group();root.add(group);
    for(let i=0;i<4;i++){
      const planes=[new THREE.Plane(new THREE.Vector3(-1,0,0),s/2),new THREE.Plane(new THREE.Vector3(0,0,-1),1.55)];
      const mat=new THREE.MeshStandardMaterial({color:['#9faeb3','#4c796c','#c7bda5',tileColor][i],roughness:.8,side:THREE.DoubleSide});
      const a=new THREE.Mesh(new THREE.BoxGeometry(1,cutHeights[i],.006),mat),b=new THREE.Mesh(new THREE.BoxGeometry(.006,cutHeights[i],1),mat);
      group.add(a,b);a.userData.ownedMaterial=true;entries.push({planes,a,b});
      if(i<3)floors[i].traverse(m=>{if(m.isMesh){m.userData.layerIndex=i}});
    }
    return entries;
  }
  function flowField(s,space){
    const n=modest?64:130,positions=new Float32Array(n*3),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(positions,3));
    const m=new THREE.PointsMaterial({color:'#75b4c2',size:.025,transparent:true,opacity:.72,depthWrite:false});const points=new THREE.Points(g,m);points.userData.ownedMaterial=true;root.add(points);return {points,positions,n,space};
  }
  // Each layer is cut back one step further than the layer beneath it, so the
  // corner reads as a staircase from finish tile down to the structure.
  function applyCut(cut,stepW=.15){
    const s=current.size,R=s/2,on=cut>.001;current.cuts.forEach((e,i)=>{
      const x=R-cut*(s*.83)+(1-i)*stepW,z=1.55-cut*2.1+(1-i)*stepW,layer=floors[Math.min(i,2)];
      e.planes[0].constant=x;e.planes[1].constant=z;
      (i===3?current.finishSurface:layer).traverse(m=>{if(m.isMesh){m.material.clippingPlanes=on?e.planes:[];m.material.clipIntersection=true;m.material.clipShadows=true}});
      e.a.visible=e.b.visible=on&&layer.visible&&x<R&&z<1.55;
      const y=layer.position.y+(i===3?.115+current.finishSurface.position.y:0)+cutHeights[i]/2;
      e.a.scale.x=Math.max(.001,R-x);e.a.position.set((R+x)/2,y,z);
      e.b.scale.z=Math.max(.001,1.55-z);e.b.position.set(x,y,(1.55+z)/2);
    });
  }
  function build(o) {
    clear();
    const finish=roomFinishes[o.space];
    const s=o.space==='terrace'?3.65:3.2,L=-s/2,R=s/2,B=-1.55;
    const intro=o.mode==='steps'&&o.step===0&&o.motionKind==='intro';
    const stage=o.mode==='overview'||intro||(o.mode==='nodes'&&o.node===2)?5:o.mode==='nodes'?4:o.step;
    pipePos=[R-.55,B+.6,.145];drainPos=[R-.6,-.25,.179];
    const holes=[pipePos,drainPos];let finishSurface;
    const basePlate=plate(root,L,B,s,3.1,-.25,.25,'#a5a8a3',holes,.035);basePlate.userData.layerIndex=-1;aggregate(root,s);
    const wh=o.space==='bath'?2.15:o.space==='balcony'?.98:.72;
    box(wallSet,L,0,B-.15,s,wh,.15,'#c3c4bb',.83,0,.022);
    box(wallSet,L-.15,0,B,.15,wh,3.1,'#bbbfb5',.83,0,.022);
    // Fine capstones emphasize wall thickness and the cutaway silhouette.
    box(wallSet,L,wh,B-.154,s,.025,.159,finish.wall,.42,0,.015);
    box(wallSet,L-.154,wh,B,.159,.025,3.1,finish.wall,.42,0,.015);
    wallSet.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.userData.ownedMaterial=true}});
    const primerOn=stage>=(o.space==='bath'?2:1),reinfOn=stage>=(o.space==='bath'?1:2);
    const coating=new THREE.Group();wallSet.add(coating);
    if(primerOn){const c=o.space==='bath'?'#b0c4a9':'#b4c4aa';box(coating,L,.006,B,s,wh-.01,.017,c,.83,0,.004);box(coating,L,.006,B,.017,wh-.01,3.1,c,.83,0,.004)}
    for(let i=0;i<3;i++) {
      const g=new THREE.Group();root.add(g);floors.push(g);g.visible=i===0?primerOn:stage>=[2,3,5][i];
      const cut=false;
      if(cut)cutPlate(g,s,0,[.045,.045,.11][i],['#9faeb3','#4c796c','#c7bda5'][i],holes,[.94,.64,.34][i],[1.04,.76,.48][i]);
      else plate(g,L,B,s,3.1,0,[.045,.045,.11][i],['#9faeb3','#4c796c','#c7bda5'][i],holes,.025,i===1?.42:.82);
      if(i===1){
        box(g,L,.045,B,s,.20,.029,'#547f70',.45,0,.012);box(g,L,.045,B,.029,.20,3.1,'#547f70',.45,0,.012);
        cove(g,{axis:'x',at:B+.029},L+.03,R,.045,.09,'#628a78');
        cove(g,{axis:'z',at:L+.029},B+.12,1.55,.045,.09,'#628a78');
      }
      if(i===2){
        finishSurface=new THREE.Group();finishSurface.name='finish-surface';finishSurface.userData.finish=true;g.add(finishSurface);
        if(false) {
          cutPlate(g,s,.115,.028,'#e8e4d9',holes,.08,.18);
          for(let k=1;k<4;k++){
            const x=L+k*s/4;
            const end=x>.08?.18:1.55;
            box(g,x,.145,B,.005,.001,end-B,'#babeb0',.7,0,.001);
            const z=B+k*3.1/4;
            const right=z>.18?.08:R;
            box(g,L,.145,z,right-L,.001,.005,'#babeb0',.7,0,.001);
          }
        } else {
          const n=8,dx=s/n,dz=3.1/n,joint=.005;
          for(let ix=0;ix<n;ix++)for(let iz=0;iz<n;iz++) {
            const x=L+ix*dx+joint,z=B+iz*dz+joint,w=dx-joint*2,d=dz-joint*2;
            const tileHoles=[pipePos].filter(([px,pz,r])=>px-r>x&&px+r<x+w&&pz-r>z&&pz+r<z+d);
            finishedTile(finishSurface,x,z,w,d,finish.tile,drainPos,tileHoles);
          }
        }
      }
    }
    const thresholdWrap=threshold(root,stage,o.mode==='nodes'&&o.node===3);pipe(root,pipePos[0],pipePos[1]);
    const detailGroup=new THREE.Group();root.add(detailGroup);
    const reinforcement=new THREE.Group(),drainAssembly=new THREE.Group();
    reinforcement.name='buried-reinforcement';drainAssembly.name='drain-assembly';detailGroup.add(reinforcement,drainAssembly);
    if(reinfOn){pipeCollar(reinforcement,pipePos[0],pipePos[1],o.mode==='nodes'&&o.node===1);
      const col=o.mode==='nodes'&&o.node===0?'#d3b967':'#98b480';
      cove(reinforcement,{axis:'x',at:B+.015},L+.03,R,.007,.13,col);
      cove(reinforcement,{axis:'z',at:L+.015},B+.15,1.55,.007,.13,col);
    }
    const drainLid=drain(drainAssembly,drainPos[0],drainPos[1],o.mode==='nodes'&&o.node===2,reinforcement);
    const highlight=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(.46,.018,.46)),new THREE.LineBasicMaterial({color:'#b5985e',transparent:true,opacity:.85}));highlight.userData.ownedMaterial=true;root.add(highlight);
    // The "invisible line": a bright trace along the membrane's upper edge.
    const line=new THREE.Group(),lineMat=new THREE.MeshBasicMaterial({color:'#12c07c',transparent:true,opacity:0,depthWrite:false,toneMapped:false});
    const lb=new THREE.Mesh(new THREE.BoxGeometry(s,.024,.02),lineMat);lb.position.set(0,.245,B+.036);lb.userData.ownedMaterial=true;
    const ll=new THREE.Mesh(new THREE.BoxGeometry(.02,.024,3.1),lineMat);ll.position.set(L+.036,.245,0);
    line.add(lb,ll);line.visible=false;root.add(line);
    current={buildSize:s};
    current={finishSurface,highlight,detailGroup,reinforcement,drainAssembly,drainLid,stage,primerOn,size:s,wh,intro,coating,thresholdWrap,line,lineMat,finishTile:finish.tile,decor:residential(o,s,wh),flow:flowField(s,o.space),cuts:makeCuts(s,finish.tile),
      sweeps:{layers:floors.map(g=>sweep(g)),wall:sweep(coating,[0,1,0],0,wh),detail:sweep(detailGroup,[1,0,0],L,R),threshold:sweep(thresholdWrap,[1,0,0],-.67,.67)},water:waterSurface(s)};
    // Finishes that turn translucent in the see-through view.
    current.skins=[];current.decor.traverse(m=>{if(m.isMesh)current.skins.push(m)});floors[2].traverse(m=>{if(m.isMesh)current.skins.push(m)});
  }
  let size={w:390,h:240};
  function update(o) {
    const key=[o.space,o.mode,o.step,o.node,o.finished,o.motionKind==='intro'&&o.step===0].join('-');
    if(key!==signature){signature=key;build(o)}
    wallSet.visible=o.walls;
    if(current.section){
      const ys=[.012,.062,.115,.202];current.layers.forEach((g,i)=>g.position.y=ys[i]+o.spread*.16*i);current.drainTop.position.y=.257+o.spread*.48;
      const target=new THREE.Vector3(0,-.13,-.24),d=4.35/o.zoom;
      camera.position.set(target.x-Math.sin(o.yaw)*Math.cos(o.pitch)*d,target.y+Math.sin(o.pitch)*d,target.z+Math.cos(o.yaw)*Math.cos(o.pitch)*d);camera.lookAt(target);renderer.render(scene,camera);
      return labels([{text:'防水收進管壁',color:'#4c796c',p:[.15,.19,-.035]},{text:'補強及防水層',color:'#b39b54',p:[.50,.095,-.01]},{text:'排水管剖面',color:'#a4b6ab',p:[.14,-.54,0]}]);
    }
    floors[0].position.y=.015+o.spread*.40;floors[1].position.y=.072+o.spread*.88;floors[2].position.y=.125+o.spread*1.40;
    current.detailGroup.position.y=current.stage===5?floors[2].position.y+.145:current.stage>=3?floors[1].position.y+.05:current.primerOn?floors[0].position.y+.05:.005;
    const progress=Number.isFinite(o.progress)?o.progress:1;
    if(o.mode==='overview'&&o.finished&&o.motionKind==='assemble'){
      floors.forEach((g,i)=>g.position.y+=(1-progress)*(.12+i*.08));
      current.detailGroup.position.y=floors[2].position.y+.145;
    }
    const sw=current.sweeps;
    sw.layers.forEach(g=>g.set(1));sw.wall.set(1);sw.detail.set(1);sw.threshold.set(1);
    current.water.mesh.visible=false;
    if(o.mode==='steps'){
      if(current.intro){
        for(let i=0;i<3;i++){
          const p=clamp((progress-(2-i)*.13)/.56);
          floors[i].position.y+=p*(.52+i*.17);sw.layers[i].set(1-p);
        }
        sw.wall.set(1-clamp((progress-.25)/.55));sw.detail.set(1-clamp(progress/.5));sw.threshold.set(1-clamp(progress/.5));
      } else if(o.step===(o.space==='bath'?1:2)){sw.detail.set(progress)}
      else if(o.step===(o.space==='bath'?2:1)){sw.layers[0].set(clamp(progress/.6));sw.wall.set(clamp((progress-.3)/.7))}
      else if(o.step===3){sw.layers[1].set(progress)}
      else if(o.step===4){sw.threshold.set(progress)}
      else if(o.step===5){
        const fill=clamp(progress/.16)*(1-clamp((progress-.53)/.18));
        current.water.mesh.visible=fill>0;
        current.water.uniforms.uTime.value=(o.elapsed||0)*.001;
        current.water.uniforms.uOpacity.value=fill*.54;
        current.water.mesh.position.y=floors[1].position.y+.15;
        const restore=clamp((progress-.72)/.28);sw.layers[2].set(restore);
        floors[2].position.y+=(1-restore)*.50;
        if(restore<.95)current.detailGroup.position.y=floors[1].position.y+.05;
      }
    }
    let tourSpread=0,tourCut=0;
    if(o.tour&&o.node===2){
      tourCut=clamp((progress-.16)/.2)*(1-clamp((progress-.82)/.18));
      tourSpread=clamp((progress-.35)/.22)*(1-clamp((progress-.82)/.18));
      const restore=1-clamp((progress-.82)/.18);floors.forEach((g,i)=>g.position.y+=clamp((progress-[.5,.43,.34][i])/.15)*restore*[.08,.24,.45][i]);current.finishSurface.position.y=clamp((progress-.25)/.13)*restore*.25;
      current.detailGroup.position.y=THREE.MathUtils.lerp(floors[2].position.y+.145,.17+tourSpread*.35,tourCut);
      current.drainLid.position.y=clamp((progress-.17)/.12)*(1-clamp((progress-.82)/.18))*.65;
    }else {current.finishSurface.position.y=0;current.drainLid.position.y=o.mode==='nodes'&&o.node===2?clamp(progress)*.30:0;}
    // The finished grille shares the tile surface. Waterproof reinforcement stays
    // with the membrane beneath it and is revealed only by inspection/disassembly.
    const finishedView=current.stage===5&&((o.mode==='overview'&&o.spread<.025&&!o.sectionCut)||(o.mode==='steps'&&o.step===5&&progress>.995)||(o.tour&&(progress<.16||progress>.995)));
    current.reinforcement.visible=!finishedView;
    current.reinforcement.position.y=current.stage===5?floors[1].position.y+.05-current.detailGroup.position.y:0;
    const finishAmount=current.stage!==5?0:o.tour?1-tourCut:o.mode==='steps'&&o.step===5?clamp((progress-.72)/.28):1;
    current.drainAssembly.position.y=-.044*finishAmount;
    current.highlight.visible=o.mode==='nodes'&&o.node===2;current.highlight.position.set(drainPos[0],current.detailGroup.position.y+current.drainAssembly.position.y+current.drainLid.position.y+.046,drainPos[1]);
    if(o.mode==='nodes'){wallSet.traverse(m=>{if(m.isMesh){m.material.transparent=true;m.material.opacity=.52}})}
    current.decor.visible=o.walls&&o.spread<.025&&((o.mode==='overview'&&!o.sectionCut)||(o.tour&&progress>.97));
    // At rest the front corner stays stepped open, so every layer beneath the
    // tile is visible before any control is touched.
    const userCut=o.sectionCut||0,restCut=o.mode==='overview'?.2*(userCut>0?1:1-clamp(o.spread/.2)):0;
    const cutNow=o.tour?tourCut:restCut+(1-restCut)*userCut;
    applyCut(cutNow,o.tour?.09:.15);
    const see=o.mode==='overview'?clamp(o.xray||0):0,skin=1-see*.92;
    for(const m of current.skins){
      const base=m.userData.baseOpacity??1,translucent=base<1||skin<.999;
      if(m.material.transparent!==translucent){m.material.transparent=translucent;m.material.needsUpdate=true}
      m.material.opacity=base*skin;m.material.depthWrite=base>=1&&skin>.9;if(skin<.6)m.castShadow=false;
    }
    const glow=(group,color,k)=>group?.traverse(m=>{if(m.isMesh&&m.material.emissive){m.material.emissive.set(color);m.material.emissiveIntensity=k*see}});
    glow(floors[1],'#0f8a5c',.85);glow(current.coating,'#4fae80',.4);glow(current.thresholdWrap,'#0f8a5c',.85);
    current.line.visible=see>.01&&floors[1].visible;current.line.position.y=floors[1].position.y+.045;current.lineMat.opacity=see;
    const flowing=o.waterOn||(o.tour&&progress>.6&&progress<.82);
    current.flow.points.visible=!!flowing;
    if(flowing){
      const flow=current.flow,t=(o.elapsed||0)/1000,dx=drainPos[0],dz=drainPos[1];
      for(let i=0;i<flow.n;i++){
        const phase=(t*.25+i/flow.n)%1;let x,y,z;
        const sx=o.space==='bath'?-1.05+Math.sin(i*2.2)*.13:Math.sin(i*4.1)*(current.size*.43),sz=o.space==='bath'?-1.05+Math.cos(i*2.2)*.13:Math.cos(i*2.9)*1.4;
        if(phase<.4){x=sx;z=sz;y=.29+(1-phase/.4)*1.12}
        else{const q=(phase-.4)/.6;x=sx+(dx-sx)*q;z=sz+(dz-sz)*q;y=.29-q*.055}
        flow.positions.set([x,y,z],i*3);
      }flow.points.geometry.attributes.position.needsUpdate=true;
    }
    const homeY=o.space==='bath'?.74:.42,home=(o.space==='bath'?8.1:o.space==='terrace'?7.3:6.9);
    const target=new THREE.Vector3(0,homeY,0);let distance=home/o.zoom;
    if(o.mode==='nodes'){
      const points=[[-current.size/2+.18,.28,-.8],[pipePos[0],.4,pipePos[1]],[drainPos[0],.22,drainPos[1]],[0,.3,1.45]];
      const close=clamp(progress/.22);target.lerp(new THREE.Vector3(...points[o.node]),close*.8);distance*=1-close*.40;if(o.tour&&progress>.82){const restore=clamp((progress-.82)/.18);distance=THREE.MathUtils.lerp(distance,home/o.zoom,restore);target.lerp(new THREE.Vector3(0,homeY,0),restore)}
    }
    distance*=Math.max(1,1.40/(size.w/size.h));if(size.w/size.h>3.2)distance*=1.04;
    camera.position.set(target.x-Math.sin(o.yaw)*Math.cos(o.pitch)*distance,target.y+Math.sin(o.pitch)*distance,target.z+Math.cos(o.yaw)*Math.cos(o.pitch)*distance);
    camera.lookAt(target);
    // On phones the model sits slightly left, leaving the right edge for layer tags.
    if(size.w<520)camera.translateX(.4);
    renderer.render(scene,camera);
    if(o.mode==='steps'&&o.step===3&&progress>.82)return labels([{text:o.space==='bath'?'上翻 ≥200 mm':'立面連續收頭',color:'#4c796c',p:[-current.size/2+.05,floors[1].position.y+.23,-.9]},{text:o.space==='bath'?'搭接 ≥150 mm':'依核准尺寸搭接',color:'#b79a54',p:[-.7,floors[1].position.y+.06,-1.25]}]);
    if(o.mode==='steps'&&o.step===5&&progress<.72)return labels([{text:'試水示意',color:'#64acbf',p:[.7,current.water.mesh.position.y,-.1]}]);
    if(o.mode==='overview'&&cutNow>.001){
      const R=current.size/2,X=i=>Math.min(R,current.cuts[i].planes[0].constant),zf=1.5;
      return labels([
        {text:'完成面',color:current.finishTile,p:[X(3)-.14,floors[2].position.y+.143,zf]},
        {text:'保護層',color:'#c2a857',p:[(X(3)+X(2))/2,floors[2].position.y+.11,zf]},
        {text:'PU 防水層',color:'#4c796c',p:[(X(2)+X(1))/2,floors[1].position.y+.045,zf]},
        {text:o.space==='bath'?'彈泥層':'底塗層',color:'#8498c5',p:[(X(1)+X(0))/2,floors[0].position.y+.045,zf]},
        {text:'RC 結構',color:'#899da1',p:[(X(0)+R)/2,0,zf]}]);
    }
    if(o.mode==='nodes')return labels([{text:o.node===2?(o.tour?['排水口・近距觀察','地坪剖切','補強與防水連續接續','水流原理示意','完成面復位'][Math.min(4,Math.floor(progress*5))]:'排水口收頭') : ['R 角與跨角補強','管根連續補強','','門檻連續包覆'][o.node],color:'#ad915e',p:o.node===2?[drainPos[0],current.detailGroup.position.y+.1,drainPos[1]]:o.node===1?[pipePos[0],.4,pipePos[1]]:o.node===3?[0,.24,1.4]:[-current.size/2+.1,.2,-1.4]}]);
    return [];
  }
  function labels(items){
    camera.updateMatrixWorld();return items.map(a=>{const p=new THREE.Vector3(...a.p).project(camera);return {...a,x:(p.x+1)*size.w/2,y:(1-p.y)*size.h/2}});
  }
  function hotspots(){
    if(current.section)return [];
    const h=current.detailGroup?.position.y||.1;
    return labels([{nodeId:0,text:'牆角',p:[-current.size/2+.15,h+.12,-.9]},{nodeId:1,text:'管邊',p:[pipePos[0],h+.12,pipePos[1]]},{nodeId:2,text:'排水口',p:[drainPos[0],h+.05,drainPos[1]]},{nodeId:3,text:'門檻',p:[0,.23,1.5]}]);
  }
  function resize(w,h){size={w,h};renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
  function pickLayer(x,y){
    const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(x/size.w*2-1,1-y/size.h*2),camera);
    for(const hit of ray.intersectObject(root,true)){
      const m=hit.object,i=m.userData.layerIndex;if(i===undefined||!m.visible)continue;let ancestor=m.parent,hidden=false;while(ancestor){if(!ancestor.visible){hidden=true;break}ancestor=ancestor.parent}if(hidden)continue;
      if(m.material.clippingPlanes?.length&&m.material.clippingPlanes.every(p=>p.distanceToPoint(hit.point)<0))continue;
      if(i<0)return 4;if(i===0)return 3;if(i===1)return 2;return m.parent?.userData.finish?0:1;
    }return null;
  }
  function dispose(){clear();for(const m of materials.values())m.dispose();for(const t of [grain,brushed,stone,membrane,smooth])t.dispose();environment.dispose();shadow.geometry.dispose();shadow.material.dispose();renderer.dispose()}
  return {update,resize,hotspots,pickLayer,dispose};
}
