/* 3D healthy sperm: geometry + swimming simulation. Needs three.min.js, OrbitControls.js, data.js.
   Units are micrometres. Tail thickness is exaggerated ~1.6x so internal parts are visible. */
(function(){
'use strict';
const THREE=window.THREE, V3=THREE.Vector3;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const lerp=(a,b,x)=>a+(b-a)*x;
const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};

/* ---------- dimensions along the tail (s = distance from the neck) ---------- */
const D={neck:.9, mid:6.9, prin:46.9, L:51.9};
const M=220, DS=D.L/M, SS=new Float32Array(M+1); for(let j=0;j<=M;j++) SS[j]=j*DS;
const idx=s=>clamp(Math.round(s/DS),0,M);
function Rmem(s){
  if(s<D.neck) return lerp(.5,.62,s/D.neck);
  if(s<D.mid-.2) return lerp(.62,.8,sm(D.neck,D.neck+.5,s));
  if(s<D.mid+.2) return lerp(.8,.5,sm(D.mid-.2,D.mid+.2,s));
  if(s<D.prin) return lerp(.5,.34,(s-D.mid)/(D.prin-D.mid));
  return lerp(.34,.05,Math.pow((s-D.prin)/(D.L-D.prin),.85));
}

/* ---------- state shared with the UI ---------- */
const ST={mode:'active',speed:.12,helix:false,swim:true,activity:false,atp:false,t:0,pinned:null};

/* ---------- centreline kinematics (inextensible travelling wave) ---------- */
const P=new Float32Array(3*(M+1)),T=new Float32Array(3*(M+1)),Nn=new Float32Array(3*(M+1)),Bn=new Float32Array(3*(M+1)),Kv=new Float32Array(3*(M+1));
function solve(t){
  const m=MODES[ST.mode], k=2*Math.PI/m.wl, om=2*Math.PI*m.f;
  let x=0,y=0,z=0;
  for(let j=0;j<=M;j++){
    const s=SS[j], amp=m.A*(.08+.92*sm(.9,30,s));
    const th=amp*Math.sin(k*s-om*t)+m.bias*sm(2,30,s);
    const ps=ST.helix?amp*Math.sin(k*s-om*t-1.5708):0, cp=Math.cos(ps);
    const tx=-Math.cos(th)*cp, ty=Math.sin(th)*cp, tz=Math.sin(ps), q=3*j;
    T[q]=tx;T[q+1]=ty;T[q+2]=tz;
    if(j>0){x+=(T[q-3]+tx)*.5*DS;y+=(T[q-2]+ty)*.5*DS;z+=(T[q-1]+tz)*.5*DS;}
    P[q]=x;P[q+1]=y;P[q+2]=z;
  }
  let nx=0,ny=1,nz=0;                        // parallel-transport frame
  for(let j=0;j<=M;j++){
    const q=3*j, tx=T[q],ty=T[q+1],tz=T[q+2], d=nx*tx+ny*ty+nz*tz;
    nx-=d*tx;ny-=d*ty;nz-=d*tz; const l=Math.hypot(nx,ny,nz); nx/=l;ny/=l;nz/=l;
    Nn[q]=nx;Nn[q+1]=ny;Nn[q+2]=nz;
    Bn[q]=ty*nz-tz*ny; Bn[q+1]=tz*nx-tx*nz; Bn[q+2]=tx*ny-ty*nx;
  }
  for(let j=0;j<M;j++) for(let c=0;c<3;c++) Kv[3*j+c]=(T[3*j+3+c]-T[3*j+c])/DS;
  for(let c=0;c<3;c++) Kv[3*M+c]=Kv[3*M-3+c];
}

/* ---------- scene ---------- */
const root=document.getElementById('view3d');
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
root.appendChild(renderer.domElement);
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x070c13);
const camera=new THREE.PerspectiveCamera(38,1,.05,600); camera.position.set(-18,20,70);
const controls=new THREE.OrbitControls(camera,renderer.domElement);
controls.enableDamping=true; controls.dampingFactor=.08; controls.target.set(-24,0,0); controls.minDistance=2.5; controls.maxDistance=200;
scene.add(new THREE.HemisphereLight(0xcfe3ff,0x1a1230,.9));
const key=new THREE.DirectionalLight(0xffffff,.9); key.position.set(30,50,40); scene.add(key);
const rim=new THREE.DirectionalLight(0x6aa8ff,.5); rim.position.set(-40,-20,-30); scene.add(rim);
function resize(){const w=root.clientWidth,h=root.clientHeight;renderer.setSize(w,h,false);renderer.domElement.style.width=w+'px';renderer.domElement.style.height=h+'px';camera.aspect=w/h;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(root); resize();

/* ---------- materials, grouped by anatomical part ---------- */
const byPart={}, layerObjs={}, pickables=[], membranes=[];
function mat(part,opts){const m=new THREE.MeshStandardMaterial(Object.assign({roughness:.5,metalness:.05},opts));m.userData.base=m.emissive.clone();(byPart[part]=byPart[part]||[]).push(m);return m;}
function reg(layer,obj,part){obj.userData.part=part;(layerObjs[layer]=layerObjs[layer]||[]).push(obj);if(part==='membrane')membranes.push(obj);else pickables.push(obj);}

const M_mem=mat('membrane',{color:0xcbd5e1,transparent:true,opacity:.2,depthWrite:false,roughness:.2,side:THREE.DoubleSide});
const M_acr=mat('acrosome',{color:0xfde68a,emissive:0x000000,transparent:true,opacity:.93,side:THREE.DoubleSide,roughness:.35});
function dnaTexture(){
  const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');
  g.fillStyle='#0b3350';g.fillRect(0,0,1024,512);
  for(let i=0;i<1100;i++){const x=Math.random()*1024,y=Math.random()*512;g.strokeStyle='#67e8f9';g.lineWidth=2.4;g.beginPath();g.ellipse(x,y,9,6,0,0,6.3);g.stroke();g.fillStyle='#08203a';g.beginPath();g.ellipse(x,y,3,2,0,0,6.3);g.fill();}
  for(let i=0;i<60;i++){g.fillStyle='#fbbf24';g.beginPath();g.arc(Math.random()*1024,Math.random()*512,4,0,6.3);g.fill();}
  const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;return t;}
const M_dna=mat('dna',{map:dnaTexture(),roughness:.7});
const M_cen=mat('centrioles',{color:0xf0abfc,roughness:.4});
const M_mito=mat('mito',{color:0xfb923c,roughness:.45});
const M_ann=mat('annulus',{color:0xfda4af,roughness:.4});
const M_odf=mat('odf',{color:0x94a3b8,roughness:.5});
const M_axo=mat('axo',{color:0xffffff,vertexColors:true,roughness:.35});
function fsTexture(){
  const c=document.createElement('canvas');c.width=2048;c.height=128;const g=c.getContext('2d');
  g.fillStyle='#fff';for(let i=0;i<82;i++) g.fillRect(i*25,0,7,128);
  g.fillRect(0,26,2048,14);g.fillRect(0,88,2048,14);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
const M_fs=mat('fs',{color:0xa78bfa,map:fsTexture(),transparent:true,alphaTest:.35,side:THREE.DoubleSide,roughness:.4});

/* ---------- deformable tube along the centreline ---------- */
const trig={}; const tg=K=>trig[K]||(trig[K]={c:Array.from({length:K+1},(_,k)=>Math.cos(k/K*6.2832)),s:Array.from({length:K+1},(_,k)=>Math.sin(k/K*6.2832))});
class Tube{
  constructor(o){
    this.j0=idx(o.s0);this.j1=idx(o.s1);const J=this.J=this.j1-this.j0+1,K=this.K=o.K,R=this.R=K+1;
    this.ro=new Float32Array(J);this.rt=new Float32Array(J);
    for(let i=0;i<J;i++){const s=SS[this.j0+i];this.ro[i]=o.ro?o.ro(s):0;this.rt[i]=o.rt(s)*Math.min(1,i/2,(J-1-i)/2);}
    this.cs=Math.cos(o.phi||0);this.sn=Math.sin(o.phi||0);this.phi=o.phi||0;
    const n=J*R;this.pos=new Float32Array(n*3);this.nor=new Float32Array(n*3);const uv=new Float32Array(n*2),ix=[];
    for(let j=0;j<J;j++)for(let k=0;k<R;k++){uv[(j*R+k)*2]=j/(J-1);uv[(j*R+k)*2+1]=k/K;}
    for(let j=0;j<J-1;j++)for(let k=0;k<K;k++){const a=j*R+k,b=a+1,c=a+R,d=c+1;ix.push(a,b,c,b,d,c);}
    const g=this.geo=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(this.pos,3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal',new THREE.BufferAttribute(this.nor,3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(ix);
    if(o.vcol){this.col=new Float32Array(n*3).fill(.9);g.setAttribute('color',new THREE.BufferAttribute(this.col,3).setUsage(THREE.DynamicDrawUsage));}
    g.boundingSphere=new THREE.Sphere(new V3(-26,0,0),90);
    this.mesh=new THREE.Mesh(g,o.mat);this.mesh.frustumCulled=false;
  }
  update(){
    const {J,R,K,j0,ro,rt,cs,sn,pos,nor}=this, {c:ca,s:sa}=tg(K);
    for(let i=0;i<J;i++){
      const q=3*(j0+i), px=P[q],py=P[q+1],pz=P[q+2], nx=Nn[q],ny=Nn[q+1],nz=Nn[q+2], bx=Bn[q],by=Bn[q+1],bz=Bn[q+2];
      const r0=ro[i], ox=px+r0*(cs*nx+sn*bx), oy=py+r0*(cs*ny+sn*by), oz=pz+r0*(cs*nz+sn*bz), r=rt[i];
      for(let k=0;k<R;k++){
        const rx=ca[k]*nx+sa[k]*bx, ry=ca[k]*ny+sa[k]*by, rz=ca[k]*nz+sa[k]*bz, v=(i*R+k)*3;
        pos[v]=ox+r*rx;pos[v+1]=oy+r*ry;pos[v+2]=oz+r*rz; nor[v]=rx;nor[v+1]=ry;nor[v+2]=rz;
      }
    }
    this.geo.attributes.position.needsUpdate=true;this.geo.attributes.normal.needsUpdate=true;
  }
  paint(fn){ // fn(sampleIndex, out[r,g,b])
    const out=[0,0,0],{J,R,col}=this;
    for(let i=0;i<J;i++){fn(this.j0+i,out);for(let k=0;k<R;k++){const v=(i*R+k)*3;col[v]=out[0];col[v+1]=out[1];col[v+2]=out[2];}}
    this.geo.attributes.color.needsUpdate=true;
  }
}
const tubes=[], doublets=[];
function addTube(layer,part,o){const t=new Tube(o);scene.add(t.mesh);reg(layer,t.mesh,part);tubes.push(t);return t;}

/* ---------- tail ---------- */
addTube('membrane','membrane',{s0:0,s1:D.L,K:28,mat:M_mem,rt:Rmem});
const ringR=s=>Math.min(.17,Rmem(s)*.5), dr=s=>Math.min(.042,Rmem(s)*.18);
for(let i=0;i<9;i++){const t=addTube('axo','axo',{s0:.3,s1:D.L-.4,K:8,mat:M_axo,vcol:true,phi:i*Math.PI*2/9,ro:ringR,rt:dr});doublets.push(t);}
[0,Math.PI].forEach(ph=>addTube('axo','axo',{s0:.3,s1:D.L-.8,K:8,mat:M_axo,vcol:true,phi:ph,ro:()=>.045,rt:()=>.03}));
for(let i=0;i<9;i++){
  const dense=i===2||i===7;           // fibres 3 and 8 are replaced by FS columns in the principal piece
  addTube('odf','odf',{s0:D.neck,s1:D.prin*.92,K:10,mat:M_odf,phi:i*Math.PI*2/9,
    ro:s=>Math.min(.31,Rmem(s)*.62),
    rt:s=>{const base=lerp(.085,.02,sm(D.mid,D.prin*.9,s));return dense?base*(1-sm(D.mid,D.mid+.6,s)):base;}});
}
addTube('fs','fs',{s0:D.mid,s1:D.prin,K:32,mat:M_fs,rt:s=>Rmem(s)*.9});

/* mitochondrial helix: ~60 mitochondria in ~11 turns around the axoneme */
const mitoGroup=new THREE.Group();scene.add(mitoGroup);const mitos=[],NM=66,TURNS=11;
{const g=new THREE.SphereGeometry(1,14,10);
 for(let i=0;i<NM;i++){const m=new THREE.Mesh(g,M_mito);m.matrixAutoUpdate=false;m.frustumCulled=false;
   m.userData={s:1.15+i*(5.55/NM),phi:i*2*Math.PI*TURNS/NM};mitoGroup.add(m);mitos.push(m);reg('mito',m,'mito');}}
const _X=new V3(),_Y=new V3(),_Z=new V3(),_Tt=new V3(),_N=new V3(),_B=new V3(),_m=new THREE.Matrix4();
function frameAt(j){const q=3*j;_Tt.set(T[q],T[q+1],T[q+2]);_N.set(Nn[q],Nn[q+1],Nn[q+2]);_B.set(Bn[q],Bn[q+1],Bn[q+2]);return q;}
function updateMito(){
  for(const m of mitos){
    const j=idx(m.userData.s),q=frameAt(j),ph=m.userData.phi,c=Math.cos(ph),s=Math.sin(ph),r=.56;
    const er=new V3().addScaledVector(_N,c).addScaledVector(_B,s), ef=new V3().addScaledVector(_N,-s).addScaledVector(_B,c);
    _X.copy(ef).multiplyScalar(2*Math.PI*r).addScaledVector(_Tt,.5).normalize();
    _Z.crossVectors(_X,er).normalize();
    m.matrix.makeBasis(_X.clone().multiplyScalar(.33),er.clone().multiplyScalar(.12),_Z.multiplyScalar(.16)).setPosition(P[q]+er.x*r,P[q+1]+er.y*r,P[q+2]+er.z*r);
    m.matrixWorldNeedsUpdate=true;
  }
}
/* annulus + centrioles (rigid pieces that follow the centreline frame) */
const ann=new THREE.Mesh(new THREE.TorusGeometry(.56,.1,12,32),M_ann);ann.matrixAutoUpdate=false;ann.frustumCulled=false;scene.add(ann);reg('mito',ann,'annulus');
const cenP=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.5,16),M_cen),cenD=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.62,16),M_cen);
[cenP,cenD].forEach(c=>{c.matrixAutoUpdate=false;c.frustumCulled=false;scene.add(c);reg('centrioles',c,'centrioles');});
function updateRigid(){
  frameAt(idx(D.mid));ann.matrix.makeBasis(_N,_B,_Tt).setPosition(P[3*idx(D.mid)],P[3*idx(D.mid)+1],P[3*idx(D.mid)+2]);ann.matrixWorldNeedsUpdate=true;
  frameAt(idx(.3));cenP.matrix.makeBasis(_N,_B,_Z.crossVectors(_N,_B)).setPosition(P[3*idx(.3)],P[3*idx(.3)+1],P[3*idx(.3)+2]);cenP.matrixWorldNeedsUpdate=true;
  frameAt(idx(.72));cenD.matrix.makeBasis(_N,_Tt,_Z.crossVectors(_N,_Tt)).setPosition(P[3*idx(.72)],P[3*idx(.72)+1],P[3*idx(.72)+2]);cenD.matrixWorldNeedsUpdate=true;
}

