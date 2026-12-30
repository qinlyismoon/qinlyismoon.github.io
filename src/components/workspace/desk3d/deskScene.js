/**
 * Desk 2.5D scene: an isometric room drawn with three.js.
 *
 * Flat fills from the desk palette, one stroke voice (fat lines + inverted-hull
 * silhouettes, outlines toned from each fill), a finite gridded floor and two
 * walls. Visitors can rearrange furniture and objects in edit mode; the layout
 * resets to src/lib/desk3dLayout.json on every load. Sound, theme, lamp and
 * music state are owned by the React layer and reach this module through `cb`.
 */
import * as THREE from "three";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { PORTFOLIO_LINKS } from "../../../lib/links";
import DEFAULT_LAYOUT from "../../../lib/desk3dLayout.json";

const T = { ...THREE, LineSegmentsGeometry, LineMaterial, LineSegments2, RoundedBoxGeometry };

export function createDeskScene(stageEl, cb = {}) {
const cv=document.createElement('canvas');cv.className='desk3d__canvas';stageEl.prepend(cv);
const LINKS={portfolio:PORTFOLIO_LINKS.portfolio,thesis:PORTFOLIO_LINKS.mfaThesis,rednote:PORTFOLIO_LINKS.rednote};
const C={rug:0xe4dac8,rugBand:0x3d3c3a,bauBlue:0x5674a6,bauRed:0xc8604a,bauYellow:0xe2b450,bauInk:0x3d3c3a,sofaB:0x6a84ad,sofa:0xeee5d6,sofaDim:0xd9ccb7,throwB:0xd9a78e,uke:0xd9b48a,ukeNeck:0xb98d62,floor:0xeeedea,wallA:0xfafaf9,wallB:0xf0f0ee,oak:0xe6d2b2,deskTopW:0xe8e0d1,lily:0xfcfbf7,oakD:0xd8c19c,chair:0xf6f6f4,cushion:0x9db59a,cart:0xf3f3f1,terra:0xd9a78e,pinkPot:0xe9c0b3,frame2:0xf0f0ee,steel:0xf4f4f2,deskTop:0xd6b48c,desk:0xc9a27a,handle:0x9c7a58,shelf:0xc9a27a,white:0xfafaf8,teal:0x86a8a8,tealD:0x6a8e90,pink:0xe0a396,yellow:0xf2e6bd,glass:0xe8efec,matcha:0x9db59a,frame:0xe6d5b8,cork:0xf1e6cf,note1:0xfffdf6,note3:0xebb9ad,note4:0x9db8b8,leaf:0x8fae8b,leafL:0xadc6a6,leafD:0x76957a,pot:0xe9dccb,wire:0xf1f1ef,speaker:0xdcd8d2,cone:0xc4bfb8,dark:0x3a3f42,winFrame:0xe2e6e8,skyDay:0xd9e8f4,skyNight:0x3a4c58,bush:0xa3b59e,bushL:0xb5c6b0,bushM:0x93a492,moon:0xf5d76e,bookA:0xc98a7d,bookB:0x6f9496,bookC:0xf1e7d6,bookD:0x88a9a6};
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer;
try{renderer=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(err){if(cb.onError)cb.onError(err);return null}
/* phones get their full pixel density (small canvas, thin lines need it); large screens stay at 2x */
renderer.setPixelRatio(Math.min(devicePixelRatio||1,Math.min(innerWidth,innerHeight)<700?3:2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene();
const cam=new T.OrthographicCamera(-1,1,1,-1,0.1,100);
const target=new T.Vector3(3.7,1.9,3.7);
const hemi=new T.HemisphereLight(0xffffff,0xe8e4dd,0.72);scene.add(hemi);
/* key light from the open corner: lit tops, shaded sides, soft shadows toward the walls */
const sun=new T.DirectionalLight(0xffffff,0.46);sun.position.set(10.5,11,8);sun.target.position.set(4,0,4);scene.add(sun,sun.target);
/* day: light from above the open corner. night: moonlight through the window on the left wall */
/* lamp on: ceiling light almost straight above. lamp off: daylight (high) or moonlight (low) through the window */
const SUN_DAY=new T.Vector3(8.6,13.5,8.2),WIN_NIGHT=new T.Vector3(-4.4,8.4,6.6),WIN_DAY=new T.Vector3(-3.4,8.8,6.5),winPos=WIN_NIGHT.clone(),SUN_C_DAY=new T.Color(0xffffff),SUN_C_NIGHT=new T.Color(0xc4d3ec);
/* moonlight patch: the window projected onto the floor along the night light */
/* four panes, split by the window's cross bars; the shadow blocker's opening uses the same outer edge */
const PANES=[[2.3,3.52,4.5,5.37],[2.3,3.52,5.43,6.3],[3.58,4.55,4.5,5.37],[3.58,4.55,5.43,6.3]];
/* Light rule: the window light patch is traced along the current light direction onto whatever
   flat thing it lands on. Flat items that can sit under it (the rug) are listed in patchSurfaces
   with their footprint and top height; the patch is rebuilt whenever the light direction changes
   or one of those items moves, so moving the rug moves the light onto or off it. */
var patchSurfaces=[];
function patchGeo(from){const d=new T.Vector3(4,0,4).sub(from),pos=[],idx=[],G=12;
  const groundAt=(px,pz)=>{for(const s of patchSurfaces)if(Math.abs(px-s.x)<=s.hw&&Math.abs(pz-s.z)<=s.hd)return s.top;return 0};
  PANES.forEach(([y0,y1,z0,z1])=>{const base=pos.length/3;
    for(let j=0;j<=G;j++)for(let i=0;i<=G;i++){const y=y0+(y1-y0)*j/G,z=z0+(z1-z0)*i/G;
      let t=y/-d.y,px=d.x*t,pz=z+d.z*t;const h=groundAt(px,pz);if(h){t=(y-h)/-d.y;px=d.x*t;pz=z+d.z*t}
      pos.push(px,h,pz)}
    for(let j=0;j<G;j++)for(let i=0;i<G;i++){const a=base+j*(G+1)+i,b=a+G+1;idx.push(a,a+1,b,a+1,b+1,b)}});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);return g}
const moonPatch=(()=>{
  const m=new T.Mesh(patchGeo(WIN_NIGHT),new T.MeshBasicMaterial({color:0xcfdcf5,transparent:true,opacity:0,depthWrite:false}));
  m.material.side=T.DoubleSide;m.position.y=0.002;m.renderOrder=-1;m.visible=false;scene.add(m);return m})();
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-0.0004;sun.shadow.normalBias=0.015;sun.shadow.radius=3;
{const sc=sun.shadow.camera;sc.left=-8.5;sc.right=8.5;sc.top=8.5;sc.bottom=-8.5;sc.near=4;sc.far=50;}

/* sounds are owned by the React layer */
const play=n=>{if(cb.play)cb.play(n)},loopOn=id=>{if(cb.loopOn)cb.loopOn(id)},loopOff=id=>{if(cb.loopOff)cb.loopOff(id)};let stirStop=0;

/* one stroke voice: fat lines (same px width everywhere) + inverted-hull silhouettes */
const LW=0.8,lineMats=[],hulls=[],meshes=[];let curItem=null;
/* Outlines: smoothed edges (alpha to coverage) and a tiny pull toward the camera, so they are not
   half-hidden by the surface they trace. polygonOffset alone is unreliable on mobile GPUs and
   left edges looking broken and dotted on phones. */
function lmat(){const m=new T.LineMaterial({linewidth:LW,alphaToCoverage:true});m.color.set(0x20201f);
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('gl_Position = clip;','gl_Position = clip; gl_Position.z -= 0.0004 * gl_Position.w;')};
  lineMats.push(m);return m}
function hullMat(){const m=new T.ShaderMaterial({uniforms:{c:{value:new T.Color(0x20201f)},w:{value:0.015}},vertexShader:'uniform float w;void main(){vec3 p=position+normal*w;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}',fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.0);}',side:T.BackSide});hulls.push(m);return m}
const fatEdges=(geo,th,m)=>new T.LineSegments2(new T.LineSegmentsGeometry().fromEdgesGeometry(new T.EdgesGeometry(geo,th)),m);
function fatSegs(a,m){const g=new T.LineSegmentsGeometry();g.setPositions(a);return new T.LineSegments2(g,m)}
const mat=(color,o={})=>new T.MeshPhongMaterial(Object.assign({color,shininess:0,specular:0,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1},o));
function add(p,geo,color,ctx,pos,o={}){
  const m=new T.Mesh(geo,o.mat||mat(color,o.m));
  if(!geo.boundingSphere)geo.computeBoundingSphere();m.castShadow=o.cast!==false&&!m.material.transparent&&geo.boundingSphere.radius>0.04;m.receiveShadow=true;
  if(pos)m.position.set(pos[0],pos[1],pos[2]);
  if(o.rot)m.rotation.set(o.rot[0],o.rot[1],o.rot[2]);
  if(o.scale)m.scale.set(o.scale[0],o.scale[1],o.scale[2]);
  const rec={m,base:new T.Color(o.mat?o.mat.color:color),fill:!o.mat||!!o.recolor,lit:!!o.lit,f:ctx.f,id:curItem,lc:new T.Color(),line:null,hull:null};
  if(o.hull!==false&&ctx.hull){rec.hull=hullMat();m.add(new T.Mesh(geo,rec.hull))}
  if(o.edges!==false){const lm=ctx.lm||(rec.line=lmat());m.add(fatEdges(geo,o.th||28,lm))}
  meshes.push(rec);p.add(m);return m;
}
const BX=(w,h,d)=>new T.BoxGeometry(w,h,d),B=(w,h,d)=>{const m=Math.min(w,h,d);return m<0.03?BX(w,h,d):new T.RoundedBoxGeometry(w,h,d,4,Math.min(0.045,m*0.32))},Cy=(a,b,h,s=32)=>{const m=Math.min(a,b);return m>=0.035&&h>=0.035&&s>=16?roundCyl(a,b,h,Math.max(s,28),Math.min(0.03,m*0.3,h*0.3)):new T.CylinderGeometry(a,b,h,s)};
function roundCyl(rt,rb,h,s,r){const P=[],n=5;P.push(new T.Vector2(0,-h/2));
  for(let i=0;i<=n;i++){const a=-Math.PI/2+i/n*Math.PI/2;P.push(new T.Vector2(rb-r+Math.cos(a)*r,-h/2+r+Math.sin(a)*r))}
  for(let i=0;i<=n;i++){const a=i/n*Math.PI/2;P.push(new T.Vector2(rt-r+Math.cos(a)*r,h/2-r+Math.sin(a)*r))}
  P.push(new T.Vector2(0,h/2));return new T.LatheGeometry(P,s)}
const FRONT=[Math.PI/2,0,0];
function rod(p,ctx,a,b,r,color){
  const A=new T.Vector3(...a),Bv=new T.Vector3(...b),d=Bv.clone().sub(A);
  const m=add(p,Cy(r,r,d.length(),16),color,ctx,null,{edges:false});
  m.position.copy(A).add(Bv).multiplyScalar(.5);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m;
}
function thin(segs,m){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(segs,3));return new T.LineSegments(g,m)}

/* room: one finite floor, two walls, every edge drawn once */
const N=8,H=5,TW=0.18,TS=0.16;
const roomLm=lmat();
const flat=(c,n)=>{const m=new T.MeshBasicMaterial({color:c,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});meshes.push({m:null,mat:m,base:new T.Color(c),nbase:new T.Color(n),fill:true});return m};
const slab=(geo,c,n,pos)=>{const m=new T.Mesh(geo,flat(c,n));m.position.set(...pos);scene.add(m)};
slab(BX(N+TW,TS,N+TW),C.floor,0x262624,[(N-TW)/2,-TS/2,(N-TW)/2]);
slab(BX(N+TW,H,TW),C.wallA,0x2f2f2d,[(N-TW)/2,H/2,-TW/2]);
slab(BX(TW,H,N),C.wallB,0x232321,[-TW/2,H/2,N/2]);
/* shadow catchers over the flat room surfaces */
const shadowM=new T.ShadowMaterial({opacity:0.13,depthWrite:false});
[[[N,N],[N/2,0.002,N/2],[-Math.PI/2,0,0]],[[N,H],[N/2,H/2,0.002],[0,0,0]],[[N,H],[0.002,H/2,N/2],[0,Math.PI/2,0]]].forEach(([[pw,ph],pos,rot])=>{
  const c=new T.Mesh(new T.PlaneGeometry(pw,ph),shadowM);c.position.set(...pos);c.rotation.set(...rot);c.receiveShadow=true;scene.add(c)});
const t=TW,s=TS;
scene.add(fatSegs([
  N,0,-t, N,0,N,  -t,0,N, N,0,N,  N,-s,-t, N,-s,N,  -t,-s,N, N,-s,N,
  N,-s,-t, N,0,-t,  N,-s,N, N,0,N,  -t,-s,N, -t,0,N,
  0,0,0, N,0,0,  0,0,0, 0,0,N,  0,0,0, 0,H,0,
  0,H,0, N,H,0,  -t,H,-t, N,H,-t,  N,0,0, N,H,0,  N,H,0, N,H,-t,  N,H,-t, N,0,-t,
  0,H,0, 0,H,N,  -t,H,-t, -t,H,N,  0,0,N, 0,H,N,  0,H,N, -t,H,N,  -t,H,N, -t,0,N
],roomLm));
const floorGridM=new T.LineBasicMaterial({color:0xe2e2df,transparent:true});
const gridM=new T.LineBasicMaterial({color:0x20201f,transparent:true,opacity:0,depthWrite:false});
const fg=[],wb=[],wl=[];
for(let i=1;i<16;i++){const v=i*0.5;fg.push(v,0.002,0,v,0.002,N,0,0.002,v,N,0.002,v);wb.push(v,0,0.003,v,H,0.003);wl.push(0.003,0,v,0.003,H,v)}
for(let i=1;i<10;i++){const y=i*0.5;wb.push(0,y,0.003,N,y,0.003);wl.push(0.003,y,0,0.003,y,N)}
{const g=thin(fg,floorGridM);g.renderOrder=1;scene.add(g);}
const grids=[thin(wb,gridM),thin(wl,gridM)];grids.forEach(g=>scene.add(g));

/* window: fixed on the left wall */
const room={lm:roomLm,hull:null,f:0.85};
const skyM=mat(C.skyDay),SKYD=new T.Color(C.skyDay),SKYN=new T.Color(C.skyNight);
const WZ=5.4,WY=3.4,winStart=scene.children.length;
add(scene,B(0.1,2.3,1.9),C.winFrame,room,[0.05,WY,WZ]);
add(scene,B(0.01,2.05,1.65),0,room,[0.105,WY,WZ],{mat:skyM});
const disc=(r,col,pos,half,basic)=>add(scene,new T.CircleGeometry(r,32,0,half?Math.PI:Math.PI*2),col,room,pos,{rot:[0,Math.PI/2,0],edges:!basic,mat:basic?new T.MeshBasicMaterial({color:col}):null});
disc(.4,C.bush,[0.112,WY-1.02,5.0],1);disc(.5,C.bushL,[0.113,WY-1.02,5.5],1);disc(.3,C.bushM,[0.114,WY-1.02,5.9],1);
const moon=disc(.16,C.moon,[0.115,WY+0.65,5.0],0,1),sunD=disc(.19,0xf7d982,[0.115,WY+0.67,5.85],0,1);
const stars=[[3.9,5.5],[3.5,5.95],[3.95,6.05],[3.3,5.35],[3.75,4.75]].map(([y,z])=>disc(.022,0xffffff,[0.116,y+WY-3.05,z],0,1));
const cloud=[disc(.17,0xffffff,[0.116,WY+0.37,5.05],0,1),disc(.22,0xffffff,[0.117,WY+0.4,5.3],0,1)];
add(scene,B(0.03,2.05,0.05),C.winFrame,room,[0.12,WY,WZ]);
add(scene,B(0.03,0.05,1.65),C.winFrame,room,[0.12,WY+0.15,WZ]);
add(scene,B(0.14,0.05,2.0),C.winFrame,room,[0.07,WY-1.17,WZ]);
/* invisible light blocker behind the window wall: moonlight only enters through the window opening */
{const sh=new T.Shape();sh.moveTo(-12,-1);sh.lineTo(20,-1);sh.lineTo(20,20);sh.lineTo(-12,20);sh.lineTo(-12,-1);
  const h=new T.Path(),z0=PANES[0][2],z1=PANES[1][3],y0=PANES[0][0],y1=PANES[2][1];h.moveTo(z0,y0);h.lineTo(z1,y0);h.lineTo(z1,y1);h.lineTo(z0,y1);h.lineTo(z0,y0);sh.holes.push(h);
  const wb=new T.Mesh(new T.ShapeGeometry(sh),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide}));
  wb.rotation.y=-Math.PI/2;wb.position.x=-0.02;wb.castShadow=true;wb.userData.noPick=true;scene.add(wb);}
