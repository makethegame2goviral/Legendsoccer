import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const canvas=document.querySelector('#scene');
const statusEl=document.querySelector('#status');
const hintEl=document.querySelector('#hint');
const shotsEl=document.querySelector('#shots');
const clipEl=document.querySelector('#clipName');
const toastEl=document.querySelector('#toast');
const crosshair=document.querySelector('#crosshair');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x86b9c0);
scene.fog=new THREE.Fog(0x86b9c0,38,100);
const camera=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.1,180);
camera.position.set(0,5.1,13.8);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.15;
scene.add(new THREE.HemisphereLight(0xdff7ff,0x31543b,2.1));
const sun=new THREE.DirectionalLight(0xfff2d5,2.4);sun.position.set(-7,13,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-20;sun.shadow.camera.right=20;sun.shadow.camera.top=20;sun.shadow.camera.bottom=-20;scene.add(sun);
const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
const field=new THREE.Mesh(new THREE.PlaneGeometry(90,110),mat(0x267d45));field.rotation.x=-Math.PI/2;field.position.y=-.04;field.receiveShadow=true;scene.add(field);
const stripes=new THREE.Group();scene.add(stripes);
for(let z=-42;z<20;z+=8){const s=new THREE.Mesh(new THREE.PlaneGeometry(90,4),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.035}));s.rotation.x=-Math.PI/2;s.position.set(0,.002,z);stripes.add(s)}
function line(points,color=0xffffff,opacity=.8){const g=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p)));const m=new THREE.Line(g,new THREE.LineBasicMaterial({color,transparent:true,opacity}));scene.add(m);return m}
line([[-15,.02,3],[15,.02,3]]);line([[-15,.02,-28],[15,.02,-28]]);line([[-15,.02,3],[-15,.02,-28]]);line([[15,.02,3],[15,.02,-28]]);
const goal=new THREE.Group();scene.add(goal);
const postMat=new THREE.MeshStandardMaterial({color:0xf4f7f2,metalness:.25,roughness:.35});
function bar(x,y,z,sx,sy,sz){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),postMat);m.position.set(x,y,z);m.castShadow=true;goal.add(m);return m}
bar(-3.7,1.45,-25,.16,2.9,.18);bar(3.7,1.45,-25,.16,2.9,.18);bar(0,2.9,-25,7.55,.16,.18);
const net=new THREE.Mesh(new THREE.BoxGeometry(7.25,2.8,.12),new THREE.MeshBasicMaterial({color:0xe9f2ee,wireframe:true,transparent:true,opacity:.22}));net.position.set(0,1.43,-24.86);goal.add(net);
const ball=new THREE.Group();scene.add(ball);
const ballMesh=new THREE.Mesh(new THREE.SphereGeometry(.34,32,24),new THREE.MeshStandardMaterial({color:0xf5f5ee,roughness:.55}));ballMesh.castShadow=true;ball.add(ballMesh);
const seamMat=new THREE.MeshBasicMaterial({color:0x172b27});
for(let i=0;i<3;i++){const seam=new THREE.Mesh(new THREE.TorusGeometry(.23,.012,6,40),seamMat);seam.rotation.set(i*.9,i*1.7,0);ball.add(seam)}
ball.position.set(0,.35,5.2);
const keeper=new THREE.Group();scene.add(keeper);
const kBody=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.85,5,10),mat(0xf1a12b));kBody.position.y=1.05;kBody.castShadow=true;keeper.add(kBody);
const kHead=new THREE.Mesh(new THREE.SphereGeometry(.25,20,16),mat(0xc58b67));kHead.position.y=1.75;keeper.add(kHead);
keeper.position.set(0,0,-23.9);
const wall=new THREE.Group();scene.add(wall);
for(let i=0;i<4;i++){const p=new THREE.Mesh(new THREE.CapsuleGeometry(.3,.85,4,8),mat(0x263eaa));p.position.set(-2.2+i*1.45,.95,-4.3);p.castShadow=true;wall.add(p);const h=new THREE.Mesh(new THREE.SphereGeometry(.22,16,12),mat(0xb77d59));h.position.set(-2.2+i*1.45,1.67,-4.3);wall.add(h)}
let player=null,mixer=null,actions=[],currentAction=null,clips=[];
const loader=new GLTFLoader();
function fitModel(root){const box=new THREE.Box3().setFromObject(root);const size=box.getSize(new THREE.Vector3());const scale=1.85/Math.max(size.y,.01);root.scale.setScalar(scale);root.position.y=-box.min.y*scale;root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})}
async function loadPlayer(){
  const candidates=['./model 3.glb','./model 4.glb','./model 5.glb','./model 6.glb','./model.glb'];
  let gltf=null,used='';
  for(const path of candidates){try{gltf=await loader.loadAsync(path);used=path;break}catch(e){console.warn('Could not load',path)}}
  if(!gltf){statusEl.textContent='Spieler konnte nicht geladen werden';return}
  player=gltf.scene;fitModel(player);player.position.z=7.1;player.rotation.y=Math.PI;scene.add(player);
  if(gltf.animations?.length){mixer=new THREE.AnimationMixer(player);clips=gltf.animations;clips.forEach(c=>actions.push(mixer.clipAction(c)));currentAction=actions[0];currentAction.play();clipEl.textContent='ANIMATION: '+clips[0].name.slice(0,18).toUpperCase();statusEl.textContent='Spieler geladen · '+clips.length+' Animation(en)';}
  else {statusEl.textContent='Spieler geladen · keine Animation in dieser Datei';clipEl.textContent='ANIMATION: KEINE'}
  console.info('Loaded player',used,'clips',gltf.animations?.map(c=>c.name));
}
loadPlayer();
const clock=new THREE.Clock();
let shots=5,swipeStart=null,swipeEnd=null,shotVelocity=null,shotActive=false,shotTimer=0,aimLine=null,aimMarker=null,shotTarget=new THREE.Vector3(0,1.4,-25);\nconst aimMaterial=new THREE.LineBasicMaterial({color:0xc8ff43,transparent:true,opacity:.9});\nconst aimGeometry=new THREE.BufferGeometry().setFromPoints([ball.position.clone(),shotTarget.clone()]);aimLine=new THREE.Line(aimGeometry,aimMaterial);scene.add(aimLine);\nconst markerMesh=new THREE.Mesh(new THREE.RingGeometry(.22,.29,32),new THREE.MeshBasicMaterial({color:0xc8ff43,side:THREE.DoubleSide}));markerMesh.position.copy(shotTarget);markerMesh.rotation.y=0;scene.add(markerMesh);
function showToast(t){toastEl.textContent=t;toastEl.style.opacity='1';setTimeout(()=>toastEl.style.opacity='0',1100)}
function playClip(index=0){if(!actions.length){showToast('Keine Animation gefunden');return}if(currentAction)currentAction.fadeOut(.18);currentAction=actions[index%actions.length];currentAction.reset().fadeIn(.18).play();currentAction.setLoop(THREE.LoopRepeat);showToast('ANIMATION: '+clips[index%clips.length].name)}
function setAimFromPointer(ev){const rect=canvas.getBoundingClientRect();const x=(ev.clientX-rect.left)/rect.width*2-1;const y=-((ev.clientY-rect.top)/rect.height)*2+1;const v=new THREE.Vector3(x,y,.5).unproject(camera);const dir=v.sub(camera.position).normalize();const t=(-25-camera.position.z)/dir.z;const p=camera.position.clone().add(dir.multiplyScalar(t));shotTarget.set(THREE.MathUtils.clamp(p.x,-3.35,3.35),THREE.MathUtils.clamp(p.y,.45,2.75),-25);aimGeometry.setFromPoints([ball.position.clone(),new THREE.Vector3(shotTarget.x,.12,shotTarget.z)]);markerMesh.position.set(shotTarget.x,shotTarget.y,shotTarget.z);crosshair.style.left=ev.clientX+'px';crosshair.style.top=ev.clientY+'px';crosshair.style.display='block';}
canvas.addEventListener('pointerdown',e=>{if(shotActive||shots<=0)return;swipeStart={x:e.clientX,y:e.clientY};setAimFromPointer(e);canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!swipeStart)return;swipeEnd={x:e.clientX,y:e.clientY};setAimFromPointer(e)});
canvas.addEventListener('pointerup',e=>{if(!swipeStart)return;swipeEnd={x:e.clientX,y:e.clientY};setAimFromPointer(e);swipeStart=null;hintEl.textContent='Ziel gewählt · Tippe auf SCHIESSEN'});
function shoot(){if(shotActive||shots<=0)return;shots--;shotsEl.textContent=shots+' übrig';shotActive=true;shotTimer=0;const start=ball.position.clone();const target=shotTarget.clone();const flightTime=2.15;const gravity=8.5;const delta=target.sub(start);shotVelocity=new THREE.Vector3(delta.x/flightTime,(delta.y+.5*gravity*flightTime*flightTime)/flightTime,delta.z/flightTime);playClip(0);hintEl.textContent='Schuss unterwegs …';}
document.querySelector('#shootBtn').addEventListener('click',shoot);
document.querySelector('#animBtn').addEventListener('click',()=>playClip(actions.length>1?1:0));
document.querySelector('#resetBtn').addEventListener('click',()=>{shotActive=false;ball.position.set(0,.35,5.2);ball.rotation.set(0,0,0);keeper.position.x=0;shotVelocity=null;shotTarget.set(0,1.4,-25);aimGeometry.setFromPoints([ball.position.clone(),new THREE.Vector3(0,.12,-25)]);markerMesh.position.set(0,1.4,-25);crosshair.style.display='none';hintEl.textContent='Über das Spielfeld wischen und Schießen tippen';if(shots===0){shots=5;shotsEl.textContent='5 übrig'}});
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);if(mixer)mixer.update(dt);
 if(shotActive&&shotVelocity){shotTimer+=dt;ball.position.addScaledVector(shotVelocity,dt);shotVelocity.y-=8.5*dt;ball.rotation.x+=dt*7;ball.rotation.z+=dt*3;
   const keeperTarget=THREE.MathUtils.clamp(shotTarget.x*.65,-2.8,2.8);keeper.position.x=THREE.MathUtils.damp(keeper.position.x,keeperTarget,2.5,dt);
   if(ball.position.z<-25||ball.position.y<.34||shotTimer>4){const scored=ball.position.z<-24.7&&ball.position.y<2.8&&Math.abs(ball.position.x)<3.55;showToast(scored?'TOR!':'GEHALTEN / DANEBEN');shotActive=false;shotVelocity=null;hintEl.textContent='Tippe auf Neu starten für den nächsten Versuch';}
 }
 aimLine.visible=!shotActive;markerMesh.visible=!shotActive;camera.lookAt(0,1.5,-8);
 renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8))});