/* ---------- head (pear-shaped, flattened) ---------- */
const head=new THREE.Group();scene.add(head);
function headGeo(sc,thetaLen){
  const g=new THREE.SphereGeometry(1,52,34,0,Math.PI*2,0,thetaLen||Math.PI);g.rotateZ(-Math.PI/2);
  const p=g.attributes.position,n=g.attributes.normal,a=2.55*sc,b=1.6*sc,c=.85*sc;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ty=.8+.2*(-x);
    p.setXYZ(i,x*a+2.4,y*b*ty,z*c*ty);
    const nx=x/a,ny=y/(b*ty),nz=z/(c*ty),l=Math.hypot(nx,ny,nz);n.setXYZ(i,nx/l,ny/l,nz/l);}
  return g;
}
const headMem=new THREE.Mesh(headGeo(1.0),M_mem);headMem.renderOrder=10;head.add(headMem);reg('membrane',headMem,'membrane');
const nuc=new THREE.Mesh(headGeo(.9),M_dna);head.add(nuc);reg('dna',nuc,'dna');
const acro=new THREE.Mesh(headGeo(.965,1.22),M_acr);head.add(acro);reg('acrosome',acro,'acrosome');
tubes[0].mesh.renderOrder=10;
const _q0=new V3(1,0,0),_tb=new V3();
function updateHead(){_tb.set(-T[0],-T[1],-T[2]);head.quaternion.setFromUnitVectors(_q0,_tb);}