/* the invisible blocker only shapes light: it must never count as the window for hover or clicks */
const winMeshes=scene.children.slice(winStart).filter(m=>m.isMesh&&!m.userData.noPick);winMeshes.forEach(m=>{m.userData.id='window'});

/* where things may live */
const SF={
  floor:{bounds:[0,N,0,N],snap:.5,edge:true,say:'moves along the floor grid'},
  wall:{snap:.25,edge:true,say:'moves on either wall'},
  desk:{par:'desk',bounds:[-2.5,2.5,-1.1,1.1],snap:.1,say:'moves on the desk'},
  shelf:{par:'shelf',bounds:[-1.1,1.1,0.22,0.22],snap:.1,oneD:true,say:'slides along the shelf'},
  grid:{par:'grid',bounds:[-1,1,-0.75,0.75],snap:.1,say:'hangs on the wire grid'}
};
const WALLB={back:[0.5,N,0.3,H-0.05],left:[0.5,N,0.3,H-0.05]};
const OBST=[{s:'left',a:WZ,b:WY-0.05,fw:2.3,fd:2.6}];

/* items */
const items={},pick=[];
function item(id,o,build){
  const ctx={hull:true,f:0.66};curItem=id;
  const g=new T.Group();build(g,ctx);curItem=null;
  g.traverse(n=>{n.userData.id=id;if(n.isMesh&&!n.isLineSegments2&&!(n.material instanceof T.ShaderMaterial))pick.push(n)});
  return items[id]=Object.assign({id,g,ctx,lift:0,off:0},o);
}
item('desk',{name:'Desk',surface:'floor',fw:5,fd:2.2,bx:[-1.1,1.85]},(g,x)=>{
  /* white-oak top with rounded corners */
  const sh=new T.Shape(),W=2.48,D=1.08,r=0.17;
  sh.moveTo(-W+r,-D);sh.lineTo(W-r,-D);sh.quadraticCurveTo(W,-D,W,-D+r);sh.lineTo(W,D-r);sh.quadraticCurveTo(W,D,W-r,D);
  sh.lineTo(-W+r,D);sh.quadraticCurveTo(-W,D,-W,D-r);sh.lineTo(-W,-D+r);sh.quadraticCurveTo(-W,-D,-W+r,-D);
  const top=new T.ExtrudeGeometry(sh,{depth:0.03,bevelEnabled:true,bevelThickness:0.02,bevelSize:0.02,bevelSegments:4,curveSegments:12});top.rotateX(-Math.PI/2);
  add(g,top,C.deskTopW,x,[0,1.85,0]);
  /* sit-stand frame */
  [-2.1,2.1].forEach(px=>{
    add(g,B(0.1,0.06,1.85),C.frame2,x,[px,0.03,0]);
    add(g,B(0.13,0.85,0.13),C.frame2,x,[px,0.485,-0.05]);
    add(g,B(0.1,0.92,0.1),C.frame2,x,[px,1.34,-0.05]);
    add(g,B(0.08,0.04,1.75),C.frame2,x,[px,1.81,0]);
  });
  add(g,B(4.1,0.08,0.06),C.frame2,x,[0,1.74,-0.45]);
  add(g,B(0.3,0.05,0.12),C.frame2,x,[1.9,1.8,1.02]);
  add(g,B(0.1,0.012,0.004),0x6fae9a,x,[1.87,1.79,1.082],{hull:false,edges:false});
  /* white chair with a green cushion, part of the desk */
  const ch=new T.Group();ch.position.set(0.2,0,1.35);g.add(ch);
  /* rolling office chair: five-star base on casters, gas lift, seat, back */
  for(let i=0;i<5;i++){const an=i/5*Math.PI*2+0.3,cx=Math.cos(an),cz=Math.sin(an);
    add(ch,B(0.46,0.05,0.07),C.chair,x,[cx*0.25,0.13,cz*0.25],{rot:[0,-an,0]});
    add(ch,new T.SphereGeometry(0.055,12,8),0x5e5e5a,x,[cx*0.48,0.055,cz*0.48],{edges:false});}
  add(ch,Cy(0.08,0.08,0.09),C.chair,x,[0,0.14,0]);
  add(ch,Cy(0.055,0.055,0.36),C.chair,x,[0,0.36,0]);
  add(ch,Cy(0.035,0.035,0.45),0xbdbdb9,x,[0,0.7,0],{edges:false});
  add(ch,B(0.32,0.06,0.32),0xbdbdb9,x,[0,0.93,0]);
  add(ch,Cy(0.48,0.45,0.08,48),C.chair,x,[0,1.0,0],{scale:[1,1,0.94]});
  {const P=[],R0=0.43,h=0.09,r=0.045,bulge=0.035;P.push(new T.Vector2(0,-h/2));
    for(let i=0;i<=6;i++){const a=-Math.PI/2+i/6*Math.PI;P.push(new T.Vector2(R0-r+Math.cos(a)*r,Math.sin(a)*r*(h/2/r)))}
    for(let i=1;i<=8;i++){const t=1-i/8,rr=(R0-r)*t;P.push(new T.Vector2(rr,h/2+bulge*(1-t*t)))}
    add(ch,new T.LatheGeometry(P,56),C.cushion,x,[0,1.085,-0.01],{scale:[1,1,0.93],edges:false});}
  rod(ch,x,[0,0.98,0.4],[0,1.45,0.5],0.035,C.chair);
  const bs=new T.Shape(),bw=0.45,bh=0.28,br=0.16;bs.moveTo(-bw+br,-bh);bs.lineTo(bw-br,-bh);bs.quadraticCurveTo(bw,-bh,bw,-bh+br);bs.lineTo(bw,bh-br);bs.quadraticCurveTo(bw,bh,bw-br,bh);bs.lineTo(-bw+br,bh);bs.quadraticCurveTo(-bw,bh,-bw,bh-br);bs.lineTo(-bw,-bh+br);bs.quadraticCurveTo(-bw,-bh,-bw+br,-bh);
  const back=new T.ExtrudeGeometry(bs,{depth:0.03,bevelEnabled:true,bevelThickness:0.03,bevelSize:0.028,bevelSegments:5,curveSegments:14});back.translate(0,0,-0.015);
  {const pa=back.attributes.position;for(let i=0;i<pa.count;i++)pa.setZ(i,pa.getZ(i)-0.32*pa.getX(i)*pa.getX(i));pa.needsUpdate=true;back.computeVertexNormals();}
  add(ch,back,C.chair,x,[0,1.68,0.5],{rot:[-0.1,0,0],edges:false});
  const dg=[];for(let v=-2.4;v<=2.401;v+=0.2)dg.push(v,1.902,-1.1,v,1.902,1.1);for(let z=-0.9;z<=0.901;z+=0.2)dg.push(-2.5,1.902,z,2.5,1.902,z);
  const l=thin(dg,gridM);g.add(l);grids.push(l);
});
item('drawers',{name:'Drawer unit',surface:'floor',fw:1.0,fd:1.15,low:true,turn:true},(g,x)=>{
  /* IKEA TROTTEN-style white steel drawer unit on casters */
  add(g,B(1.0,1.3,1.15),C.steel,x,[0,0.77,0]);
  [[0.3,1.27],[0.36,0.92],[0.5,0.47]].forEach(([h,y])=>{
    add(g,B(0.94,h-0.03,0.02),C.steel,x,[0,y,0.585]);
    add(g,B(0.5,0.035,0.012),0x8d8d89,x,[0,y+h/2-0.06,0.597],{hull:false,edges:false});
  });
  add(g,Cy(0.025,0.025,0.012,16),0x8d8d89,x,[0.38,1.33,0.597],{rot:[Math.PI/2,0,0],hull:false,edges:false});
  [[-0.4,-0.45],[0.4,-0.45],[-0.4,0.45],[0.4,0.45]].forEach(([dx,dz])=>add(g,Cy(0.055,0.055,0.06,16),0x5e5e5a,x,[dx,0.07,dz],{rot:[0,0,Math.PI/2],hull:false}));
});
/* leaf shapes shared by the houseplants: base at the origin, tip along +y */
function heartShape(L,wide){const s=new T.Shape(),k=L/22,xw=wide||0.62;for(let i=0;i<=48;i++){const t=i/48*Math.PI*2,px=16*Math.pow(Math.sin(t),3)*k*xw,py=-((13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*k-5*k);i?s.lineTo(px,py):s.moveTo(px,py)}return s}
function monsteraShape(L){const s=heartShape(L,0.95),k=L/22;[[0.32,0.42,-0.5],[0.5,0.55,-0.25],[0.68,0.5,0.05]].forEach(([fy,fx,r])=>{[-1,1].forEach(sd=>{const h=new T.Path();h.absellipse(sd*fx*L*0.42,fy*L,L*0.17,L*0.028,0,Math.PI*2,false,sd*(0.35+r));s.holes.push(h)})});return s}
function bladeShape(w,h){const s=new T.Shape();s.moveTo(-w,0);s.quadraticCurveTo(-w*1.15,h*0.55,0,h);s.quadraticCurveTo(w*1.15,h*0.55,w,0);s.lineTo(-w,0);return s}
function lanceShape(w,h){const s=new T.Shape();s.moveTo(0,0);s.bezierCurveTo(-w,h*0.25,-w*0.9,h*0.75,0,h);s.bezierCurveTo(w*0.9,h*0.75,w,h*0.25,0,0);return s}
const shapeGeo=(sh,seg)=>new T.ShapeGeometry(sh,seg||12);
function roundShape(w,h){const s=new T.Shape();s.absellipse(0,h/2,w,h/2,0,Math.PI*2,false,0);return s}
/* a leaf on a pivot: turned to azimuth `az`, tilted `tilt` from upright toward the pivot's +z */
function leafAt(p,x,geo,c,pos,az,tilt,roll,soft){const pv=new T.Group();pv.position.set(pos[0],pos[1],pos[2]);pv.rotation.y=az;p.add(pv);return add(pv,geo,c,x,null,{rot:[tilt,0,roll||0],hull:false,edges:!soft,th:40,m:{side:T.DoubleSide}})}
item('cart',{name:'Plant cart',surface:'floor',fw:1.3,fd:0.9,turn:true},(g0,x)=>{const g=new T.Group();g.rotation.y=Math.PI/2;g0.add(g);
  const tray=y=>{add(g,B(0.86,0.04,1.26),C.cart,x,[0,y,0]);
    [[0,0.43],[0,-0.43]].forEach(([,dx])=>add(g,B(0.02,0.1,1.26),C.cart,x,[dx,y+0.05,0],{hull:false}));
    [0.62,-0.62].forEach(dz=>add(g,B(0.86,0.1,0.02),C.cart,x,[0,y+0.05,dz],{hull:false}))};
  [0.2,0.8,1.4].forEach(tray);
  [[-0.41,-0.61],[0.41,-0.61],[-0.41,0.61],[0.41,0.61]].forEach(([dx,dz])=>{add(g,Cy(0.022,0.022,1.48,12),C.cart,x,[dx,0.86,dz],{edges:false});add(g,Cy(0.045,0.045,0.05,12),0x5e5e5a,x,[dx,0.05,dz],{rot:[0,0,Math.PI/2],hull:false})});
  /* pot with rim and a dark soil disc; returns the soil height */
  const pot=(px,y,pz,r,h,c)=>{add(g,Cy(r,r*0.78,h),c,x,[px,y+h/2,pz]);add(g,Cy(r*1.08,r*1.08,h*0.22),c,x,[px,y+h*0.89,pz],{hull:false});add(g,Cy(r*0.95,r*0.95,0.008),0x6e5443,x,[px,y+h*0.97,pz],{hull:false,edges:false});return y+h*0.97};
  const G={dark:0x4f7d5c,mid:0x6f9b72,light:0x8fb58a,sage:0x9db8a6,lily:0x3f6b50};
  /* bend a flat leaf shape: cup>0 lifts the edges, curl>0 droops the tip (leaf grows along +y) */
  const bendGeo=(geo,cup,curl)=>{geo.computeBoundingBox();const bb=geo.boundingBox,hw=Math.max(1e-3,(bb.max.x-bb.min.x)/2),h=Math.max(1e-3,bb.max.y),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){const px=p.getX(i),py=Math.max(0,p.getY(i));p.setZ(i,-cup*px*px/hw+curl*(py/h)*(py/h)*h)}geo.computeVertexNormals();return geo};
  /* monstera: seven split leaves of different ages, drooping at the tips, plus a new leaf still rolled up */
  const monstera=(px,y,pz)=>{
    [[0.2,0.9,0.36,0.3],[1.1,1.05,0.4,0.27],[2.0,0.8,0.3,0.32],[2.9,1.15,0.42,0.26],[3.9,0.95,0.38,0.3],[4.8,0.7,0.3,0.24],[5.6,1.1,0.4,0.28]].forEach(([az,tilt,len,sz],i)=>{
      const ex=px+Math.sin(az)*len*0.42,ez=pz+Math.cos(az)*len*0.42,ey=y+len*0.85;
      const c=new T.QuadraticBezierCurve3(new T.Vector3(px,y,pz),new T.Vector3(px+Math.sin(az)*len*0.1,y+len*0.75,pz+Math.cos(az)*len*0.1),new T.Vector3(ex,ey,ez));
      add(g,new T.TubeGeometry(c,8,0.008,5,false),G.mid,x,null,{edges:false});
      leafAt(g,x,shapeGeo(monsteraShape(sz),16),[G.dark,G.mid,0x5d8b63][i%3],[ex,ey,ez],az,tilt,i%2?0.22:-0.18)});
    const bud=add(g,new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(0.018,0.06),new T.Vector2(0.012,0.16),new T.Vector2(0,0.2)],10),G.light,x,[px+0.02,y+0.18,pz],{rot:[0.15,0,-0.1],hull:false})};
  /* snake plant: thick channelled blades with a pale rim, leaning out a little */
  const snake=(px,y,pz)=>[[0,0.62,0,0],[0.045,0.52,0.7,0.14],[-0.045,0.48,-0.8,-0.16],[0.02,0.56,2.2,0.1],[-0.03,0.42,3.3,-0.12],[0.04,0.38,4.5,0.2],[-0.015,0.33,5.4,0.22]]
    .forEach(([dx,h,az,lean],i)=>{const w=0.05;
      leafAt(g,x,bendGeo(shapeGeo(bladeShape(w,h)),0.35,0.02),0xd2d59a,[px+dx,y,pz+dx*0.6],az,lean);
      leafAt(g,x,bendGeo(shapeGeo(bladeShape(w*0.74,h*0.93)),0.35,0.02),i%2?G.dark:0x3f6b4c,[px+dx+Math.sin(az)*0.004,y,pz+dx*0.6+Math.cos(az)*0.004],az,lean,0,true)});
  /* pilea: a dome of cupped coin leaves on thin stalks from a short trunk */
  const pilea=(px,y,pz)=>{const coins=[0.036,0.046,0.056].map(r=>{const geo=new T.CircleGeometry(r,24);geo.translate(0,r,0);return bendGeo(geo,0.35,-0.04)});
    add(g,Cy(0.009,0.012,0.14,8),G.mid,x,[px,y+0.07,pz],{hull:false,edges:false});
    for(let i=0;i<15;i++){const az=i*2.39996,k=i/15,r=0.04+k*0.09,ey=y+0.16-k*0.06+((i*3)%4)*0.012,ex=px+Math.sin(az)*r,ez=pz+Math.cos(az)*r;
      rod(g,x,[px,y+0.12,pz],[ex,ey,ez],0.0035,G.mid);
      leafAt(g,x,coins[i%3],[G.light,G.mid,0x7fa977][i%3],[ex,ey,ez],az,0.55+k*0.85,0,i%2===1)}};
  /* echeveria: a fat pale rosette, inner leaves cupped and upright, blush on the outer tips */
  const echeveria=(px,y,pz)=>{
    [[6,1.3,0.05,0.034,0.07,0xa3bfb2],[7,0.95,0.035,0.031,0.064,0xb3cdbf],[6,0.6,0.02,0.027,0.056,0xc2d8cb],[5,0.3,0.008,0.022,0.045,0xd2e3d6]].forEach(([n,tilt,r,w,h,c],ring)=>{
      const pg=petalGeo('round',w,h,0.9,-0.12,0,5,6);
      for(let i=0;i<n;i++){const az=i/n*Math.PI*2+ring*0.45;leafAt(g,x,pg,ring===0&&i%2?0xc9b2b6:c,[px+Math.sin(az)*r,y+0.008+ring*0.006,pz+Math.cos(az)*r],az,tilt,0,ring>1)}})};
  /* columnar cactus with ribs and a small pink flower */
  const cactus=(px,y,pz)=>{add(g,Cy(0.055,0.062,0.26,8),G.mid,x,[px,y+0.13,pz],{m:{flatShading:true},th:20});
    add(g,new T.SphereGeometry(0.055,8,6,0,Math.PI*2,0,Math.PI/2),G.mid,x,[px,y+0.26,pz],{m:{flatShading:true},edges:false});
    add(g,Cy(0.03,0.034,0.1,8),G.mid,x,[px+0.07,y+0.15,pz],{m:{flatShading:true},rot:[0,0,-0.5],th:20});
    const fp=petalGeo('round',0.016,0.034,0.6,0.1,0,4,4);for(let i=0;i<6;i++){const az=i/6*Math.PI*2;leafAt(g,x,fp,0xeba5b4,[px,y+0.305,pz],az,0.9,0,true)}
    add(g,new T.SphereGeometry(0.008,8,6),0xf3d27a,x,[px,y+0.31,pz],{edges:false,hull:false})};
  /* peace lily: arching glossy leaves and cupped white spathes */
  const peaceLily=(px,y,pz)=>{const lf=petalGeo('lance',0.06,0.27,0.35,0.42,0,6,8),sp=petalGeo('round',0.045,0.12,1.0,-0.05,0,6,7);
    [[0.3,0.75],[1.3,0.9],[2.3,0.7],[3.2,0.95],[4.0,0.65],[5.2,0.85],[0.9,0.35],[2.8,0.4],[5.7,0.3]].forEach(([az,tilt],i)=>{
      const ex=px+Math.sin(az)*0.03,ez=pz+Math.cos(az)*0.03;leafAt(g,x,lf,i%2?G.lily:0x4c7b5c,[ex,y+0.04,ez],az,tilt)});
    [[-1.4,0.25,0.2],[-0.6,0.3,0.16]].forEach(([az,tilt,h])=>{const ex=px+Math.sin(az)*0.07,ez=pz+Math.cos(az)*0.07,top=[ex,y+h,ez];
      rod(g,x,[px,y,pz],top,0.005,G.mid);
      leafAt(g,x,sp,0xfdfcf6,top,az+Math.PI,tilt);
      add(g,Cy(0.009,0.006,0.055,8),0xeadfb2,x,[ex,top[1]+0.035,ez],{hull:false,edges:false})})};
  /* galvanised watering can */
  const can=(px,y,pz)=>{add(g,Cy(0.075,0.085,0.15,28),0xd3d0c9,x,[px,y+0.075,pz]);
    rod(g,x,[px,y+0.05,pz-0.07],[px,y+0.17,pz-0.19],0.012,0xd3d0c9);
    add(g,Cy(0.022,0.014,0.02,12),0xd3d0c9,x,[px,y+0.175,pz-0.2],{rot:[0.9,0,0]});
    add(g,new T.TorusGeometry(0.055,0.01,8,20,Math.PI),0xd3d0c9,x,[px,y+0.15,pz+0.02],{rot:[0,Math.PI/2,0],edges:false})};
  monstera(0.08,pot(0.08,1.42,-0.3,0.14,0.2,C.white),-0.3);
  snake(0.1,pot(0.1,1.42,0.32,0.1,0.17,C.terra),0.32);
  pilea(-0.22,pot(-0.22,0.82,-0.17,0.085,0.11,C.white),-0.17);
  echeveria(-0.24,pot(-0.24,0.82,0.15,0.1,0.08,C.terra),0.15);
  cactus(-0.22,pot(-0.22,0.82,0.43,0.075,0.11,C.pinkPot),0.43);
  peaceLily(-0.2,pot(-0.2,0.22,-0.12,0.12,0.15,C.white),-0.12);
  can(-0.22,0.22,0.36);
});
item('shelf',{name:'Shelf',surface:'wall',fw:2.2,fd:1.2,off:0.55},(g,x)=>{
  add(g,B(2.2,0.08,0.45),C.oak,x,[0,0,0.225]);
  [-0.8,0.8].forEach(px=>add(g,B(0.05,0.24,0.3),C.frame2,x,[px,-0.16,0.15]));
});
item('grid',{name:'Wire grid',surface:'wall',fw:2.0,fd:1.5},(g,x)=>{
  [0.75,-0.75].forEach(py=>add(g,B(2.0,0.03,0.03),C.wire,x,[0,py,0.05]));
  [-1,1].forEach(px=>add(g,B(0.03,1.53,0.03),C.wire,x,[px,0,0.05]));
  [-0.5,0,0.5].forEach(px=>add(g,B(0.015,1.5,0.015),C.wire,x,[px,0,0.05],{hull:false}));
  [-0.375,0,0.375].forEach(py=>add(g,B(2.0,0.015,0.015),C.wire,x,[0,py,0.05],{hull:false}));
});
const screenM=mat(0xe2eeed,{emissive:0x070b0b}),screenLight=new T.PointLight(0xdcecff,0,2.1,1.8);
item('monitor',{name:'Monitor',surface:'desk',fw:1.7,fd:0.4},(g,x)=>{
  screenLight.position.set(0,1.0,0.7);g.add(screenLight);
  add(g,B(0.6,0.04,0.36),C.white,x,[0,0.02,0]);
  add(g,B(0.1,0.55,0.06),C.white,x,[0,0.3,-0.06]);
  add(g,B(1.7,1.05,0.08),C.white,x,[0,1.0,0]);
  add(g,B(1.52,0.86,0.01),0,x,[0,1.02,0.045],{mat:screenM,recolor:true,lit:true,hull:false});
  add(g,B(1.36,0.09,0.01),C.pink,x,[0,1.34,0.052],{hull:false,edges:false,lit:true});
  add(g,B(0.78,0.54,0.01),0xfffcf7,x,[-0.27,0.98,0.052],{hull:false,edges:false,lit:true});
  add(g,B(0.5,0.24,0.01),C.teal,x,[0.43,1.12,0.052],{hull:false,edges:false,lit:true});
  add(g,B(0.5,0.24,0.01),C.pink,x,[0.43,0.83,0.052],{hull:false,edges:false,lit:true});
});
const bulbM=mat(0xfff6e0),shadeM=mat(C.teal,{side:T.DoubleSide});
const lampLight=new T.PointLight(0xffd9a0,0,5.5,1.5);
item('lamp',{name:'Desk Lamp',surface:'desk',fw:0.6,fd:0.6,act:'lamp'},(g,x)=>{
  add(g,Cy(0.26,0.3,0.08),C.tealD,x,[0,0.04,0]);
  const p0=[0,0.08,0],p1=[-0.12,0.95,-0.12],p2=[0.25,1.3,0.2];
  rod(g,x,p0,p1,0.03,C.teal);rod(g,x,p1,p2,0.03,C.teal);
  add(g,new T.SphereGeometry(0.06,16,12),C.tealD,x,p1,{edges:false});
  const open=new T.Vector3(0.45,-1,0.35).normalize(),P2=new T.Vector3(...p2);
  const dome=[];for(let i=12;i>=0;i--){const f=i/12*Math.PI/2;dome.push(new T.Vector2(0.3*Math.sin(f),0.21-0.4*(1-Math.cos(f))))}dome.unshift(new T.Vector2(0.315,-0.21));
  const shade=add(g,new T.LatheGeometry(dome,40),0,x,null,{mat:shadeM,recolor:true});
  shade.position.copy(P2).addScaledVector(open,0.12);
  shade.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),open.clone().negate());
  const bulb=add(g,new T.SphereGeometry(0.09,16,12),0,x,null,{mat:bulbM,hull:false,edges:false});
  bulb.position.copy(P2).addScaledVector(open,0.24);
  lampLight.position.copy(P2).addScaledVector(open,0.5);g.add(lampLight);
});
/* reading corner: a round rug, a round sofa, and the MFA thesis books stacked on the floor */
item('rug',{name:'Rug',surface:'floor',fw:3.2,fd:3.2,flat:true,def:{a:1.7,b:5.5}},(g,x)=>{
  /* plain square flat-weave in warm oat, softly rounded corners */
  add(g,new T.RoundedBoxGeometry(3.2,0.03,3.2,2,0.012),C.rug,x,[0,0.015,0],{hull:false,th:50});
});
item('sofa',{name:'Sofa',surface:'floor',fw:1.0,fd:2.1,def:{a:0.75,b:5.45}},(g0,x)=>{const g=new T.Group();g.rotation.y=Math.PI/2;g0.add(g);  /* back to the window wall */
  /* Bauhaus loveseat: chrome tube sled frame, square cushions in muted cobalt, a mustard bolster */
  const tubeR=0.026,steel=0xd9dad8;
  const frame=(sx)=>{const P=[[0.46,0.03],[-0.44,0.03],[-0.44,0.82],[-0.36,0.82],[-0.36,0.56],[0.42,0.56],[0.46,0.5]].map(([z,y])=>new T.Vector3(sx,y,z)),path=new T.CurvePath();
    for(let i=0;i<P.length-1;i++)path.add(new T.LineCurve3(P[i],P[i+1]));
    add(g,new T.TubeGeometry(path,96,tubeR,10,false),steel,x,null,{edges:false})};
  frame(-0.98);frame(0.98);
  [[0.03,0.46],[0.03,-0.44]].forEach(([y,z])=>{const m=add(g,Cy(tubeR,tubeR,1.96,12),steel,x,[0,y,z],{rot:[0,0,Math.PI/2],edges:false})});
  add(g,B(1.9,0.05,0.86),0x3d3c3a,x,[0,0.33,0.02],{hull:false});
  add(g,new T.RoundedBoxGeometry(0.92,0.22,0.84,4,0.07),C.sofaB,x,[-0.465,0.47,0.04],{th:40});
  add(g,new T.RoundedBoxGeometry(0.92,0.22,0.84,4,0.07),C.sofaB,x,[0.465,0.47,0.04],{th:40});
  add(g,new T.RoundedBoxGeometry(0.92,0.46,0.2,4,0.07),C.sofaB,x,[-0.465,0.8,-0.34],{rot:[-0.12,0,0],th:40});
  add(g,new T.RoundedBoxGeometry(0.92,0.46,0.2,4,0.07),C.sofaB,x,[0.465,0.8,-0.34],{rot:[-0.12,0,0],th:40});
  add(g,roundCyl(0.11,0.11,0.52,24,0.05),C.bauYellow,x,[0.62,0.69,-0.12],{rot:[0,0,Math.PI/2]});
});
item('ukulele',{name:'Ukulele',surface:'floor',fw:1.2,fd:0.6,flat:true,def:{a:2.2,b:4.75}},(g0,x)=>{
  /* soprano ukulele (~53 cm) lying on the rug beside the books */
  const g=new T.Group();g.rotation.set(0,0.75,0);g.position.y=0.075;g0.add(g);
  /* figure-eight outline: the union of two bouts, traced around their middle */
  const E=[[-0.2,0,0.24,0.21],[0.1,0,0.2,0.17]],inE=(px,pz,e)=>((px-e[0])/e[2])**2+((pz-e[1])/e[3])**2<0.999,pts=[];
  E.forEach((e,k)=>{for(let i=0;i<96;i++){const a=i/96*Math.PI*2,px=e[0]+Math.cos(a)*e[2],pz=e[1]+Math.sin(a)*e[3];if(!inE(px,pz,E[1-k]))pts.push([px,pz])}});
  pts.sort((p,q)=>Math.atan2(p[1],p[0]+0.06)-Math.atan2(q[1],q[0]+0.06));const body=new T.Shape();pts.forEach(([px,pz],i)=>i?body.lineTo(px,pz):body.moveTo(px,pz));
  const ex={depth:0.09,bevelEnabled:true,bevelThickness:0.012,bevelSize:0.012,bevelSegments:3,curveSegments:32};
  const b1=new T.ExtrudeGeometry(body,ex);b1.rotateX(-Math.PI/2);add(g,b1,C.uke,x,[0,0,0],{th:40});
  add(g,new T.CircleGeometry(0.07,24),0x5b4a3a,x,[0.0,0.103,0],{rot:[-Math.PI/2,0,0],hull:false,edges:false});
  add(g,B(0.08,0.02,0.07),0x8a6a4c,x,[-0.27,0.11,0],{hull:false});
  add(g,B(0.5,0.04,0.065),C.ukeNeck,x,[0.52,0.09,0]);
  add(g,B(0.17,0.035,0.1),C.ukeNeck,x,[0.84,0.09,0],{rot:[0,0,-0.12]});
  for(let i=0;i<4;i++){const z=-0.021+i*0.014;rod(g,x,[-0.27,0.125,z],[0.76,0.115,z],0.0022,0xf4f1ea);add(g,new T.CylinderGeometry(0.008,0.008,0.03,8),0xe9e6df,x,[0.8+((i%2)?0.04:0),0.12,(i<2?-1:1)*0.06],{hull:false,edges:false})}
});
item('books',{name:'MFA Thesis Research',surface:'floor',fw:0.9,fd:0.8,act:'link',href:LINKS.thesis,sound:'page',def:{a:2.6,b:6.4}},(g,x)=>{
  const bk=[[0.62,0.1,0.46,C.teal,0.1],[0.56,0.12,0.42,C.bookC,-0.18],[0.6,0.09,0.44,C.pink,0.32],[0.52,0.11,0.4,C.leafL,0.05],[0.5,0.08,0.38,C.bookC,-0.35]];
  let y=0;bk.forEach(([w,h,d,c,r])=>{add(g,B(w,h,d),c,x,[0,y+h/2,0],{rot:[0,r,0]});y+=h+0.004});
});
/* the vase and its bouquet: three vases, five flowers, three of them in several colours */
const bouquet=new T.Group(),vaseG=new T.Group();
item('lilies',{name:'Flowers',surface:'desk',fw:0.6,fd:0.5,act:'flowers',tip:()=>bouquetName()+' · click to arrange'},(g,x)=>{g.add(vaseG);g.add(bouquet)});
const FLOWER_NAMES={lily:'Lilies',peony:'Peonies',rose:'Roses',daisy:'Daisies',hydrangea:'Hydrangea'};
const FLOWER_KINDS=Object.keys(FLOWER_NAMES),PRESETS={lily:['lily','lily','lily'],peony:['peony','peony','peony'],rose:['rose','rose','rose','rose','rose'],daisy:['daisy','daisy','daisy','daisy','daisy','daisy','daisy'],hydrangea:['hydrangea','hydrangea']};
const MAX_STEMS=9;
/* colours, outer petal to core */
const ROSE_C={pink:[0xe6a3ad,0xdd8d98,0xcf7a88,0xbd6072],red:[0xd66a74,0xc9505d,0xb33f4e,0x92293a],cream:[0xf8f0dd,0xf1e4c8,0xe8d5b0,0xd8c092],peach:[0xf8c4aa,0xf2ae8f,0xe8957a,0xd57b5f]};
const PEONY_C={blush:[0xf8dde1,0xf4c9cf,0xf0b8c1,0xeba9b4,0xe597a6],coral:[0xfbd3c6,0xf8bcab,0xf3a390,0xed8d79,0xe27863],white:[0xfdfbf6,0xfaf6ee,0xf5efe3,0xefe7d7,0xf1dc9a],plum:[0xecc1d8,0xdfa4c4,0xd08bb2,0xc073a0,0xa95d8c]};
const HYD_C={blue:0xaebde6,lilac:0xc6b6e8,pink:0xf0bdd0,white:0xe3ebd0};
const DEF_COLOR={rose:'pink',peony:'blush',hydrangea:'blue'};
const parseStem=s=>{const [k,c]=String(s).split(':');const pal=k==='rose'?ROSE_C:k==='peony'?PEONY_C:k==='hydrangea'?HYD_C:null;return{k,c:pal?(pal[c]!==undefined?c:DEF_COLOR[k]):null}};
/* a petal with real curvature: u runs across (-1..1), v along (0 base .. 1 tip).
   cup>0 rolls the edges toward the flower's centre, curl>0 bends the tip outward, ruffle waves the rim */