/* ---------- acrosome reaction (button) ---------- */
const NV=70,vPos=new Float32Array(NV*3),vVel=[];
const vGeo=new THREE.BufferGeometry();vGeo.setAttribute('position',new THREE.BufferAttribute(vPos,3));
const vMat=new THREE.PointsMaterial({color:0xfde68a,size:.3,transparent:true,opacity:0,depthWrite:false});
const vPts=new THREE.Points(vGeo,vMat);vPts.frustumCulled=false;head.add(vPts);
let ar=-1;
function startAR(){ar=0;for(let i=0;i<NV;i++){const th=Math.random()*1.1,ph=Math.random()*6.28;
  const x=Math.cos(th),y=Math.sin(th)*Math.cos(ph),z=Math.sin(th)*Math.sin(ph);
  vPos[3*i]=2.4+x*2.55*1.0;vPos[3*i+1]=y*1.4;vPos[3*i+2]=z*.8;vVel[i]=[x*(.6+Math.random()),y*(.6+Math.random()),z*(.6+Math.random())];}vMat.opacity=1;}
function resetAR(){ar=-1;vMat.opacity=0;M_acr.opacity=.93;acro.scale.set(1,1,1);acro.visible=true;}
function updateAR(dt){
  if(ar<0)return;ar+=dt;const p=clamp(ar/2.6);
  M_acr.opacity=.93*(1-sm(.15,.75,p));const sc=1+.1*p;acro.scale.set(sc,sc,sc);
  for(let i=0;i<NV;i++){vPos[3*i]+=vVel[i][0]*dt;vPos[3*i+1]+=vVel[i][1]*dt;vPos[3*i+2]+=vVel[i][2]*dt;}
  vGeo.attributes.position.needsUpdate=true;vMat.opacity=1-sm(.6,1,p);
  if(p>=1){acro.visible=false;}
}

/* ---------- particles: ATP flow + "swimming" water cue ---------- */
const NA=160,aGeo=new THREE.BufferGeometry(),aPos=new Float32Array(NA*3),aS=[],aSp=[],aAng=[],aRad=[];
for(let i=0;i<NA;i++){aS.push(1+Math.random()*50);aSp.push(4+Math.random()*5);aAng.push(Math.random()*6.28);aRad.push(.08+Math.random()*.3);}
aGeo.setAttribute('position',new THREE.BufferAttribute(aPos,3));
const atpPts=new THREE.Points(aGeo,new THREE.PointsMaterial({color:0xfef08a,size:.28,transparent:true,opacity:.95,depthWrite:false,blending:THREE.AdditiveBlending}));
atpPts.frustumCulled=false;atpPts.visible=false;scene.add(atpPts);
function updateATP(dt){
  if(!ST.atp){atpPts.visible=false;return;}atpPts.visible=true;
  for(let i=0;i<NA;i++){aS[i]+=aSp[i]*dt*(ST.speed*6+.3);if(aS[i]>D.L-1)aS[i]=1.1;
    const j=idx(aS[i]),q=3*j,c=Math.cos(aAng[i])*Math.min(aRad[i],Rmem(aS[i])*.8),s=Math.sin(aAng[i])*Math.min(aRad[i],Rmem(aS[i])*.8);
    aPos[3*i]=P[q]+c*Nn[q]+s*Bn[q];aPos[3*i+1]=P[q+1]+c*Nn[q+1]+s*Bn[q+1];aPos[3*i+2]=P[q+2]+c*Nn[q+2]+s*Bn[q+2];}
  aGeo.attributes.position.needsUpdate=true;
}
const NW=420,wGeo=new THREE.BufferGeometry(),wPos=new Float32Array(NW*3);
for(let i=0;i<NW;i++){wPos[3*i]=-95+Math.random()*150;wPos[3*i+1]=(Math.random()-.5)*60;wPos[3*i+2]=(Math.random()-.5)*60;}
wGeo.setAttribute('position',new THREE.BufferAttribute(wPos,3));
const wPts=new THREE.Points(wGeo,new THREE.PointsMaterial({color:0x6b87a8,size:.22,transparent:true,opacity:.55,depthWrite:false}));wPts.frustumCulled=false;scene.add(wPts);
function updateWater(dt){
  wPts.visible=ST.swim;if(!ST.swim)return;
  const v=(ST.mode==='active'?40:ST.mode==='hyper'?18:0)*ST.speed;
  for(let i=0;i<NW;i++){wPos[3*i]-=v*dt;if(wPos[3*i]<-95)wPos[3*i]+=150;}
  wGeo.attributes.position.needsUpdate=true;
}