var petalCache;
function petalGeo(form,w,h,cup,curl,ruffle,nu,nv){
  petalCache=petalCache||new Map();
  const key=[form,w,h,cup,curl,ruffle||0,nu||7,nv||8].join();if(petalCache.has(key))return petalCache.get(key);
  nu=nu||7;nv=nv||8;const pos=[],idx=[];
  const width=v=>form==='lance'?w*Math.pow(Math.sin(Math.PI*v),0.8):form==='strap'?w*Math.min(1,v*5)*(v<0.8?1:Math.sqrt(Math.max(0,1-((v-0.8)/0.2)**2))):w*Math.sqrt(Math.max(0,Math.sin(Math.PI*Math.pow(v,0.62))));
  for(let j=0;j<=nv;j++){const v=j/nv,wv=width(v);for(let i=0;i<=nu;i++){const u=i/nu*2-1,x=u*wv;
    let z=-cup*x*x/w+curl*h*v*v;if(ruffle)z+=ruffle*w*Math.sin(u*Math.PI*2.5+v*4)*v*v;pos.push(x,v*h,z)}}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;idx.push(a,b,a+1,a+1,b,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();g.userData.h=h;petalCache.set(key,g);return g}
/* merge transformed copies into one geometry: one mesh, one outline per flower part.
   With colours on, each part shades from c (petal base) to c1 (petal tip) */
const dummy=new T.Object3D();
function place(pos,az,tilt,roll,s){dummy.position.set(pos[0],pos[1],pos[2]);dummy.rotation.set(0,0,0);dummy.rotateY(az||0);dummy.rotateX(tilt||0);dummy.rotateZ(roll||0);dummy.scale.setScalar(s||1);dummy.updateMatrix();return dummy.matrix.clone()}
function merge(parts,colors){
  let nv=0,ni=0;parts.forEach(p=>{nv+=p.g.attributes.position.count;ni+=p.g.index.count});
  const P=new Float32Array(nv*3),Nn=new Float32Array(nv*3),Cc=colors?new Float32Array(nv*3):null,I=new Uint32Array(ni),v=new T.Vector3(),nm=new T.Matrix3(),tc=new T.Color();let o=0,oi=0;
  parts.forEach(p=>{const pa=p.g.attributes.position,na=p.g.attributes.normal,ix=p.g.index.array,h=p.g.userData.h||1;nm.getNormalMatrix(p.m);
    for(let i=0;i<pa.count;i++){const y0=pa.getY(i);v.fromBufferAttribute(pa,i).applyMatrix4(p.m);P.set([v.x,v.y,v.z],(o+i)*3);v.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();Nn.set([v.x,v.y,v.z],(o+i)*3);
      if(Cc){if(p.c1)tc.copy(p.c).lerp(p.c1,Math.max(0,Math.min(1,y0/h)));else tc.copy(p.c);Cc.set([tc.r,tc.g,tc.b],(o+i)*3)}}
    for(let i=0;i<ix.length;i++)I[oi+i]=ix[i]+o;o+=pa.count;oi+=ix.length});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Nn,3));if(Cc)g.setAttribute('color',new T.BufferAttribute(Cc,3));g.setIndex(new T.BufferAttribute(I,1));return g}