/* ---------- dynein-activity colouring: which side of the bend each doublet is on ---------- */
const BASE=[.89,.91,.94],HOT=[1,.48,.1],COOL=[.22,.74,.97];let painted=false;
function paintDoublets(){
  if(!ST.activity){if(painted){doublets.forEach(d=>d.paint((j,o)=>{o[0]=BASE[0];o[1]=BASE[1];o[2]=BASE[2];}));painted=false;}return;}
  doublets.forEach((d,i)=>{const cs=d.cs,sn=d.sn;
    d.paint((j,o)=>{const q=3*j,ox=cs*Nn[q]+sn*Bn[q],oy=cs*Nn[q+1]+sn*Bn[q+1],oz=cs*Nn[q+2]+sn*Bn[q+2];
      const a=clamp(-(Kv[q]*ox+Kv[q+1]*oy+Kv[q+2]*oz)/(ST.mode==='hyper'?.2:.1),-1,1),C=a>0?HOT:COOL,w=Math.abs(a);
      o[0]=lerp(BASE[0],C[0],w);o[1]=lerp(BASE[1],C[1],w);o[2]=lerp(BASE[2],C[2],w);});});
  painted=true;
}

/* ---------- loop ---------- */
let last=performance.now();
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(ST.mode!=='dead') ST.t+=dt*ST.speed;
  solve(ST.t);
  for(const t of tubes)t.update();
  updateMito();updateRigid();updateHead();updateAR(dt);updateATP(dt);updateWater(dt);paintDoublets();
  tweenCam(now);controls.update();renderer.render(scene,camera);requestAnimationFrame(frame);
}