function ring(parts,n,geo,tilt,r,y,off,jit,c,c1){for(let i=0;i<n;i++){const az=(i/n)*Math.PI*2+(off||0),j=jit?Math.sin(i*12.9898+n)*jit:0;parts.push({g:geo,m:place([Math.sin(az)*r,y||0,Math.cos(az)*r],az,tilt+j,j*0.6),c,c1})}}
const col=h=>new T.Color(h),mixC=(a,b,t)=>col(a).lerp(col(b),t);
/* gradient petals multiply a base colour; outlines take their tone from that base */
const shaded=(f,x,parts,base,o)=>add(f,merge(parts,true),base,x,null,Object.assign({hull:false,th:80,m:{side:T.DoubleSide,vertexColors:true}},o||{}));
const W=col(0xffffff);
/* just the tonal outline of a petal ring (the petals themselves are drawn by shaded()) */
const outlineOf=(f,x,parts,base)=>add(f,merge(parts),base,x,null,{hull:false,th:80,cast:false,m:{side:T.DoubleSide,transparent:true,opacity:0,depthWrite:false}});
/* one flower head per kind, built at the origin facing +y; sizes follow the real flowers (1 unit ≈ 37 cm) */
const HEAD={
  lily(f,x){
    /* six recurved tepals: green-cream at the throat, white at the tips, a few freckles; long stamens */
    const outer=petalGeo('lance',0.05,0.19,0.5,1.0,0,7,10),inner=petalGeo('lance',0.058,0.185,0.45,0.9,0,7,10),a=[],b=[],throat=col(0xdfe8c0),throatI=col(0xe9efcf);
    ring(a,3,outer,0.42,0.008,0,0,0.06,throat,W);ring(b,3,inner,0.36,0.008,0.004,Math.PI/3,0.06,throatI,W);
    shaded(f,x,a,0xfcfbf6,{th:50});shaded(f,x,b,0xf8f6ee,{th:50});
    const fr=new T.SphereGeometry(0.0035,5,4),fp=[];
    for(let k=0;k<6;k++){const az=k/6*Math.PI*2+(k%2?Math.PI/3:0);for(let q=0;q<4;q++){const t=0.22+q*0.08,dx=((q%2)-0.5)*0.012;fp.push({g:fr,m:new T.Matrix4().makeTranslation(Math.sin(az)*t*0.11+Math.cos(az)*dx,0.04+t*0.09,Math.cos(az)*t*0.11-Math.sin(az)*dx)})}}
    add(f,merge(fp),0xc48a7a,x,null,{edges:false,hull:false});
    add(f,new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(0.012,0.005),new T.Vector2(0.026,0.05)],12),0xdfe6c0,x,null,{edges:false,hull:false,m:{side:T.DoubleSide}});
    for(let i=0;i<6;i++){const az=i/6*Math.PI*2+0.3,tp=[Math.sin(az)*0.045,0.145,Math.cos(az)*0.045];rod(f,x,[0,0.01,0],tp,0.0026,0xd0dcae);add(f,new T.SphereGeometry(0.009,8,6),0xc0683f,x,tp,{edges:false,hull:false,scale:[1,0.6,2.2],rot:[0,az,0]})}
    rod(f,x,[0,0.01,0],[0.004,0.165,0.004],0.0034,0xd8e2b8);add(f,new T.SphereGeometry(0.008,8,6),0xc9d7a4,x,[0.004,0.167,0.004],{edges:false,hull:false});},
  lilybud(f,x){add(f,new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(0.02,0.03),new T.Vector2(0.03,0.1),new T.Vector2(0.02,0.15),new T.Vector2(0,0.175)],14),0xe9efd9,x,null,{hull:false});},
  rose(f,x,c){
    /* tight spiral of cupped petals: each petal deeper at its base, paler at the rolled rim */
    const P=ROSE_C[c]||ROSE_C.pink,rings=[[5,petalGeo('round',0.056,0.078,0.55,0.4,0.05,7,8),1.05,0.012,0],[5,petalGeo('round',0.05,0.07,0.8,0.12,0,7,8),0.62,0.01,0.006],[4,petalGeo('round',0.042,0.062,1.05,-0.12,0,7,8),0.3,0.007,0.013],[3,petalGeo('round',0.03,0.048,1.3,-0.2,0,6,7),0.1,0.004,0.02]];
    rings.forEach(([n,g,tilt,r,y],k)=>{const a=[];ring(a,n,g,tilt,r,y,k*0.9,0.08,mixC(P[Math.min(3,k+1)],0x000000,0.06),mixC(P[k],0xffffff,0.18));shaded(f,x,a,0xffffff,{edges:false})});
    const o=[];ring(o,5,rings[0][1],1.05,0.012,0,0,0.08);outlineOf(f,x,o,mixC(P[0],0xffffff,0.4).getHex());
    const s=[];ring(s,5,petalGeo('lance',0.012,0.05,0.2,-0.3),2.1,0.012,0.004,0.4);add(f,merge(s),0x6f9b72,x,null,{hull:false,edges:false,m:{side:T.DoubleSide}});
    add(f,new T.SphereGeometry(0.02,12,8),0x6f9b72,x,[0,-0.004,0],{scale:[1,0.8,1],edges:false,hull:false});},
  peony(f,x,c){
    /* five layers of ruffled petals; outer guards pale and open, the middle a crumpled dome */
    const P=PEONY_C[c]||PEONY_C.blush,rings=[[6,0.1,0.15,1.2,0.6,0.1,0.15,0.018,0],[7,0.09,0.135,0.9,0.8,0.05,0.25,0.016,0.012],[7,0.08,0.12,0.64,0.9,0,0.3,0.013,0.026],[6,0.068,0.1,0.42,1.0,-0.05,0.3,0.01,0.04],[5,0.055,0.08,0.22,1.15,-0.1,0.25,0.006,0.052],[6,0.035,0.05,0.12,1.2,-0.2,0.35,0.003,0.062]];
    rings.forEach(([n,w,h,tilt,cup,curl,ruf,r,y],k)=>{const a=[],ci=Math.min(4,k);ring(a,n,petalGeo('round',w,h,cup,curl,ruf,7,8),tilt,r,y,k*0.7,0.1,mixC(P[Math.min(4,ci+1)],0x000000,0.05),mixC(P[ci],0xffffff,0.15));shaded(f,x,a,0xffffff,{edges:false});if(k===0)outlineOf(f,x,a,mixC(P[0],0xffffff,0.4).getHex())});
    add(f,new T.SphereGeometry(0.03,12,8),0x6f9b72,x,[0,0,0],{scale:[1,0.7,1],edges:false,hull:false});},
  peonybud(f,x,c){const P=PEONY_C[c]||PEONY_C.blush;add(f,new T.SphereGeometry(0.042,16,12),P[3],x,[0,0.03,0],{scale:[1,1.1,1]});const s=[];ring(s,4,petalGeo('round',0.03,0.05,0.8,0),1.2,0.01,0,0);add(f,merge(s),0x6f9b72,x,null,{hull:false,edges:false,m:{side:T.DoubleSide}});},
  daisy(f,x){
    /* sixteen white rays, cream at the base; a domed two-tone centre speckled with disc florets */
    const a=[];ring(a,16,petalGeo('strap',0.011,0.06,0.35,0.25,0,4,7),1.42,0.016,0,0,0.06,col(0xf1eedc),W);shaded(f,x,a,0xfdfcf7,{th:60});
    const b=[];ring(b,13,petalGeo('strap',0.01,0.052,0.3,0.3,0,4,6),1.55,0.014,-0.003,0.12,0.06,col(0xe9e5d2),col(0xf7f5ec));shaded(f,x,b,0xfaf9f3,{edges:false});
    add(f,new T.SphereGeometry(0.022,16,10),0xeab94a,x,[0,0.004,0],{scale:[1,0.55,1],hull:false,th:70});
    const dot=new T.SphereGeometry(0.0032,5,4),dp=[];for(let i=0;i<34;i++){const r=Math.sqrt((i+0.5)/34)*0.019,t=i*2.39996,yy=0.004+0.012*Math.sqrt(Math.max(0,1-(r/0.022)**2));dp.push({g:dot,m:new T.Matrix4().makeTranslation(Math.cos(t)*r,yy,Math.sin(t)*r)})}
    add(f,merge(dp),0xd59a2c,x,null,{edges:false,hull:false});
    const s=[];ring(s,12,petalGeo('lance',0.006,0.024,0,0.2,0,3,4),1.9,0.012,-0.004,0);add(f,merge(s),0x7fa37b,x,null,{hull:false,edges:false,m:{side:T.DoubleSide}});},
  hydrangea(f0,x,c){
    const base=HYD_C[c]||HYD_C.blue,f=new T.Group();f.scale.set(1.12,0.86,1.12);f.position.y=0.03;f0.add(f);
    /* a lumpy dome of four-petal florets: lighter on top, deeper underneath, a few tinted ones mixed in */
    const c0=new T.Color(base),top=c0.clone().lerp(new T.Color(1,1,1),0.45),deep=c0.clone().multiplyScalar(0.82),lilac=c0.clone().lerp(new T.Color(c==='white'?0xd9e8c4:0xc7b6e8),0.55);
    const pg=petalGeo('round',0.03,0.036,0.55,-0.25,0,4,4),parts=[],R=0.16,n=150,tmpC=new T.Color();
    for(let i=0;i<n;i++){const yv=1-(i+0.5)/n*1.5;if(yv<-0.5)continue;const rr=Math.sqrt(1-yv*yv),th=i*2.39996,nrm=new T.Vector3(Math.cos(th)*rr,yv,Math.sin(th)*rr);
      const lump=1+0.07*Math.sin(th*3+yv*5)*Math.cos(yv*4)+0.03*Math.sin(i*7.1),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),nrm),spin=i*1.7,sc=0.85+0.3*(Math.sin(i*4.3)*0.5+0.5);
      tmpC.copy(deep).lerp(top,Math.max(0,Math.min(1,(yv+0.5)/1.4)));if(i%5===2)tmpC.lerp(lilac,0.6);const cc=tmpC.clone();
      for(let k=0;k<4;k++){const pm=place([0,0,0],spin+k*Math.PI/2,1.05,0),m=new T.Matrix4().compose(nrm.clone().multiplyScalar(R*lump),q,new T.Vector3(sc,sc,sc)).multiply(pm);parts.push({g:pg,m,c:cc})}}
    add(f,merge(parts,true),0xffffff,x,null,{hull:false,edges:false,m:{side:T.DoubleSide,vertexColors:true}});
    add(f,new T.SphereGeometry(R*0.98,20,14),deep.getHex(),x,null,{edges:false,hull:false});
    add(f,new T.CylinderGeometry(0.012,0.02,0.06,8),0x6f9b72,x,[0,-R*0.9,0],{edges:false,hull:false});},
};
const STEM={lily:{len:1.06,r:0.0065,leaf:['lance',0.028,0.26,0.4,0.5]},rose:{len:0.88,r:0.0055,leaf:['round',0.032,0.07,0.4,0.2]},peony:{len:0.84,r:0.0065,leaf:['lance',0.04,0.16,0.5,0.4]},daisy:{len:0.86,r:0.0038,leaf:['lance',0.012,0.11,0.3,0.4]},hydrangea:{len:0.94,r:0.012,leaf:['round',0.075,0.17,0.5,0.3]}};
/* vases: where the stems start (inside), how wide the mouth is, and how tall it stands */
const VASES={glass:{foot:0.12,mouth:0.46,r:0.07},white:{foot:0.34,mouth:0.44,r:0.06},bud:{foot:0.34,mouth:0.44,r:0.022}};
let vaseKind='glass';
function buildVase(kind){
  const g=vaseG,x={hull:true,f:0.66};
  if(kind==='white'){
    /* white ceramic: a soft-shouldered tumbler with a thick lip */
    const P=[[0,0],[0.085,0],[0.098,0.02],[0.105,0.12],[0.106,0.3],[0.098,0.38],[0.088,0.425],[0.088,0.44],[0.078,0.445],[0.074,0.42],[0,0.42]].map(([a,b])=>new T.Vector2(a,b));
    add(g,new T.LatheGeometry(P,40),0xf6f4ef,x,null,{th:40});
  }else if(kind==='bud'){
    /* narrow-necked ceramic bottle: round belly, slim neck, a small flared lip */
    const P=[[0,0],[0.075,0],[0.1,0.03],[0.13,0.1],[0.135,0.16],[0.12,0.24],[0.07,0.31],[0.032,0.36],[0.028,0.41],[0.036,0.44],[0.032,0.448],[0.022,0.43],[0,0.43]].map(([a,b])=>new T.Vector2(a,b));
    add(g,new T.LatheGeometry(P,40),0xcddbd0,x,null,{th:40});
  }else{
    add(g,Cy(0.075,0.075,0.26,24),0xcfe0d6,x,[0,0.14,0],{hull:false,edges:false,m:{transparent:true,opacity:.55,depthWrite:false}});
    add(g,Cy(0.11,0.09,0.46,32),C.glass,x,[0,0.23,0],{m:{transparent:true,opacity:.35,depthWrite:false}});
  }
}
let bouquetList=PRESETS.lily.slice();
function buildBouquet(list){
  const g=bouquet,x={hull:true,f:0.66},V=VASES[vaseKind],base=new T.Vector3(0,V.foot,0),n=list.length;
  /* tallest stems in the middle: sort by stem length, then fan out on a golden-angle spiral */
  const order=list.map((s,i)=>Object.assign(parseStem(s),{i})).sort((a,b)=>STEM[b.k].len-STEM[a.k].len);
  order.forEach(({k,c},j)=>{const s=STEM[k],rnd=Math.sin((j+1)*91.7+n*3.1)*0.5+0.5,az=j*2.39996+0.6,lean=j===0?0.05:Math.min(0.36,0.14+0.07*Math.sqrt(j))*(0.85+0.3*rnd);
    const len=s.len*(j===0?1:0.9+0.12*rnd)*(k==='hydrangea'?1-Math.min(0.12,j*0.02):1)-(V.foot-0.12),dir=new T.Vector3(Math.sin(lean)*Math.sin(az),Math.cos(lean),Math.sin(lean)*Math.cos(az)),out=new T.Vector3(Math.sin(az),0,Math.cos(az));
    /* every stem passes through the vase mouth, then arcs out to its head */
    const mouth=new T.Vector3(0,V.mouth+0.04,0).addScaledVector(out,V.r*(j===0?0:0.6));
    const top=mouth.clone().addScaledVector(dir,len-(V.mouth-V.foot)),ctrl=mouth.clone().addScaledVector(dir,(len-(V.mouth-V.foot))*0.45).add(new T.Vector3(0,0.05,0)).addScaledVector(out,-0.02);
    const curve=new T.CubicBezierCurve3(base.clone().addScaledVector(out,V.r*0.3),new T.Vector3(mouth.x*0.6,V.mouth-0.02,mouth.z*0.6),ctrl,top);
    add(g,new T.TubeGeometry(curve,12,s.r,6,false),0x6f9b72,x,null,{edges:false});
    const tan=curve.getTangent(1),f=new T.Group();f.position.copy(top);f.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),tan);
    f.rotateY(az);f.rotateX(lean*0.9);g.add(f);
    HEAD[k](f,x,c);
    /* one or two leaves along the stem, above the rim */
    const L=s.leaf,lg=petalGeo(L[0],L[1],L[2],L[3],L[4],0,5,7),cnt=k==='daisy'||k==='lily'?2:1;
    for(let q=0;q<cnt;q++){const t=(k==='hydrangea'?0.66:0.5)+q*0.16,p=curve.getPoint(t),la=az+(q?2.4:-0.9);leafAt(g,x,lg,k==='rose'||k==='hydrangea'?0x5f8a62:0x6f9b72,[p.x,p.y,p.z],la,0.9+q*0.2,0,false)}
    if(k==='lily'||k==='peony'){const bp=curve.getPoint(0.84),bdir=dir.clone().add(new T.Vector3(Math.sin(az+1.6),0.5,Math.cos(az+1.6)).multiplyScalar(0.5)).normalize(),bt=bp.clone().addScaledVector(bdir,0.16);
      rod(g,x,[bp.x,bp.y,bp.z],[bt.x,bt.y,bt.z],s.r*0.8,0x6f9b72);const b=new T.Group();b.position.copy(bt);b.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),bdir);g.add(b);HEAD[k+'bud'](b,x,c)}
  });
}
/* empty a group that was built with add(): drop its meshes, outlines and pick targets */
function clearGroup(grp){
  const old=new Set();grp.traverse(n=>old.add(n));
  for(let i=meshes.length-1;i>=0;i--)if(meshes[i].m&&old.has(meshes[i].m)){const r=meshes[i];if(r.line)lineMats.splice(lineMats.indexOf(r.line),1);if(r.hull)hulls.splice(hulls.indexOf(r.hull),1);meshes.splice(i,1)}
  for(let i=pick.length-1;i>=0;i--)if(old.has(pick[i]))pick.splice(i,1);
  const keep=new Set(petalCache?petalCache.values():[]);grp.traverse(n=>{if(n.geometry&&!keep.has(n.geometry))n.geometry.dispose()});grp.clear();
}
function setBouquet(list,vase){
  list=(list||[]).filter(s=>STEM[parseStem(s).k]).slice(0,MAX_STEMS);if(!list.length)list=PRESETS.lily.slice();bouquetList=list;
  if(vase&&VASES[vase])vaseKind=vase;
  clearGroup(bouquet);clearGroup(vaseG);
  curItem='lilies';buildVase(vaseKind);buildBouquet(list);curItem=null;
  [bouquet,vaseG].forEach(grp=>grp.traverse(n=>{n.userData.id='lilies';if(n.isMesh&&!n.isLineSegments2&&!(n.material instanceof T.ShaderMaterial))pick.push(n)}));
}
const bouquetName=()=>{const u=[...new Set(bouquetList.map(s=>parseStem(s).k))];return u.length===1?FLOWER_NAMES[u[0]]:'Mixed bouquet'};
setBouquet(bouquetList);