/* ---------- camera fly-to ---------- */
const REG={whole:{t:[-24,0,0],d:82},head:{t:[2.4,0,0],d:9.5},neck:{t:[0,0,0],d:5},mid:{t:[-3.9,0,0],d:8.5},principal:{t:[-27,0,0],d:26},end:{t:[-49,0,0],d:11}};
let tw=null;
function fly(name){const r=REG[name];if(!r)return;const dir=camera.position.clone().sub(controls.target).normalize();
  tw={t0:performance.now(),dur:900,fp:camera.position.clone(),ft:controls.target.clone(),tt:new V3(...r.t),tp:new V3(...r.t).addScaledVector(dir,r.d)};}
function tweenCam(now){if(!tw)return;const k=clamp((now-tw.t0)/tw.dur),e=k*k*(3-2*k);
  controls.target.lerpVectors(tw.ft,tw.tt,e);camera.position.lerpVectors(tw.fp,tw.tp,e);if(k>=1)tw=null;}

/* ---------- API for the UI file ---------- */
function setHighlight(part){Object.keys(byPart).forEach(k=>byPart[k].forEach(m=>{if(k===part){m.emissive.setHex(0xffffff);m.emissiveIntensity=.35;}else{m.emissive.copy(m.userData.base);m.emissiveIntensity=1;}}));}
function setLayer(name,on){(layerObjs[name]||[]).forEach(o=>o.visible=on);if(name==='acrosome'&&on&&ar>=0&&ar/2.6>=1)acro.visible=false;}
function pick(ev){
  const rc=new THREE.Raycaster(),r=renderer.domElement.getBoundingClientRect();
  const v=new THREE.Vector2((ev.clientX-r.left)/r.width*2-1,-((ev.clientY-r.top)/r.height)*2+1);rc.setFromCamera(v,camera);
  let h=rc.intersectObjects(pickables.filter(o=>o.visible),false)[0];
  if(!h)h=rc.intersectObjects(membranes.filter(o=>o.visible),false)[0];
  return h?{part:h.object.userData.part,point:h.point}:null;
}
window.S3D={ST,controls,fly,setLayer,setHighlight,pick,startAR,resetAR,dom:renderer.domElement};
solve(0);requestAnimationFrame(frame);
})();