const straw=new T.Group();
item('mug',{name:'Matcha latte',surface:'desk',fw:0.4,fd:0.4,act:'mug'},(g,x)=>{
  /* iced matcha latte: milk at the bottom, matcha on top, a few ice cubes */
  /* one pour of liquid that blends softly from milk at the bottom to matcha at the top */
  {const liq=new T.CylinderGeometry(0.15,0.13,0.3,32,24),lp=liq.attributes.position,cols=[],milk=new T.Color(0xf3efe3),mat=new T.Color(C.matcha),tc=new T.Color();
    for(let i=0;i<lp.count;i++){const v=(lp.getY(i)+0.15)/0.3,a=Math.atan2(lp.getZ(i),lp.getX(i)),edge=0.42+0.06*Math.sin(a*3+1.2),k=Math.min(1,Math.max(0,(v-edge+0.2)/0.4)),sm=k*k*(3-2*k);
      tc.copy(milk).lerp(mat,sm);cols.push(tc.r,tc.g,tc.b)}
    liq.setAttribute('color',new T.Float32BufferAttribute(cols,3));add(g,liq,0xffffff,x,[0,0.17,0],{hull:false,edges:false,m:{vertexColors:true}});}
  [[0.05,0.3,0.04,0.4,0.2],[-0.06,0.31,-0.02,-0.3,0.6],[0.0,0.34,-0.07,0.7,-0.2],[-0.03,0.27,0.07,0.2,0.9]].forEach(([ix,iy,iz,ra,rb])=>
    add(g,new T.RoundedBoxGeometry(0.085,0.085,0.085,3,0.018),0xf4faf8,x,[ix,iy,iz],{rot:[ra,rb,ra*0.5],hull:false,th:30,m:{transparent:true,opacity:.7,depthWrite:false}}));
  add(g,Cy(0.19,0.16,0.5),0xfbfbf9,x,[0,0.25,0],{m:{transparent:true,opacity:.5,depthWrite:false}});
  rod(straw,x,[0.06,0.1,0],[0.14,0.72,0.05],0.022,C.pink);g.add(straw);
});
const vines=new T.Group(),vineSets=[],drops=[],waterCan=new T.Group(),spoutTip=new T.Vector3();
item('plant',{name:'Trailing plant',surface:'shelf',fw:0.55,fd:0.4,act:'plant'},(g,x)=>{
  /* golden pothos: heart-shaped leaves, a crown on the pot and vines draping over the shelf edge */
  add(g,Cy(0.2,0.16,0.34),C.pot,x,[0,0.17,0]);
  add(g,Cy(0.215,0.215,0.06),C.pot,x,[0,0.315,0],{hull:false});
  add(g,Cy(0.19,0.19,0.008),0x6e5443,x,[0,0.348,0],{hull:false,edges:false});
  const PC=[0x7fa77b,0x9cbf8f,0x6a9370,0xb8cc8e];
  const big=shapeGeo(heartShape(0.15,0.72),16),mid=shapeGeo(heartShape(0.12,0.72),14),small=shapeGeo(heartShape(0.1,0.72),12);
  for(let i=0;i<20;i++){const az=i*2.39996,inner=i<6,r=inner?0.03+i*0.012:0.1+((i*7)%4)*0.022,tilt=inner?0.95+(i%3)*0.15:1.35+((i*5)%4)*0.16;
    leafAt(g,x,inner?mid:big,PC[i%4],[Math.sin(az)*r,(inner?0.4:0.36)+((i*3)%3)*0.015,Math.cos(az)*r],az,tilt,((i%3)-1)*0.35)}
  [[-0.4,1.9],[0.35,2.0],[0.05,1.75]].forEach(([az,tilt],i)=>leafAt(g,x,mid,PC[(i+1)%4],[Math.sin(az)*0.15,0.35,Math.cos(az)*0.15],az,tilt,i?0.3:-0.3));
  [-0.13,0.0,0.12].forEach((x0,i)=>{
    const pts=[],lv=[];
    for(let j=0;j<12;j++){
      const y=j===0?0.34:j===1?0.25:0.1-(j-2)*0.095,z=j===0?0.16:j===1?0.25:0.3,px=x0+Math.sin(j*1.1+i*2)*0.035;
      pts.push(px,y,z);
      const sd=j%2?1:-1,geo=j<4?mid:small;
      lv.push(leafAt(vines,x,geo,PC[(i+j)%4],[px+sd*0.012,y,z+0.01],sd*0.55,j<2?1.35:Math.PI-0.55,sd*0.35));
    }
    const seg=[];for(let j=0;j<11;j++)seg.push(pts[j*3],pts[j*3+1],pts[j*3+2],pts[j*3+3],pts[j*3+4],pts[j*3+5]);
    const stem=lmat();meshes.push({m:null,base:new T.Color(C.leafD),fill:false,f:0.66,id:'plant',lc:new T.Color(),line:stem,hull:null});const ln=fatSegs(seg,stem);vines.add(ln);vineSets.push({lv,ln});
  });
  g.add(vines);
  for(let i=0;i<5;i++){const d=new T.Mesh(new T.SphereGeometry(0.022,8,6),new T.MeshBasicMaterial({color:0x8fbcd0}));d.scale.set(1,1.5,1);d.visible=false;g.add(d);drops.push(d)}
  /* a little watering can that comes in to pour, then leaves */
  const cc=0xb9cdc6;
  add(waterCan,roundCyl(0.11,0.12,0.2,28,0.03),cc,x,[0,0,0]);
  add(waterCan,Cy(0.1,0.1,0.012,24),0x9fb5ad,x,[0,0.1,0],{hull:false,edges:false});
  rod(waterCan,x,[0.08,-0.05,0],[0.3,0.12,0],0.014,cc);
  add(waterCan,Cy(0.035,0.018,0.04,14),cc,x,[0.31,0.135,0],{rot:[0,0,-0.9]});
  add(waterCan,new T.TorusGeometry(0.085,0.014,8,20,Math.PI*1.1),cc,x,[-0.11,0.04,0],{rot:[0,0,0.5],edges:false});
  waterCan.position.set(-0.46,0.95,0.12);waterCan.visible=false;g.add(waterCan);
});
const hands=[];
const TZ='America/New_York',tzFmt=new Intl.DateTimeFormat('en-US',{timeZone:TZ,hour:'numeric',minute:'2-digit',timeZoneName:'short'}),hmFmt=new Intl.DateTimeFormat('en-US',{timeZone:TZ,hour:'numeric',minute:'2-digit'}),hmsFmt=new Intl.DateTimeFormat('en-US',{timeZone:TZ,hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'});
const tzAbbr=()=>(tzFmt.formatToParts(new Date()).find(p=>p.type==='timeZoneName')||{}).value||'ET';
function tzLabel(){const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d');x.fillStyle='#8a8a86';x.font='600 34px Urbanist, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(tzAbbr(),64,34);const t=new T.CanvasTexture(c);return new T.Mesh(new T.PlaneGeometry(0.15,0.075),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}))}
item('clock',{name:'Clock',surface:'shelf',fw:0.62,fd:0.3,tip:()=>hmFmt.format(new Date())+' · Columbus, OH ('+tzAbbr()+')'},(g,x)=>{
  [-0.15,0.15].forEach(px=>add(g,B(0.06,0.05,0.1),C.oakD,x,[px,0.025,0],{hull:false}));
  add(g,Cy(0.3,0.3,0.07,48),C.white,x,[0,0.35,0],{rot:FRONT});
  for(let i=0;i<12;i+=3){const a=i/12*Math.PI*2;add(g,B(0.012,0.05,0.004),0x20201f,x,[Math.sin(a)*0.23,0.35+Math.cos(a)*0.23,0.037],{rot:[0,0,-a],hull:false,edges:false})}
  const lab=tzLabel();lab.position.set(0,0.24,0.038);g.add(lab);
  [[0.022,0.12,0x20201f],[0.015,0.19,0x20201f],[0.007,0.21,C.pink]].forEach(([w,l,c],i)=>{
    const pv=new T.Group();pv.position.set(0,0.35,0.04+i*0.004);add(pv,B(w,l,0.004),c,x,[0,l/2-0.025,0],{hull:false,edges:false});g.add(pv);hands.push(pv)});
});
item('board',{name:'Inspiration Board',surface:'wall',fw:1.9,fd:1.25},(g,x)=>{
  /* cork with a few polaroids taped on */
  add(g,B(1.9,1.25,0.08),C.frame,x,[0,0,0.04]);
  add(g,B(1.7,1.05,0.02),C.cork,x,[0,0,0.09],{hull:false});
  const photos=[
    [-0.58,0.16,0.07,0xcfe0ec,(p,z)=>{add(p,new T.CircleGeometry(0.045,20),0xf5d76e,x,[0.06,0.05,z],{edges:false,hull:false});add(p,new T.CircleGeometry(0.16,24,0,Math.PI),0x9db59a,x,[-0.02,-0.135,z],{edges:false,hull:false})}],
    [-0.2,-0.12,-0.05,0xf3d6c7,(p,z)=>{add(p,BX(0.26,0.09,0.002),0x8fb3c4,x,[0,-0.09,z],{edges:false,hull:false});add(p,new T.CircleGeometry(0.05,20,0,Math.PI),0xeba37f,x,[0,-0.045,z],{edges:false,hull:false})}],
    [0.18,0.17,0.04,0xe6ecdf,(p,z)=>{for(let k=0;k<5;k++){const a=k/5*Math.PI*2;add(p,new T.CircleGeometry(0.03,14),0xf2b8c0,x,[Math.sin(a)*0.035,0.01+Math.cos(a)*0.035,z],{edges:false,hull:false})}add(p,new T.CircleGeometry(0.02,12),0xf3d27a,x,[0,0.01,z+0.001],{edges:false,hull:false})}],
    [0.56,-0.1,-0.07,0xdfe6ee,(p,z)=>{const tri=new T.Shape();tri.moveTo(-0.13,-0.13);tri.lineTo(-0.02,0.05);tri.lineTo(0.05,-0.04);tri.lineTo(0.09,0.01);tri.lineTo(0.13,-0.13);add(p,new T.ShapeGeometry(tri),0xa8b2b8,x,[0,0,z],{edges:false,hull:false});add(p,new T.CircleGeometry(0.025,14),0xffffff,x,[-0.07,0.08,z],{edges:false,hull:false})}],
    [0.6,0.32,0.09,0xf6e6c8,(p,z)=>{add(p,Cy(0.05,0.04,0.002,20),0xa7c4a0,x,[0,-0.02,z],{rot:[Math.PI/2,0,0],edges:false,hull:false})}],
  ];
  photos.forEach(([px,py,rz,bg,draw],i)=>{
    const p=new T.Group();p.position.set(px,py,0.102+i*0.003);p.rotation.z=rz;g.add(p);
    add(p,BX(0.34,0.4,0.008),0xfdfcf8,x,[0,0,0],{hull:false});
    add(p,BX(0.28,0.27,0.002),bg,x,[0,0.035,0.005],{hull:false,edges:false});
    draw(p,0.0085);
    add(p,BX(0.14,0.045,0.003),[C.yellow,C.leafL,C.note3,0x9db8b8,C.yellow][i],x,[0,0.2,0.012],{rot:[0,0,-rz*1.5],hull:false,edges:false,m:{transparent:true,opacity:0.8}});
  });
});
item('notes',{name:'Sticky notes',surface:'wall',fw:1.7,fd:0.8},(g,x)=>{
  /* single sticky-note cluster under the wire grid */
  [[-0.62,0.14,0.34,0.32,C.pink,-0.07],[-0.22,-0.14,0.32,0.3,C.leafL,0.05],[0.16,0.16,0.3,0.3,C.yellow,-0.03],[0.5,-0.1,0.3,0.28,0x9db8b8,0.08],[0.7,0.22,0.24,0.24,C.note1,-0.05]]
    .forEach(([px,py,w,h,c,r],i)=>{
      add(g,B(w,h,0.012),c,x,[px,py,0.008+i*0.002],{rot:[0,0,r]});
      for(let j=0;j<2;j++)add(g,B(w*0.55-j*0.06,0.01,0.003),0x8a8170,x,[px-0.03,py+0.04-j*0.06,0.016+i*0.002],{rot:[0,0,r],hull:false,edges:false});
      add(g,new T.SphereGeometry(0.022,10,6),i%2?C.tealD:C.pink,x,[px,py+h/2-0.04,0.02+i*0.002],{edges:false});
    });
});
const cones=new T.Group();
item('speaker',{name:'Music',surface:'grid',fw:0.62,fd:0.86,act:'music',tip:()=>playing?'Pause':'Play'},(g,x)=>{
  add(g,B(0.5,0.72,0.3),C.speaker,x,[0,0.04,0.17]);
  [[-0.1,0.15],[0.2,0.09]].forEach(([py,r])=>add(cones,Cy(r,r,0.03),C.cone,x,[0,py,0.33],{rot:FRONT}));
  g.add(cones);
  add(g,B(0.62,0.04,0.32),C.oak,x,[0,-0.34,0.16]);
});
const flashM=mat(0xffffff);
item('camera',{name:'Photography',surface:'grid',fw:0.74,fd:0.5,act:'camera',href:LINKS.rednote},(g,x)=>{
  add(g,B(0.64,0.36,0.26),C.teal,x,[0,0.02,0.15]);
  add(g,B(0.642,0.12,0.01),C.dark,x,[0,0,0.282],{hull:false,edges:false});
  add(g,Cy(0.14,0.14,0.06),C.white,x,[0,0,0.3],{rot:FRONT});
  add(g,Cy(0.085,0.085,0.07),C.dark,x,[0,0,0.31],{rot:FRONT,hull:false});
  add(g,B(0.1,0.06,0.03),0,x,[0.2,0.12,0.29],{mat:flashM,hull:false});
  add(g,B(0.74,0.04,0.3),C.oak,x,[0,-0.2,0.15]);
});
for(const k in items){const it=items[k],par=SF[it.surface].par;(par?items[par].g:scene).add(it.g)}
winMeshes.forEach(m=>pick.push(m));const WIN={id:'window',name:null};

/* default layout (Phoebe's) */
const DEF=JSON.parse(JSON.stringify(DEFAULT_LAYOUT));for(const id in items)if(!DEF[id]&&items[id].def)DEF[id]=items[id].def;
const clone=o=>JSON.parse(JSON.stringify(o));
let cur=clone(DEF),snapshot=null,editing=false,drag=null,hover=null,lampOn=false,night=false;
let playing=false,growth=0,stirUntil=0,plantPhase=null,plantT=0,soundOn=false;const VB=[6,7,5];let shown=VB.slice();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),snap=(v,s)=>+(Math.round(v/s)*s).toFixed(3),snapEdge=(v,size,s)=>+(Math.round((v-size/2)/s)*s+size/2).toFixed(3);
const overlap=(a1,b1,w1,d1,a2,b2,w2,d2)=>Math.abs(a1-a2)<(w1+w2)/2-0.01&&Math.abs(b1-b2)<(d1+d2)/2-0.01;
function rectsOf(it,other){const p=cur[it.id];if(it.id==='desk'){const chair={a:p.a+0.2,b:p.b+1.35,fw:1.0,fd:1.0};if(other.low)return[-2.1,2.1].map(dx=>({a:p.a+dx,b:p.b,fw:0.18,fd:1.85})).concat(chair);return[{a:p.a,b:p.b,fw:it.fw,fd:it.fd},chair]}return[p.r?{a:p.a,b:p.b,fw:it.fd,fd:it.fw}:{a:p.a,b:p.b+it.off,fw:it.fw,fd:it.fd}]}
function collides(it){
  const p=cur[it.id];
  if(it.surface==='wall'&&OBST.some(o=>o.s===p.s&&overlap(p.a,p.b+it.off,it.fw,it.fd,o.a,o.b,o.fw,o.fd)))return true;
  return Object.values(items).some(o=>{
    if(o===it||o.surface!==it.surface||o.flat||it.flat)return false;const q=cur[o.id];
    if(it.surface==='wall'&&q.s!==p.s)return false;
    const A=rectsOf(it,o),Bs=rectsOf(o,it);
    return A.some(r=>Bs.some(u=>overlap(r.a,r.b,r.fw,r.fd,u.a,u.b,u.fw,u.fd)));
  });
}
function placeIt(it,p,l,k){
  const s=it.surface;
  if(s==='floor'){it.g.position.set(p.a,l*0.15,p.b);if(it.turn){const ty=p.r?Math.PI/2:0;if(it.yaw===undefined)it.yaw=ty;it.yaw+=(ty-it.yaw)*Math.min(1,k*0.9);if(Math.abs(ty-it.yaw)<0.002)it.yaw=ty;it.g.rotation.y=it.yaw}}
  else if(s==='wall'){const ty=p.s==='left'?Math.PI/2:0;if(it.yaw===undefined)it.yaw=ty;it.yaw+=(ty-it.yaw)*Math.min(1,k*0.9);if(Math.abs(ty-it.yaw)<0.002)it.yaw=ty;it.g.rotation.y=it.yaw;
    if(p.s==='left')it.g.position.set(l*0.12+Math.sin(it.yaw)*0,p.b,p.a);else it.g.position.set(p.a,p.b,l*0.12)}
  else if(s==='desk')it.g.position.set(p.a,1.9+l*0.12,p.b);
  else if(s==='shelf')it.g.position.set(p.a,0.04+l*0.1,p.b);
  else it.g.position.set(p.a,p.b,0.06+l*0.1);
}

/* ray onto a surface */
const ray=new T.Raycaster(),ndc=new T.Vector2(),pln=new T.Plane(),V=new T.Vector3(),V2=new T.Vector3(),NV=new T.Vector3();
const UP=new T.Vector3(0,1,0),XA=new T.Vector3(1,0,0),ZA=new T.Vector3(0,0,1),O=new T.Vector3();
function rayOn(n,pt){pln.setFromNormalAndCoplanarPoint(n,pt);return ray.ray.intersectPlane(pln,V)?V.clone():null}
function project(it){
  const s=it.surface;
  if(s==='floor'){const p=rayOn(UP,O);return p&&{a:p.x,b:p.z}}
  if(s==='wall'){const pb=rayOn(ZA,O);if(pb&&pb.x>=0)return{s:'back',a:pb.x,b:pb.y};const pl=rayOn(XA,O);return pl&&{s:'left',a:pl.z,b:pl.y}}
  const par=items[SF[s].par].g;let p;
  if(s==='desk')p=rayOn(UP,par.localToWorld(V2.set(0,1.9,0)));
  else if(s==='shelf')p=rayOn(UP,par.localToWorld(V2.set(0,0.04,0)));
  else{NV.set(0,0,1).transformDirection(par.matrixWorld);p=rayOn(NV,par.localToWorld(V2.set(0,0,0.06)))}
  if(!p)return null;const l=par.worldToLocal(p);
  return s==='desk'?{a:l.x,b:l.z}:s==='shelf'?{a:l.x,b:0.22}:{a:l.x,b:l.y};
}

/* actions */
function openLink(u){if(cb.openLink)return cb.openLink(u);const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener noreferrer';document.body.append(a);a.click();a.remove()}
function activate(it,e){wake(1800);
  switch(it.act){
    case 'lamp':if(cb.onLampToggle)cb.onLampToggle();else lampOn=!lampOn;play('lamp');break;
    case 'link':play(it.sound);openLink(it.href);break;
    case 'camera':{play('shutter');if(cb.onCameraFlash)cb.onCameraFlash();flashM.emissive.set(0xffffff);setTimeout(()=>flashM.emissive.set(0x000000),250);setTimeout(()=>openLink(it.href),350);break}
    case 'music':if(cb.onMusicToggle)cb.onMusicToggle();else playing=!playing;break;
    case 'mug':play('stir');clearTimeout(stirStop);stirStop=setTimeout(()=>{if(cb.stop)cb.stop('stir')},1500);stirUntil=performance.now()+1500;break;
    case 'flowers':play('click');if(cb.onFlowerPick)cb.onFlowerPick({x:e?e.clientX:0,y:e?e.clientY:0,current:bouquetList.slice(),vase:vaseKind});break;
    case 'plant':if(plantPhase||growth>=3)break;plantPhase='water';plantT=0;soundOn=false;break;
  }
}

/* pointer */
function setNdc(e){const r=cv.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(ndc,cam)}
function hit(){const h=ray.intersectObjects(pick,false)[0];if(!h)return null;const id=h.object.userData.id;return items[id]||(id==='window'?WIN:null)}
/* only the window has a hover ambience; every other sound plays on click */
const HOVER_LOOPS={window:true};
function setHover(id){if(id===hover)return;const prev=hover;hover=id;if(HOVER_LOOPS[prev])loopOff(prev);if(id&&!editing&&HOVER_LOOPS[id])loopOn(id)}
function showTip(e,text){if(cb.tip)cb.tip(e,text)}
function tipText(it){
  if(!it)return null;if(editing)return it.name;
  if(it.id==='plant')return growth>=3?'Trailing plant · fully grown':'Trailing plant';
  if(it.tip)return it.tip();return it.act?it.name:null;
}
let down=null,tx=0,ty=0,px=0,py=0;
cv.addEventListener('pointerdown',e=>{
  e.stopPropagation();setNdc(e);down={x:e.clientX,y:e.clientY};
  if(!editing)return;const it=hit();if(!it||it===WIN)return;
  const p=project(it);if(!p)return;
  drag={it,start:clone(cur[it.id]),off:{a:p.a-cur[it.id].a,b:p.b-cur[it.id].b},side:p.s,ok:true};
  cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing';
});
cv.addEventListener('pointermove',e=>{
  if(!editing&&e.pointerType==='mouse'){tx=e.clientX/innerWidth*2-1;ty=-(e.clientY/innerHeight*2-1)}
  setNdc(e);
  if(drag){
    const it=drag.it,sf=SF[it.surface],p=project(it);if(!p)return;
    if(it.surface==='wall'&&p.s!==drag.side){drag.side=p.s;drag.off.a=0}
    const [x0,x1,y0,y1]=it.surface==='wall'?WALLB[p.s]:sf.bounds;
    let a=p.a-drag.off.a,b=p.b-drag.off.b;
    const r=it.turn&&a<b?1:0,W=r?it.fd:it.fw,D=r?it.fw:it.fd;
    a=clamp(sf.edge?snapEdge(a,W,sf.snap):snap(a,sf.snap),x0+W/2,x1-W/2);
    if(sf.oneD)b=y0;else b=clamp(sf.edge?snapEdge(b+it.off,D,sf.snap):snap(b+it.off,sf.snap),it.bx?y0-it.bx[0]:y0+D/2,it.bx?y1-it.bx[1]:y1-D/2)-it.off;
    cur[it.id]=it.surface==='wall'?{s:p.s,a,b}:it.turn?{a,b,r}:{a,b};
    drag.ok=!collides(it);showTip(e,drag.ok?null:'No room here');return;
  }
  const it=hit();setHover(it?it.id:null);
  cv.style.cursor=editing?(it&&it!==WIN?'grab':'default'):(it&&it.act?'pointer':'default');
  if(e.pointerType==='mouse')showTip(e,tipText(it));
});
cv.addEventListener('pointerup',e=>{
  if(drag){if(!drag.ok)cur[drag.it.id]=drag.start;drag=null;cv.style.cursor='grab';showTip(e,null);return}
  if(!editing&&down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<8){
    setNdc(e);const it=hit();if(it&&it.act)activate(it,e);if(e.pointerType!=='mouse')showTip(e,tipText(it));
  }
  down=null;
});
cv.addEventListener('pointercancel',()=>{if(drag){cur[drag.it.id]=drag.start;drag=null}});
cv.addEventListener('pointerleave',()=>{if(!drag){setHover(null);showTip(null,null)}});

/* edit mode */
function setEdit(on){
  if(on===editing)return;editing=on;
  if(on){snapshot=clone(cur);tx=ty=0}setHover(null);showTip(null,null);cv.style.cursor='default';
  if(cb.onEditChange)cb.onEditChange(on);
}
function cancelEdit(){if(drag){cur[drag.it.id]=drag.start;drag=null}if(snapshot)cur=snapshot;setEdit(false)}
const onKey=e=>{if(e.key==='Escape'&&editing)cancelEdit()};
addEventListener('keydown',onKey);

/* colors */
const NIGHTC=new T.Color(0x1b1b1a),tmp=new T.Color(),lineCol=new T.Color();
const LINE_D=new T.Color(0xd2d2ce),LINE_N=new T.Color(0x56564f),GRID_D=new T.Color(0xe6e6e3),GRID_N=new T.Color(0x32322f),BAD=new T.Color(0xc4574a),hsl={h:0,s:0,l:0},tmp2=new T.Color();
function tone(c,f,n,out){c.getHSL(hsl);out.setHSL(hsl.h,Math.min(1,hsl.s*1.1),(1-n)*Math.max(0.15,hsl.l-(1-f)*0.72)+n*Math.min(0.92,hsl.l+0.2))}
let nt=0,outDay=true,od=-1,lastOd=-1,lastPatchOd=-1,lastSurfKey=null;
/* window light with the room lamp off: warm sunlight by day, faint blue moonlight by night */
const WIN_C_SUN=new T.Color(0xfff1d6),PATCH_C_SUN=new T.Color(0xfff0cc),PATCH_C_MOON=new T.Color(0xcfdcf5),PATCH_C_LAMP=new T.Color(0xffffff),tmpL=new T.Color();
function recolor(){

  const odr=od<0?(outDay?1:0):od;lastOd=odr;
  for(const r of meshes){tmp.copy(r.base);if(r.nbase)tmp.lerp(r.nbase,nt*(1-0.22*odr));else if(!r.lit)tmp.lerp(NIGHTC,nt*(0.58-0.16*odr));if(r.fill)(r.m?r.m.material:r.mat).color.copy(tmp);if(r.line||r.hull)tone(tmp,r.f,nt,r.lc)}
  lineCol.copy(LINE_D).lerp(LINE_N,nt);roomLm.color.copy(lineCol);gridM.color.copy(lineCol);
  floorGridM.color.copy(meshes[0].mat.color).offsetHSL(0,0,-0.05+0.085*nt);
}

/* animations */
function showVines(){vineSets.forEach((v,i)=>{const n=Math.round(shown[i]);v.lv.forEach((m,j)=>{m.visible=j<n});v.ln.geometry.instanceCount=Math.max(0,n-1)})}
showVines();
function animate(dt,t){
  if(performance.now()<stirUntil)straw.rotation.y+=dt*8;
  cones.position.z=playing&&!rm?Math.sin(t*16)*0.006:0;
  if(plantPhase){
    plantT+=dt;
    if(plantPhase==='water'){
      /* one timeline for picture and sound: the can eases in (0-0.35s) and tips (0.3-0.6s);
         water falls from 0.45s to 2.65s, exactly while the drip sound plays (it fades out at the end);
         the can tips back (2.55-2.75s) and shrinks away (2.75-3.1s) */
      const W0=0.45,W1=2.65,ease=v=>1-(1-v)*(1-v),cl=v=>Math.min(1,Math.max(0,v));
      const inK=cl(plantT/0.35),outK=cl((plantT-2.75)/0.35),sc=Math.max(0.001,ease(inK)*(1-ease(outK)));
      const pour=cl((plantT-0.3)/0.3)*(1-cl((plantT-2.55)/0.2));
      if(!soundOn&&plantT>=W0){soundOn=true;play('drops')}
      if(soundOn&&plantT>=W1){soundOn=false;if(cb.fadeOut)cb.fadeOut('drops',350);else if(cb.stop)cb.stop('drops')}
      waterCan.visible=plantT<3.1;waterCan.scale.setScalar(sc);waterCan.rotation.z=-0.55*pour;waterCan.position.y=0.95+(1-ease(inK))*0.12;
      waterCan.updateMatrix();spoutTip.set(0.33,0.15,0).applyMatrix4(waterCan.matrix);
      /* each drop leaves the spout and lands in the pot; none starts after the water stops */
      drops.forEach((d,i)=>{const ph=(plantT-W0)*1.8+i*0.2,k=((ph%1)+1)%1,cyc=Math.floor(ph),start=W0+(cyc-i*0.2)/1.8,on=plantT>=W0&&start>=W0-1e-6&&start<W1;d.visible=on;d.position.set(spoutTip.x+Math.sin(i*2.1)*0.02+k*0.03,spoutTip.y-k*(spoutTip.y-0.38),spoutTip.z+Math.cos(i*2.1)*0.02)});
      if(plantT>3.1){plantPhase='sway';plantT=0;waterCan.visible=false;drops.forEach(d=>{d.visible=false})}
    }else if(plantPhase==='sway'){
      vines.rotation.x=rm?0:Math.sin(plantT*5)*0.06*(1-plantT/1.6);
      if(plantT>1.6){vines.rotation.x=0;plantPhase='grow';plantT=0;growth=Math.min(3,growth+1)}
    }else{
      let done=true;
      shown=shown.map((s,i)=>{const goal=Math.min(12,VB[i]+growth*2),n=Math.min(goal,s+dt*3);if(n<goal)done=false;return n});
      showVines();if(done)plantPhase=null;
    }
  }
  const pt={};hmsFmt.formatToParts(new Date()).forEach(p=>{pt[p.type]=+p.value});const s=pt.second,m=pt.minute+s/60,h=(pt.hour%12)+m/60;
  const tn=pt.hour<6||pt.hour>=18;outDay=!tn;sunD.visible=!tn;cloud.forEach(c=>{c.visible=!tn});moon.visible=tn;stars.forEach(c=>{c.visible=tn});
  skyM.color.copy(tn?SKYN:SKYD).lerp(NIGHTC,nt*0.25);
  hands[0].rotation.z=-h/12*Math.PI*2;hands[1].rotation.z=-m/60*Math.PI*2;hands[2].rotation.z=-s/60*Math.PI*2;
}

/* camera + loop */
function size(){
  const w=stageEl.clientWidth,h=stageEl.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);
  /* keep the whole room inside the safe area: below the top controls, above the site dock */
  const TOP=Math.min(72,h*0.09),BOT=h<720?96:124,safe=Math.max(160,h-TOP-BOT);
  const s=Math.max(12.2/w,10.1/safe),hw=s*w/2,hh=s*h/2,off=s*(BOT-TOP)/2;
  cam.left=-hw;cam.right=hw;cam.top=hh-off;cam.bottom=-hh-off;cam.updateProjectionMatrix();
  hulls.forEach(m=>{m.uniforms.w.value=LW*s});lineMats.forEach(m=>m.resolution.set(w,h));
}
const ro=new ResizeObserver(()=>{size();if(typeof wake==='function')wake(200)});ro.observe(stageEl);size();
let raf=0,dead=false,running=true,activeUntil=performance.now()+2000;
function wake(ms){const t=performance.now()+ms;if(t>activeUntil)activeUntil=t;if(!running&&!dead){running=true;clock.getDelta();raf=requestAnimationFrame(tick)}}
['pointerdown','pointermove','pointerup','pointerleave'].forEach(n=>cv.addEventListener(n,()=>wake(1400)));
const secondTick=setInterval(()=>wake(40),1000);
const clock=new T.Clock(),dir=new T.Vector3();
function tick(){
  const dt=Math.min(clock.getDelta(),0.05),t=clock.elapsedTime,k=rm?1:1-Math.pow(0.0015,dt);
  const ptx=editing?0:tx,pty=editing?0:ty;px+=(ptx-px)*k;py+=(pty-py)*k;
  const yaw=Math.PI/4+px*0.05,el=0.6155+py*0.03;
  dir.set(Math.cos(el)*Math.sin(yaw),Math.sin(el),Math.cos(el)*Math.cos(yaw));
  cam.position.copy(target).addScaledVector(dir,30);cam.lookAt(target);
  gridM.opacity+=((editing?0.22:0)-gridM.opacity)*k;grids.forEach(g=>g.visible=gridM.opacity>0.01);
  const nTarget=night?1:0;
  if(Math.abs(nTarget-nt)>0.002||nt===0&&!tick.done){nt+=(nTarget-nt)*k;if(Math.abs(nTarget-nt)<=0.002)nt=nTarget;recolor();tick.done=true}
  if(od<0)od=outDay?1:0;od+=((outDay?1:0)-od)*k;
  /* flat surfaces under the light: rebuild the patch when one of them moves */
  const rugP=cur.rug,surfKey=rugP?rugP.a+','+rugP.b:'';
  if(surfKey!==lastSurfKey){lastSurfKey=surfKey;patchSurfaces=rugP?[{x:rugP.a,z:rugP.b,hw:items.rug.fw/2,hd:items.rug.fd/2,top:0.032}]:[];lastPatchOd=-1}
  const odChanged=Math.abs(od-lastPatchOd)>0.01;
  winPos.lerpVectors(WIN_NIGHT,WIN_DAY,od);
  if(odChanged){lastPatchOd=od;moonPatch.geometry.dispose();moonPatch.geometry=patchGeo(winPos)}
  sun.position.lerpVectors(SUN_DAY,winPos,nt);
  sun.position.sub(sun.target.position).setLength(26).add(sun.target.position);
  tmpL.copy(SUN_C_NIGHT).lerp(WIN_C_SUN,od);sun.color.copy(SUN_C_DAY).lerp(tmpL,nt);
  sun.intensity=0.34+nt*(0.12+od*0.22-(1-od)*0.12);
  hemi.intensity=0.72+nt*od*0.16;
  if(nt>0.01&&Math.abs(od-lastOd)>0.01)recolor();
  shadowM.opacity=0.13+nt*(od*0.05-(1-od)*0.03);
  moonPatch.material.opacity=nt*(0.09+od*0.13)+(1-nt)*od*0.16;moonPatch.visible=moonPatch.material.opacity>0.005;
  moonPatch.material.color.copy(PATCH_C_MOON).lerp(PATCH_C_SUN,od);if(nt<0.5)moonPatch.material.color.lerp(PATCH_C_LAMP,1-nt*2);
  screenLight.intensity+=((night?0.3:0)-screenLight.intensity)*k;
  lampLight.intensity+=((lampOn?0.18+1.32*nt:0)-lampLight.intensity)*k;
  bulbM.emissive.set(lampOn?0xffe2a8:0x000000);shadeM.emissive.set(lampOn?0x2a2214:0x000000);
  animate(dt,t);
  for(const id in items){
    const it=items[id],dragging=drag&&drag.it===it;
    it.lift+=((dragging?1:0)-it.lift)*k;placeIt(it,cur[id],it.lift,k);
  }
  for(const r of meshes){
    if(!r.id||!(r.line||r.hull))continue;
    const dg=drag&&drag.it.id===r.id;let col=r.lc;
    if(dg&&!drag.ok)col=BAD;else if(editing&&(dg||hover===r.id))col=tmp2.copy(r.lc).multiplyScalar(0.7);
    if(r.line)r.line.color.copy(col);if(r.hull)r.hull.uniforms.c.value.copy(col);
  }
  renderer.render(scene,cam);
  const now=performance.now(),busy=drag||plantPhase||now<stirUntil||playing||now<activeUntil;
  if(!dead&&busy)raf=requestAnimationFrame(tick);else running=false;
}
raf=requestAnimationFrame(tick);
const layoutOut=()=>{const out={};for(const k in cur){const p=cur[k];out[k]=Object.assign({},p,{a:+p.a.toFixed(3),b:+p.b.toFixed(3)})}return out};
return {
  setNight(n,instant){wake(1800);night=!!n;screenM.emissive.set(night?0x141c1c:0x070b0b);if(instant){nt=night?1:0;recolor()}},
  setLamp(on){lampOn=!!on;wake(1800)},
  setMusic(on){playing=!!on;wake(600)},
  setFlower(kind){if(PRESETS[kind]){setBouquet(PRESETS[kind]);size();recolor();wake(1200)}},
  setBouquet(list,vase){setBouquet(list,vase);size();recolor();wake(1200)},
  getBouquet(){return bouquetList.slice()},
  getVase(){return vaseKind},
  /* where an item sits on screen, in stage pixels (used to anchor the flower picker) */
  screenOf(id){const it=items[id];if(!it)return null;scene.updateMatrixWorld();const v=new T.Vector3(0,0.45,0);it.g.localToWorld(v);v.project(cam);
    return{x:(v.x+1)/2*stageEl.clientWidth,y:(1-v.y)/2*stageEl.clientHeight}},
  setEditing(on){setEdit(on);wake(1400)},
  cancel(){cancelEdit();wake(1400)},
  done(){setEdit(false);wake(1400)},
  reset(){cur=clone(DEF);wake(1400)},
  getLayout:layoutOut,
  destroy(){dead=true;clearInterval(secondTick);cancelAnimationFrame(raf);ro.disconnect();removeEventListener('keydown',onKey);clearTimeout(stirStop);loopOff(hover);renderer.dispose();cv.remove()}
};
}
