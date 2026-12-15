import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
const $=id=>document.getElementById(id),pi=Math.PI, tau=2*pi,{sin,cos,abs,min,max,hypot}=Math,clamp=T.MathUtils.clamp
let seed=19345
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const pick=a=>a[Math.floor(rand()*a.length)],V=(...a)=>new T.Vector3(...a)
let renderer
try{renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true,stencil:true,powerPreference:'high-performance'})}catch(err){$('loading').innerText='请开启浏览器图形加速后，使用 Edge 或 Chrome 重新打开。';throw err}
const scene=new T.Scene(),campus=new T.Group(),camera=new T.PerspectiveCamera(68,1,.055,850)
scene.add(campus)
const localLight=new T.PointLight(0xffeace,0,11,1.65);scene.add(localLight)
const skyLight=new T.HemisphereLight(0xfffaff,0xd0c5c9,1.84),sun=new T.DirectionalLight(0xffefd5,2.06)
scene.add(skyLight,sun,sun.target)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-160,right:160,top:157,bottom:-157,near:5,far:610})
sun.shadow.mapSize.setScalar(min(4096,renderer.capabilities.maxTextureSize))
sun.shadow.bias=-.00018;sun.shadow.normalBias=.043
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
scene.fog=new T.FogExp2(0xfff4e3,.0039)
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(min(devicePixelRatio,1.65,Math.sqrt(2350000/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight,false)}
resize();addEventListener('resize',resize)
const sky=new T.Mesh(new T.SphereGeometry(615,40,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{top:{value:new T.Color()},low:{value:new T.Color()}},
 vertexShader:'varying vec3 d;void main(){d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform vec3 low,top;void main(){vec3 n=normalize(d);float k=pow(clamp(n.y*1.55,0.,1.),.64);gl_FragColor=vec4(mix(low,top,k),1.);
 #include <colorspace_fragment>
 }`
}))
scene.add(sky)
function paint(w,h,fn){
 const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=min(8,renderer.capabilities.getMaxAnisotropy());return t
}
let mats={}
function mat(key,map,opts={}){mats[key]=new T.MeshLambertMaterial({map,vertexColors:true,...opts});mats[key].name=key}
mat('plain',null)
function masonry(key,rows,cols,bg,colors,line){
 mat(key,paint(1024,1024,(c,w,h)=>{
 c.fillStyle=bg;c.fillRect(0,0,w,h)
 let a=w/cols,b=h/rows
 for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){
 let x=(i+(key==='brick'&&j%2?.5:0))*a
 c.fillStyle=pick(colors);c.fillRect(x,j*b,a-line,b-line)
 c.fillStyle='#ffffff28';c.fillRect(x,j*b,a-line,1.5)}
 for(let i=0;i<45000;i++){c.fillStyle=i%2?'#300f0011':'#ffffff12';c.fillRect(rand()*w,rand()*h,rand()*4,2)}
 }))
}
masonry('brick',32,12,'#c69179',['#ae5944','#b65f49','#b55b46','#b35843','#bf6851','#ae5643'],1.6)
masonry('tile',6,6,'#a29b90',['#e4dac7','#e6dcce','#ded5c7','#ddd3c5','#d6cfc3'],2)
masonry('lawn',1,1,'#82af52',['#91b959'],0)
mat('windows',paint(512,384,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#30465b');g.addColorStop(.32,'#6990a6');g.addColorStop(.65,'#446580');g.addColorStop(1,'#263b4b');c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let i=0;i<w;i+=6){c.fillStyle='rgba(187,214,221,'+(rand()*.25)+')';c.fillRect(i,0,4,h)}
 c.fillStyle='#142c4370';c.fillRect(66,0,300,h)
 c.fillStyle='#e3ffff26';c.beginPath();c.moveTo(12,0);c.lineTo(200,0);c.lineTo(450,h);c.lineTo(262,h);c.fill()
 for(let x of [0,128,256,384,506]){c.fillStyle='#172c40';c.fillRect(x,0,10,h);c.fillStyle='#f6ecd8';c.fillRect(x,0,6,h)}
 for(let y of [0,104,374]){c.fillStyle='#183442';c.fillRect(0,y,512,12);c.fillStyle='#f4ead5';c.fillRect(0,y,512,7)}
}))
mat('skywindow',paint(512,384,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,0,h)
 g.addColorStop(0,'#dbebff');g.addColorStop(.6,'#d0e3e3');g.addColorStop(1,'#a7c6ae')
 c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let i=0;i<70;i++){
 c.fillStyle=pick(['#70a67730','#acc7722d','#68a67421','#56845418'])
 c.beginPath();c.arc(rand()*512,320+rand()*263,rand()*70+20,0,tau);c.fill()
 }
 for(let p of [0,129,260,389,504]){
 c.fillStyle='#949d95';c.fillRect(p,0,10,384)
 c.fillStyle='white';c.fillRect(p+1,0,7,384)
 }
 for(let v of [0,94,377]){c.fillStyle='white';c.fillRect(0,v,512,9)}
 }),{emissive:0x535656})
mat('louver',paint(128,128,(c)=>{c.fillStyle='#acb6b1';c.fillRect(0,0,128,128);for(let i=-136;i<150;i+=11){c.strokeStyle='#e7e5d8';c.lineWidth=6;c.beginPath();c.moveTo(0,i);c.lineTo(128,i+55);c.stroke()}}))
mat('ao',paint(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#271924d0');g.addColorStop(.62,'#27192466');g.addColorStop(1,'#27192400');c.fillStyle=g;c.fillRect(0,0,128,128)}),{transparent:true,depthWrite:false,opacity:.65})
const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,32),oct=new T.CylinderGeometry(.5,.5,1,8),ball=new T.IcosahedronGeometry(.5,0),round=new T.IcosahedronGeometry(.5,1)
const ivory=0xffefcf,white=0xfffaf0,red=0xad5944,ink=0x233e4d,gold=0xfbc356,wood=0xc38751,stone=0x827c78
let section='广场与地面',batches={},colliders=[],buildings=[],trees=[],beds=[],outside=false
// Garden dimensions are estimates. Scale about each annotated center, never the whole scene.
const gardenPos={pool:[-3.4,63.5],pavilion:[18.2,59.3],gate:[60,-36]}
function edgeX(z){
 const t=clamp((z+147)/178,0,1)
 return -145-21*t-3.07*sin(t*pi)
}
const gardenScale=.68,roofScale=.82
const gardenObjects={'林间喷泉':[...gardenPos.pool,gardenScale],'林间凉亭':[...gardenPos.pavilion,roofScale]}
const gardenY=(y,s)=>.07+(y-.07)*s
let elevation=0
let ox=0,oz=0,rot=0
function frame(x=0,z=0,a=0){ox=x;oz=z;rot=a}
const world=(x,z)=>[ox+x*cos(rot)+z*sin(rot),oz+z*cos(rot)-x*sin(rot)]
function block(x,z,w,d,h=20,y=0){
 y+=elevation;h+=elevation
 if(gardenObjects[section]){
 const scale=gardenObjects[section][2]
 x*=gardenScale;z*=gardenScale;w*=gardenScale;d*=gardenScale
 y=gardenY(y,scale);h=gardenY(h,scale)
 }
 let [X,Z]=world(x,z),a=(abs(cos(rot))*w+abs(sin(rot))*d)/2,b=(abs(cos(rot))*d+abs(sin(rot))*w)/2
 colliders.push({section,w,d,angle:rot,l:X-a,r:X+a,t:Z-b,b:Z+b,h,y})
}
const Q=new T.Quaternion(),E=new T.Euler(),M=new T.Matrix4(),P=V(),S=V(),U=V(),C=new T.Color()
function mesh(geo,x,y,z,w,h,d,col,key='plain',ry=0,rx=0,rz=0){
 const [X,Z]=world(x,z)
 y+=elevation
 Q.setFromEuler(E.set(rx,ry+rot,rz,'YXZ'))
 M.compose(P.set(X,y,Z),Q,S.set(w,h,d))
 let id=(outside?'far_':section)+(section==='绿化与小品'&&!outside?Math.floor(X/40)+','+Math.floor(Z/40):'')+key, batch=batches[id]??={section,key,p:[],n:[],uv:[],color:[],idx:[],outside}
 let {p,n,uv,color,idx}=batch,base=p.length/3,A=geo.attributes
 C.set(col)
 for(let i=0;i<A.position.count;i++){
 P.fromBufferAttribute(A.position,i).applyMatrix4(M);p.push(P.x,P.y,P.z)
 U.fromBufferAttribute(A.normal,i).divide(S).normalize().applyQuaternion(Q);n.push(U.x,U.y,U.z)
 color.push(C.r,C.g,C.b)
 if(key==='brick'||key==='tile'||key==='lawn'||key==='roofing'||key==='paleStone'){
 let scale=key==='paleStone'?1.35:key==='brick'?3.6:key==='lawn'?8:key==='roofing'?6:5.4
 uv.push((abs(U.x)>.65?P.z:P.x)/scale,(abs(U.y)>.65?P.z:P.y)/scale)
 }else uv.push(A.uv.getX(i),A.uv.getY(i))
 }
 if(geo.index)for(let i of geo.index.array)idx.push(base+i)
 else for(let i=0;i<A.position.count;i++)idx.push(base+i)
 if(p.length>320000)flush(id)
}
function flush(id){
 const {p,n,uv,color,idx,key,outside:far}=batches[id],g=new T.BufferGeometry()
 for(let [k,a,l] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',color,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,l))
 g.setIndex(idx)
 const artifact=gardenObjects[batches[id].section]
 if(artifact){
 const [x,z,scale]=artifact
 g.translate(-x,-.07,-z).scale(gardenScale,scale,gardenScale).translate(x,.07,z)
 }
 const obj=new T.Mesh(g,mats[key]);obj.name=batches[id].section+' · '+key;obj.receiveShadow=true;obj.castShadow=!far&&!['ao','tile','lawn','track','court','mark','glazing','wire','paleStone','pathStone','stream','poolWater'].includes(key)
 ;(far?scene:campus).add(obj);delete batches[id]
}
const box=(...a)=>mesh(cube,...a),brick=(x,y,z,w,h,d,ry=0)=>box(x,y,z,w,h,d,0xffffff,'brick',ry)
const disc=(x,y,z,w,h,d,col)=>mesh(cyl,x,y,z,w,h,d,col)
const flat=(x,z,w,d,col=0xffffff,key='tile',y=.01,ry=0)=>mesh(plane,x,y,z,w,d,1,col,key,ry,-pi/2)
const shade=(x,z,w,d)=>flat(x,z,w,d,0xffffff,'ao',.074)
function label(str,x,y,z,w,h,color='#ffe197',bg='',ry=0,font=''){
 let id=str+color+bg+font
 if(!mats[id])mat(id,paint(Math.min(2048,Math.round(180*w/h)),180,(c,W,H)=>{
 if(bg){c.fillStyle=bg;c.fillRect(0,0,W,H)}
 c.fillStyle=color;c.font=font||'bold 132px "STKaiti","KaiTi","Microsoft YaHei",sans-serif';c.textAlign='center';c.textBaseline='middle'
 c.shadowColor='#27191888';c.shadowOffsetY=4;c.shadowBlur=5
 Array.from(str).forEach((s,i)=>c.fillText(s,(i+.5)*W/str.length,95,W/str.length*.93))
 }),{alphaTest:.32})
 if(font&&color==='#fffdf4'){mats[id].emissive.setHex(0xa7acae);mats[id].alphaTest=.23}
 mesh(plane,x,y,z,w,h,1,0xffffff,id,ry)
}
function arch(x,y,z,w,d,h,col){
 const geom=new T.CylinderGeometry(.5,.5,1,38,1,false,-pi/2,pi)
 mesh(geom,x,y,z,w,d,h*2,col,'plain',0,-pi/2)
}
function roof(x,z,y,w,d){
 box(x,y,z,w+.8,.35,d+.8,ivory)
 box(x,y+.22,z,w,.22,d,0xa49b8d)
 for(let s of [-1,1]){
 box(x,y+.55,z+s*d/2,w,.66,.23,ivory);box(x+s*w/2,y+.55,z,.23,.66,d,ivory)
 for(let j=0;j<3;j++){
 let a=x+s*(w*.35-j*1.7)
 box(a,y+.71,z-1,1.4,.95,1.4,0xe4dfcc);disc(a,y+1.2,z-1,1,.06,1,ink)}
 }
}
// Triangulate the setbacks instead of exporting a rectangular campus base.
{
 const pts=[[-166,97],[-124,97],[-124,89],[60,89],[60,-56],[8,-56],[8,-92],[-10,-92],[-10,-147],[-145,-147]]
 for(let i=1;i<=30;i++){let z=-147+178*i/30;pts.push([edgeX(z),z])}
 mesh(new T.ShapeGeometry(new T.Shape(pts.map(([x,z])=>new T.Vector2(x,-z)))),0,0,0,1,1,1,0xdcd8d2,'tile',0,-pi/2)
}
flat(-32,93,184,8,0xe2dbd0,'tile',-.01)
function lawn(x,z,w,d){
 flat(x,z,w,d,0xffffff,'lawn',.035)
 beds.push([x,z,w,d])
 for(let s of [-1,1]){
 box(x,.055,z+s*d/2,w,.11,.16,ivory);box(x+s*w/2,.055,z,.16,.11,d,ivory)}
}
mat('lit',null,{emissive:0xffecc7,emissiveIntensity:.44})
mat('clock',paint(256,256,(c)=>{
 c.translate(128,128);c.fillStyle='#fbf6e7';c.beginPath();c.arc(0,0,125,0,tau);c.fill()
 c.strokeStyle='#263646';c.lineWidth=10;c.stroke()
 for(let i=0;i<12;i++){c.rotate(pi/6);c.fillStyle='#263646';c.fillRect(-4,-108,8,19)}
 c.beginPath();c.moveTo(-52,-31);c.lineTo(0,0);c.lineTo(69,-41);c.stroke()
 c.fillStyle='#ba3c29';c.fillRect(-2,0,4,91)
}),{alphaTest:.5})
function desk(x,z,w=1.25,d=.66,chair=true){
 box(x,.79,z,w,.085,d,wood);box(x,.63,z,w-.13,.23,d-.05,0xe5c39d)
 for(let s of [-1,1])box(x+s*(w/2-.09),.34,z,.06,.68,d-.09,ink)
 if(chair){box(x,.46,z+.59,.52,.09,.51,wood);box(x,.75,z+.8,.52,.5,.08,wood);for(let k of [-1,1])box(x+k*.2,.25,z+.57,.05,.48,.35,ink)}
 shade(x,z+.19,w*1.66,d*2.72);block(x,z+(chair?.15:0),w,d+(chair?.75:0),1)
}
// Furnishings keyed to the individual spaces pictured in the source index.
 const netCanvas=paint(256,256,(c,w,h)=>{
 c.strokeStyle='#345356';c.lineWidth=2.1
 for(let i=-256;i<=512;i+=16){c.beginPath();c.moveTo(i,0);c.lineTo(i+256,256);c.moveTo(i,0);c.lineTo(i-256,256);c.stroke()}
 })
 mat('wire',netCanvas,{alphaTest:.32,side:T.DoubleSide})

function studentDesk(x,z){
 const blue=0x5175c2,gray=0xa4a9a7
 box(x,.79,z,.81,.067,.54,blue);box(x,.676,z,.75,.16,.47,0x5169a1)
 box(x,.68,z+.24,.64,.087,.026,0x2f3d5e)
 for(let k of [-1,1]){
 box(x+k*.328,.346,z,.043,.67,.084,gray)
 box(x+k*.328,.09,z,.057,.061,.55,gray)
 box(x+k*.175,.25,z+.591,.034,.42,.37,gray)
 box(x+k*.175,.675,z+.772,.046,.429,.039,gray)
 }
 box(x,.475,z+.59,.467,.053,.451,blue)
 for(let i=0;i<4;i++)box(x,.7+i*.076,z+.781,.468,.069,.062,blue)
 shade(x,z+.22,1.64,1.89);block(x,z+.245,.82,1.13,1)
}
function bunk(x,z){
 const maple=0xb07543
 for(let i of [-1,1])for(let j of [-1,1])box(x+i*.55,1.25,z+j*1.06,.096,2.43,.091,maple)
 box(x,1.91,z,1.2,.17,2.21,maple);box(x,2.05,z,1.08,.143,2.06,0xf6f3e5)
 for(let k of [-1,1]){
 box(x+k*.55,2.41,z,.083,.094,2.16,maple)
 for(let j=-5;j<=5;j++)box(x+k*.55,2.18,z+j*.16,.048,.44,.057,maple)
 }
 box(x,.82,z,.97,.079,2.01,wood)
 box(x,.91,z-.683,1,1.8,.72,maple)
 for(let j=0;j<6;j++)box(x,.21+j*.296,z+1.09,1.08,.06,.088,maple)
 block(x,z,1.2,2.23,2.47)
}
function reading(X,d,s){
 const back=-d/2+1
 box(X,1.97,back,13.6,3.78,.27,0x875e41);block(X,back,13.65,.5)
 for(let j=0;j<6;j++){
 for(let i=0;i<53;i++){
 const height=.28+rand()*.2
 box(X-6.53+i*.25,.3+j*.576+height/2,back+.25,.211,height,.17,pick([0x916f54,0xb7c296,0xf1ddaf,0x708794,0x99503a,0xc8d1cf]))
 }
 box(X,.25+j*.576,back+.19,13.62,.073,.52,wood)
 }
 for(let i=-5;i<=5;i++)box(X+i*1.31,1.93,back+.25,.065,3.68,.52,wood)
 for(let i=-12;i<=12;i++)box(X+i*.657,3.746,-.54,.129,.22,d-4,wood)
 for(let k of [-1,1]){
 for(let j=-1;j<2;j++){
 const x=X+5.62*k,z=j*3.9
 box(x,1.29,z,.79,2.5,2.85,0xb58951);block(x,z,.9,2.85,2.56)
 for(let y=0;y<5;y++){
 box(x,.184+y*.475,z,.91,.063,2.83,wood)
 for(let t=-5;t<=5;t++)for(let face of [-1,1])box(x+face*.419,.39+y*.475,z+t*.23,.144,.308+rand()*.087,.193,pick([0xa26b4f,0x7ca1a4,0xe8d9a3,0x7f4943,0x74658c,0x71869a,0xeceada]))
 }
 for(let f of [-1,1])box(x,1.3,z+f*1.439,.96,2.58,.079,0xffd320)
 }
 label(k>0?'艺术':'语言文学',X+5.62*k,1.912,5.438,.79,.229,'#31575a','#eff5ca')
 box(X+k*2.95,.458,2.9,1.79,.48,.92,0x799eae)
 box(X+k*2.95,.81,3.28,1.83,.85,.28,0x86aebf)
 block(X+k*2.95,2.9,1.8,.92,1.25);desk(X+k*2.95,1.33,1.58,.86,false)
 }
}
function stage(){
 box(0,4.67,-9.51,20,9.19,1.27,0xe2c398);block(0,-9.51,20,1.29)
 box(0,4.05,-8.6,16.6,6.23,.6,0x161924)
 box(0,4.04,-8.19,14.11,5.51,.24,0x467fd0)
 label('开学典礼暨复兴论坛',0,4.43,-8.044,6.89,1.36,'#ffefd9')
 for(let s of [-1,1]){
 for(let j=0;j<7;j++)box(s*(7.45+j*.24),4.12,-7.78+sin(j)*.17,.27,7.54,.47,j%2?0x1d4041:0x2b5250)
 
 }
 box(0,.39,-6.1,18,.75,5.27,wood);block(0,-6.1,18,5.27,.91)
 for(let j=0;j<8;j++)for(let i=-10;i<=10;i++)if(abs(i)>0&&abs(i)!==6){
 const a=i*.094,r=10.8+j*1.21,x=r*sin(a),z=r*cos(a)-9
 if(z< -3.2||hypot(x,z)>14.2)continue
 box(x,.461,z,.94,.44,.76,0x265094,'plain',a)
 box(x+.315*sin(a),.92,z+.315*cos(a),.94,1.11,.17,0x294f86,'plain',a)
 box(x+.422*sin(a),.97,z+.422*cos(a),.8,.79,.068,0x743c34,'plain',a)
 box(x+.454*sin(a),1.22,z+.454*cos(a),.149,.084,.011,0xe5c575,'plain',a)
 for(let k of [-1,1]){
 box(x+.416*k*cos(a),.724,z-.416*k*sin(a),.066,.177,.64,0x524034,'plain',a)
 }
 block(x,z,.94,.9,1.51)
 }
}


// Location-specific floors. Only the measured features in the reference notes are treated as fixed.
function solidWall(x,z,w,d,col=0xf4efe6,h=3.9){
 box(x,h*.5,z,w,h,d,col);block(x,z,w,d,h)
}
function stripLights(x,z,n,dx,length=2.1,y=3.69){
 for(let j=0;j<n;j++){
 let X=x+(j-(n-1)*.5)*dx
 box(X,y+.032,z,length+.12,.123,.47,0xb9b3a9)
 box(X,y-.034,z,length,.055,.34,white,'lit')
 }
}
function glassPair(x,z,width,height=3.57){
 for(let s of [-1,1]){
 let X=x+s*(width/2-.19)
 box(X,height/2,z,.125,height,.16,0xb2ae9f)
 box(X,height/2,z-.502,.076,height- .15,1.03,0xa6d4e7,'glazing')
 box(X,height/2,z-1.03,.092,height,.09,0xb2ae9f)
 box(X-s*.086,1.23,z-.83,.056,.61,.062,0xb9804c)
 block(X,z-.5,.17,1.14,height)
 }
 box(x,height-.09,z,width,.17,.16,0x9f988c)
}
function noticeBoard(x,z,w,title,flip=false){
 let s=flip?-1:1
 box(x,1.92,z,w,1.93,.12,0x5e473a)
 box(x,1.92,z+s*.08,w-.11,1.82,.047,0xf5edd8)
 box(x,2.61,z+s*.117,w-.17,.36,.055,0x326862)
 label(title,x,2.62,z+s*.157,min(w-.28,2.43),.338,'#fffadf','',flip?pi:0)
 for(let i=0;i<4;i++){
 const p=x+(i-1.5)*(w-.13)*.25
 box(p,1.72,z+s*.13,w*.202,1.12,.02,white)
 box(p,2.004,z+s*.156,w*.17,.39,.014,[0x7eafa0,0xd59b6d,0x738db0,0x97ac75][i])
 for(let j=0;j<5;j++)box(p,1.703-j*.1,z+s*.163,w*(.123+.031*(j%2)),.029,.017,0x9a958d)
 }
}
function classFloor(){
 // Six separate teaching bays, front walkway on the court side.
 for(let i=0;i<2;i++)for(let j=0;j<3;j++){
 const s=i===0?-1:1,X=s*(8.1+12.21*j),z=4.57
 flat(X,-1.67,12.12,12.3,0xf7e3c9,'tile',.054)
 for(let k of [-1,1]){
 if(k===s||j===0)solidWall(X+k*6.106,-1.67,.14,12.44)
 const m=X+k*5.04
 box(m,1.52,z,.127,3.03,.172,0x794e38)
 box(m-k*1.19,1.52,z,.127,3.03,.172,0x794e38)
 box(m-k*.6,3.43,z,1.25,.87,.18,0xefeadb)
 box(m-k*.6,3.261,z+.105,1.14,.329,.04,0x9fbbb9)
 solidWall(X+k*5.57,z,1.03,.2)
 box(m,1.526,z-.62,.085,2.96,1.161,0x83523a)
 block(m,z-.62,.085,1.16,3)
 }
 solidWall(X,z,7.72,.17,0xb3c0b9,1.03)
 block(X,z,7.72,.17,3.7)
 box(X,1.98,z,7.73,1.9,.045,0xb7e2e9,'glazing')
 for(let k=-4;k<=4;k++)box(X+.96*k,1.94,z,.071,1.93,.084,ivory)
 box(X,3.4,z,7.73,.98,.17,0xf6f3ec)
 box(X,3.32,z+.114,1.97,.47,.053,0x285a70)
 label('教  室',X,3.32,z+.154,1.42,.4,'#fcfffc')
 // Doors open at the ends of each classroom. A long board on the side wall
 // leaves the exterior window wall clear, as in open-day photo 147.
 box(X,1.938,-7.793,12.09,3.819,.067,0xfcfbf9)
 box(X,.547,-7.717,12.09,1.027,.061,0xded3b9)
 box(X,1.07,-7.69,12.09,.051,.073,0x64594d)
 for(let n=-1;n<=1;n++){
 box(X+3.56*n,2.178,-7.706,3.48,2.36,.118,white)
 box(X+3.56*n,2.176,-7.622,3.3,2.22,.071,0xeff8f7,'skywindow')
 for(let l of [-1,1])box(X+3.56*n+l*1.61,2.25,-7.51,.147,2.48,.19,0xccc2ad)
 }
 for(let k of [-1,1]){
 box(X+k*5.97,1.944,-1.67,.109,3.835,12.06,0xf4f1eb)
 box(X+k*5.9,.555,-1.67,.044,1.09,12.02,0xd9cbb1)
 }
 frame(X,-35.67,pi/2)
 for(let k=-6;k<=6;k++){
 box(.887*k,.519,-5.609,.864,1,.453,0xd8d7c5)
 box(.887*k+.284,.697,-5.37,.03,.108,.025,ink)
 }
 box(0,2.097,-5.757,7.93,2.048,.141,0xcac7bd)
 box(0,2.097,-5.663,7.78,1.922,.075,0x1c4f4f)
 box(0,1.137,-5.541,7.96,.071,.29,ivory)
 mesh(plane,0,3.476,-5.566,.513,.513,1,white,'clock')
 box(0,.524,-4.638,1.88,.96,.799,0xbd8852);block(0,-4.638,1.94,.91,1.19)
 box(0,1.026,-4.638,2,.084,.947,wood)
 box(.35,1.093,-4.66,.46,.044,.32,0xfcf9e6)
 for(let k=0;k<5;k++)for(let n of [-3.77,-2.868,-.45,.45,2.868,3.77])studentDesk(n,-3.12+k*1.48)
 for(let k=0;k<4;k++)stripLights(0,k*2.7-4.154,3,3.43,1.59)
 for(let k=-6;k<=6;k++){
 box(k*.906,3.823,0,.031,.037,11.77,0xb8b2a4)
 box(0,3.818,.906*k,11.83,.035,.029,0xb8b2a4)
 }
 for(let k of [-1,1])for(let n of [-1,1]){
 const x=k*2.055,z=n*2.075
 disc(x,3.508,z,.049,.63,.049,0xbbbcaf)
 disc(x,3.192,z,.233,.137,.233,0xdcdad1)
 for(let j=0;j<3;j++){
 const a=j*tau/3+k*1.34+n*.45
 box(x+.428*cos(a),3.153,z-.428*sin(a),.696,.029,.142,0xe7e6de,'plain',a)
 }
 }
 noticeBoard(0,5.776,6.02,'学习园地',true)
 frame(0,-34)
 }


 for(let i=-64;i<=64;i++)box(.6*i,3.72,6.08,.13,.16,2.7,wood)
 for(let i=-5;i<=5;i++)box(i*6.63,3.6,6.08,1.47,.084,.31,white,'lit')
}
function meetingArea(){
 // The conference-room photographs show dark tables and a wide continuous luminous ceiling.
 const mahogany=0x6e3926,leather=0x533a34
 const x=16.94,z=-1.82
 flat(15.66,-1.89,12.99,11.58,0xcfbea9,'paleStone',.065)
 for(let k of [-1,1]){
 const X=x+k*3.42
 box(X,.766,z,1.13,.094,6.94,mahogany)
 box(X,.402,z,.82,.69,6.72,0x604333)
 block(X,z,1.16,6.94,.85)
 box(x,.766,z+3.023*k,5.86,.094,.91,mahogany)
 box(x,.402,z+3.023*k,5.65,.69,.73,0x604333)
 block(x,z+3.023*k,5.86,.91,.85)
 for(let j=-2;j<=2;j++){
 const X=x+j*1.06,Z=z+4.01*k
 box(X,.484,Z,.58,.146,.54,leather)
 box(X,.808,Z+k*.27,.61,.729,.107,leather)
 box(X,.266,Z,.125,.419,.11,ink)
 box(X,.093,Z,.57,.057,.545,ink)
 block(X,Z,.61,.69,1.18)
 box(X,.823,z+k*3.06,.35,.015,.25,0xfff9e9)
 disc(X-.32,.895,z+k*2.85,.122,.155,.122,white)
 }
 for(let j=-2;j<=2;j++){
 const Z=z+j*1.16
 box(x+k*4.392,.484,Z,.54,.146,.58,leather)
 box(x+k*4.667,.808,Z,.107,.729,.613,leather)
 box(x+k*4.392,.266,Z,.125,.419,.11,ink)
 block(x+k*4.392,Z,.69,.61,1.18)
 box(x+k*3.45,.823,Z,.25,.017,.363,0xfff9e9)
 }
 box(x+k*3.28,1.992,-7.42,5.16,2.627,.11,0x3b3834)
 box(x+k*3.28,1.99,-7.335,4.93,2.448,.076,0x486799)
 label('复兴中学',x+k*3.28,1.98,-7.278,2.77,.61,'#fbe5c2')
 }
 for(let i=-2;i<=2;i++){
 const Z=z+i*2.21
 box(15.77,3.701,Z,13.06,.229,1.723,0xfaf2e0)
 box(15.77,3.574,Z,11.74,.061,.843,white,'lit')
 }
 box(9.436,1.926,-1.71,.207,3.817,11.53,0xf1efe5)
 box(9.573,.648,-1.713,.106,1.248,11.53,0xbb8c5c)
 box(9.637,2.436,-1.611,.111,1.823,3.131,0x293247)
 box(22.14,1.986,-1.72,.15,3.91,11.84,0xf2eae1)
 box(22.021,.601,-1.72,.106,1.21,11.84,0xae875a)
 for(let j=-1;j<=1;j++){
 const Z=-1.63+3.1*j
 box(22.035,2.07,Z,.13,2.8,2.84,white,'skywindow')
 for(let k of [-1,1])for(let l=0;l<3;l++)box(21.941+.05*(l%2),1.96,Z+k*(1.14+l*.122),.119,3.71,.122,l%2?0x9c9186:0xaf9c85)
 }
 box(11.63,3.51,4.219,2.66,.579,.105,0x284c58)
 label('会议室',11.63,3.51,4.296,1.67,.416,'#fff4db')
}

function dunningHall(){
 // A high passage across the building connects the court to the outer walk.
 flat(0,0,44.5,15.9,0xf6f5ec,'paleStone',.059)
 for(let s of [-1,1]){
 const x=s*8.92
 brick(x,3.67,0,.74,7.39,16.2);block(x,0,.77,16.2,7.5);glassPair(s*11.63,4,3.33)
 for(let j=0;j<5;j++){
 const Z=(j-2)*3.05
 box(x-s*.39,4.72,Z,.057,1.05,.53,0xb27d5c)
 }
 if(s<0){
 box(-11.63,3.51,4.219,2.76,.579,.105,0x284c58)
 label('活动室',-11.63,3.51,4.296,1.88,.416,'#fff4db')
 }
 box(s*9.44,1.92,4.09,.94,3.91,.17,0xe9e0ce)
 box(s*17.72,1.92,4.09,8.86,3.91,.191,0xe9e0ce)
 box(s*11.63,3.57,4.09,3.47,.69,.17,0xe9e0ce)
 // The frame above the side room gives the recessed opening its depth.
 for(let [X,W] of [[9.41,.95],[17.68,8.64]])block(s*X,4.09,W,.19)
 for(let n=0;n<3;n++)box(s*(14.91+n*2.61),2.09,4.216,2.28,1.67,.12,white,'windows')
 noticeBoard(s*17.94,7.62,6.34,'校园活动',true)
 if(s<0)for(let j=0;j<3;j++){
 const X=s*(12.21+3.46*j)
 for(let z of [-4.62,-.29]){
 desk(X,z,2.18,1.13,false)
 box(X,.855,z,1.16,.021,.63,white)
 mesh(round,X,.997,z,.42,.27,.29,pick([0x478696,0xc6ac77,0x774f69]))
 }
 }
 if(s<0)stripLights(s*15.94,-3,3,3.33)
 box(s*15.67,2.03,-7.61,12.97,3.92,.078,0xf4f0e7)
 if(s<0)noticeBoard(s*15.67,-7.47,7.9,'学生作品');else meetingArea()
 for(let z of [-6.57,6.57]){
 box(s*8.534,2.98,z,.135,.36,.63,0x54483e)
 box(s*8.472,2.88,z,.082,.12,.534,white,'lit')
 }
 }
 for(let i=-5;i<=5;i++)box(i*1.52,7.26,0,.041,.045,16.16,0x898376)
 for(let j=-5;j<=5;j++)box(0,7.25,j*1.5,17.41,.05,.039,0x898376)
 for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)box(3*i,7.226,4.5*j,.251,.042,.251,white,'lit')
}
function cafeteria(){
 // Open dining room with separate service line. Compare the two school photographs from 2017 and 2020.
 const top=0xfffefa,chair=0xf36c37,base=0xd5cfc0,steel=0xbac0be
 flat(0,0,31.67,22.87,white,'paleStone',.052)
 mat('mosaic',paint(512,128,(c,w,h)=>{
 c.fillStyle='#bbb9b6';c.fillRect(0,0,w,h)
 for(let j=0;j<12;j++)for(let i=0;i<51;i++){c.fillStyle=pick(['#efeee6','#e7e1cf','#bbbdb5','#edf0e6','#858787','#d1cbbb','#b4ab98']);c.fillRect(i*w/51,j*h/12,9.58,10)}
 }))
 glassPair(0,11.32,4.04)
 // The serving room is enclosed at the rear. No unverified passage through the counter.
 solidWall(0,-11.32,31.43,.19,0xf9f8f3)
 for(let s of [-1,1]){
 box(s*15.61,1.97,0,.131,3.84,22.57,0xf7f5ec)
 box(s*15.53,.76,0,.111,1.53,22.55,base)
 box(s*15.486,1.539,0,.07,.049,22.55,0x826c53)
 box(s*8.96,1.96,11.24,13.93,3.87,.15,0xf7f5ee)
 box(s*8.96,.76,11.14,13.93,1.53,.08,base)
 for(let i=-1;i<=1;i++){
 const z=i*5.15+2.18
 box(s*15.43,2.324,z,.16,2.324,4.66,white)
 box(s*15.32,2.34,z,.103,2.122,4.47,0xbed8e2,'skywindow')
 box(s*15.21,1.14,z,.342,.079,4.75,0xc3b3a1)
 }
 for(let i=0;i<3;i++){
 box(s*(4.91+3.85*i),2.091,11.1,3.53,2.03,.114,white,'skywindow')
 }
 for(let z of [-5.63,2.21,9.49]){
 box(s*8.59,1.966,z,.65,3.92,.67,0xfffcf3);block(s*8.59,z,.66,.68,3.94)
 box(s*8.59,.667,z,.68,1.29,.69,0xd3c9b2)
 box(s*8.59,1.321,z,.691,.042,.69,0x70584d)
 if(z===-5.63){
 box(s*8.59,2.796,z+.351,1.32,.78,.125,0x242729)
 box(s*8.59,2.796,z+.429,1.196,.665,.05,0x384a56)
 }
 }
 }
 for(let side of [-1,1])for(let j=0;j<4;j++)for(let i=0;i<4;i++){
 const x=side*(3.14+i*3.58),z=7.21-j*3.27
 box(x,.787,z,1.86,.067,.904,top)
 box(x,.755,z,1.82,.051,.875,0xd3c8b9)
 for(let k of [-1,1]){
 disc(x+.59*k,.426,z,.113,.739,.113,0xb6bcbd)
 box(x+.59*k,.083,z,.488,.075,.731,0xa2acab)
 for(let l of [-1,1]){
 const X=x+l*.473,Z=z+k*.888
 const painted=j===3?0xe87534:chair
 box(X,.495,Z,.477,.061,.462,painted)
 box(X,.699,Z+k*.216,.48,.427,.063,painted,'plain',0,k*-.153)
 box(X,.811,Z+k*.262,.116,.052,.018,0xfdecd0)
 for(let m of [-1,1])for(let t of [-1,1]){
 box(X+.164*m,.259,Z+.156*t,.026,.433,.026,steel,'plain',0,.12*t,.082*m)
 }
 }
 }
 block(x,z,1.84,2.15,.98)
 shade(x,z,2.86,3.21)
 if((i+2*j)%3===1){
 box(x,.837,z,.608,.033,.354,0xb1b9b7)
 for(let n=-1;n<=1;n++)disc(x+.17*n,.875,z,.146,.061,.151,[0xb3622d,0xe8e8ce,0x8aad46][n+1])
 disc(x+.512,.911,z-.096,.128,.2,.127,0xf5eae0)
 }
 }
 // Tile-faced servery and overhead display. All text here is illustrative.
 const names=['面食','点心','热菜','套餐','套餐','热菜','点心','面食']
 for(let j=0;j<8;j++){
 const x=(j-3.5)*3.58,z=-7.7
 box(x,.609,z,3.58,1.15,1.09,0xf9f8f1)
 box(x,.617,z+.562,3.561,1.03,.055,white,'mosaic')
 box(x,1.169,z+.04,3.58,.103,1.55,0xfffefa)
 block(x,z,3.58,1.52,3.97)
 for(let k of [-1,1]){
 box(x+k*1.753,1.92,z+.23,.081,1.43,.117,steel)
 box(x+k*1.725,2.08,-10.91,.071,3.87,.61,0xcac2b6)
 }
 box(x,1.947,z+.255,3.41,1.391,.061,0xc3dfe5,'glazing')
 box(x,1.822,z+.267,3.48,.052,.111,steel)
 box(x,2.656,z+.2,3.58,.06,.22,steel)
 box(x,2.999,z+.2,3.56,.649,.37,0x282526)
 box(x,3.526,z,3.58,.45,1.11,0xf7f6ef)
 label('今日供应',x,2.998,z+.402,1.88,.388,'#ff6553','#311e22')
 label((j+1)+'  '+names[j],x,2.302,z+.326,1.55,.42,'#cc3d28')
 box(x,1.06,-10.43,3.56,2.06,1.03,0xf8f1e3)
 for(let k=-2;k<=2;k++){
 const xx=x+k*.59
 box(xx,1.294,z-.13,.52,.145,.51,steel)
 box(xx,1.369,z-.13,.449,.024,.435,pick([0x839848,0xb65b34,0xead078,0xce834f,0xe6e0b0]))
 }
 }
 for(let i=0;i<2;i++){
 const x=(i?1:-1)*15.041
 box(x,2.01,-7.651,1.45,3.94,.27,0xebe7d7);block(x,-7.651,1.49,.3,3.9)
 }
 for(let j=0;j<77;j++)box(0,3.752,j*.238-7.51,31.31,.215,.069,0xc19161)
 for(let j=0;j<5;j++)for(let i=-4;i<=4;i++){
 const x=i*3.42,z=j*3.68-5.73
 box(x,3.671,z,.39,.071,.39,0x7c7570)
 mesh(cyl,x,3.618,z,.272,.071,.272,white,'lit')
 }
}


function dormWindow(x){
 box(x,1.96,-6.599,3.986,3.69,.168,ivory)
 box(x,1.63,-6.409,3.591,3.16,.141,0xeaf8ff,'skywindow')
 box(x,3.482,-6.337,1.594,.361,.387,0xefecda)
 box(x,3.38,-6.133,1.38,.074,.047,0x8a8a82)
 for(let s of [-1,1]){
 for(let j=0;j<4;j++)box(x+s*(1.721+.087*j),1.819,-6.25+.043*(j%2),.091,3.406,.217,j%2?0xa28f82:0xaea599)
 for(let n=0;n<2;n++){
 const X=x+s*2.56,Z=-1.34-n*2.71
 const Y=X-s*.56
 for(let j=0;j<3;j++)box(X,1.12+j*.256,Z+.57,1,.052,.767,0xae7f56)
 box(X,1.198,Z+.926,1.07,1.168,.104,0xa57142)
 box(X+s*.526,1.219,Z-.062,.079,1.12,1.61,0xc08655)
 box(X,2.174,Z-.65,.96,.147,.476,0xf9f8ec)
 box(Y-s*.478,.509,Z,.52,.082,.493,wood)
 box(Y-s*.706,.79,Z,.072,.623,.492,wood)
 for(let k of [-1,1])box(Y-s*.5,.284,Z+k*.19,.39,.419,.041,0x985d3a)
 block(Y-s*.48,Z,.599,.509,1.13)
 }
 }
 stripLights(x,-1.896,1,1,2.43)
 stripLights(x,-4.492,1,1,2.24)
}

function residence(){
 // A shared hall and a furnished sample room are used where a floor plan is unavailable.
 flat(0,0,56.7,13.84,white,'paleStone',.055)
 glassPair(0,6.86,4.05)
 solidWall(0,-6.675,5.883,.16,0xf7f3ee)
 box(0,1.995,-6.51,4.06,2.1,.15,white,'skywindow')
 for(let k=-4;k<=4;k++)box(k*.34,3.73,-.08,.114,.176,11.95,0xba8657)
 for(let k of [-1,1]){
 box(k*28.038,1.93,3.451,.082,3.81,6.21,0xf8f7ec)
 box(k*27.952,2.13,3.537,.147,2.333,3.481,white,'skywindow')
 box(k*15.087,1.987,6.74,26.17,3.949,.112,0xfbfbf2)
 box(k*15.087,.531,6.656,26.17,1.03,.076,0xd9cbb8)
 box(k*15.087,1.048,6.635,26.17,.043,.085,0x844b3e)
 for(let x of [15.88,20.39,24.9])box(k*x,2.157,6.605,4.21,2.291,.11,white,'skywindow')
 pot(k*2.03,-4.36,1.31)
 }
 for(let s of [-1,1]){
 for(let n=0;n<3;n++){
 let X=s*(7.16+n*8.42)
 for(let k of [-1,1]){
 solidWall(X+k*2.472,.32,3.39,.187)
 box(X+k*.738,1.54,.32,.107,3.01,.264,0x94613b)
 if(k===s||n===0)solidWall(X+k*4.2,-3.27,.136,7.19)
 }
 box(X,3.39,.32,1.56,1.09,.195,0xf8f2e2)
 if(n===0){
 for(let k of [-1,1])for(let l=0;l<2;l++)bunk(X+2.56*k,-1.34-l*2.71)
 box(X,1.98,-6.71,8.19,3.82,.09,0xf6f3e7)
 dormWindow(X)
 box(X,3.33,.46,1.53,.47,.101,0x44655c);label('样板间',X,3.35,.541,1.14,.29,'#fff8df')
 }else{
 solidWall(X,.31,1.43,.157,0x94613b,2.97)
 box(X,.98,.46,.29,.065,.12,0xf0c276)
 box(X,1.91,.41,.52,.58,.075,0x889fa6)
 }
 }
 for(let i=0;i<3;i++)stripLights(s*(4.91+8.39*i),3.08,2,3.81)
 noticeBoard(s*9,6.55,6.75,'生活园地',true)
 }
}
// Reading room, book wall and a small timber mezzanine inspired by the school's library coverage.
// The long side is set behind the stands as a photographic estimate. No survey plan was available.
const libX=-26.5,libZ=-65.78,loftZ=libZ+15.45,libH=3.96
function libraryLevel(x,z){
 if(walkBase<3.6)return .07
 if(abs(z-loftZ)<1.65&&x<=-21.04&&x>-29.61)return 3.87+libH*clamp((-x-21.4)/7.48,0,1)
 if(walkBase>7.62&&x<=-28.88&&x>libX-10.51&&z>libZ+1.28&&z<libZ+18)return libH+3.87
 return 3.87
}
function library(){
 section='涵泳阁';frame(libX,libZ,pi/2)
 const W=36,D=21,H=11.62,clear=7.43
 buildings.push({name:section,x:libX,z:libZ,w:D,d:W,h:H})
 flat(0,0,35.82,20.92,white,'paleStone',.056)
 brick(0,11.426,0,W,.385,D)
 block(0,0,W,D,H,11.14)
 flat(0,0,35.93,20.81,0xeeeeee,'tile',.048)
 for(let k of [-1,1]){
 brick(k*17.86,1.9,0,.28,3.8,21)
 block(k*17.86,0,.28,21,3.8)
 brick(k*10.04,1.9,10.39,15.87,3.8,.21)
 block(k*10.04,10.39,15.87,.21,3.8)
 for(let n=0;n<4;n++)box(k*(4.25+n*3.79),1.99,10.66,3.31,2.117,.101,white,'windows')
 }
 solidWall(0,-10.39,35.9,.212,0xeee8db,3.8)
 glassPair(0,10.32,4.31)
 box(0,3.66,0,36,.28,21,0xf4efe9);block(0,0,36,21,3.8,3.53)
 box(0,2.21,-10.24,8.8,1.21,.13,0x355862)
 label('首层用途待核',0,2.21,-10.14,4.72,.57,'#fdf5de')
 for(let k of [-1,1])stripLights(0,k*4.77,5,6,2.13,3.49)
 section='涵泳阁二三层';elevation=3.8
 flat(0,0,35.82,20.92,white,'paleStone',.056)
 box(0,clear,0,W+.16,.183,D+.09,ivory)
 for(let s of [-1,1]){
 const X=17.86*s,Z=10.394*s
 brick(X,3.719,0,.278,7.439,D)
 block(X,0,.28,D,H)
 box(s*17.643,3.723,0,.159,7.397,20.71,0xf5f3ed)
 if(s===-1)solidWall(0,Z,35.82,.212,0xf5f3ea,7.45)
 else for(let k of [-1,1]){brick(10.08*k,3.71,Z,15.84,7.42,.221);block(k*10.08,Z,15.86,.227,H)}
 for(let j=-2;j<=2;j++){
 const z=j*3.82
 for(let y of [2.05,5.73]){
 box(X+s*.217,y,z,.151,2.39,3.49,ivory)
 box(X+s*.334,y,z,.106,2.17,3.28,0xbed7e5,'windows')
 if(y<7)box(X-s*.332,y,z,.062,2.23,3.29,0xe9f8ff,'skywindow')
 }
 }
 for(let k of [-1,1])for(let n=0;n<4;n++){
 const x=k*(4.25+n*3.79)
 for(let y of [1.99,5.74]){
 box(x,y,Z+s*.162,3.516,2.39,.177,ivory)
 box(x,y,Z+s*.28,3.31,2.117,.101,0xf5feff,'windows')
 }
 }
 for(let j=0;j<3;j++){
 box(0,.513+3.66*j,Z+s*.197,36.56,.193,.474,ivory)
 box(X+s*.197,.513+3.66*j,0,.437,.19,21.5,ivory)
 }
 for(let j=0;j<32;j++){
 let x=-17.4375+1.125*j
 let top=11.76-3.8+.85*cos(x*pi/9)
 box(x,top,Z+s*.23,1.188,.24,.58,ivory,'plain',0,0,-.289*sin(x*pi/9))
 box(x,(top+6.394)/2,Z+s*.118,1.13,top-6.39,.143,0xf4f0de)
 if(s===1)box(x,top-.041,0,1.211,.202,21.74,0xa7c0c4,'plain',0,0,-.289*sin(x*pi/9))
 }
 }
 box(0,5.46,10.381,4.43,3.829,.227,white,'skywindow')
 box(0,1.93,10.32,4.32,3.86,.18,white,'skywindow');block(0,10.32,4.32,.18,3.86);elevation=0
 box(0,3.762,11.82,7.86,.296,3.45,0x65594f)
 box(0,4.346,13.344,5.4,1.129,.312,0x79533d)
 label('涵泳阁',0,4.34,13.514,3.937,.988,'#ffde94')
 elevation=3.8
 for(let k of [-1,1]){
 const x=k*9.93
 box(x,3.76,10.194,15.52,7.44,.173,0xf9f6ee)
 for(let j=0;j<3;j++){
 box(k*(5.32+4.89*j),2.082,10.08,4.38,2.47,.103,white,'skywindow')
 box(k*(5.32+4.89*j),5.77,10.08,4.38,2.68,.103,white,'skywindow')
 }
 pot(k*2.74,7.213,1.31)
 }
 // Double-height atrium with the right-hand stacks and quiet tables.
 box(8.52,5.618,-.097,18.17,3.406,20.47,0xebede3)
 block(8.52,0,18.17,20.45,7.34,3.86)
 reading(9.7,21,1)
 for(let j=-2;j<=2;j++)desk(2.09,-1.542+j*2.21,1.61,.919)
 for(let z of [-6.18,.51,6.71])stripLights(9.54,z,3,4.03,1.6,3.52)
 for(let z of [-5.96,-1.56,2.8]){
 desk(9.7,z,2.46,1.23,false);box(9.7,.854,z,.52,.05,.401,0xe8ddbf)
 }
 for(let x of [4.08,15.32]){
 box(x,1.49,6.59,1.61,1.07,.097,0x315a50);block(x,6.59,1.66,.214,2.17)
 box(x,.551,6.59,.091,.956,.112,ink)
 label('图书借阅',x,1.52,6.657,1.33,.301,'#fcf2dc')
 }
 // Side-by-side reading seats below the glass gallery.
 const shelf=-8.93
 box(shelf,3.71,-9.731,14.89,7.42,.29,0x875e41);block(shelf,-9.731,14.89,.67,7.41)
 for(let j=0;j<12;j++){
 const y=.252+j*.58
 box(shelf,y,-9.47,14.941,.076,.54,0xbc8853)
 for(let k=-27;k<=27;k++){
 const h=.227+rand()*.257
 box(shelf+.26*k,y+.04+h/2,-9.409,.218,h,.335,pick([0x916f54,0xb7c296,0xf1ddaf,0x708794,0x99503a,0xc8d1cf]))
 }
 }
 for(let i=-5;i<=5;i++)box(shelf+1.46*i,3.72,-9.49,.075,7.44,.629,0xba865a)
 for(let i=-23;i<=23;i++)box(-8.8+.365*i,7.239,0,.116,.22,20.45,0xb78651)
 for(let j=-2;j<=2;j++)stripLights(-8.882,4.15*j,3,5.03,1.68,7.023)
 // One walkable landing. The stair occupies a separate bay from the seating.
 box(-9.478,3.829,-6.197,16.091,.241,7.378,0xd4aa7f)
 flat(-9.48,-6.18,16.076,7.359,white,'maple',3.968)
 block(-9.48,-6.501,16.08,6.74,3.941,3.65)
 for(let x of [-11.46,-5.39]){
 for(let z of [-7.32,-4.79])stripLights(x,z,2,2.92,1.78,3.59)
 }
 for(let j=0;j<22;j++){
 const v=5.1-(j+.5)*.34,y=(j+1)*.18
 box(-15.45,y/2,v,3.21,y,.342,0xae7c48)
 box(-15.45,y+.015,v,3.21,.026,.342,0xd8ae7d)
 }
 box(-15.45,3.84,-2.56,3.22,.24,.38,0xc19667)
 for(let k of [-1,1]){
 const X=-15.45+1.622*k
 box(X,3.16,1.36,.082,1.106,8.59,0x86c3cd,'glazing',0,.488)
 for(let i=0;i<=5;i++)box(X,.659+i*.792,5.1-i*1.496,.069,1.097,.059,ink)
 rod(X,1.16,5.1,X,5.12,-2.38,.096,0x636c6c)
 block(X,1.521,.161,7.952,5.08)
 }
 for(let [x,z,w,d] of [[-7.541,-2.583,12.319,.096],[-1.422,-6.112,.094,7.071]]){
 box(x,4.502,z,w,1.08,d,0x98cddb,'glazing')
 box(x,5.055,z,w,.083,d,ink);block(x,z,w,d,5.13,3.96)
 }
 for(let j=0;j<7;j++)box(-13.525+j*1.991,4.51,-2.57,.066,1.15,.077,0x777e78)
 for(let x of [-11.93,-4.06]){
 for(let z of [1.8,-6.29]){
 const y=z>0?.051:4.006,sg=x< -7?-1:1
 box(x,.374+y,z,1.46,.59,2.68,0xa3b1b4)
 box(x+.615*sg,.862+y,z,.304,.71,2.68,0xa4b7c2)
 for(let n of [-1,1])box(x,.72+y,z+1.23*n,1.498,.516,.261,0xa2b5b7)
 block(x,z,1.518,2.73,y+1.19,y)
 }
 }
 for(let y of [.053,4.006]){
 let z=y<3?1.826:-6.22
 disc(-7.94,y+.746,z,2.029,.079,2.029,0xf3e7cf)
 disc(-7.94,y+.366,z,.211,.737,.211,0x835e41)
 block(-7.94,z,2.081,2.081,y+.86,y)
 for(let j=0;j<4;j++)box(-7.918+.271*cos(j*1.57),y+.821+j*.047,z+.351*sin(j*1.57),.47,.042,.331,pick([0x426058,0xc7986a,0x6c8eac]),'plain',j*.491)
 }
 box(-8.74,.619,8.019,5.562,1.132,1.257,0xaa7b4c);block(-8.74,8.019,5.585,1.28,1.3)
 box(-8.74,1.198,8.019,5.69,.077,1.39,white)
 label('借阅服务',-8.74,.776,8.676,2.32,.451,'#fff4d6')
 noticeBoard(.24,-10.145,2.93,'新书推荐');elevation=0
 frame()
}

// The training hall is on floor three (Wenhui, March 2023). The stairs and pool location are study geometry.
const sportX=-103.9,sportZ=65,stairX=sportX-16.66,topFloor=8.88
const rise=.185,tread=.34,landing=1.29,firstStep=-10.8,runSpan=16*tread+landing,stairEnd=firstStep+3*runSpan-landing
function stairSurface(z){
 const d=clamp(z-sportZ-firstStep,0,3*runSpan-landing)
 let n=Math.floor(d/runSpan)
 return rise*(16*n+min(16,(d-n*runSpan)/tread))
}
function inStair(x,z){return abs(x-stairX)<1.98&&z>=sportZ+firstStep-.36&&z<=sportZ+stairEnd+.36}
function sportCentre(){
 section='行健馆一层泳池与外壳';frame(sportX,sportZ)
 const W=41,D=34,H=17.8,L=topFloor
 buildings.push({name:'行健馆',x:sportX,z:sportZ,w:W,d:D,h:H})
 mat('poolTile',paint(512,512,(c,w)=>{
 const g=c.createLinearGradient(0,0,w,w)
 g.addColorStop(0,'#3386a8');g.addColorStop(.52,'#66cadc');g.addColorStop(1,'#358cab')
 c.fillStyle=g;c.fillRect(0,0,w,w)
 c.lineWidth=1.7;c.strokeStyle='#c3f5fc5c'
 for(let j=0;j<40;j++){c.beginPath();c.moveTo(0,j*13);for(let i=0;i<=w;i+=6)c.lineTo(i,j*13+Math.sin(i*.09+j)*3+rand()*1.4);c.stroke()}
 for(let j=0;j<2700;j++){c.fillStyle=j%5?'#94eeee26':'#ffffff52';c.fillRect(rand()*w,rand()*w,rand()*8+1,rand()*3)}
 }),{emissive:0x082530})
 mat('maple',paint(1024,1024,c=>{
 c.fillStyle='#b27d4d';c.fillRect(0,0,1024,1024)
 for(let j=0;j<96;j++)for(let i=-1;i<10;i++){
 c.fillStyle=pick(['#e6b570','#dba05d','#d69b56','#e1ab64','#e2aa68'])
 const x=i*110+(j*57)%110,y=1024*j/96
 c.fillRect(x,y,109.7,10.3);c.fillStyle='#fcdf9766';c.fillRect(x,y+.6,109,.51)
 }
 for(let k=0;k<25000;k++){c.fillStyle=k%2?'#a2623214':'#fff5c820';c.fillRect(rand()*1024,rand()*1024,3+rand()*20,.8)}
 }))
 flat(0,0,W-.2,D-.2,white,'paleStone',.056)
 for(let s of [-1,1]){
 const z=16.84*s
 // Public ground level with a light clerestory above the indoor courts.
 brick(0,11.49,z,40.96,12.45,.37)
 block(0,z,40.96,.37,H,5.03)
 brick(20.33*s,H/2,0,.34,H,33.81);block(20.33*s,0,.34,D,H)
 box(20.06*s,2.58,0,.16,5.21,33.55,0xe4ecec)
 for(let k of [-1,1]){
 brick(k*11.43,2.64,z,18.09,5.29,.36);block(k*11.43,z,18.09,.36,5.37)
 box(k*11.43,2.61,z-.243*s,18.08,5.23,.18,0xe9ebdf)
 box(k*2.61,2.2,z+.33*s,.53,4.41,.71,0xd0c9b8);block(k*2.61,z+.33*s,.54,.74,4.45)
 for(let j=0;j<4;j++){
 let x=k*(5.31+3.84*j)
 for(let [y,h] of [[2.18,2.83],[6.65,1.69],[16.72,1.09]]){
 box(x,y,z+.26*s,3.1,h+.18,.23,ivory)
 box(x,y,z+.39*s,2.89,h,.091,white,'windows')
 }
 box(x,2.15,z-.42*s,3.21,2.71,.103,0xe1f8fc,'windows')
 }
 }
 box(0,4.54,z+.3*s,5.48,1.43,.84,0x774232)
 label('行健馆',0,4.52,z+.745*s,3.6,1.14,'#f4d486','',s===1?0:pi)
 box(0,3.74,z+1.08*s,8.2,.22,2.88,0xb49d80)
 glassPair(0,z-.19*s,4.58,3.66)
 for(let j=0;j<4;j++)box(0,8.37+j*2.39,z+.23*s,40.74,.122,.137,0xca8074)
 for(let j=-4;j<=4;j++){
 box(j*4.5,14.65,z+.25*s,.48,.52,.14,ivory)
 box(20.56*s,16.4,j*3.53,.17,1.91,3.07,white,'windows')
 if(j%2===0){
 box(20.58*s,2.29,j*3.52,.24,2.75,3.49,white,'windows')
 box(19.87*s,2.29,j*3.52,.13,2.7,3.37,0xe4fbfd,'windows')
 }
 }
 box(0,H-.07,z,41.38,.4,.76,ivory)
 }
 // A hollow stair bay at the west end connects the two playable floors.
 const slab=(x,z,w,d)=>{
 box(x,8.77,z,w,.22,d,0xeee6d4);let inset=z>10?.42:0;block(x,z+inset,w,d-2*inset,L,8.64)
 block(x,z+inset,w,d-2*inset,5.14,4.99)
 flat(x,z,w,d,0xd6c697,'maple',5.16)
 box(x,5.069,z,w,.15,d,0xe6e6dd);flat(x,z,w,d,0xf9ebe2,'maple',L+.021)
 }
 slab(2.68,0,34.74,33.62)
 slab(-19.45,0,1.74,33.62)
 slab(-16.64,-13.91,4.01,5.86);slab(-16.64,12.37,4.01,8.87)
 for(let s of [-1,1]){
 let x=-16.66+s*1.98
 box(x,4.418,-1.22,.21,8.86,19.69,0xe6d9bd);block(x,-1.22,.211,19.69,L+.04)
 box(x,9.37,-1.22,.099,.975,19.69,0x86b6c5,'glazing')
 box(x,9.9,-1.22,.148,.09,19.74,0x795134);block(x,-1.22,.16,19.75,9.96,8.84)
 for(let k=0;k<10;k++)box(x,9.39,-10.84+2.151*k,.083,1.12,.073,ink)
 for(let k=0;k<3;k++){
 let a=firstStep+k*runSpan,b=a+tread*16
 let xr=x-.147*s
 rod(xr,k*2.96+1.07,a,xr,(k+1)*2.96+1.07,b,.092,0x74543f)
 if(k<2)rod(xr,(k+1)*2.96+1.07,b,xr,(k+1)*2.96+1.07,b+landing,.092,0x74543f)
 for(let j=0;j<4;j++)box(xr,k*2.96+.51+j*.74,a+j*1.36,.057,1.13,.054,ink)
 }
 }
 box(-16.66,9.37,-10.94,4.02,1.11,.11,0x81838a);block(-16.66,-10.94,4.02,.15,9.96,8.85)
 box(-16.66,4.42,8.21,3.91,8.85,.22,0xb8b7ae);block(-16.66,8.7,3.91,.18,8.8)
 for(let f=0;f<3;f++){
 const start=firstStep+runSpan*f
 for(let i=0;i<16;i++){
 const z=start+tread*(i+.5),height=rise*(f*16+i+1)
 box(-16.66,height/2,z,3.83,height,tread+.004,0xb4aa9b)
 box(-16.66,height+.014,z,3.81,.045,tread+.009,0xd8d1bc)
 box(-16.66,height+.038,z-.08,3.8,.014,.034,0x706557)
 }
 if(f<2)box(-16.66,(f+1)*1.48,start+16*tread+landing/2,3.84,(f+1)*2.96,landing+.023,0xdad2bf)
 }
 // Visual markers assist navigation. They are not a survey of actual signage.
 box(-16.66,3.77,-11.18,4.08,.74,.139,0x325951)
 label('排球馆  3F  ↑',-16.66,3.77,-11.261,3.32,.5,'#fffbd9','',pi)
 for(let k=0;k<3;k++)box(-16.66,11.27,-7+6*k,2.42,.15,.44,white,'lit')
 // Lower hall, sports displays and glazed pool gallery.
 for(let s of [-1,1])for(let j=-1;j<=1;j++){
 let x=2.26*s,z=10.37*j
 box(x,2.6,z,.62,5.23,.617,0xf2f0e7);block(x,z,.62,.617,5.19)
 box(x,.61,z,.68,1.14,.67,0x468597)
 }
 const px=11.28
 for(let k=-2;k<=2;k++){
 let z=k*5.82
 box(2.25,2.33,z,.075,4.38,5.73,0x80c3d2,'glazing');block(2.25,z,.139,5.83,4.57)
 box(2.25,2.49,z+2.865,.14,5.01,.105,ink)
 for(let y of [.61,3.74])box(2.25,y,z,.126,.12,5.84,0x668e97)
 stripLights(px,z,3,4.52,3.6,4.72)
 stripLights(-5.15,z,3,5,2.66,4.72)
 }
 flat(px,0,14.8,25.87,0x6299a2,'plain',.066)
 flat(px,0,14,25,white,'poolTile',.074)
 block(px,0,14.72,25.67,.54)
 for(let i=-3;i<=3;i++){
 for(let j=0;j<25;j++)box(px+2*i,.155,j-12,.117,.125,.973,(j<4||j>20)?0xc14c3c:j%2?white:0x2358a3)
 if(i<3)flat(px+1+2*i,0,.138,23,0x2d759c,'plain',.081)
 }
 for(let j=-3;j<3;j++)for(let k of [-1,1]){
 let x=px+2*j+1
 box(x,.29,k*13.27,.45,.48,.49,0xe2e2d5);box(x,.53,k*13.27,.66,.062,.61,0x368daf)
 block(x,k*13.27,.67,.66,.61)
 }
 for(let s of [-1,1]){
 solidWall(-9.4,s*10.88,9.93,.16,0xf1f0e9,5.12)
 noticeBoard(-9.4,s*10.88-s*.193,7.2,s<0?'排球天地':'体育活动',s>0)
 for(let i=0;i<4;i++){
 let x=-4.94-i*2.827
 box(x,2.58,s*4.82,.36,5.1,.35,0xede7da);block(x,s*4.82,.36,.35,5.08)
 }
 if(s===1)for(let j=-2;j<=2;j++){
 const z=1.58*j
 box(-6.2,1.04,z,.49,1.99,1.556,0xbacad0)
 box(-5.938,1.02,z,.033,1.91,1.45,0x7b9ea5)
 box(-5.91,1.09,z+.39,.043,.09,.186,ink);block(-6.2,z,.59,1.57,2.08)
 }
 }
 // Benches and a gallery of volleyballs.
 for(let x of [-11.09,-3.42])for(let z of [-6.98,-3.03,2.42,7.67]){
 box(x,.495,z,.63,.096,3,wood);block(x,z,.63,3,.57)
 for(let t of [-1,1])box(x,.246,z+t*1.07,.5,.47,.12,ink)
 }
 box(-14.44,1.96,-6.71,.16,.94,6.49,0x3c6969)
 label('排球运动',-14.341,1.96,-6.71,5.62,.596,'#fff9df','',pi/2)
 for(let j=0;j<8;j++){
 let z=-4.53+1.25*j
 box(-13.81,.54,z,.74,.99,1.21,0xcdb08a);block(-13.81,z,.77,1.23,1.58)
 mesh(round,-13.81,1.29,z,.48,.48,.48,0xf0cf46)
 mesh(new T.TorusGeometry(.224,.025,5,16),-13.81,1.29,z,1,1,1,0x3262a6,'plain',.58*j,1)
 }
 section='行健馆二层乒乓房';elevation=5.14
 for(let i of [-9,-2,5,12])for(let j of [-9,0,9]){
 box(i,.78,j,1.525,.061,2.74,0x2767a4)
 for(let s of [-1,1]){
 box(i+s*.739,.814,j,.027,.012,2.74,white)
 box(i,.814,j+s*1.35,1.52,.01,.035,white)
 for(let t of [-1,1])box(i+s*.581,.399,j+t*1.079,.085,.756,.085,ink)
 }
 box(i,.816,j,.019,.014,2.73,white)
 box(i,.906,j,1.79,.183,.031,0x243952)
 box(i,1.004,j,1.79,.022,.039,white)
 block(i,j,1.81,2.74,1.06)
 stripLights(i,j,1,1,2.26,3.32)
 }
 for(let s of [-1,1])for(let i=-3;i<=3;i++)box(i*5.4,1.7,s*16.55,4.8,1.78,.12,white,'skywindow')
 box(-14.4,1.96,0,.125,1.16,5.88,0x2b5f5e)
 label('乒乓房',-14.3,1.96,0,3.72,.779,'#fff9ec','',pi/2)
 elevation=0
 // Floor three, timber court, net, gallery windows, steel roof.
 section='行健馆三层排球馆'
 const X=1.38,A=L+.067
 flat(X,0,25.72,31.13,white,'maple',L+.045)
 for(let s of [-1,1]){
 for(let x of [4.5,7.5])flat(X+s*x,0,.083,x===4.5?18:28,x===4.5?white:0xb17c4a,'plain',A)
 for(let z of [9,3])flat(X,s*z,9,.085,white,'plain',A+.002)
 flat(X,s*14,15,.071,0xac7447,'plain',A+.002)
 box(X+5.04*s,L+1.33,0,.114,2.63,.114,0x254ba5);block(X+5.04*s,0,.14,.14,L+2.77,L)
 for(let z of [-10,0,10]){
 box(19.94*s,L+3.33,z,.16,6.79,9.96,0xf2ddb8)
 box(19.82*s,L+.86,z,.21,1.78,9.72,0x789b83)
 }
 block(0,s*16.24,39,.4,L+6.53,L)
 for(let k=-3;k<=3;k++){
 let x=k*5.59
 box(x,L+3.14,s*16.42,5.61,6.36,.22,0xf1ddbc)
 box(x,L+1.22,s*16.25,5.56,2.32,.14,0x839d7a)
 box(x,L+7.15,s*16.42,5.28,1.55,.17,0xf6ffff,'windows')
 box(19.79*s,L+7.15,k*4.44,.17,1.55,4.34,0xf6ffff,'windows')
 }
 box(X,L+3.5,s*13.22,1.94,1.12,.091,0xfcfff5)
 box(X,L+3.29,s*13.14,.84,.47,.067,0xc45536);box(X,L+3.29,s*13.09,.733,.39,.056,white)
 mesh(new T.TorusGeometry(.27,.022,5,24),X,L+3.05,s*12.82,1,1,1,0xc45237,'plain',0,pi/2)
 rod(X,L+3.58,s*13.36,X,L+6.77,s*16.31,.171,ink)
 }
 box(X,L+2.26,0,10.12,.079,.074,ivory)
 mat('net3',paint(512,64,(c,w,h)=>{
 c.strokeStyle='#32322e';c.lineWidth=1.26
 for(let j=0;j<=64;j++){c.beginPath();c.moveTo(j*8,0);c.lineTo(j*8,h);c.stroke()}
 for(let j=0;j<=6;j++){c.beginPath();c.moveTo(0,j*10.5);c.lineTo(w,j*10.5);c.stroke()}
 }),{alphaTest:.24,side:T.DoubleSide})
 mesh(plane,X,L+1.771,0,10.08,.938,1,white,'net3')
 for(let s of [-1,1])block(X+3.55*s,0,2.84,.064,L+2.35,L)
 block(X,0,4.39,.071,L+2.35,L)
 for(let k=-3;k<=3;k++){
 let z=k*4.8
 rod(-20,L+7.87,z,20,L+7.87,z,.157,ink)
 for(let j=-10;j<10;j++){
 let ridge=8.63+1.97*(1-abs((2*j+1)/20)**2)
 rod(j*2,L+7.87,z,j*2+1,L+ridge,z,.087,0x606c70)
 rod((j+1)*2,L+7.87,z,j*2+1,L+ridge,z,.087,0x606c70)
 }
 stripLights(0,z,6,5.27,2.62,L+7.66)
 }
 for(let i=-9;i<=9;i++){
 let x=2.16*i,y=H+2.39*(1-(x/20.67)**2)
 box(x,y,0,2.29,.214,34.73,0xaac9c7,'plain',0,0,-.011*x)
 for(let s of [-1,1])box(x,(H+y-.18)/2,s*16.91,2.25,y-H+.31,.22,ivory)
 }
 frame()
}

function firstLevel(name){
 switch(name){
 case '思成楼':return classFloor()
 case '敦行楼':return dunningHall()
 
 case '枕肱轩':return cafeteria()
 case '青葵居':return residence()
 
 }
}


function building(name,x,z,w,d,N,a=0){
 section=name; frame(x,z,a)
 const gym=name==='行健馆',food=name==='枕肱轩',passage=name==='敦行楼'
 const h=N*3.55+.65
 buildings.push({name,x,z,w:a?d:w,d:a?w:d,h})
 flat(0,0,w,d,0xffefda,'tile',.043)
const clear=gym?6.86:4
 if(passage){
 for(let s of [-1,1]){
 brick(s*15.55,h/2+2,0,13.9,h-4,d)
 box(s*15.55,3.974,0,13.9,.208,d,ivory);block(s*15.55,0,13.9,d,h,3.85)
 }
 brick(0,(h+7.44)/2,0,17.2,h-7.44,d)
 box(0,7.39,0,17.3,.14,d,0xd0cfca);block(0,0,17.2,d,h,7.2)
 }else{
 brick(0,(h+clear)/2,0,w,h-clear,d)
 block(0,0,w,d,h,clear-.11)
 box(0,clear,0,w+.16,.22,d+.18,ivory)
 }
 roof(0,0,h,w,d)
 for(let s of [-1,1]){
 brick(s*(w/2-.16),clear/2,0,.32,clear,d);block(s*(w/2-.16),0,.32,d)
 for(let j=gym?2:1;j<N;j++){
 for(let k of [-1,0,1])box(s*(w/2+.02),2.42+3.55*j,k*d*.26,.09,1.8,1.8,0xffffff,'windows')
 if(passage&&j===1){for(let k of [-1,1])box(k*15.6,4.17,s*(d/2+.12),13.77,.24,.37,ivory)}else box(0,.62+j*3.55,s*(d/2+.12),w+.04,.24,.37,ivory)
 }
 if(!passage&&s===-1){
 brick(0,2,-d/2,4.04,4,.29);block(0,-d/2,4.04,.32)
 }
 for(let f of [-1,1]){
 const halfDoor=passage?8.61:2,span=w/2-halfDoor,mid=f*(halfDoor+span/2),face=s*d/2
 if(passage&&s===1){
 for(let [x,q] of [[9.23,1.24],[17.94,9.12]]){brick(f*x,2,face,q,4,.28);block(f*x,face,q,.31)}
 box(f*11.63,3.631,face,3.54,.74,.25,ivory)
 glassPair(f*11.63,7.92,3.48,3.26)
 }else{brick(mid,clear/2,face,span,clear,.28);block(mid,face,span,.31)}
 shade(mid,face,span*1.47,6)
 let bays=Math.round(span/4.05),wid=span/bays
 for(let j=0;j<N;j++)for(let i=0;i<bays;i++){
 let X=f*(halfDoor+(i+.5)*wid),y=j===0?2.2:2.39+3.55*j
 if((passage&&s===1&&j===0&&i===0)||(j>0&&abs(X)<4.7&&!passage)||(j===1&&passage&&abs(X)<9))continue
 const l=wid*.8,b=1.93
 box(X,y,face+s*.17,l+.19,b+.19,.23,ivory)
 box(X,y,face+s*.3,l,b,.08,0xffffff,'windows')
 box(X,y-b/2-.06,face+s*.23,l+.35,.14,.43,0xfff1d9)
 
 if(name==='青葵居'&&j>0){
 box(X,y-1,face+s*.64,wid,.16,1.34,ivory);box(X,y-.53,face+s*1.26,wid,.8,.09,0x879b9e)}
 }
 if(passage){
 brick(f*9.08,3.81,face+s*.33,.95,7.61,.89)
 block(f*9.08,face+s*.33,.95,.89)
 for(let j=2;j<N;j++)for(let k of [2.19,6.3]){
 const y=2.28+j*3.55
 box(f*k,y,face+s*.21,2.61,1.96,.11,white,'windows')
 }
 continue
 }
 if(food||s<0)continue
 box(f*2.35,2,face+s*.33,.74,4,.9,0xbba388);block(f*2.35,face+s*.33,.74,.9)
 brick(f*4.5,h/2+2,face+s*.34,1.5,h-3.45,.86)
 }
 if(passage){
 const z=s*(d/2+.68)
 box(0,7.52,z,18.64,.31,1.48,ivory)
 if(s<0){
 for(let j=0;j<4;j++){
 const y=9.36+3.55*j
 ribbon(0,-5.23,6.32,y,3.55,pi-.99,pi+.99,0xf6eddc,.54,'plain',32)
 for(let i=-4;i<=4;i++){
 const a=pi+i*.199
 box(6.647*sin(a),y,-5.23+6.647*cos(a),.92,2.14,.134,0xf2ffff,'windows',a)
 }
 ribbon(0,-5.23,6.53,y-1.67, .17,pi-.99,pi+.99,white,.56,'plain',32)
 }
 }else{
 brick(0,8.01,8.44,8.05,1.19,.346)
 label('敦行楼',0,8.04,8.68,4.25,1.12,'#ffd980')
 }
 continue
 }
 if(s===-1&&!food){
 for(let j=0;j<N;j++)for(let k of [-1,1])box(k*1.83,2.06+3.55*j,faceZ(-1,d,.37),2.54,1.871,.143,white,'windows')
 continue
 }
 if(food){
 // Tall narrow window bays, outer sign pier, recessed student entrance.
 const face=s*d/2
 box(0,7.58,face+s*.425,w-.06,7.457,.21,white,'brick')
 for(let j=-4;j<=4;j++){
 const x=3.08*j+1.11
 if(s===1&&x< -11.38)continue
 box(x,7.54,face+s*.563,1.56,6.76,.111,0xf4ebd6)
 for(let k=0;k<2;k++){
 box(x,5.88+k*3.29,face+s*.675,1.32,2.15,.11,white,'windows')
 for(let t=-3;t<=3;t++)box(x+t*.174,5.06+k*3.29,face+s*.796,.024,.72,.022,0x467073)
 }
 }
 if(s>0){
 box(0,3.74,face+.89,22.77,.372,2.26,0x7b5743)
 for(let j of [-1,1]){
 box(j*10.93,1.87,face+1.46,.386,3.74,.426,0xe9d8bf);block(j*10.93,face+1.46,.403,.443,3.8)
 }
 for(let k=-2;k<=2;k++)box(k*4.1,3.519,face+1.37,1.28,.062,.31,white,'lit')
 }
 continue
 }
 if(gym){
 box(0,5.23,faceZ(s,d,.26),4.02,3.53,.39,white,'windows')
 }
 box(0,3.93,faceZ(s,d,1.28),11,.34,3.35,0x625a51)
 box(0,3.69,faceZ(s,d,2.84),11,.13,.16,ivory)
 box(0,4.93,faceZ(s,d,.37),7.52,1.67,.83,0x544943)
 label(name,0,4.95,faceZ(s,d,.81),4.95,1.35,'#ffdb7d','',s===1?0:pi)
 let towerH=h-5.6
 box(0,5.78+towerH/2,faceZ(s,d,.18),7.56,towerH,.51,ivory)
 for(let j=2;j<N;j++){
 const Y=2.36+j*3.55
 for(let k of [-1,0,1]){
 let a=k*.34
 box(k*1.55,Y,faceZ(s,d,1.04-abs(k)*.28),1.65,3.04,.2,0xffffff,'windows',s*a)
 }
 box(0,Y-1.57,faceZ(s,d,.69),5.03,.21,1.12,white)
 }
 }
 if(gym){arch(0,h,0,w+1,d+1,3.5,0xa6c7c7)}
 else if(!food){
 if(name==='敦行楼'){
 for(let s of [-1,1])for(let i of [-4,-3,3,4])box(i*4.4,13,s*8.42,.395,17,.31,0xc57d66)
 }
 }
 else{
 disc(0,h+.58,0,21.36,1,21.36,ivory);disc(0,h+1.67,0,15.21,2.38,15.21,0xb8ada2)
 ribbon(0,0,9.91,h+4.18,.874,0,tau,0xfaf5e4,.71,'plain',64);ribbon(0,0,8.83,h+4.36,.48,0,tau,0xf7f0d8,1.62,'plain',64)
 brick(-13.7,6.19,11.72,4.26,12.38,1.09)
 block(-13.7,11.72,4.26,1.09)
 for(let k=0;k<3;k++)label('枕肱轩'[k],-13.7,9.14-k*1.32,12.29,1.42,1.31,'#f9cc77')
 for(let j=0;j<12;j++)disc(9.51*sin(j*pi/6),h+2.44,9.51*cos(j*pi/6),.47,3.81,.47,white)
 }
 
 firstLevel(name)
 frame()
}
function faceZ(s,d,b){return s*(d*.5+b)}
// Surveyed elevations use building-local coordinates. +Z is the entrance side.
mat('curtain',paint(384,512,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,0,h)
 for(const [k,s] of [[0,'#47a9d6'],[.37,'#7cb9cf'],[.68,'#375b74'],[1,'#405564']])g.addColorStop(k,s)
 c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let j=0;j<7;j++)for(let i=0;i<4;i++){
 c.fillStyle=['#e2f3ff1f','#09558138','#235d7a21','#ffffff14'][(i*3+j*5)%4]
 c.fillRect(i*96,j*74,95,73)
 }
 c.fillStyle='#cff6ff30';c.beginPath();c.moveTo(0,83);c.lineTo(384,173);c.lineTo(384,324);c.lineTo(0,182);c.fill()
}),{emissive:0x195174})
mat('glazing',null,{transparent:true,opacity:.135,depthWrite:false,side:T.DoubleSide})
mat('onyx',paint(384,512,(c,w,h)=>{
 c.fillStyle='#423434';c.fillRect(0,0,w,h)
 for(let i=0;i<3900;i++){let x=rand()*w,y=rand()*h
 c.strokeStyle=pick(['#dbbb9075','#f3e1b44f','#17111495']);c.lineWidth=rand()*1.4
 c.beginPath();c.moveTo(x,y);for(let k=0;k<6;k++){x+=rand()*10-3;y+=rand()*13-4;c.lineTo(x,y)}c.stroke()}
}))
mat('paleStone',paint(512,512,(c,w,h)=>{
 c.fillStyle='#eadfcb';c.fillRect(0,0,w,h)
 for(let i=0;i<430;i++){c.strokeStyle=i%4?'#fff6ec48':'#c0a88624';c.lineWidth=rand()*4;c.beginPath();let x=rand()*w,y=rand()*h;c.moveTo(x,y);for(let j=0;j<8;j++){x+=rand()*30-10;y+=rand()*25-10;c.lineTo(x,y)}c.stroke()}
 c.strokeStyle='#b6ab96';c.lineWidth=2;c.strokeRect(0,0,512,512)
}))
function rod(x1,y1,z1,x2,y2,z2,r,col){
 let dx=x2-x1,dy=y2-y1,dz=z2-z1
 mesh(oct,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,r,hypot(dx,dy,dz),r,col,'plain',Math.atan2(dx,dz),Math.atan2(hypot(dx,dz),dy))
}
function pot(x,z,size=1){
 disc(x,.27*size,z,.55*size,.54*size,.55*size,0x574b43)
 for(let j=0;j<3;j++)disc(x,(.09+.17*j)*size,z,.56*size,.033*size,.56*size,0x97816a)
 for(let j=0;j<13;j++){
 let t=j*2.4,b=.26*(j%4)/3
 mesh(round,x+b*sin(t)*size,(.78+rand()*.31)*size,z+b*cos(t)*size,.23*size,.7*size,.15*size,pick([0x3a6b26,0x527f36,0x79a343]),'plain',t,.1+2.75*b)
 }
 block(x,z,.48*size,.48*size,1.26*size)
}
function ribbon(x,z,r,y,h,from,to,col,depth=.2,key='plain',count=30){
 let da=(to-from)/count
 for(let i=0;i<count;i++){
 const a=from+(i+.5)*da
 box(x+r*sin(a),y,z+r*cos(a),Math.abs(2*r*Math.tan(da/2))+.016,h,depth,col,key,a)
 }
}
function capTower(y,z,w=8){
 const rim=0xefe4d0
 box(0,y+.69,z,w+1.2,1.5,.64,rim)
 arch(0,y+1.28,z,w,.69,w*.46,rim)
 arch(0,y+1.29,z,w-.57,.74,w*.421,0xd4c4a9)
 arch(0,y+1.28,z,w-.93,.79,w*.396,0xfff4df)
 box(0,y+1.4,z,w+1.45,.28,.86,rim)
 box(0,y+1.4+w*.47,z,.47,1.79,1,ivory)
 box(0,y+1.4+w*.62,z,.29,1.7,.47,ivory)
 for(let j of [0,.4,1.35])box(0,y+1.2+w*.47+j,z,.62,.13,.71,rim)
 disc(0,y+1.4+w*.75,z,.082,1.8,.082,ink)
}
// Corner stair landings and paired sloping flights.
function fireStair(x,z,dir,N=6){
 for(let j=0;j<N-1;j++)for(let p=0;p<2;p++){
 const y=4+j*3.55-3.55+p*1.775,z0=z+dir*(p?-1.05:1.05),sg=p?-1:1
 const stepX=x+sg*2.88
 box(stepX,y+1.67,z,1.9,.24,4.45,ivory)
 brick(stepX,y+2.26,z+2.14*dir,1.95,.96,.21)
 brick(x+sg*3.78,y+2.26,z,.16,.96,4.4)
 box(x,y+.855,z0,4.48,.21,2,ivory,'plain',0,0,.417*sg)
 box(x,y+1.39,z0+dir*.93,4.42,.97,.18,0xffffff,'brick',0,0,.417*sg)
 for(let k=0;k<11;k++)box(x+(k-5)*.36*sg,y+.14+k*.16,z0,.36,.16,1.82,0xc9beb1)
 }
 block(x,z,7.66,4.33,22)
}
function arcade(s,lab){
 const z=s*7.68,w=78,n=12,b=w/n
 // A ground-floor colonnade and a recessed open walk on each upper floor.
 for(let i=0;i<=n;i++){
 let x=i*b-w/2
 if(i===n/2){brick(x,12.94,z,.94,17.88,.68);block(x,z,.94,.68,22,4)}else{brick(x,10.94,z,.94,21.88,.68);block(x,z,.94,.68,22)}
 }
 for(let j=0;j<6;j++){
 let y=j?4+(j-1)*3.55:0
 if(j>0){
 box(0,y+.54,z,w,1.15,.67,white,'brick')
 box(0,y+1.132,z,w,.075,.76,0xd4b9a1)
 box(0,y-.1,s*6.25,w,.23,3.52,0xbfb4a1)
 for(let i=0;i<n;i++){
 let x=(i+.5)*b-w/2
 box(x,y+1.97,s*4.81,4,1.86,.1,0x759595,'windows')
 box(x,y+3.24,s*6.8,1.35,.08,.29,white,'lit')
 }
 }else for(let i=0;i<n;i++){
 let x=(i+.5)*b-w/2
 if(abs(x)>7){brick(x,.5,z,5.67,1,.58);block(x,z,5.7,.58,1.03)}
 box(x,3.51,z,5.64,.82,.65,ivory)
 }
 box(0,y+3.32,s*6.3,w,.12,3.2,0x51473c)
 }
 brick(0,21.88,z,w,1.39,.71)
 label(lab?'自得楼':'思成楼',0,8.05,z+s*.39,4.45,.95,'#fbd281','',s>0?0:pi)
 for(let k of [-1,1])fireStair(k*20.2,s*10.24,s)
}
function foyer(){
 // No laboratory furnishings on the ground floor. Open aisles flank the central screen.
 flat(-portal,0,77.7,15.9,0xffffff,'paleStone',.052)
 for(let s of [-1,1]){
 for(let i=0;i<(s<0?1:5);i++){
 let x=s*(10.5+i*10.71)
 box(x,1.95,.12,.6,3.91,.63,0xdccdb9);block(x,.12,.6,.63,4)
 box(x,1.03,.12,.63,2.05,.66,0xe7dfc3)
 box(x,2.06,.12,.65,.042,.68,0x686555)
 }
 const width=31.3-s*portal,mid=s*(6.35+width*.5)
 box(mid,1.98,4.49,width,3.97,.18,0xf4ecde);block(mid,4.49,width,.18)
 box(mid,.519,4.366,width,.98,.071,0xe6dcc2)
 box(mid,1.021,4.366,width,.047,.093,0x8c7766)
 for(let i=0;i<(s<0?2:8);i++){
 let X=s*(9.7+i*5.92)
 box(X,1.98,4.36,4.34,2.28,.09,0x795739)
 box(X,1.98,4.295,4.18,2.13,.06,0xf3eee1)
 box(X,2.42,4.247,3.67,.42,.048,0x5e867d)
 for(let j=0;j<6;j++)box(X,2.02-j*.144,4.247,j%3===2?2.5:3.6,.042,.04,0xa1a597)
 }
 for(let z of [-2.75,2.25]){
 box(s*4.6,2,z,.88,4,.94,white,'onyx');block(s*4.6,z,.88,.94)
 box(s*4.6,.12,z,.97,.22,1,0x453736)
 }
 for(let i=0;i<(s<0?2:9);i++)box(s*(8.3+i*5.42),3.745,-2.4,2.62,.08,.39,white,'lit')
 // Full-height windows with clear walking openings in the middle.
 for(let j=0;j<2;j++){
 let x=s*(4.23+j*1.45)
 box(x,2.95,7.69,1.44,5.82,.055,0x84cce6,'glazing')
 box(x+s*.72,2.99,7.7,.094,5.98,.11,0xc1cbcc)
 }
 // Side clear panes match the front vestibule.
 block(s*4.32,7.7,2.86,.08,6)
 }
 // Timber-framed display panel at right, seen in the school visit photographs.
 for(let k of [-1,1]){
 box(k*6.28,1.97,1.28,.205,3.89,4.86,0xb77d43);block(k*6.28,1.28,.205,4.86,4)
 if(k===1){
 box(6.15,2.23,1.34,.132,1.83,3.22,0x273137)
 box(6.06,2.23,1.34,.079,1.653,3.037,0x305478)
 label('复兴中学',6.009,2.42,1.34,2.2,.49,'#ffe5a4','',-pi/2)
 label('校园资讯',6.009,1.898,1.34,1.46,.29,'#f3f3ed','',-pi/2)
 }else{
 for(let j=0;j<5;j++)box(-6.135,1.89,-.51+j*.907,.101,1.49,.76,0xf9eedd)
 }
 }
 // Set the door leaves to the sides to leave a clear central path.
 for(let x of [-2.82,2.82]){
 box(x,1.54,7.08,.065,3.05,1.18,0x8cd3e9,'glazing')
 box(x,1.54,6.48,.09,3.04,.09,0xb9b5a1);block(x,7.08,.085,1.26,3)
 box(x,1.43,6.77,.12,.74,.06,0x665e4f)
 }
 for(let y of [3.06,4.34,5.72])box(0,y,7.69,11.74,.12,.13,0xc8c8c0)
 for(let i=-1;i<=1;i++)box(i*1.43,4.43,7.69,.085,2.71,.11,0xd6dbcf)
 box(0,2,-2.79,7.19,4,.28,0xb57432);block(0,-2.79,7.19,.35)
 for(let i=-32;i<=32;i++)box(i*.11,1.99,-2.59,.085,3.95,.105,i%3?0xdca052:0xebb86d)
 label('求真',0,2.56,-2.495,3.5,1.48,'#fff9df')
 for(let x of [-2.94,0,2.94])pot(x,-2.02,x===0?.78:1)
 box(0,3.81,-.2,12,.2,6.7,0x30271f);block(0,-.2,12,6.7,4.99,3.55)
 for(let i=-28;i<=28;i++)box(i*.21,3.69,-.31,.063,.22,6.2,0xc99759)
 for(let x of [-5,-3,0,3,5])for(let z of [-1.47,1.36])disc(x,3.56,z,.21,.07,.21,white)
 for(let [y,h,col,key] of [[3.88,.45,0x42362d,'plain'],[4.59,1.02,0xe7aa59,'plain'],[5.59,.96,0x96cadb,'glazing'],[6.08,.073,0x817c70,'plain']])
 ribbon(0,-.44,5.85,y,h,-1.54,1.54,col,.145,key,40)
 for(let j=-8;j<=8;j++){
 const a=j*.19;box(5.94*sin(a),4.59,-.44+5.94*cos(a),.027,.99,.032,ivory,'plain',a)
 box(5.89*sin(a),5.53,-.44+5.89*cos(a),.046,1.13,.06,ink)
 }
 box(0,5.04,-3.96,12.6,2.54,.14,0xf0e5cd);for(let k of [-1,1])box(k*6.36,4.98,1.85,.12,2.53,11.89,0xf4eddc)
 box(0,6.19,1.69,12.6,.21,11.7,ivory);block(0,2,12.5,11.6,7,6)
 box(4.55,1.24,2.94,.59,2.4,.17,0x604436);box(4.55,1.11,3.045,.51,1.87,.049,white)
 label('自得楼',4.55,1.93,3.091,.49,.157,'#47352c')
 for(let j=0;j<7;j++)box(4.55,1.63-j*.16,3.077,.38,.02,.02,0x8f8173)
 for(let x of [-6.5,6.5])pot(x,8.94,1.3)
 for(let s of [-1,1]){
 // Glass returns beside the stone piers
 for(let k=0;k<3;k++){
 box(s*(5.96+k*.09),2.93,7.8,.054,5.85,.22,0xa99782)
 }
 box(s*5.45,4.67,-.22,1.32,1.11,3.4,ivory)
 }
 
}

const portal=-19.5
function schoolWing(lab){
 section=lab?'自得楼':'思成楼'
 let z=lab?39:-34
 buildings.push({name:section,x:0,z,w:78,d:16,h:22})
 frame(0,z)
 const s=lab?1:-1
 // recessed front is not a box behind the loggia
 for(let k of [-1,1]){
 let wide=lab?32.8-k*portal:36.9,mid=k*(39-wide*.5)
 brick(mid,2,8*s,wide,4,.29);block(mid,s*8,wide,.3,4)
 brick(k*38.87,2,0,.27,4,16);block(k*38.87,0,.28,16)
 brick(mid,13,s*1.62,wide,18,12.77)
 if(lab){
 brick(portal+k*6.45,4.74,7.99,.7,2,.5)
 box(portal+k*6.33,2.98,8.25,.82,5.96,1.02,0xada798);block(portal+k*6.33,8.25,.82,1.02)
 }
 }
 brick(lab?portal:0,14.08,s*1.62,13,15.86,12.77)
 if(!lab)brick(0,5.11,s*1.62,13,2.22,12.77)
 for(let j=0;j<6;j++)for(let k of [-1,1]){
 let y=j===0?2.21:j*3.55+2.36
 const width=lab?(k===1?24.05-portal-6.18:39+portal-6.18):32.56
 const n=lab?(k===1?7:2):7
 for(let i=0;i<n;i++){
 let x=(lab?portal:0)+(6.2+(i+.5)*width/n)*k
 box(x,y,s*8.108,4.38,2.19,.14,ivory)
 box(x,y,s*8.206,4.04,1.87,.105,0xf6ffff,'windows')
 if(lab){
 box(x-k*1.14,y,s*8.29,1.78,1.906,.089,0xe4e6db,'louver')
 box(x,y+1.18,s*8.18,4.42,.46,.143,0xf4f0e2)
 }
 box(x,y-1.015,s*8.24,4.3,.126,.39,0xece3d6)
 }
 if(j>0)for(let l of [-1,0,1])box(k*39,y,1.63*s+l*3.4,.13,1.89,1.64,white,'windows')
 }
 if(lab){
 for(let k of [-1,1]){
 const w=32.6-k*portal,x=k*(39-w/2)
 box(x,3.94,0,w,.19,15.96,ivory)
 block(x,0,w,16,22,4)
 }
 frame(portal,z)
 box(0,3.94,-5.63,13,.19,4.7,ivory)
 block(0,-5.63,13,4.7,22,4)
 
 }else{box(0,3.94,0,78,.19,15.96,ivory);block(0,0,78,16,22,4)}
 if(lab){
 // clear the ceiling over the double-height entrance
 for(let k of [-1,1])brick(k*5.43,14.48,8.34,1.85,16.3,.94)
 box(0,14.42,8.23,8.94,16.4,.65,0xeee6d9)
 for(let j=0;j<3;j++){
 let y=9.56+j*3.68
 for(let k=-1;k<=1;k++)box(k*1.65,y,9.23-abs(k)*.34,1.86,3.29,.16,white,'windows',k*.45)
 box(0,y-1.69,8.94,5.21,.21,1.12,white)
 }
 brick(0,20.38,8.65,9.05,2.82,.56)
 for(let i of [-2,0,2])box(i,20.25,8.97,.93,.92,.12,white,'windows')
 box(0,5.94,9.15,14.2,.33,3.55,0x5a5956);block(0,9.15,14.2,3.55,6.13,5.75)
 for(let i=-20;i<=20;i++)box(i*.288,6.88,8.72,.082,1.64,.38,0x8c8b83)
 label('自得楼',0,6.9,8.95,5.57,1.45,'#ffdc7c')
 for(let k of [-1,1])rod(k*6,7.96,8.52,k*6,6.06,10.71,.081,ink)
 arch(0,21.92,0,10.42,17.1,3.55,ivory)
 arch(0,21.99,0,9.54,17.3,3.02,0xefe4cc)
 for(let x of [-.72,.72])box(x,23.55,8.76,.21,2.93,.38,ivory)
 box(0,22.58,8.91,1.53,1.49,.19,0x203a51)
 label('復興',0,22.6,9.035,1.29,.72,'#f9edcd')
 foyer();frame(0,z)
 }else{
 flat(0,0,78,16,white,'tile',.043)
 firstLevel('思成楼')
 }
 arcade(-s,lab)
 for(let k of [-1,1]){
 box(k*22.88,22.08,0,32.36,.31,16.23,ivory)
 flat(k*22.88,0,32,15.82,0xa6a190,'plain',22.25)
 }
 if(!lab)box(0,22.03,0,13.6,.3,16.22,ivory)
 frame()
}
function office(){
 section='之升楼';frame(-32,2.5,pi/2)
 buildings.push({name:section,x:-32,z:2.5,w:16,d:45,h:32.6})
 flat(0,0,45,16,white,'tile',.046)
 brick(0,19.66,0,22.8,24.25,16)
 block(0,0,22.8,16,32,7.4)
 brick(0,1.99,-7.8,22.8,4,.39);block(0,-7.8,22.8,.4)
 brick(0,5.78,-5.65,22.8,3.74,4.7)
 box(0,3.96,-.9,22.8,.25,13.5,ivory)
 for(let s of [-1,1]){
 brick(s*16.98,12.29,2.6,11.18,24.58,10.6);block(s*16.98,2.6,11.18,10.6,24.58)
 for(let j=0;j<7;j++){
 for(let k of [-1,1]){
 box(s*(16.97+k*2.26),2.1+j*3.51,-2.78,2.18,1.88,.14,white,'windows')
 box(s*(16.97+k*2.26),2.1+j*3.51,7.96,1.31,1.66,.14,white,'windows')
 }
 }
 for(let j=0;j<9;j++){
 let y=1.94+j*3.52
 let h=j===0?2.48:j===1?1.85:j===8?1.54:1.14
 for(let k=0;k<3;k++){
 const x=s*(4.66+k*1.84)
 box(x,y,-8.055,1.22,h,.175,ivory)
 box(x,y,-8.164,1.09,h-.12,.085,white,'windows')
 }
 if(j>1)for(let k=0;k<2;k++)box(s*(5.5+3.19*k),y,8.04,1.28,1.29,.15,white,'windows')
 box(s*7.39,y-1.68,-8.1,8.03,.145,.24,0xb57b63)
 if(j>1)box(s*8.08,y-1.66,8.08,6.74,.095,.2,0x98513e)
 box(s*10,y,-8.14,1.28,2.89,.22,0xedd8bd)
 box(s*10,y,-8.34,1.07,1.82,.19,0x93847c)
 box(s*10,y-.63,-8.51,1,.58,.19,white,'louver')
 box(s*10,y-1.47,-8.32,1.41,.12,.74,ivory)
 if(j>=2)for(let k of [-1,0,1])box(s*11.43,y,k*3.24,.15,1.4,1.36,white,'windows')
 }
 for(let z of [-8.28,8.28]){
 box(s*7.65,31.92,z,8.04,.29,.93,ivory)
 box(s*7.65,29.29,z,8.04,.21,.98,ivory)
 box(s*7.65,27.31,z,8.04,.19,.77,ivory)
 }
 for(let j=0;j<2;j++){
 let y=j*3.62
 brick(s*8.61,y+1.04,7.77,5.66,1.72,.45)
 for(let [k,col] of [0xed483a,0xfbc949,0x258aca].entries())box(s*8.61,y+1.8+k*.108,8.03,5.63,.102,.06,col)
 block(s*8.61,7.77,5.66,.45,7.45)
 }
 for(let x of [6.06,11.08]){brick(x*s,3.82,7.85,.73,7.62,.69);block(x*s,7.85,.73,.69)}
 }
 // Continuous glazed shaft with recessed side lights and stepped top.
 for(let [x,w,z,n] of [[0,3.49,-11.55,3],[-2.51,1.56,-10.88,2],[2.51,1.56,-10.88,2]]){
 let h=x===0?35.4:34.95
 box(x,h/2,z,w,h,.23,0xe2f6ff,'curtain')
 for(let i=0;i<=n;i++)box(x-w/2+i*w/n,h/2,z-.16,.069,h,.105,0x536375)
 for(let j=0;j<19;j++)box(x,j*h/18,z-.18,w,.066,.135,0x536375)
 }
 for(let s of [-1,1]){
 box(s*3.29,17.44,-9.53,.16,34.88,2.8,0x8caeb9,'curtain')
 box(s*1.73,17.65,-11.21,.13,35.3,.66,0x8bb3bd,'curtain')
 for(let j=0;j<=18;j++)box(s*3.41,j*1.94,-9.5,.11,.081,2.94,ink)
 for(let z of [-8.18,-9.54,-10.85])box(3.41*s,17.4,z,.11,34.8,.086,ink)
 }
 block(0,-9.8,6.67,3.81,35.4)
 box(0,32.1,0,22.99,.26,16.27,ivory)
 box(0,33.51,0,8.78,2.95,16.57,ivory)
 arch(0,34.8,0,8.61,16.53,3.94,0x98b4c0)
 for(let i=-6;i<=6;i+=3)arch(0,34.77,i,8.72,.18,4.11,ivory)
 for(let s of [-1,1])capTower(33.3,s*8.33,9.36)
 // Court elevation and its two-storey round portico.
 for(let j=0;j<5;j++){
 let y=12.78+j*3.41
 ribbon(0,8,2.86,y,2.16,-1.51,1.51,white,.17,'windows',10)
 ribbon(0,8,2.86,y-1.67,1.27,-1.55,1.55,ivory,.23)
 }
 ribbon(0,8,2.9,28.49,1.32,-1.55,1.55,ivory,.23)
 for(let a of [-1.38,-.91,-.49,.49,.91,1.38]){
 let x=5.83*sin(a),z=8+5.83*cos(a)
 brick(x,3.62,z,.79,7.25,.91,a);block(x,z,.88,.94,7.36)
 box(x,.54,z,.82,1.06,.96,ivory,'plain',a)
 }
 for(let [y,h,key,col] of [[7.6,1.74,'brick',white],[9.24,1.58,'windows',white],[10.41,.84,'brick',white],[10.93,.21,'plain',ivory]]){
 ribbon(0,8,5.93,y,h,-1.58,1.58,col,.35,key,30)
 }
 disc(0,6.78,8,12.11,.27,12.13,ivory)
 block(0,10.97,11.95,6.02,11,6.58)
 for(let k=-1;k<=1;k++)label('之升楼'[k+1],k*1.44,7.68,8+Math.sqrt(6.25**2-(k*1.44)**2),1.41,1.36,'#ffd478','',k*.23)
 for(let i=0;i<4;i++)box(0,.038+i*.035,14.46-i*.35,8.93,.07,.35,0xbfb7a7)
 for(let k of [-1,1]){
 pot(k*4.28,5.45,1.25)
 box(k*6.98,2.41,-5.23,7.94,3.11,.38,0xae7b50);block(k*6.98,-5.23,7.94,.38)
 for(let j=-1;j<2;j++)box(k*6.98+j*2.54,2.19,-4.97,2.21,2.04,.1,0xffeed2)
 }
 box(0,2.1,-7.57,6,3.48,.17,white,'windows')
 flat(0,.5,2.28,13.91,0xab3f35,'plain',.06)
 flat(0,1.38,19.3,1.61,0xb64034,'plain',.061)
 for(let k of [-1,1]){
 box(k*6.92,2.15,-4.92,7.7,3.02,.084,0xefe8dc)
 noticeBoard(k*6.92,-4.76,6.21,'校园公告')
 for(let i=0;i<21;i++)box(k*(2.04+i*.426),3.731,-1,.116,.252,7.54,0xbb8958)
 for(let j=-1;j<2;j++)box(k*6.1,3.591,-1+1.94*j,3.12,.08,.164,white,'lit')
 box(k*4.5,1.91,3.9,.736,3.811,.731,0xe8dec8);block(k*4.5,3.9,.736,.731)
 box(k*4.5,.586,3.9,.771,1.14,.77,0x985948)
 }
 glassPair(0,3.9,7.62)
 for(let s of [-1,1]){
 box(s*7.73,2.044,3.94,6.61,3.9,.147,0xf6f2e7);block(s*7.73,3.94,6.61,.147)
 box(s*7.73,.656,4.031,6.62,1.33,.094,0xdfd4bf)
 }
 noticeBoard(7.49,4.12,4.41,'校园文化')
 pot(-8.02,4.59,1.33)
 frame()
 // The vertical sign is an opaque, unfenestrated return wall of the south wing.
 frame(-41.56,34.28,pi/2)
 brick(0,11.78,0,5.7,23.56,4.39);block(0,0,5.7,4.39,23.56)
 for(let y of [3.63,7.31,11.01,14.66,18.21]){
 box(0,y,-2.211,5.72,.156,.04,0xd28d78)
 for(let s of [-1,1])box(2.854*s,y,0,.032,.156,4.38,0xd28d78)
 }
 for(let i=0;i<10;i++){
 const t=i<4?'復旦大學'[i]:'附属复兴中学'[i-4],size=i<4?2.13:1.54,y=i<4?21.14-i*1.8:13.63-(i-4)*1.39
 const face=i<4?'148px STXingkai, 华文行楷, KaiTi':'bold 132px STZhongsong, SimSun, serif';label(t,.047,y-.058,-2.24,size,size,'#723e32','',pi,face)
 label(t,0,y,-2.292,size,size,'#fffdf4','',pi,face)
 }
 frame()
}


schoolWing(true);schoolWing(false);office()
building('敦行楼',32,2.5,45,16,6,-pi/2)
sportCentre()
library()
building('枕肱轩',-33,-107,32,23,3)
building('青葵居',-92,-137,57,14,6)
// Corner returns and twin planted roof terraces at the ends of the long east elevation.
function cornerReturns(){
 section='敦行楼';frame(0,0)
 const xc=32.02,span=16.27
 mat('roofing',paint(512,512,(c,w,h)=>{
 c.fillStyle='#b7a994';c.fillRect(0,0,w,h)
 for(let j=0;j<16000;j++){c.fillStyle=pick(['#5e4e4122','#fff5e826','#b3a18757']);let r=rand()*6+.7;c.fillRect(rand()*w,rand()*h,r,r)}
 c.strokeStyle='#988470';c.lineWidth=1.5;c.strokeRect(0,0,w,h)
 }))
 // The projection of the garden-side mass is visible above the grass behind the fountain.
 brick(xc,11.11,49.59,span,22.2,5.22);block(xc,49.59,span,5.22,22.22)
 for(let j=0;j<6;j++){
 const y=2.11+3.56*j
 for(let k=0;k<3;k++){
 const x=25.78+k*2.27
 box(x,y,52.289,1.468,3.43,.138,0xeae4d7)
 box(x,y,52.407,1.11,2.344,.132,0xf1f9fa,'windows')
 }
 box(39.15,y,52.312,.66,3.44,.127,0xefe2d2)
 box(32.13,y-1.665,52.223,16.18,.105,.081,0x995444)
 }
 for(let [z,L,s] of [[38.595,27.21,1],[-31.04,22.16,-1]]){
 const X=40.208
 brick(X,11.13,z,.417,22.21,L)
 block(X,z,.418,L,22.23)
 for(let j=0;j<6;j++){
 const y=2.24+3.558*j
 box(X+.229,y-1.638,z,.087,.145,L,0x995442)
 for(let k=0;k<2;k++){
 const t=(s===1?29.96:-24.1)+s*k*3.32
 box(X+.277,y,t,.149,1.23,.94,ivory)
 box(X+.372,y,t,.048,1.14,.84,0xe2ebf0,'windows')
 }
 const end=s>0?47.85:-37.9
 box(X+.232,y,end,.12,2.07,.13,0x9d6854)
 }
 }
 // Both courtyard links are roofed, with a smooth return at the street side.
 for(let z of [28,-23]){
 brick(38.547,11.09,z,2.931,22.14,6.013);block(38.547,z,2.96,6,22.21)
 }
 for(let z of [43.84,-33.87]){
 flat(32.038,z,16.54,16.57,0x91b770,'lawn',22.587)
 box(32.038,22.32,z,16.69,.462,16.71,0xbeab8d)
 for(let f of [-1,1]){
 box(32.04+f*8.269,22.834,z,.299,.628,16.94,ivory)
 box(32.04,22.834,z+f*8.237,16.74,.645,.285,ivory)
 for(let j=0;j<15;j++){
 const x=24.95+j*1.01,Z=z+7.35*f,h=.32+rand()*.24
 mesh(round,x,22.54+h*.42,Z,1.36,h,1.08,pick([0x476336,0x536944,0x6e7b3c]))
 }
 }
 for(let j=0;j<64;j++)mesh(ball,25.06+rand()*14,22.624,z+rand()*14-7,1+rand()*1.6,.121+rand()*.216,1+rand(),pick([0x84a149,0x789043,0x9eb851,0x668a43]))
 for(let x of [28.5,33.68])box(x,22.716,z,.261,.082,13.84,0xb2b07f)
 box(30.1,23.113,z+2.51,1.63,1.116,1.63,0xefe1c3)
 box(30.1,23.71,z+2.51,1.68,.085,1.68,white)
 }
 flat(32.04,2.48,16.41,65.64,0xfff3e4,'roofing',22.504)
 for(let x of [24.06,40.13]){
 box(x,22.573,2.503,.251,.721,66.3,0xd5b79e)
 box(x,22.923,2.503,.39,.123,66.54,ivory)
 }
 for(let z of [-17.4,20.9]){
 brick(31.68,23.71,z,2.72,2.61,2.84)
 box(31.68,25.048,z,2.863,.122,2.986,ivory)
 box(31.68,25.164,z,2.47,.068,2.562,0x655b56)
 }
 for(let z of [-11.3,14.7]){
 brick(40.42,12.22,z,1.35,19.92,2.82)
 for(let k=1;k<6;k++)box(41.151,2.14+3.55*k,z,.099,1.99,2.5,0xe8eadc)
 }
 // Lower panel courses in the exterior curve.
 for(let j=0;j<4;j++){
 const y=9.36+3.55*j
 for(let k=0;k<2;k++)box(40.26,y,-5.1+k*15.26,.191,1.86,2.74,white,'windows')
 }
 section='思成楼'
 flat(-7.91,-34,62.9,15.87,0xfcf4e7,'roofing',22.339)
 for(let k of [-1,1])box(-7.59,22.56,-34+k*7.93,63.65,.639,.224,ivory)
 section='自得楼'
 flat(-7.91,39,62.9,15.87,0xf5f1df,'roofing',22.337)
 for(let k of [-1,1])box(-7.59,22.526,39+k*7.92,63.65,.583,.24,ivory)
 for(let x of [-31.52,15.49]){
 for(let j=0;j<3;j++){
 box(x+1.53*j,22.84,37.5,1.23,.98,1.432,0xdad4c9)
 disc(x+1.53*j,23.36,37.5,.89,.129,.89,0x5f6868)
 }
 }
 // Stairwell roof shelter over the portico.
 box(portal,22.735,39,9.88,.23,16.3,0xa2b5bd)
 for(let k=-2;k<=2;k++)arch(portal,22.08,39+k*3.71,10.53,.16,3.595,0x878e89)
 frame()
}
cornerReturns()

function hallFinish(){
 // Widened splayed proscenium and acoustic lining, after the opening ceremony photographs.
 const maple=0xdcb281,trim=0xa5754b,buff=0xeedaba
 for(let s of [-1,1]){
 const ang=-s*.55
 box(11.18*s,4.96,-6.923,4.49,9.57,.64,buff,'plain',ang)
 block(11.18*s,-6.953,3.24,1.44,9.57)
 box(11.17*s,5.24,-6.453,3.712,2.376,.21,0x3a332e,'plain',ang)
 box(11.09*s,5.24,-6.31,3.49,2.172,.18,0x28466f,'plain',ang)
 label('复兴论坛',10.985*s,5.24,-6.174,2.67,.47,'#efcd84','',ang)
 box(11.14*s,1.467,-6.394,1.52,2.874,.149,0x673d26,'plain',ang)
 for(let j=0;j<6;j++){
 const a=s*(.627+.253*j),r=14.1,x=r*sin(a),z=r*cos(a)
 const a0=a-s*.09
 box(x,5.014,z,3.66,10.04,.37,j%2?0xe1c496:0xe9cfa1,'plain',a)
 box(x,.518,z,3.68,1.01,.438,trim,'plain',a)
 block(x,z,1.84,1.86,10.1)
 box(13.81*sin(a0),4.34,13.81*cos(a0),.238,8.71,.31,0xc6a674,'plain',a0)
 box(13.964*sin(a),2.47,13.964*cos(a),.82,.685,.188,0xa28e72,'plain',a)
 for(let k=0;k<5;k++)box(13.81*sin(a),2.239+.109*k,13.81*cos(a),.736,.049,.048,0xd6b385,'plain',a)
 box(13.6*sin(a),8.66,13.6*cos(a),3.61,.437,.81,0xb5976a,'plain',a)
 box(13.49*sin(a),8.937,13.49*cos(a),3.58,.087,.39,0xffe09e,'lit',a)
 box(12.97*sin(a),9.783,12.97*cos(a),3.62,.183,2.353,buff,'plain',a)
 }
 for(let j=0;j<3;j++){
 box(s*7.826,.154+.131*j,-2.61-j*.35,1.755,.304+.262*j,.356,0x922423)
 box(s*7.826,.314+.262*j,-2.47-j*.35,1.76,.031,.066,ivory)
 }
 block(s*7.826,-2.943,1.755,1.08,1.01)
 for(let j=0;j<5;j++){
 const X=s*(1.75+j*1.12)
 mesh(oct,X,.36,-3.112,.418,.509,.428,0x77452d)
 for(let i=0;i<5;i++)mesh(ball,X+.159*cos(i*1.257),.607+.069*(i%3),-3.14+.142*sin(i*1.257),.235,.21,.223,i%2?0xd73f33:0x476d42)
 block(X,-3.11,.47,.51,.77)
 }
 }
 // Interior ceiling baffles and edge lighting.
 box(0,9.463,-5.94,19.76,.431,4.91,0xd99966,'plain',0,-.175)
 box(0,8.06,-7.914,17.61,.724,.319,0x2b2b2b)
 label('开学典礼暨复兴论坛',0,8.066,-7.708,9.47,.615,'#ffd398')
 box(-4.872,1.432,-5.714,1.08,1.252,.718,0x793e2c)
 box(-4.872,2.084,-5.714,1.237,.137,.786,0x904d35)
 for(let k of [-1,1])rod(-4.872+.19*k,2.169,-5.774,-4.872+.29*k,2.49,-5.945,.029,ink)
// 2026-09-01 school photos 17 and 42. Stage set represents one event.
for(let s of [-1,1]){
 const a=-s*.55
 for(let j=0;j<14;j++)box(11.09*s,3.235+.045*j,-6.32,2.55,.025,.11,0xa69886,'plain',a)
 for(let j=0;j<9;j++)box(s*(9.08+j*.082),4.85,-7.37,.047,8.36,.1,0xc3a47e)
 box(11.14*s,1.5,-6.29,.042,2.78,.068,0x3f271e,'plain',a)
 box(11.14*s,3.036,-6.27,.51,.19,.08,0x418356,'lit',a)
 box(s*8.69,4.84,-7.52,.23,7.56,.28,0x722324)
 for(let i=0;i<4;i++){
 const x=s*(.9+1.83*i)
 box(x,7.48,-7.03,.58,.17,.54,0x22242b)
 box(x,7.365,-7.01,.41,.069,.33,0xffeedc,'lit')
 }
 for(let i=0;i<2;i++)box(s*(2.95+2.67*i),.9,-3.99,.94,.245,.37,0x272628,'plain',0,.18)
}
for(let i=-53;i<=53;i++)box(i*.14,7.25,-7.822,.148,.918,.168+.077*cos(i*2),i%2?0x173c35:0x265445)
for(let i=-1;i<=1;i++)box(i*4.62,9.105,-5.74,1.16,.12,2.6,0xf7e1bf,'plain',0,-.175)
box(0,1.22,-5.6,7.65,.9,1.02,0x66321f)
box(0,1.72,-5.6,7.87,.133,1.17,0x934b30)
for(let i=-2;i<=2;i++){
 box(i*1.51,1.245,-5.065,1.39,.69,.09,0x81412a)
 box(i*1.51,1.871,-5.24,.46,.189,.089,0xe6c8ae)
 box(i*1.51,1.691,-6.58,.78,.84,.16,0x71291c)
 rod(i*1.51,1.799,-5.76,i*1.51+.09,2.12,-5.93,.021,ink)
}

 // Foyer retains a central glazed gateway. Posters are generic.
 for(let s of [-1,1]){
 box(s*4.125,6.74,11.61,5.88,3.69,.218,buff)
 box(s*4.125,3.762,11.33,5.88,7.54,.123,0xe3c498)
 pot(s*2.081,12.73,.97)
 }
 box(0,6.32,11.649,2.59,5.99,.328,buff)
 label('来歌堂',0,3.915,11.868,2.745,.702,'#783421')
 for(let i=-1;i<2;i++)box(i*2.5,4.738,13.61,1.582,.121,.51,white,'lit')
}

function hall(){
 section='来歌堂'
 const x=-65,z=58,r=18,n=48
 buildings.push({name:'来歌堂',x,z,w:36,d:36,h:13,round:true})
 frame(x,z)
 ribbon(0,0,r,9.1,7.93,-pi,pi,white,.39,'brick',80)
 ribbon(0,0,r,5.05,1.03,-pi,pi,ivory,.52,'plain',80)
 disc(0,13,0,36.7,.32,36.7,ivory)
 // The fly tower is rectilinear. Its returns step out of the fan of the hall.
 for(let s of [-1,1]){
 brick(s*11.37,11.17,-10.86,3.74,3.92,9.44)
 box(s*11.37,13.12,-10.86,4.02,.26,9.72,ivory)
 box(s*11.37,13.27,-10.86,3.55,.06,9.18,0xa98c74)
 }
 disc(0,13.2,0,35,.2,35,0xa59885)
 brick(0,15.59,-7.97,19.71,5.19,12.36)
 box(0,18.21,-7.97,20.11,.26,12.78,ivory)
 box(0,18.364,-7.97,19.46,.109,12.19,0xb99872)
 for(let s of [-1,1])for(let k=0;k<4;k++)box(s*9.912,15.436+.59*k,-8.28,.48,.17,8.81,ivory)
 for(let [r,y,a] of [[10.61,14.16,.923],[14.38,13.81,.496]]){
 ribbon(0,-6.2,r,y,.59,-a,a,0x594f47,.911,'plain',24)
 ribbon(0,-6.2,r,y+.391,.162,-a,a,ivory,1.01,'plain',24)
 }
 ribbon(0,0,14.7,13.73,.92,-1.3,1.3,ivory,.23)
 frame()
 disc(x,.025,z,36,.065,36,0xd6b091)
 for(let i=0;i<n;i++){
 let a=i*tau/n
 frame(x,z,a)
 if(i%3===0)box(0,9.67,r+.23,1.05,.82,.09,0x90afbb,'windows')
 if(i%3===0&&i%12!==0){box(0,2.5,r-.44,.55,5,.67,ivory);block(0,r-.44,.55,.67)}
 if((i%12>1&&i%12<11)||(i>18&&i<30)){
 brick(0,2.5,r-3,2.08,5,.4);block(0,r-3,2.05,.32,6)
 }
 }
 frame(x,z)
 stage()
 hallFinish()
 for(let s of [-1,1]){
 const x=s*4.13
 solidWall(x,11.61,5.88,.27,0xe3c498,4.94)
 noticeBoard(x,11.783,3.77,'来歌堂')
 }
 glassPair(0,11.6,2.58,3.36)
 for(let i=0;i<7;i++){
 const z=-7.39+3*i
 const b=10.37-.038*i*i
 box(0,b,z,22.91,.38,3.129,0xead3b3,'plain',0,i*.027)
 for(let x of [-8,-4,0,4,8]){
 mesh(cyl,x,b-.227,z,.319,.117,.319,0xfffbe5,'lit')
 }
 box(0,b-.175,z+1.432,22.64,.082,.088,0xffe2a1,'lit')
 }
 for(let j=0;j<6;j++){box(0,10.3+j*.31,-18.35,5,.09,.27,ivory)}
 for(let k of [-1,1]){
 box(k*8.4,4.8,-15.99,7.75,8.93,5.71,0xffffff,'brick')
 block(k*8.4,-15.99,7.75,5.71)
 for(let j=0;j<3;j++)box(k*8.4,1.73+j*3.06,-18.89,6.64,1.68,.09,white,'windows')
 }
 label('来歌堂',0,7.22,18.34,5.64,1.24)
 block(0,0,32,32,14,12.7)
 frame()

}
hall()
// Athletics track and field, measured along the inside lane.
section='运动场'
const fx=-92,fz=-40,straight=84.39,R=36.8
function fieldPaint(c,W,H){
 c.scale(W/92,H/178);c.translate(46,89)
 function oval(r){c.beginPath();c.arc(0,-straight/2,r,pi,tau);c.arc(0,straight/2,r,0,pi);c.closePath()}
 c.fillStyle='#68a563';c.fillRect(-46,-89,92,178);oval(44.5);c.fillStyle='#c15743';c.fill()
 oval(R-.4);c.fillStyle='#63a958';c.fill()
 for(let j=-5;j<5;j++){c.fillStyle=j%2?'#72b75e':'#65ac56';c.fillRect(-33,j*10.4,66,10.4)}
 c.strokeStyle='#fff9e8';c.lineWidth=.105
 for(let i=0;i<=6;i++){oval(R-.3+i*1.22);c.stroke()}
 c.fillStyle='#fff9e8';c.font='bold 1.2px Arial'
 for(let i=1;i<=6;i++)c.fillText(i,36.3+i*1.22,40)
 c.fillStyle='#c15743';c.fillRect(43.87,-51,1.67,93.2);c.fillStyle='#fff9e8';c.fillRect(44.99,-51,.105,93.2);c.fillRect(43.77,-51,.105,9);c.fillText('7',43.98,40);c.fillRect(36.4,38,8.8,.18);c.lineWidth=.16;c.strokeRect(-33,-52,66,104);c.strokeRect(-33,0,66,0)
 c.beginPath();c.arc(0,0,9.15,0,tau);c.stroke()
 for(let s of [-1,1]){c.strokeRect(-20,s*52,40,-s*16.5);c.strokeRect(-9,s*52,18,-s*5.5);c.beginPath();c.arc(0,s*41,9.15,s===1?pi+.65:.65,s===1?tau-.65:pi-.65);c.stroke()}
}
mat('track',paint(1536,3072,fieldPaint));flat(fx,fz,92,178,0xffffff,'track',.038)
const courts=[[-134.6,62],[-153.1,48.2],[-153.1,79.6]]
function basketPaint(c,W,H,pink=false){
 c.scale(W/17,H/30);c.fillStyle=pink?'#d78997':'#458d91';c.fillRect(0,0,17,30);c.strokeStyle='white';c.lineWidth=.105
 c.fillStyle=pink?'#e79fac':'#458a7b';c.fillRect(1,1,15,28);c.strokeRect(1,1,15,28);c.strokeRect(1,15,15,0)
 c.beginPath();c.arc(8.5,15,1.8,0,tau);c.stroke()
 for(let j of [0,1]){c.fillStyle=pink?'#bf5875':'#ba694d';c.fillRect(6.05,1,4.9,5.8);c.strokeRect(6.05,1,4.9,5.8)
 c.beginPath();c.arc(8.5,6.8,1.8,0,tau);c.stroke();c.beginPath();c.arc(8.5,2.6,6.75,-.23,pi+.23);c.stroke();c.translate(17,30);c.rotate(pi)}
}
mat('court',paint(512,1024,(c,w,h)=>basketPaint(c,w,h)));mat('pink',paint(512,1024,(c,w,h)=>basketPaint(c,w,h,true)))
for(let s of [-1,1]){
 section='运动场'
 const end=fz+s*52
 for(let k of [-1,1]){box(fx+k*3.66,1.23,end,.13,2.46,.13,white);block(fx+k*3.66,end,.13,.13)}
 box(fx,2.44,end,7.44,.13,.13,white)
 for(let i=-12;i<=12;i++)box(fx+i*.3,1.18,end+s*1.1,.02,2.44,.02,white)
 for(let i=0;i<9;i++)box(fx,i*.3,end+s*1.1,7.38,.021,.021,white)
 section='篮球场'
 for(let [x,cz] of courts){
 const raised=cz>70;elevation=raised?.9:0
 section=raised?'粉红架高篮球场 · 估算':'运动场'
 if(s===-1&&!raised)flat(x,cz,17,30,white,'court',.045)
 if(s===-1&&raised){
 for(const [left,right,near,far] of [[-8.5,7.58,-15,15],[7.58,8.5,-15,-1.63],[7.58,8.5,1.63,15]]){
 const panel=new T.PlaneGeometry(1,1),uv=panel.attributes.uv
 for(let j=0;j<4;j++)uv.setXY(j,(left+8.5+uv.getX(j)*(right-left))/17,(15-far+uv.getY(j)*(far-near))/30)
 mesh(panel,x+(left+right)/2,.045,cz+(near+far)/2,right-left,far-near,1,white,'pink',0,-pi/2)
 }
 }
 let z=cz+s*14
 box(x,1.63,z,.24,3.26,.24,ink);block(x,z,.27,.27)
 box(x,3.2,z-s*.69,.14,.14,1.4,ink)
 box(x,3.51,z-s*1.37,1.95,1.24,.12,white)
 box(x,3.45,z-s*1.45,.8,.57,.05,0xdd5025);box(x,3.45,z-s*1.5,.67,.44,.05,white)
 mesh(new T.TorusGeometry(.32,.047,5,20),x,3.05,z-s*1.83,1,1,1,0xe04e21,'plain',0,pi/2)
 }
}
elevation=0
section='粉红架高篮球场 · 估算'
frame(-153.1,79.6)
for(let [x,z,w,d] of [[-.61,0,16.38,30.41],[8.19,-8.42,1.22,13.58],[8.19,8.42,1.22,13.58]]){
 box(x,.42,z,w,.83,d,0xb4a79d)
 box(x,.872,z,w+.014,.102,d+.014,0xe4d3c6)
}
for(let j=0;j<6;j++){
 let h=.15*(j+1)+.02
 box(8.698-j*.204,h/2,0,.205,h,3.26,0xd3aca3)
 box(8.775-j*.204,h,0,.05,.025,3.25,ivory)
}
function net(a,b,x,z,side){
 let d=b-a,t=(a+b)/2
 const X=side?x:t,Z=side?t:z
 mesh(plane,X,2.66,Z,d,3.42,1,white,'wire',side?pi/2:0)
 for(let y of [1,2.55,4.36])box(X,y,Z,side?.066:d,.073,side?d:.066,0x315c59)
 for(let j=0;j<=Math.ceil(d/3);j++){
 const l=a+j*d/Math.ceil(d/3)
 box(side?x:l,2.65,side?l:z,.118,3.55,.118,0x396562)
 }
 block(X,Z,side?.108:d,side?d:.108,4.39)
}
net(-15.14,15.14,-8.69,0,true)
net(-15.14,-1.64,8.69,0,true);net(1.64,15.14,8.69,0,true)
for(let s of [-1,1])net(-8.7,8.7,0,s*15.14,false)
frame()

// Only the roof envelope over the gap is visible in the satellite view.
section='篮球场遮棚'
for(let j=0;j<7;j++)box(-153.1,5.56-.11*Math.abs(3-j),63.9+(j-3)*1.24,17.93,.17,1.31,j%2?0xadb5ba:0xd5d8dc)
block(-153.1,63.9,18,8.8,5.91,5)
for(let f of [-1,1])for(let k of [-1,1]){
 box(-153.1+8.64*f,2.63,63.9+k*3.86,.148,5.26,.15,0x848c8b);block(-153.1+8.64*f,63.9+k*3.86,.174,.17,5.36)
}
section='运动场'
for(let x of [-140,-44])for(let z of [-110,-15,35]){
 if(x===-44&&z!==-110)continue
 mesh(oct,x,8.7,z,.245,17.4,.245,0x5c7681);block(x,z,.26,.26)
 box(x,17.5,z,.32,1.65,4.51,ink)
 for(let a of [-1,1])for(let n=-2;n<=2;n++)box(x+(x===-44?-.17:.17),17.5+a*.378,z+n*.847,.11,.58,.69,ivory,'lit')
}
function stands(){
 section='运动场'
 frame(-43,-58,-pi/2)
 // Two-level trackside podium, a high central canopy and rolling roof behind it.
 brick(0,1.63,0,54,3.26,6.62);block(0,0,54,6.62,4)
 for(let j=-6;j<=6;j++){
 box(j*4.08,1.71,3.37,1.47,j%2?1.43:2.86,.12,j%2?white:0x803227,j%2?'windows':'plain')
 }
 box(0,3.28,.45,54.7,.29,6.88,ivory)
 for(let j=-71;j<=71;j++)box(j*.38,4.05,3.75,.043,1.27,.043,0x71818a)
 box(0,4.68,3.75,54.4,.067,.065,ink)
 for(let j=0;j<6;j++){
 brick(0,3.56+j*.39,1.9-j*.82,53.7,.5,.87)
 box(0,3.81+j*.39,1.9-j*.82,53.8,.126,.92,0xe1c8b0)
 }
 for(let k of [-1,1]){
 box(k*7.51,7.36,-1.35,.46,3.25,.5,ivory)
 for(let j=0;j<4;j++)box(k*(7.3+j*.19),6.76,-1.25,.062,2.46,.13,0x948b84)
 }
 box(0,8.92,.86,17.31,.57,6.7,0xcac6bc)
 box(0,9.22,.8,17.43,.085,6.83,ivory)
 for(let i=-15;i<=15;i++){
 let x=i*1.8,top=9.63+1.04*cos(x*.218)
 box(x,(top+6.05)/2,-3.77,1.8,top-6.05,.3,white,'windows')
 box(x,top,-4.9,1.87,.34,3.05,ivory,'plain',0,0,-.224*sin(x*.218))
 }
 disc(0,8.6,4.88,.12,17.2,.12,0xb1b1ac)
 frame()
}
stands()
function fieldEdge(){
 section='运动场'
 // Keep the running track clear and leave gaps to the central paths.
 for(let [z1,z2] of [[-29,-12],[-9,-3],[7,20],[24,29]]){
 const x=-47.05,z=(z1+z2)/2,len=z2-z1
 for(let y of [.17,2.81])box(x,y,z,.06,.073,len,ink)
 let n=Math.ceil(len/3)
 for(let j=0;j<=n;j++){
 box(x,1.45,z1+j*len/n,.083,2.91,.083,ink)
 if(j<n)mesh(plane,x,1.5,z1+(j+.5)*len/n,len/n,2.7,1,white,'wire',pi/2)
 }
 block(x,z,.07,len,2.8)
 }
}
fieldEdge()
function passage(){
 section='连廊'
 // The sheltered edge of the auditorium meets the laboratory wing at the forecourt.
 for(let k of [-1,1]){
 const x=-43.35+3.29*k
 box(x,2.19,51.1,.715,4.39,.69,0xe1d1b7);block(x,51.1,.72,.71,4.41)
 brick(x,.562,51.1,.783,1.124,.749)
 }
 box(-43.34,4.52,47.65,10.2,.37,8.7,0xd6c7b5)
 block(-43.34,47.65,10.2,8.7,10.22,4.31)
 for(let s of [-1,1]){
 const z=47.65+s*4.19
 brick(-43.16,7.31,z,9.94,5.42,.43)
 box(-43.16,8.23,z+.245*s,8.02,1.64,.083,white,'windows')
 box(-43.16,9.44,z+.255*s,8.18,.153,.363,ivory)
 }
 box(-43.16,10.15,47.65,10.06,.26,8.81,ivory)
 // Glazed bridges either side of the field elevation, with shallow arched rooflines.
 for(let s of [-1,1])for(let i=0;i<13;i++){
 const z=2.5+s*(11.85+i*1.52),top=12.44+1.16*sin(i*pi/12)
 box(-39.56,6.81,z,.25,7.09,1.55,white,'brick')
 box(-39.74,6.38,z,.16,1.85,1.54,white,'windows')
 box(-39.74,9.11,z,.16,1.39,1.54,white,'windows')
 box(-39.86,(top+10.12)/2,z,.14,top-10.12,1.53,0x99c8cd,'windows')
 box(-39.25,top,z,2.29,.21,1.59,ivory,'plain',0,-s*.188*cos(i*pi/12))
 block(-39.55,z,.25,1.55,top,3.2)
 }
 for(let k of [-1,1])for(let s of [-1,1]){
 let x=k*32,z=s>0?28:-23,L=6
 for(let j=1;j<=5;j++){
 let y=.45+j*3.55
 box(x,y,z,10,.23,L,0xdacbbb)
 for(let p of [-1,1]){
 brick(x+4.88*p,y+.55,z,.21,1.05,L)
 box(x+4.88*p,y+1.12,z,.28,.083,L,ivory)
 }
 }
 box(x,21.8,z,10,.27,L,ivory);block(x,z,10,L,22,3.82)
 for(let p of [-1,1]){brick(x+p*4.85,10.84,z,.52,21.71,.52);block(x+p*4.85,z,.52,.52)}
 }
}
passage()
function plaza(){
 section='正门广场';frame(portal,0)
 mat('crestWater',paint(1024,1024,(c,w,h)=>{
 c.fillStyle='#282d34';c.fillRect(0,0,w,h)
 for(let i=0;i<5600;i++){c.fillStyle=i%3?'#40545c91':'#f8e3b627';c.fillRect(rand()*1024,rand()*1024,rand()*9,2)}
 c.translate(512,512);c.strokeStyle=c.fillStyle='#ddba70';c.lineWidth=15
 c.beginPath();c.arc(0,0,486,0,tau);c.stroke()
 c.beginPath();c.moveTo(-301,-269);c.lineTo(0,-342);c.lineTo(301,-269);c.lineTo(265,201);c.lineTo(0,315);c.lineTo(-265,201);c.closePath();c.stroke()
 c.textAlign='center';c.font='bold 96px KaiTi';c.fillText('復興中學',0,-105)
 c.fillRect(-210,-62,420,170);c.fillStyle='#262e37';c.font='bold 122px KaiTi';c.fillText('求 真',0,66)
 c.fillStyle='#ddba70';c.font='bold 36px Arial';c.fillText('FUXING HIGH SCHOOL',0,168)
 }),{emissive:0x0a1014})
 disc(0,.055,68,7.94,.1,7.94,0x4b5250)
 disc(0,.133,68,7.61,.1,7.61,0x456071)
 disc(0,.41,68,5.87,.68,5.87,0x263136)
 disc(0,.83,68,6.54,.17,6.54,0x313539)
 mesh(new T.CircleGeometry(3.26,72),0,.926,68,1,1,1,white,'crestWater',0,-pi/2)
 for(let i=0;i<58;i++){
 let a=i*tau/58
 rod(sin(a)*3.23,.812,68+cos(a)*3.23,sin(a)*3.44,.135,68+cos(a)*3.44,.033+rand()*.027,0xa6cfda)
 }
 label('復旦大學附属复兴中学',0,1.31,66.21,6.22,.81,'#ffda80')
 box(0,1,66.09,6.4,.123,.28,0x63553c)
 for(let i=-3;i<=3;i++)block(0,68+i,2*Math.sqrt(16-i*i),1.1,1.4)
 shade(0,68,10,10)
 let x=0,z=58.8
 box(x,.24,z,5.48,.48,2.49,0x373436);block(x,z,5.48,2.49,5.5)
 let g=new T.TorusGeometry(2.02,.57,6,120),p=g.attributes.position
 for(let i=0;i<p.count;i++){
 const a=Math.atan2(p.getY(i),p.getX(i)),r=hypot(p.getX(i),p.getY(i))-2.02,b=p.getZ(i),t=a*1.5
 let l=2.05+r*cos(t)+b*sin(t)+.157*sin(3*a)
 p.setXYZ(i,l*cos(a),l*sin(a),.91*sin(a*2)+b*cos(t)-r*sin(t))}
 g=g.toNonIndexed();g.computeVertexNormals()
 mesh(g,0,2.91,z,1,1,1,0x514341,'plain',-.16)
 shade(0,z,9,4);frame()
}
plaza()
function gate(){
 section='校门'
 frame(portal+9.6,88)
 brick(0,2.83,0,13.42,5.66,.86)
 for(let k=-1;k<=1;k++){
 const x=k*4.15
 box(x,2.15,.465,4.16,2.52,.2,0xd9d1bd)
 arch(x,3.34,.478,4.18,.24,1.29,ivory)
 arch(x,3.32,.5,4.09,.25,1.07,0xd9d1bd)
 box(x,3.86,.649,.107,.39,.064,0x998e7f)
 }
 box(0,2.98,.627,12.42,.06,.052,0x9b917c)
 label('復旦大學附属复兴中学',0,2.27,.677,11.5,1.22,'#dba746')
 label('FUXING HIGH SCHOOL AFFILIATED TO FUDAN UNIVERSITY',0,1.31,.68,11.21,.39,'#bd872f')
 block(0,0,13.42,.89)
 brick(0,1.71,-2.4,12.92,3.42,4.09);block(0,-2.4,12.92,4.09)
 for(let x of [-4.24,0,4.24]){
 box(x,1.89,-4.46,3.22,1.92,.15,0xedfaff,'windows')
 arch(x,2.74,-4.49,3.3,.22,.61,ivory)
 }
 box(0,3.64,-2.43,13.27,.45,4.7,ivory)
 frame(portal,0)
 brick(-19.73,1.66,86.62,5.24,3.31,4.45);block(-19.73,86.62,5.24,4.45)
 box(-19.73,3.41,86.62,5.51,.21,4.71,ivory)
 for(let s of [-1,1])box(-19.73,1.86,86.62+2.3*s,4.37,1.47,.13,white,'windows')
 for(let i=0;i<13;i++){
 const x=-17+i*.32
 box(x,1,88,.068,1.94,.09,0x969994)
 for(let s of [-1,1])rod(x,.24,88+.065*s,x+1.12,1.79,88+.065*s,.073,0xb5b5b4)
 }
 block(-14.53,88,5.2,.22,2);frame()
}
gate()


function fence(x,z,n,a=0){
 frame(x,z,a)
 brick(0,.39,0,n,.78,.33);box(0,.8,0,n,.14,.44,ivory)
 for(let i=-n/2;i<=n/2;i+=3){brick(i,1.12,0,.48,2.24,.49);box(i,2.29,0,.56,.14,.55,ivory)}
 for(let i=-n/2;i<n/2;i+=.36)box(i,1.43,0,.048,1.28,.05,ink)
 box(0,1.97,0,n,.074,.086,ink);block(0,0,n,.38,2.2);frame()
}
// M map top is approximately south. East is on the left.
// Setback derived from visible housing edge, not a cadastral line.
section='校园边界'

fence(-82.25,89,83.5);fence(27.75,89,64.5);fence(-145,97,42);fence(-124,93,8,pi/2)
fence(-77.5,-147,135);fence(-10,-119.5,55,pi/2);fence(-1,-92,18)
fence(8,-74,36,pi/2);fence(34,-56,52);fence(-166,64,66,pi/2)
for(let i=0;i<30;i++){
 let z=-147+(i+.5)*178/30
 let l=178/30,u=edgeX(z-l/2),v=edgeX(z+l/2)
 fence((u+v)/2,z,hypot(l,u-v),Math.atan2(l,u-v))
}
// A dedicated exported context group, with no path into the school.
const railX=z=>-155-.141*(z+147)
function viaduct(){
 section='校外 · 轨道交通3号线'
 const slope=-.141,ang=Math.atan(slope),L=360
 frame(railX(-25),-25,ang)
 const concrete=0xbcb7ae,metal=0x545962
 box(0,7.58,0,10.24,.62,L,0xada9a4)
 box(0,6.93,0,8.64,.85,L,0x98958f)
 for(let j=-6;j<=6;j++){
 const z=j*27
 box(0,3.02,z,2.26,6.44,2.12,concrete)
 box(0,5.64,z,5.42,.81,2.4,0xafa99e)
 box(0,6.21,z,8.13,.48,2.42,concrete)
 for(let s of [-1,1]){
 box(s*4.39,10.51,z,.145,5.42,.15,metal)
 box(s*2.98,12.85,z,3.13,.11,.13,metal)
 rod(s*4.39,11.55,z,s*2.63,12.85,z,.06,metal)
 }
 }
 for(let s of [-1,1]){
 let x=2.19*s
 box(x,7.975,0,3.49,.16,L,0x847e76)
 for(let j=-179;j<=179;j+=1.2)box(x,8.1,j,2.48,.11,.24,concrete)
 for(let k of [-1,1])box(x+k*.718,8.23,0,.095,.16,L,metal)
 box(s*5,8.44,0,.21,1.26,L,0xe1ded5)
 box(s*5.09,8.88,0,.086,.146,L,0xdea933)
 box(x,12.54,0,.039,.05,L,metal)
 for(let i=-175;i<179;i+=5)box(s*5.12,8.34,i,.085,1.33,.106,0x8e8e86)
 }
 frame()
}
viaduct()


section='绿化与小品'
function tree(x,z,h=8,type=0){
 trees.push([x,z,h,type])
 const pine=type===2,gink=type===1
 mesh(oct,x,h*.32,z,h*.052,h*.64,h*.052,0x79503a)
 block(x,z,h*.053,h*.053,h*.6)
 shade(x,z,h*.95,h*.95)
 let a0=rand()*6
 if(pine){
 for(let j=0;j<4;j++)mesh(round,x,h*(.38+j*.145),z,h*(.37-.053*j),h*.46,h*(.37-.053*j),[0x376754,0x497e54,0x558e54,0x78a051][j])
 return}
 let palettes=gink?[0xba7925,0xe8a12c,0xffbe32,0xffcf3d,0xffdf57]:pick([[0x306347,0x508843,0x6e9d3b,0x87b348,0x9ac44d],[0x2b5f4c,0x428249,0x559748,0x68a543,0x85bc56],[0x597930,0x899938,0xa8b93e,0xbcca4c,0xd8d849]])
 for(let j=0;j<7;j++){
 let a=a0+j*2.4,r=j<5?.21:.08,Y=h*(.61+j*.047+rand()*.06)
 let X=x+sin(a)*r*h,Z=z+cos(a)*r*h
 mesh(oct,x+(X-x)*.48,Y-h*.14,z+(Z-z)*.48,h*.024,h*.42,h*.024,0x704531,'plain',a,.6)
 mesh(round,X,Y,Z,h*.48,h*.41,h*.45,palettes[j<3?1:2],'plain',a,rand(),rand())
 for(let k=0;k<10;k++){
 let t=a+tau*k/10,u=rand()*.28-.11,size=(.09+rand()*.14)*h
 mesh(ball,X+h*.2*sin(t),Y+u*h,Z+h*.2*cos(t),size,size*.89,size,palettes[u>.085?pick([3,4]):u<-.04?1:2],'plain',a,t,u)
 }
 }
}
function shrub(x,z,r=1){
 mesh(round,x,.5*r,z,1.64*r,r,1.49*r,pick([0x6f963f,0x689233,0x89ab48,0x427638]),'plain',rand()*4)
}
function flowerbed(x,z,w,d){
 lawn(x,z,w,d)
 for(let i=0;i<w*d*.68;i++){
 let X=x+(rand()-.5)*(w-1),Z=z+(rand()-.5)*(d-1)
 shrub(X,Z,.54+rand()*.34)
 for(let k=0;k<3;k++)mesh(ball,X+rand()*.5,.67+rand()*.18,Z+rand()*.5,.2,.16,.2,pick([0xff6243,0xffae51,0xfff4d6,0xff776f]))
 }
 block(x,z,w-.24,d-.24,.85)
}
function lamp(x,z){
 mesh(oct,x,2.23,z,.112,4.46,.112,ink);disc(x,.26,z,.35,.52,.35,ink)
 mesh(new T.CylinderGeometry(.41,.12,.58,12),x,4.65,z,1,1,1,0xffefc8,'lit')
 disc(x,4.99,z,.88,.12,.88,ink);disc(x,5.12,z,.19,.19,.19,ink)
 block(x,z,.33,.33,5)
}
function bench(x,z,a=0){
 frame(x,z,a)
 shade(0,0,4,1.6)
 for(let s of [-1,1]){box(s, .33,0,.09,.66,.7,ink);box(s,.81,-.3,.072,.65,.08,ink)}
 for(let i=0;i<4;i++)box(0,.56,-.26+i*.17,2.65,.09,.147,wood)
 for(let i=0;i<3;i++)box(0,.77+i*.15,-.3,2.65,.128,.071,wood)
 block(0,0,2.65,.74,1.1);frame()
}
mat('jog',paint(256,256,(c,w,h)=>{c.fillStyle='#fce2d8';c.fillRect(0,0,w,h);for(let i=0;i<26473;i++){c.fillStyle=pick(['#4e263b35','#f8eeee88','#5e2d3a27']);c.fillRect(rand()*w,rand()*h,2,2)}}))
const courtLines=[
 [[-17.95,21.67],[-12.74,10.64],[-9.74,2.5],[-4.7,-9.27],[.47,-19.14]],
 [[.47,-19.14],[4.87,-10.1],[9.59,2.5],[13.4,11.66],[17.8,21.44]],
 [[-9.74,2.5],[-.72,2.5],[9.59,2.5]],
 [[.47,-19.14],[.08,-23.19],[0,-25.96]],
 [[-.72,2.5],[0,9.11],[0,22.43],[0,30.9]]
 ]
function courtGarden(){
 section='A字花园'
 // Read as A from the laboratory wing and V from the classroom wing.
 // A cross passage stays level and connects the facing open porticos.
 const shapes=[]
 function plot(poly,fill=0xb3d594,key='lawn',elev=.041,kerb=true){
 const path=new T.Shape(poly.map(([x,z])=>new T.Vector2(x,-z)))
 const g=new T.ShapeGeometry(path)
 mesh(g,0,elev,0,1,1,1,fill,key,0,-pi/2)
 if(key==='lawn')shapes.push(poly)
 if(kerb)poly.forEach(([x,z],i)=>{
 const [u,v]=poly[(i+1)%poly.length],l=hypot(x-u,z-v)
 box((x+u)/2,.059,(z+v)/2,l+.08,.086,.123,0xe2ddcf,'plain',-Math.atan2(v-z,u-x))
 })
 }
 flat(0,2.5,42,45,0xe3e3de,'tile',.033)
 for(let s of [-1,1]){
 const flank=p=>p.map(([x,z])=>[s*x,z])
 plot(flank([[1.68,-18.25],[14.62,-18.25],[15.8,-16.9],[15.8,.18],[10.78,.18]]))
 plot(flank([[12.62,4.89],[16.21,4.89],[16.21,13.2]]))
 plot(flank([[1.62,4.88],[8.38,4.88],[15.2,20.56],[1.62,20.56]]))
 for(let [x,z,h] of [[6.36,-14.58,9.8],[12.38,-14.77,10.33],[12.62,-8.52,9.86],[6.66,10.48,9.51],[5.57,17.15,9.36],[11.32,17.47,9.77]]){
 tree(s*x,z,h,1)
 for(let j=0;j<7;j++)shrub(s*x+.86*sin(j*tau/7),z+.86*cos(j*tau/7),.47+rand()*.28)
 }
 bench(14.31*s,-2.36,0);lamp(s*16.64,-5.63)
 bench(s*6.75,19.21,0);lamp(s*3.01,20.3)
 for(let j=0;j<14;j++){
 let x=4.08+j*.68
 shrub(s*x,-17.71,.565+rand()*.232)
 }
 for(let j=0;j<13;j++)shrub(s*(2.42+.92*j),19.94,.47+rand()*.22)
 const lower=flank([[1.43,-11.46],[6.4,.12],[1.43,.12]])
 plot(lower,0xaece8b)
 }
 for(const [i,line] of courtLines.entries())for(let j=1;j<line.length;j++){
 const [x,z]=line[j-1],[u,v]=line[j],a=Math.atan2(u-x,v-z)
 flat((x+u)/2,(z+v)/2,i>=2?2.86:2.53,hypot(u-x,v-z)+.29,0xe5dccc,'tile',.058+j*.0006,a)
 if(i<2)flat((x+u)/2,(z+v)/2,2.17,hypot(u-x,v-z)+.23,0xa96a59,'jog',.063+j*.0006,a)
 }
 flat(0,2.5,43.09,4.06,0xf1eee4,'tile',.067)
 for(let s of [-1,1])flat(0,2.5+s*1.96,43.14,.094,0x9e9080,'plain',.069)
 // Court doors are raised by just a few small stone treads.
 for(let [at,dir] of [[31,-1],[-26,1]]){
 for(let i=0;i<3;i++)box(0,.038+i*.029,at+dir*(1.13-i*.398),7.96,.072,.4,0xc8c7b9)
 for(let s of [-1,1]){
 brick(s*4.26,.46,at+.694*dir,.41,.903,1.51)
 box(s*4.26,.946,at+.694*dir,.46,.091,1.53,0xc0b9a8)
 for(let j=0;j<4;j++)shrub(s*(4.99+j*.78),at+dir*.639,.83)
 }
 }
 return shapes
}
const gardenPlots=courtGarden()
// Approximate roofed routes, separate from the exposed lane and grandstand.
const coveredRoutes=[
 [[0,-34],[0,-44.6],[-38.61,-44.6],[-38.61,-87.2],[-33,-87.2],[-33,-105.38]],
 [[-42.8,30],[-42.8,9],[-45.92,9],[-45.92,-7],[-42.8,-7],[-42.8,-30]]
]
for(let i=0;i<2;i++){
 section=i?'操场长廊 · 推定':'教学楼至食堂连廊 · 推定'
 let pts=coveredRoutes[i].map(a=>a.slice())
 if(!i){pts[0][1]=-42;pts.at(-1)[1]=-95.5}
 for(let k=1;k<pts.length;k++){
 const [x,z]=pts[k-1],[X,Z]=pts[k],L=hypot(X-x,Z-z),w=i?2.18:k===3?1.94:2.52
 frame((x+X)/2,(z+Z)/2,Math.atan2(X-x,Z-z))
 flat(0,0,w,L+.2,0xeadcc7,'tile',.061+k*.0007)
 box(0,3.248+k*.009,0,w+.32,.176,L+.29,0xe9e1cc)
 for(let s of [-1,1])box(s*(w/2+.13),3.16,0,.119,.283,L+.32,0x855345)
 const n=Math.ceil(L/4.7)
 for(let j=0;j<n;j++){
 let h=(j+.5)*L/n-L/2
 box(0,3.056,h,w+.21,.119,.19,0xc6a883)
 box(0,2.98,h,.62,.053,.152,0xffefd4,'lit')
 if(!i&&k===3)for(let s of [-1,1]){
 box(s*.835,1.55,h,.125,3.1,.211,0xd6c5ac)
 box(s*.835,.366,h,.173,.73,.26,0x914c3a)
 }
 for(let sign of [-1,1])box(sign*(w/2-.26),.066,h,.055,.003,L/n,0xae8970)
 for(let s of [-1,1]){
 let u=s*(w*.5-.092),[a,b]=world(u,h)
 if(!i&&k===5||!i&&k===3||i&&k===3&&s===1||!i&&b< -83&&b> -90||!i&&b> -48&&a> -9||i&&abs(b-2.5)<3.6)continue
 box(u,1.55,h,.146,3.1,.146,ivory);brick(u,.36,h,.22,.72,.22);block(u,h,.22,.22,3.1)
 }
 }
 frame()
 }
}



section='中庭'
// Hand-built asymmetrical outline for the commemorative granite in photo 687.
{
 const outline=[[0,0],[-2.4,0],[-2.61,.26],[-2.56,.93],[-2.47,1.17],[-1.86,1.37],[-1.49,1.61],[-.35,1.72],[.9,1.64],[2.1,1.48],[2.37,1.26],[2.53,.63],[2.62,.32],[2.47,0]]
 const geometry=new T.ExtrudeGeometry(new T.Shape(outline.map(a=>new T.Vector2(...a))),{depth:.77,bevelSize:.066,bevelThickness:.055,bevelSegments:2})
 mesh(geometry,10.62,.115,7.93,1,1,1,0xbdb09e,'plain',pi/2)
 box(11,.091,7.93,1.32,.147,5.63,0x837670)
 label('立达学园原址',11.479,.911,7.93,4.18,.643,'#972a21','',pi/2)
 block(11,7.93,1.03,5.4,1.86)
}
section='绿化与小品'

// Local axes: the Zide facade faces +z. The lane passes outside both garden landmarks.
const laneNodes=[[-10,75.1],[-5,75.86],[3,76.51],[11,77.48],[19,78.2],[29,78.6],[37,77.7],[42,75.5],[45,71.3],[47.2,63],[48,51],[48,36],[48,15],[48,-7],[48,-23],[47.6,-35],[46.4,-40.8],[43.7,-44.7],[39.5,-46.2],[28,-46.6],[14,-46.6],[7,-47.2],[4,-50],[3,-56],[3,-71],[1.7,-79],[0,-83.8],[-6,-86.1],[-19,-86.2],[-29,-87],[-32.7,-90],[-33,-95.3]]

const laneTrace=[],gardenPaths=[]
function walkway(nodes,w,accent=0x9d6459,kind='garden',level=.05){
 if(kind==='garden'&&level===.05)level+=gardenPaths.length*.0021
 const curve=new T.CatmullRomCurve3(nodes.map(([x,z])=>V(x,0,z)))
 const pts=curve.getSpacedPoints(Math.ceil(curve.getLength()/.92)),normals=pts.map((v,i)=>{
 let tangent=pts[min(i+1,pts.length-1)].clone().sub(pts[max(0,i-1)]).normalize()
 return V(-tangent.z,0,tangent.x)
 })
 if(kind==='lane')laneTrace.push(...pts.map(v=>[v.x,v.z]))
 gardenPaths.push({w,kind,coords:pts.map(v=>[v.x,v.z])})
 function strip(l,r,y,col,key='plain'){
 const p=[],idx=[],uv=[]
 for(let i=0;i<pts.length;i++){
 for(let u of [l,r]){
 let v=pts[i].clone().addScaledVector(normals[i],u)
 p.push(v.x,y,v.z);uv.push(u/w,i/5)
 }
 const j=i*2
 if(i)idx.push(j-2,j-1,j,j-1,j+1,j)
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 mesh(g,0,0,0,1,1,1,col,key)
 }
 strip(-w/2,w/2,level,accent,kind==='lane'?'pathStone':kind==='jog'?'jog':'tile')
 if(kind!=='gate')for(let f of [-1,1])strip(f*w/2-.055,f*w/2+.055,level+.0008,0xe8d9b8)
}
mat('pathStone',paint(512,512,(c,w,h)=>{
 c.fillStyle='#e0d6cc';c.fillRect(0,0,w,h)
 for(let j=0;j<8;j++)for(let i=0;i<5;i++){
 c.fillStyle=pick(['#f5f1ed','#f3eee4','#e9e5df','#efebe5']);c.fillRect(i*w/5,j*64,101.5,63)
 }
 for(let i=0;i<20000;i++){c.fillStyle=pick(['#615e5518','#fff8e440']);c.fillRect(rand()*512,rand()*512,rand()*3,rand()*4)}
}))
// Fountain arcs follow projectile paths. Fine spray and surface highlights move with time.
const sprayData=[]
const jetMat=new T.MeshLambertMaterial({color:0xcceefd,transparent:true,opacity:.83,emissive:0x446478,depthWrite:false})
const spray=new T.InstancedMesh(ball,jetMat,12*16+144)
spray.frustumCulled=false;scene.add(spray)
function gardenFountain(){
 const [cx,cz]=gardenPos.pool
 section='林间喷泉';frame(cx,cz)
 const basalt=0x625e59,granite=0xc9bba9
 mat('poolWater',paint(512,512,(c,w,h)=>{
 let grad=c.createRadialGradient(256,256,0,256,256,276);grad.addColorStop(0,'#86c6ca');grad.addColorStop(.76,'#59a7ae');grad.addColorStop(1,'#2f707e')
 c.fillStyle=grad;c.fillRect(0,0,w,h)
 for(let i=0;i<490;i++){
 let r=rand()*260,t=rand()*tau
 c.lineWidth=.7+rand()*1.45;c.strokeStyle=i%2?'#deffff66':'#40a8cb77';c.beginPath();c.arc(256,256,r,t,t+.1*rand());c.stroke()
 }
 }),{emissive:0x0b232e})
 mat('stream',null,{emissive:0x548396,transparent:true,opacity:.79,depthWrite:false})
 disc(0,.042,0,13.4,.04,13.4,0xb5ad9e)
 disc(0,.064,0,12.98,.035,12.98,0xe3d8c4)
 for(let i=0;i<36;i++)box(sin(i*pi/18)*5.48,.084,cos(i*pi/18)*5.48,.025,.009,2.12,0xb3a593,'plain',i*pi/18)
 disc(0,.21,0,8.9,.36,8.9,basalt)
 disc(0,.42,0,9.02,.12,9.02,granite)
 mesh(new T.CircleGeometry(4.17,96),0,.493,0,1,1,1,white,'poolWater',0,-pi/2)
 ribbon(0,0,4.34,.505,.115,0,tau,0xded5c9,.37,'plain',64)
 for(let j=-8;j<=8;j++)block(0,j*.5,2*Math.sqrt(4.42**2-(j*.5)**2),.51,.56)
 for(let q=0;q<48;q++){
 const a=q*tau/48
 box(sin(a)*4.34,.568,cos(a)*4.34,.019,.006,.351,0xb0a294,'plain',a)
 if(q%4===0){
 const x=3.91*sin(a),z=3.91*cos(a)
 disc(x,.509,z,.196,.027,.196,0x66777a)
 mesh(cyl,x,.528,z,.125,.018,.125,0xc9f7fe,'lit')
 }
 }
 for(let i=0;i<5;i++)ribbon(0,0,4.462,.146+.061*i,.021,0,tau,0x958d7d,.031,'plain',64)
 for(let a of [0,.84,1.68,2.52,3.36,4.2,5.04,5.88]){
 const r=5.81
 box(r*sin(a),.086,r*cos(a),.256,.014,.256,0x817667,'plain',a+pi*.25)
 box(r*sin(a),.094,r*cos(a),.174,.009,.174,0xe1d0ac,'plain',a+pi*.25)
 }
 disc(0,.588,0,1.62,.21,1.62,0x5f7473)
 disc(0,.77,0,1.23,.22,1.23,0x868784)
 disc(0,.936,0,.77,.19,.77,0x967a50)
 for(let i=0;i<12;i++){
 let a=i*tau/12,hh=i%2?1.12:1.55
 let path=[]
 for(let j=0;j<=18;j++){
 const u=j/18,r=3.44-2.46*u
 path.push(V(sin(a)*r,.61-.12*u+4*hh*u*(1-u),cos(a)*r))
 }
 mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path),20,.033,6,false),0,0,0,1,1,1,0xd3f6ff,'stream')
 disc(sin(a)*3.44,.53,cos(a)*3.44,.15,.16,.15,0x99744a)
 for(let j=0;j<16;j++)sprayData.push({a,h:hh,t:j/16,v:.87,jitter:rand()*.11})
 }
 for(let i=0;i<144;i++){
 let a=i*2.399
 sprayData.push({a,t:rand(),h:1.7+rand()*1.36,v:.58+rand()*.16,jitter:.13+rand()*.82,core:true})
 }
 for(let j=0;j<7;j++){
 const a=tau*j/7
 mesh(new T.CylinderGeometry(.028,.08,1.86,7),sin(a)*.136,1.77,cos(a)*.136,1,1,1,0xdeffff,'stream',a,.078)
 }
 frame()
}
function fountainTick(t){
 const [cx,cz]=gardenPos.pool
 spray.visible=!bird&&hypot(pos.x-cx,pos.z-cz)<85
 if(!spray.visible)return
 sprayData.forEach((b,i)=>{
 let u=(t*b.v+b.t)%1,g=4*u*(1-u),r=b.core?.08+b.jitter*u:3.44-u*2.46+b.jitter*u,
 y=b.core?.94-.41*u+(b.h+.125*sin(t*2.4))*g:.61-.12*u+b.h*g+b.jitter*.51*u
 r*=gardenScale;y=gardenY(y,gardenScale);let size=(.021+b.jitter*.046)*gardenScale
 M.compose(P.set(cx+r*sin(b.a),y,cz+r*cos(b.a)),Q.identity(),S.set(size,size*(1+abs(u-.5)*5),size))
 spray.setMatrixAt(i,M)
 })
 spray.instanceMatrix.needsUpdate=true
}
// Daylight ripples move outwards from the jet impacts. No texture files are needed.
const ringMat=new T.MeshBasicMaterial({color:0xdaffff,transparent:true,opacity:.51,depthWrite:false,side:T.DoubleSide})
const ripples=new T.InstancedMesh(new T.RingGeometry(.942,1,48),ringMat,27)
ripples.frustumCulled=false;scene.add(ripples)
function impactRings(t){
 ripples.visible=spray.visible
 if(!ripples.visible)return
 for(let i=0;i<27;i++){
 const angle=tau*Math.floor(i/2)/12,burst=i>23
 let k=(t*(burst?.45:.94)+i*(burst?.33333:.564)+.036*cos(angle*5))%1
 let r=burst?.78+k*2.74:.107+k*.27,X=burst?0:1.003*sin(angle),Z=burst?0:1.003*cos(angle)
 M.compose(P.set(gardenPos.pool[0]+X*gardenScale,gardenY(.505+(i%3)*.002,gardenScale),gardenPos.pool[1]+Z*gardenScale),Q.setFromEuler(E.set(-pi/2,0,angle)),S.set(r*gardenScale,r*gardenScale,1));ripples.setMatrixAt(i,M)
 }
 ripples.instanceMatrix.needsUpdate=true
}
function finishedLevel(x,z){
 if(abs(z-79.6)<15.15&&abs(x+153.1)<8.8)return .07+(abs(z-79.6)<1.64?clamp((-144.3-x)/1.224,0,1)*.9:.9)
 if(abs(x-libX)<10.68&&abs(z-libZ)<18.2)return libraryLevel(x,z)
 if(abs(x-sportX)<20.5&&abs(z-sportZ)<17&&walkBase>5&&walkBase<5.4&&!inStair(pos.x,pos.z))return 5.21
 if(inStair(x,z))return .07+stairSurface(z)
 if(abs(x-sportX)<20.5&&abs(z-sportZ)<17&&walkBase>8.48)return topFloor+.07
 const h=hypot(x-gardenPos.pavilion[0],z-gardenPos.pavilion[1])
 if(h<4.36*gardenScale)return .07+.126*roofScale*clamp((4.38-h/gardenScale)/1.05,0,1)
 if(abs(x)<4.06){const d=min(abs(z-31),abs(z+26))
 if(d<1.42)return .07+.058*clamp(1-d/1.38,0,1)}
 if(abs(z-2.5)<4.46&&x< -17.32&&x> -19.78)return .07+.09*clamp(1-abs(x+18.61)/1.1,0,1)
 return .07
}

function shadePavilion(){
 section='林间凉亭'
 const [x,z]=gardenPos.pavilion
 frame(x,z)
 const cedar=0x804933,trim=0x522f21,tiles=0x405959
 disc(0,.057,0,8.7,.054,8.7,0xb7a798)
 mesh(oct,0,.101,0,7.86,.092,7.86,0xe9dcc5,'plain',pi/8)
 mesh(oct,0,.158,0,7.49,.064,7.49,0xd9c4a1,'plain',pi/8)
 const ring=(a,r,y)=>[r*sin(a),y,r*cos(a)]
 for(let j=0;j<8;j++){
 let a=(j+.5)*pi/4,X=sin(a)*3.17,Z=cos(a)*3.17
 mesh(oct,X,.32,Z,.58,.57,.58,0x928776)
 disc(X,1.95,Z,.28,3.14,.28,cedar);block(X,Z,.49,.49,3.64)
 for(let y of [.65,3.08,3.29])disc(X,y,Z,.36,.092,.36,0xba8c52)
 for(let k of [-1,1])rod(...ring(a,3.17,2.63),...ring(a+k*.28,2.99,3.46),.143,cedar)
 rod(...ring(a,3.18,3.42),...ring(a+pi/4,3.18,3.42),.28,trim)
 if(j%2===0){
 const mid=a+pi/8
 let X=sin(mid)*2.78,Z=cos(mid)*2.78
 box(X,.62,Z,2.31,.11,.53,cedar,'plain',mid)
 for(let y of [.89,1.23])box(sin(mid)*3,y,cos(mid)*3,2.17,.09,.099,trim,'plain',mid)
 for(let q=-4;q<=4;q++)box(sin(mid)*3+cos(mid)*q*.227,.953,cos(mid)*3-sin(mid)*q*.227,.046,.59,.047,cedar,'plain',mid)
 block(X,Z,1.68,1.68,1.31)
 }
 }
 for(let [top,bottom,y,h,c] of [[4.15,4.26,3.52,.15,trim],[3.3,4.26,3.79,.41,tiles],[2.08,3.31,4.34,.72,0x485f61],[.34,2.1,5.14,.91,tiles]]){
 mesh(new T.CylinderGeometry(top,bottom,h,8),0,y,0,1,1,1,c,'plain',pi/8)
 }
 for(let j=0;j<8;j++){
 let a=(j+.5)*pi/4
 for(let k=1;k<11;k++){
 const p=k/11,b=a+pi/4,X=sin(a)*(1-p)+sin(b)*p,Z=cos(a)*(1-p)+cos(b)*p
 rod(X*4.25,3.64,Z*4.25,X*3.31,4.026,Z*3.31,.043,0x577171)
 rod(X*3.31,4.026,Z*3.31,X*2.08,4.73,Z*2.08,.041,0x577171)
 rod(X*2.08,4.73,Z*2.08,X*.34,5.63,Z*.34,.036,0x577171)
 }
 rod(...ring(a,.24,5.61),...ring(a,3.34,4.02),.126,0x77817a)
 rod(...ring(a,3.34,4.02),...ring(a,4.4,3.74),.155,0x77817a)
 }
 mesh(round,0,5.7,0,.43,.48,.43,0x8d7951)
 disc(0,3.338,0,.56,.092,.56,trim);disc(0,2.918,0,.52,.085,.52,trim)
 mesh(oct,0,3.124,0,.48,.35,.48,0xffe5af,'lit',pi/8)
 for(let i=0;i<8;i++){let a=(i+.5)*pi/4;disc(sin(a)*.246,3.121,cos(a)*.246,.022,.41,.022,trim)}
 for(let j=0;j<8;j++){
 let a=(j+.5)*pi/4
 rod(0,3.43,0,3.37*sin(a),3.43,3.37*cos(a),.135,cedar)
 }
 block(0,0,6.41,6.41,5.8,3.34)
 frame()
}
function laneGate(){
 section='小道旁大门';const [x,z]=gardenPos.gate
 frame(x,z,-pi/2)
 for(let s of [-1,1]){
 brick(5.8*s,1.81,0,1.26,3.62,1.33)
 box(5.8*s,.36,0,1.43,.72,1.49,0x928777)
 box(5.8*s,3.64,0,1.5,.21,1.54,ivory)
 box(5.8*s,3.82,0,1.28,.135,1.34,0x66574c)
 block(5.8*s,0,1.46,1.53,3.83)
 // Open leaves on either side of the drive.
 for(let k=0;k<=24;k++){
 let h=2.28+.4*cos(k*pi/24)
 box(5.01*s,h/2+.12,.19*k,.062,h,.056,ink)
 }
 for(let y of [.27,.57,1.94])box(5.01*s,y,2.29,.1,.102,4.75,ink)
 box(5.01*s,1.19,4.65,.15,2.42,.15,ink)
 block(5.01*s,2.28,.17,4.76,2.61)
 }
 brick(9.2,1.74,-.44,5.21,3.49,4.65);block(9.2,-.44,5.21,4.65)
 box(9.2,3.59,-.44,5.92,.22,5.24,ivory)
 box(9.2,1.99,1.92,4.31,1.69,.11,white,'windows')
 box(6.55,2,-.49,.12,1.69,3.81,white,'windows')
 box(-9,1.12,0,5.26,2.27,.72,0xffffff,'brick')
 block(-9,0,5.22,.73,2.34);box(-9,2.33,0,5.41,.12,.81,ivory)
 pot(-6.81,1.17,1.26);pot(6.14,2.7,1.11)
 frame()
 flat(57,-36,15,9.6,0xbab8b1,'tile',.048)
 for(let t of [-1,1])flat(56,-36+t*4.76,15,.18,ivory,'plain',.053)
}
function laneSign(x,z,a,txt){
 frame(x,z,a)
 box(0,1.12,0,.11,2.24,.11,ink);block(0,0,.17,.17,2.46)
 box(0,2.18,0,2.84,.617,.129,0x29534e)
 box(0,2.503,0,2.92,.052,.19,0xf9e1ac)
 label(txt,0,2.18,.076,2.56,.46,'#fffbed')
 frame()
}
function garden(){
 section='林间花园'
 // The two circles are keyed to the annotated aerial. Their exact forms are provisional.
 flat(21.8,65.5,62.5,35.4,0xbbda92,'lawn',.036)
 flat(20.5,64.3,60.24,32,0xb6d590,'lawn',.039)
 beds.push([21.8,65.5,62.5,35.4])
 // Red surfacing and white margins are visible beside the laboratory wing in photo 134.
 walkway([[-11,55.7],[-7.2,55.27],[-2.1,53.15],[5,51.35],[14,50.46],[17.78,50.62],[20.41,51.66],[21.89,52.65],[22.94,53.53],[25.79,55.7],[31.5,56.9],[37,56.1],[43,55],[48,55.42]],2.38,0xad524a,'jog',.052)
 walkway([[-10,63.5],[-3.4,63.5],[2,63.5],[7,62.9],[12,60.4],[15.45,59.3],[18.2,59.3]],2.49,0xf2ebdc)
 walkway([[-3.4,54.2],[-3.4,63.5],[-3.4,71.47],[-4.5,76.1]],2.52,0xe3dbcd)
 walkway([[17.7,78.1],[18.14,72.45],[18.2,62.82],[18.2,59.3],[18.2,50.8]],2.63,0xeee6d6)
 walkway([[18.2,59.3],[24.2,59.3],[29.98,59.36],[34,61.6],[41,62.2],[47.05,61.7]],2.49,0xe2d8d1)
 walkway([[3.67,51.3],[6.5,54.5],[11.2,57.5],[13.37,58.53],[15.31,59.3]],1.92,0xe8d8c5)
 // Continuous stone verge around the pavilion. Keep the two axial entries open.
 disc(18.2,.045,59.3,8.92,.031,8.92,0xd9cdb9)
 disc(18.2,.05,59.3,8.62,.029,8.62,0xf1e5ce)
 gardenFountain();shadePavilion()
 section='食堂小道'
 flat(50,-3,17,96,white,'lawn',.032)
 flat(29,-50,51,11,white,'lawn',.031)
 flat(-19,-86.8,43,14,white,'lawn',.03)
 // Open paved apron across the arcade. Both verges stop at the crossing.
 flat(46.63,2.5,13.32,15.67,0xf3ede5,'tile',.052)
 flat(55.6,2.5,5.91,4.4,0xe5dfd2,'tile',.05)
 beds.push([49.6,-25.14,17.6,39.56],[49.6,27.9,17.6,35.08])
 walkway(laneNodes,3.74,0xb9b0a2,'lane',.068)
 walkway([[48,-35],[54,-35.8],[60,-36]],8.82,0xc4bfaf,'gate',.061)
 walkway([[36,-46.6],[14,-46.6],[6,-46.8],[-5.1,-46.46],[-8.61,-50],[-8.61,-65.78]],2.7,0xf0e4cf,'garden',.057)
 flat(-5.94,-65.78,19.82,3.36,0xe2dacf,'tile',.057)

 laneGate()
 laneSign(51.1,-24,-.38,'枕肱轩  ↑')
 laneSign(49.7,-43,-.43,'←  枕肱轩')
 laneSign(6.5,-43.72,1.8,'枕肱轩  ↗')
 laneSign(4.12,-86.45,-.28,'←  学生食堂')
 laneSign(43.6,51.48,-1.49,'枕肱轩  →')
 laneSign(3.24,73.47,-1.32,'枕肱轩  ↑')
 // Low flowering edges at the glades, with clear approaches to each entrance.
 section='绿化与小品'
 function group(x,z,r,count,style=0){
 for(let j=0;j<count;j++){
 const a=2.39*j,rad=r*Math.sqrt((j+.5)/count),X=x+rad*sin(a),Z=z+rad*cos(a)
 const h=(.36+.43*rand())*(style===2?1.43:1)
 mesh(round,X,.39*h,Z,h*1.64,h,.98*h,pick(style===1?[0x823a3e,0x803849,0x9a5343]:[0x446536,0x639539,0x4e843e,0x5c8c3a]),'plain',a)
 if(style!==2&&j%2===0){
 for(let i=0;i<4;i++){
 let l=r*.032+.081+rand()*.03
 mesh(ball,X+rand()*.36-.18,.85*h+.036,Z+rand()*.25-.13,l,.12,l,pick([0xe56f5f,0xf8b3ad,0xfdf8dc,0xffb848]))
 }
 }
 }
 if(r>1)block(x,z,r*1.4,r*1.42,style===2?1.19:.79)
 }
 for(const [x,z,r,n,t] of [[-8.93,60.49,.78,10,2],[-8.1,70.61,1.49,17,1],[1.72,70,1.64,15],[6.7,68.1,1.02,14,1],[11.6,69.8,1.97,18],[12,74.4,1.2,9,2],[23.8,69,1.69,26,1],[25.7,65.5,1.3,16],[29.8,66.2,1.56,19],[31.4,71.3,2.33,29,2],[36,65.7,1.98,23],[37.77,70.35,1.61,16,1],[41,66,1.61,14,2],[41.9,59.1,.93,9],[26.84,75.27,1.36,14,1],[4.4,73.35,1.11,11,2],[-1,49.2,.88,8],[19,48.4,.71,7]])group(x,z,r,n,t)
 for(let [x,z] of [[-6.21,73.6],[6.4,68.95],[24.12,70.65],[39.03,59.32]])tree(x,z,6.35)
 for(let [x,z] of [[-10.1,50.96],[2.04,66.35],[15.76,68.37],[27.11,53.35],[42,72.57],[44.6,41.4],[43.62,11.7],[44.6,-16],[43.6,-38],[30,-50],[6.7,-58],[-1,-73],[-8.4,-82.8],[-11.64,-70.64]])lamp(x,z)
 bench(7.1,65.67,pi);bench(23.1,66.76,pi);bench(35,59.2,0)
 for(let z of [46,36,26,16,-8,-20,-28]){
 tree(44.2,z,7.91,1);tree(53.83,z+1,8.1,1)
 if(z!==-28)bench(53.2,z-2.37,-pi/2)
 group(44.2,z,1.05,9,2);group(54.14,z+1.32,1.32,13,z>0?0:1)
 }
 for(let x=-25;x<=-7;x+=6){if(x>-15)tree(x,-82.5,6.69,2);tree(x,-90.5,7.64,1)}
 for(let z of [-53.42,-59.31,-73.92,-80.02]){tree(-4.494,z,7.4);shrub(-4.284,z+1.07,1)}
 for(let z of [-48,14,42,73])tree(57.8,z,7.4)
 for(let z of [2,25])group(57.7,z,1.41,17,2)
 section='场地边界'
 fence(60,32.16,113.68,pi/2);fence(60,-51.5,9,pi/2)
 flat(60.85,-29,1.7,236,0xecdfcc,'tile',.012);flat(66,-29,8.8,236,0x777d7d,'plain',.017)
 for(let z=-144;z<88;z+=7)flat(66,z, .13,3,ivory,'plain',.031)
}
garden()

flowerbed(-41,70,5.35,7.88);tree(-40,68,10);tree(-41,72,9,1)
for(let x of [-35]){flowerbed(x,51,5,2);tree(x,51,6,2);lamp(x,52.9)}
for(let x of [-46,-50]){tree(x,84,8.7);shrub(x,84)}
for(let z=-124;z<38;z+=6.5)tree(edgeX(z)+2.9,z,9+rand()*4,2)
for(let x=-135;x<57;x+=8){if(x< -123||x> -61&&x< -10)tree(x,-145,8+rand()*4,2);if(x<-53&&x>-123)tree(x,86,7+rand()*2)}
for(let z of [-18,18])lamp(-46.45,z)

for(let x of [-79,-53])tree(x,82,8)
for(let z of [54,75]){lamp(-41,z);bench(-43,z)}
// Fallen ginkgo leaves
const leafGeo=new T.CircleGeometry(.5,6,0,4.2)
for(let [x,z,h,t] of trees)if(t===1||z>50&&z<83){
 for(let j=0;j<39;j++){
 let a=rand()*tau,r=rand()*h*.82
 mesh(leafGeo,x+sin(a)*r,.059,z+cos(a)*r,.06+rand()*.11,.08+rand()*.1,1,pick([0xd48b2e,0xffc13c,0xc37021,0xffdd52]),'plain',rand()*6,-pi/2)
 }
}
// Campus edge and distant neighborhood
outside=true
flat(-30,-10,1900,1900,0x9ea996,'plain',-.15)
// Carriageway curves away from the entrance toward the viaduct.
for(let x=-271;x<245;x+=2){
 const a=clamp((-x-43)/135,0,1),z=103+20*a*a+max(0,-x-178)*.296
 const angle=Math.atan(a*.296)
 flat(x,z,2.32,11.5,0x66757e,'plain',.006,angle)
 if(x%6===-3||x%6===3)flat(x,z,3,.17,ivory,'plain',.029,angle)
}
for(let i=-6;i<=6;i++)flat(portal-5+i*.6,103,.32,11.5,white,'plain',.032)
flat(66,96,8.8,16,0x777d7d,'plain',.017)
flat(66,-29,8.8,123,0x777d7d,'plain',.018)
flat(39,-60.4,55,5.3,0x72787c,'plain',.051)
for(let i=-1;i<=1;i+=2)for(let j=-210;j<220;j+=23){
 let x=i===1?84:-219,z=j
 for(let [a,b] of [[x,z],[j,i===1?123:-162]]){
 if(Math.abs(a-railX(b))<17||b===123&&a< -73&&a> -204)continue;let h=13+rand()*15
 box(a,h/2,b,18,h,14,pick([0xd0b8a2,0xcdc5ad,0xf5e5cd]))
 box(a,h,b,19,1.1,15,0x736563)
 for(let f of [-1,1])for(let k=0;k<h-3;k+=3){
 box(a,k+2,b+f*7.04,15,1.55,.1,0xdde8ee,'windows')
 box(a+f*9.04,k+2,b,.1,1.42,10,0xc7d7dd,'windows')
 }
 }
}
// Model the portion of the neighborhood previously occupied by speculative trees.
flat(35,-103,89.8,93.9,0xb5b4a7,'plain',.028)
flat(34,-74,52,36,0xc4bdb2,'plain',.043)
flat(33,-60.4,49,5.3,0x72787c,'plain',.048)
for(let z of [-74,-101,-126]){
 let x=z===-74?34:27,h=15.8,w=z===-74?45:58
 box(x,h/2,z,w,h,12,0xd6c2ae)
 for(let k of [-1,1]){
 box(x,h+1.05,z+k*3.13,w+.8,.36,6.9,0x82493b,'plain',0,k*.318)
 for(let j=0;j<5;j++)for(let i=-w/2+2.3;i<w/2-1;i+=3.63)
 box(x+i,1.8+j*3.06,z+k*6.08,2.01,1.42,.15,0x7795a2,'windows')
 }
 for(let j=-1;j<=1;j++)box(x+j*w*.29,h+.29,z,3.26,4.2,12.31,0xb79381)
}
 for(let i=0;i<120;i++){
 let a=tau*i/120,r=245+rand()*84,h=15+rand()*37
 box(sin(a)*r,h/2,cos(a)*r,18+rand()*18,h,20,pick([0xb9c9ce,0xc4c6c8,0x93a7b5]))
}
for(let i=0;i<18;i++){
 let a=rand()*tau,y=80+rand()*76
 for(let j=0;j<9;j++)mesh(round,310*sin(a)+rand()*54,y+rand()*9,310*cos(a)+rand()*27,25+rand()*38,9+rand()*20,22+rand()*29,0xffffff)
}
outside=false
 section='场边绿化'
 for(let z=-113;z<28;z+=7.4)tree(edgeX(z)+7.4,z,8+rand()*3,2)
 for(let i=0;i<60;i++){
 let z=-147+178*(i+.5)/60,x=edgeX(z),w=166+x
 flat(-166+w/2,z,w,3.04,0x969d8b,'plain',.031)
 }
 section='自得楼';frame(portal,39)
 for(let i of [-1,1])pot(5.97,3.13+i*.796,.87)
 frame()
 for(let id of Object.keys(batches))flush(id)
outside=false


// Articulated player
const player=new T.Group(),body=new T.Group(),legs=[],arms=[]
scene.add(player);player.add(body)
function part(parent,x,y,z,w,h,d,color,r=.03,ell=false){
 let g=ell?new T.SphereGeometry(.5,16,12):new RoundedBoxGeometry(w,h,d,2,r)
 let m=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.79}));if(ell)m.scale.set(w,h,d)
 m.position.set(x,y,z);parent.add(m);return m
}
function joint(parent,x,y,z){let o=new T.Group();parent.add(o);o.position.set(x,y,z);return o}
const navy=0x1c355c,blue=0x265593,skin=0xffc799,hair=0x292032,yellow=0xffac23
const bag=joint(body,0,0,0),suits=[[],[],[]]
const cream=0xeedabe,midnight=0x292b4b,slate=0x898a93,lime=0xb9de60,coat=0x22385b
function layer(i,parent){const g=joint(parent,0,0,0);suits[i].push(g);return g}
const badge=paint(160,192,c=>{
 function outline(col,r){
 c.save();c.translate(80,96);c.scale(r,r);c.fillStyle=col
 c.beginPath();c.moveTo(-76,-62);c.lineTo(0,-95);c.lineTo(76,-62);c.lineTo(66,49);c.quadraticCurveTo(64,68,0,94);c.quadraticCurveTo(-63,70,-66,49);c.closePath();c.fill();c.restore()
 }
 outline('#e6b55a',1);outline('#171d35',.91);outline('#bc2639',.74)
 c.fillStyle='#182445';c.fillRect(22,68,116,58);c.fillStyle='#fff0a6';c.font='bold 43px KaiTi';c.textAlign='center';c.fillText('复兴',80,111);c.fillRect(53,46,54,6);c.fillRect(57,134,46,6)
})
const badgeMat=new T.MeshBasicMaterial({map:badge,alphaTest:.4})
function bib(g){
 const patch=new T.Mesh(plane,badgeMat);patch.position.set(-.146,1.155,-.196);patch.rotation.y=pi;patch.scale.set(.106,.128,1);g.add(patch)
}
part(body,0,1.32,0,.24,.18,.223,skin)
for(let i=0;i<3;i++){
 let g=layer(i,body),color=[cream,midnight,coat][i],trim=[midnight,midnight,coat][i]
 part(g,0,.995,0,.552,.613,.382,color,.102)
 if(!i){
 const panel=part(g,0,.805,0,.559,.22,.392,midnight,.042)
 const v=panel.geometry.attributes.position
 for(let j=0;j<v.count;j++){
 let x=v.getX(j),y=v.getY(j)
 v.setY(j,y+.055*Math.max(0,(y+.11)/.22))
 }
 panel.geometry.computeVertexNormals()
 for(let s of [-1,1]){
 let geo=new T.PlaneGeometry(.526,.131,2,1),v=geo.attributes.position
 for(let j=0;j<3;j++)v.setY(j,j===1?-.028:.073)
 const triangle=new T.Mesh(geo,new T.MeshStandardMaterial({color:midnight,side:T.DoubleSide}))
 triangle.position.set(0,.988,s*.197);g.add(triangle)
 }
 }
 part(g,0,.714,0,.539,.064,.372,trim,.029)
 part(g,0,1.298,0,.396,.115,.367,color,.043)
 part(g,0,1.004,-.204,.02,.562,.014,i===0?0xa4917b:0x141e31)
 bib(g)
 if(i===1){
 for(let y of [.743,.713])part(g,0,y,0,.542,.012,.376,white,.006)
 for(let y of [1.287,1.322])part(g,0,y,0,.401,.013,.371,white,.006)
 for(let y=.762;y<1.3;y+=.106)part(g,0,y,-.206,.029,.029,.016,ivory,.009,true)
 }else{
 part(g,0,1.236,.194,.46,.235,.186,color,.089)
 part(g,0,1.284,.239,.442,.096,.125,i?0x344766:0xd6bb98,.04)
 part(g,0,1.242,-.22,.029,.068,.016,0x958984)
 }
 for(let s of [-1,1]){
 part(g,s*.177,.856,-.189,.015,.143,.012,i===1?0x8994a9:0x151f36).rotation.z=s*.55
 if(i===2){
 part(g,s*.242,1.086,.143,.022,.334,.021,lime).rotation.z=-s*.14
 part(g,s*.236,1.086,-.15,.024,.334,.019,lime).rotation.z=-s*.14
 }
 }
 if(i===2){
 part(g,.067,1.171,-.2,.018,.215,.018,lime)
 part(g,.02,1.041,-.201,.121,.019,.019,lime).rotation.z=.45
 }
}
const headRef=part(body,0,1.61,0,.646,.605,.58,skin,.24)
part(body,0,1.853,.053,.71,.39,.655,hair,.203)
part(body,0,1.659,.194,.69,.515,.405,hair,.17)
for(let s of [-1,1]){
 part(body,s*.327,1.578,0,.096,.177,.127,skin,.045)
 part(body,s*.141,1.62,-.292,.061,.087,.03,hair)
 part(body,s*.149,1.64,-.31,.02,.027,.012,white)
 part(body,s*.193,1.542,-.276,.087,.034,.017,0xee9876)
 let leg=joint(body,s*.13,.74,0),knee=joint(leg,0,-.323,0)
 for(let i=0;i<3;i++){
 const a=layer(i,leg),b=layer(i,knee),color=i?0x797b86:midnight
 part(a,0,-.15,0,.235,.401,.259,color,.063)
 part(b,0,-.141,0,.225,.331,.234,color,.045)
 part(b,0,-.256,0,.228,.048,.241,color,.02)
 }
 part(knee,0,-.311,-.038,.217,.142,.331,white,.055)
 part(knee,0,-.302,.109,.183,.061,.05,blue)
 part(knee,0,-.382,-.039,.223,.051,.34,0xc7c5ba)
 legs.push([leg,knee])
 let arm=joint(body,s*.313,1.217,0);arms.push(arm)
 for(let i=0;i<3;i++){
 const g=layer(i,arm),color=[cream,slate,coat][i]
 part(g,0,-.123,0,.202,.413,.25,color,.093)
 part(g,0,-.338,-.012,.195,.292,.229,color,.065).rotation.x=.107
 part(g,0,-.485,-.033,.164,.074,.197,i===1?midnight:color,.03)
 if(i===1)for(let y of [-.464,-.495])part(g,0,y,-.033,.168,.012,.2,white,.004)
 if(i===2)part(g,s*.098,-.127,0,.016,.229,.025,lime)
 }
 part(arm,0,-.57,-.054,.15,.158,.174,skin,.07)
 part(bag,s*.19,1.025,.021,.069,.55,.448,0x473031,.034)
}
part(body,0,1.496,-.291,.068,.015,.015,0x954b43)
for(let i=0;i<19;i++){
 let t=i*tau/19
 const tuft=part(body,.271*sin(t),1.813+.024*sin(i*4)-.031*cos(t),.278*cos(t),.185,.268,.178,hair,.06,true)
 tuft.rotation.z=.38*sin(t)+.4;tuft.rotation.x=-.38*cos(t)
}
part(body,-.047,2.017,.03,.24,.09,.123,hair,.03,true).rotation.z=-.58
part(bag,0,1.024,.265,.496,.57,.247,0x6b4121,.089)
part(bag,0,1.069,.29,.466,.528,.243,yellow,.096)
part(bag,0,.948,.407,.388,.208,.116,0xf79218,.047)
part(bag,0,.998,.472,.355,.024,.011,0x613c2a)
part(bag,.11,.963,.488,.036,.068,.014,ivory)
part(bag,0,1.195,.416,.173,.096,.024,ivory)
part(bag,0,1.192,.433,.117,.036,.009,navy)
const contact=new T.Mesh(plane,new T.MeshBasicMaterial({map:mats.ao.map,transparent:true,opacity:.83,depthWrite:false}))
contact.rotation.x=-pi/2;contact.scale.set(1.5,1.02,1);scene.add(contact)
const shadowPairs=[]
const shadowMat=new T.MeshBasicMaterial({color:0x322630,transparent:true,opacity:.265,depthWrite:false,stencilWrite:true,stencilRef:1,stencilFunc:T.NotEqualStencilFunc,stencilZPass:T.ReplaceStencilOp})
for(let src of [headRef,body,...legs.flatMap(([l,k])=>[l.children[1].children[0],k.children[0].children[0],k.children[3]]),...arms.map(a=>a.children[0].children[0])]){
 const r=src===headRef?.345:src===body?.267:.119
 const o=new T.Mesh(new T.SphereGeometry(1,12,6),shadowMat)
 o.scale.set(r,.001,r+.137);o.renderOrder=2;scene.add(o);shadowPairs.push([o,src])
}
const leaves=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshLambertMaterial({color:0xffbe41,side:T.DoubleSide}),170)
const leafTrees=trees.filter(([x,z,h,t])=>t===1&&abs(x)<38&&z>-22&&z<82)
const fall=Array.from({length:170},()=>{let [x,z,h]=pick(leafTrees);return [x+rand()*6-3,rand()*h,z+rand()*6-3,rand()*10]})
scene.add(leaves)
const spots=[
 ['正门广场',portal-8.25,79,.19,portal,67],['校门',portal-7,95,.38,portal+7,88],['自得楼',portal,54,0,portal,39],['A 字花园',14,2.5,-pi/2,0,2],
 ['思成楼',0,-19,0,0,-34],['之升楼',-11,2.5,-pi/2,-32,2.5],['敦行楼',17,2.5,pi/2,32,2.5],['来歌堂',-65,81,0,-65,58],['行健馆',sportX,40,pi,sportX,65],['涵泳阁',-6.2,libZ,-pi/2,libX,libZ],['田径场',-97,-8,1.78,-92,-40],['篮球场',-130,45.6,-2.68,-134.6,62],['枕肱轩',-33,-85,0,-33,-107],['青葵居',-92,-117.3,0,-92,-137],['校名墙',-83,12,1.818,-48,31],['自得楼大厅',portal,45.04,0,portal+12,39],
 ['林间喷泉',-7.7,58.6,2.422,...gardenPos.pool],['凉亭',18.2,65.58,0,...gardenPos.pavilion],['食堂小道',48,-18,.138,48,-17],['小道旁大门',48,-32,1.34,60,-36],
 ['食堂连廊',0,-34,0,-38.6,-46],['操场长廊',-42.8,30,0,-42.8,20],['架高球场',-143.9,79.6,-pi/2,-153.1,79.6]
]
let walkBase=.07
let birdTarget=V(-28,0,-20),bFov=68,aligned=false
function align(a=-.979,p=.619,d=201,f=43.5,x=-2.6,y=10.9,z=13.6){
 resetCut();bird=true;aligned=true;bYaw=a;bPitch=p;bDist=d;bFov=f;birdTarget.set(x,y,z)
 toggleMap(false);setMode()
}
let yaw=.14,pitch=.135,dist=5.46,first=false,bird=false,bYaw=-.64,bPitch=.92,bDist=213,vy=0,step=0,motion=0,clock=0,lightIndex=0,toastTimer
const keys=new Set(),pos=player.position,joy={x:0,y:0},mapOpen=()=>!$('atlas').hidden
// A single copy of the model path drives rendering, the maps, and the optional walk.
const nearNode=(a,x,z)=>a.reduce((k,q,j)=>hypot(q[0]-x,q[1]-z)<hypot(a[k][0]-x,a[k][1]-z)?j:k,0)
const markedEnd=nearNode(laneTrace,39.5,-46.2)
const walkingLine=[[portal-8.25,79],[portal-3.7,77.6],[portal,76.5],...laneTrace,[-33,-99],[-33,-105.38]]
const lengths=[0]
for(let j=1;j<walkingLine.length;j++){
 const a=walkingLine[j-1],b=walkingLine[j]
 lengths.push(lengths[j-1]+hypot(a[0]-b[0],a[1]-b[1]))
}
const routeLength=lengths.at(-1),distanceAt=(x,z)=>lengths[nearNode(walkingLine,x,z)]
const chapters=[
 [0,'正门广场','向花园出发'],
 [distanceAt(-11,75),'喷泉与凉亭','先经过小圈喷泉，再到大圈凉亭'],
 [distanceAt(21,78),'花园外侧','沿树荫转向敦行楼'],
 [distanceAt(47,56),'食堂小道','左侧是敦行楼'],
 [distanceAt(48,17),'敦行楼','左侧穿堂通向中庭'],
 [distanceAt(48,-13),'小道旁大门','向前走，留意右手边'],
 [distanceAt(46,-40),'楼后转弯','沿标注折向食堂方向'],
 [lengths[markedEnd+3],'沿小道继续','从这里起为推算延伸段'],
 [distanceAt(3,-64),'涵泳阁旁','经过图书馆，前方左转'],
 [distanceAt(-12,-86),'枕肱轩','前方右转进入学生食堂'],
 [distanceAt(-33,-95.38),'食堂一层','就餐区和供餐窗口']
]
let guide=null
function pathPoint(d){
 let lo=0,hi=lengths.length-1
 while(hi-lo>1){let k=(hi+lo)>>1;if(lengths[k]<d)lo=k;else hi=k}
 let t=clamp((d-lengths[lo])/(lengths[hi]-lengths[lo]),0,1)
 return [walkingLine[lo][0]*(1-t)+walkingLine[hi][0]*t,walkingLine[lo][1]*(1-t)+walkingLine[hi][1]*t]
}
const crossAngle=(a,b,t)=>a+Math.atan2(sin(b-a),cos(b-a))*t
function guideEnd(report=''){
 if(!guide)return
 guide=null;$('tourStrip').hidden=true
 if(report)notify(report)
}
function pauseWalk(){
 if(!guide)return
 guide.paused=!guide.paused
 $('tourPause').setAttribute('aria-label',guide.paused?'继续跟走':'暂停跟走')
 $('tourPause').innerHTML=guide.paused?'<svg viewBox="0 0 20 20"><path d="M6 4L16 10 6 16Z" fill="currentColor"/></svg>':'<svg viewBox="0 0 20 20"><path d="M7 4v12M13 4v12" stroke-width="3"/></svg>'
}
function startWalk(){
 if(guide){guideEnd('已回到自由漫游');return}
 go(0)
 $('hud').hidden=false
 guide={length:0,paused:true,stage:-1,stuck:0};$('msg').style.opacity=0
 yaw=1.18;player.rotation.y=-yaw;pitch=.18;release()
 $('tourStrip').hidden=false;pauseWalk()
 updateGuide(0)
}
function updateGuide(dt){
 let g=guide
 if(!g||g.paused)return
 const run=keys.has('ShiftLeft')||keys.has('ShiftRight')
 let d=g.length=Math.min(routeLength,g.length+dt*(run?8.2:4.95))
 const [x,z]=pathPoint(d),[u,v]=pathPoint(d+4.3)
 let dx=x-pos.x,dz=z-pos.z
 const chapter=chapters.reduce((k,[at],i)=>d>=at?i:k,0)
 if(chapter!==g.stage){
 g.stage=chapter
 $('tourName').textContent=chapters[chapter][1]
 $('tourHint').textContent=chapters[chapter][2]
 }
 $('tourFill').style.width=100*d/routeLength+'%'
 if(hypot(dx,dz)>.00001)player.rotation.y=crossAngle(player.rotation.y,-Math.atan2(dx,-dz),1-Math.exp(-13*dt))
 move(dx,dz)
 if(hypot(pos.x-x,pos.z-z)>.165){
 g.stuck+=dt;g.length-=dt*(run?8.2:4.95)
 if(g.stuck>.27)guideEnd('前方受阻，已切换自由漫游')
 return
 }
 g.stuck=0
 let desired=hypot(u-x,v-z)>.16?Math.atan2(u-x,z-v):0,tilt=first?.021:.257
 const frameSight=(cx,cz,w)=>{
 desired=crossAngle(desired,Math.atan2(cx-x,z-cz),w)
 }
 if(d<56){
 const w=Math.sin(pi*clamp((d-7)/49,0,1))
 const t=clamp((x+4)/16,0,1);frameSight(-3.4+21.6*t,63.5-4.2*t,w*.92)
 }else if(d>chapters[4][0]&&d<chapters[5][0]){
 frameSight(24,2.5,.62*Math.exp(-(((z-7.3)/6.8)**2)))
 }else if(d>=chapters[5][0]&&d<chapters[6][0]){
 frameSight(60,-36,.74*Math.exp(-(((z+30)/6.35)**2)))
 }else if(d>chapters[9][0])tilt=first?.028:.085
 yaw=crossAngle(yaw,desired,1-Math.exp(-4.75*dt))
 pitch+=(tilt-pitch)*(1-Math.exp(-4.7*dt))
 if(d>=routeLength){guideEnd('已到达枕肱轩 · 可自由探索');yaw=0;player.rotation.y=0}
}
$('route').onclick=startWalk;$('tourStop').onclick=()=>guideEnd('已回到自由漫游')
$('tourPause').onclick=pauseWalk
function aerialCompare(){
 if(bird&&aligned&&!mapOpen()){bird=false;setMode();return}
 guideEnd();$('hud').hidden=false;$('msg').style.opacity=0;align()
}
$('refView').onclick=aerialCompare
function surveyMarks(){
 if(cutIndex>=0){$('surveyKey').hidden=true;drawWalks();return}
 const active=bird&&aligned
 const el=$('guideLine')
 if(active===el.hidden)$('surveyKey').hidden=el.hidden=!active
 if(!active)return
 let W=innerWidth,H=innerHeight,dpr=Math.min(2,devicePixelRatio),c=el.getContext('2d')
 if(el.width!==Math.floor(W*dpr)||el.height!==Math.floor(H*dpr)){el.width=Math.floor(W*dpr);el.height=Math.floor(H*dpr)}
 c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H)
 const unit=clamp(W/1150,.73,1.34)
 camera.updateMatrixWorld()
 function projected([x,z],y=.43){
 const p=V(x,y,z).project(camera)
 return [(p.x*.5+.5)*W,(.5-p.y*.5)*H,p.z]
 }
 function behindBuilding([x,z]){
 const cam=camera.position
 for(const b of buildings){
 let a=0,end=.994
 for(const [start,delta,lo,hi] of [[cam.x,x-cam.x,b.x-b.w/2,b.x+b.w/2],[cam.z,z-cam.z,b.z-b.d/2,b.z+b.d/2],[cam.y,.45-cam.y,.3,b.h]]){
 if(abs(delta)<1e-6){if(start<lo||start>hi)end=-1;continue}
 let i=(lo-start)/delta,k=(hi-start)/delta
 a=max(a,min(i,k));end=min(end,max(i,k))
 }
 if(a<end)return true
 }
 return false
 }
 function poly(nodes,color,dash=[],height=.43,avoid=false){
 c.beginPath();let drawing=false
 for(let a of nodes){let [x,y,depth]=projected(a,height)
 if(depth>=1||depth<0||(avoid&&behindBuilding(a))){drawing=false;continue}
 if(drawing)c.lineTo(x,y);else c.moveTo(x,y);drawing=true}
 c.lineJoin='round';c.lineCap='round';c.setLineDash(dash)
 c.strokeStyle='#17303b99';c.lineWidth=6.18*unit;c.stroke()
 c.strokeStyle=color;c.lineWidth=3.7*unit;c.stroke();c.setLineDash([])
 }
 poly(laneTrace.slice(0,markedEnd+1),'#ff6251')
 poly(laneTrace.slice(markedEnd),'#ffcf76',[6*unit,6*unit],.43,true)
 for(let [key,r,y] of [['pavilion',3.7,1.92],['pool',3.87,.52]]){
 let [X,Z]=gardenPos[key]
 poly(Array.from({length:65},(_,i)=>[X+r*sin(i*pi/32),Z+r*cos(i*pi/32)]),'#40ee99',[],y)
 }
 function badge(text,at,y,dx,dy,color){
 let [x,z,d]=projected(at,y)
 if(d>=1||d<0||x<0||x>W||z<0||z>H)return
 c.font='600 '+Math.round(13*unit)+'px "Microsoft YaHei", sans-serif'
 const w=c.measureText(text).width+20*unit,h=25*unit
 const a=clamp(x+dx*unit,8+w/2,W-8-w/2),b=clamp(z+dy*unit,18,H-18)
 c.lineWidth=1.4*unit;c.strokeStyle=color;c.beginPath();c.moveTo(x,z);c.lineTo(a,b);c.stroke()
 c.beginPath();c.roundRect(a-w/2,b-h/2,w,h,h/2);c.fillStyle='#102c3be6';c.fill();c.stroke()
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='white';c.fillText(text,a,b)
 }
 badge('凉亭',gardenPos.pavilion,3.14,38,29,'#4ee096')
 badge('喷泉',gardenPos.pool,.8,-42,-23,'#4ee096')
 badge('大门',gardenPos.gate,3.2,43,-18,'#ff8271')
 badge('枕肱轩',[-33,-107],12.2,-29,-26,'#ffd887')
}

// Live first-floor views are clipped from the actual rendered meshes.
const studies=[
 {name:'自得楼',spot:2,width:79,depth:19,yaw:0,focus:[-3,39],pin:[portal,47.18],source:'门厅和中庭侧敞廊有照片可比对。',estimate:'大厅横向范围、展板和通往中庭的转折为估算。'},
 {name:'思成楼',spot:4,width:79,depth:19,yaw:pi,focus:[0,-34],pin:[0,-25.7],source:'中庭面开敞，教学照片可见蓝色课桌。',estimate:'教室数量、门位和分隔按示意布置。'},
 {name:'之升楼',spot:5,width:23,depth:45,yaw:-pi/2,focus:[-29.5,2.5],pin:[-17.6,2.5],source:'弧形门廊和底楼宣传栏有校方图文。',estimate:'展厅范围和侧墙位置为估算。'},
 {name:'敦行楼',spot:6,width:27,depth:51,yaw:pi/2,focus:[31.2,2.5],pin:[23.6,2.5],source:'架空穿堂对着树带，首层办过义卖。',estimate:'侧厅布局和会议室所在一侧为推测。'},
 {name:'来歌堂',spot:7,width:39,depth:40,yaw:0,focus:[-65,58.6],pin:[-65,73.8],source:'5号楼礼堂。蓝座、侧屏、绿幕及木色台口参照开学典礼。',estimate:'会场布置取自活动，前厅、座席与尺寸估算。'},
 {name:'行健馆',spot:8,width:43,depth:36,yaw:pi,focus:[sportX,sportZ],pin:[sportX,47.6],source:'6号楼一层泳池，二层乒乓房，三层排球馆。',estimate:'分区估算。按 J 换层。'},
 {name:'涵泳阁',spot:9,width:23,depth:38,yaw:-pi/2,focus:[libX,libZ],pin:[-15.8,libZ],source:'4号楼图书馆在二、三层。',estimate:'首层仅示意外壳与入口，用途待核。按 J 换层。'},
 {name:'枕肱轩',spot:12,width:35,depth:26,yaw:0,focus:[-33,-106],pin:[-33,-94.96],source:'7号楼一至三层是食堂，仅展开首层。',estimate:'窗口排布、就餐区尺度和入口方向为估算。'},
 {name:'青葵居',spot:13,width:60,depth:16,yaw:0,focus:[-92,-137],pin:[-92,-129.53],source:'宿舍照片可见上床下桌和窗端。',estimate:'仅展示走廊与样板间，实际楼层和户型待核。'}
]
let cutIndex=-1,cutZoom=1
// Show wall tops and closed, unmodelled masses only during the live horizontal section.
const cutDetails=new T.Group()
cutDetails.visible=false;scene.add(cutDetails)
{
 const surface=2.66,wallColor=new T.MeshBasicMaterial({color:0x8e5144})
 const keys=new Set([...studies.map(b=>b.name),'行健馆一层泳池与外壳'])
 const caps=colliders.filter(b=>keys.has(b.section)&&b.y<2.64&&b.h>=2.68&&min(b.w,b.d)>=.139&&min(b.w,b.d)<1.88)
 const walls=new T.InstancedMesh(cube,wallColor,caps.length)
 caps.forEach((b,i)=>{
 const w=max(b.w,.215),d=max(b.d,.215)
 M.compose(P.set((b.l+b.r)*.5,surface,(b.t+b.b)*.5),Q.setFromEuler(E.set(0,b.angle,0)),S.set(w,.026,d))
 walls.setMatrixAt(i,M)
 })
 walls.frustumCulled=false;cutDetails.add(walls)
 function hatch(x,z,w,d){
 const tex=paint(128,128,(c)=>{
 c.fillStyle='#a8b2b1';c.fillRect(0,0,128,128)
 c.lineWidth=7;c.strokeStyle='#c4cfcc'
 for(let t=-128;t<256;t+=32){c.beginPath();c.moveTo(t,0);c.lineTo(t+128,128);c.stroke()}
 })
 tex.repeat.set(w/3.9,d/3.9)
 const m=new T.Mesh(plane,new T.MeshBasicMaterial({map:tex}))
 m.rotation.x=-pi/2;m.scale.set(w,d,1);m.position.set(x,surface+.018,z);cutDetails.add(m)
 }
 for(let s of [-1,1]){
 hatch(-29.4,2.5+s*16.98,10.49,11.09)
 for(let i=1;i<=2;i++)hatch(-92+s*(7.16+8.42*i),-140.3,8.15,6.96)
 }
 hatch(32,49.59,16.13,5.12)
 hatch(-41.56,34.28,4.34,5.64)
 hatch(-33,-116.56,30.93,3.05)
}
const floorWalks=[
 [[[portal,54],[portal,39],[portal+5.64,39],[portal+5.64,34.21],[0,34.21],[0,26.2]],
 [[portal,39],[portal-5.64,39],[portal-5.64,34.21],[portal+5.64,34.21]]],
 [[[0,-21],[0,-27.9],[-15.83,-27.9],[-15.83,-36.23]],
 [[0,-27.9],[24.79,-27.9],[24.79,-36.23]]],
 [[[-13,2.5],[-35,2.5],[-35,9]],[[-35,2.5],[-35,-4.15]]],
 [[[18,2.5],[47.8,2.5]],[[19.13,2.5],[19.13,14.13],[31.1,14.13]]],
 [[[-65,78.6],[-65,55.29]]],
 [[[sportX,45.1],[sportX,51.54],[stairX,51.54],[stairX,57.2]],[[sportX,51.54],[sportX,75.57]]],
 [[[-11.66,libZ],[-20.21,libZ],[-20.21,loftZ],[-24.1,loftZ]],[[-20.21,libZ],[-24.1,libZ]]],
 [[[-33,-90.4],[-33,-112.83]]],
 [[[-92,-126],[-92,-133],[-84.84,-133],[-84.84,-140.14]],[[-92,-133],[-99.16,-133],[-99.16,-140.14]]]
]
function drawWalks(){
 const el=$('guideLine'),c=el.getContext('2d')
 const W=innerWidth,H=innerHeight,dpr=min(devicePixelRatio,2)
 el.hidden=false
 if(el.width!==Math.floor(W*dpr)||el.height!==Math.floor(H*dpr)){el.width=Math.floor(W*dpr);el.height=Math.floor(H*dpr)}
 c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H)
 const u=clamp(W/1050,.65,1.25)
 function point([x,z]){
 const v=V(x,.174,z).project(camera)
 return [(1+v.x)*W/2,(1-v.y)*H/2]
 }
 for(const route of floorWalks[cutIndex]){
 const pts=route.map(point)
 c.lineJoin='round';c.lineCap='round';c.beginPath()
 pts.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z))
 c.setLineDash([]);c.lineWidth=5.8*u;c.strokeStyle='#ffffefcf';c.stroke()
 c.lineWidth=3.15*u;c.strokeStyle='#0e7d87';c.stroke()
 for(let k=1;k<pts.length;k++){
 const [x,z]=pts[k-1],[a,b]=pts[k],L=hypot(x-a,z-b)
 if(L<55*u)continue
 const t=.54
 c.save();c.translate(x+t*(a-x),z+t*(b-z));c.rotate(Math.atan2(b-z,a-x));c.scale(u,u)
 c.beginPath();c.moveTo(-4,-5);c.lineTo(4,0);c.lineTo(-4,5)
 c.lineWidth=5.55;c.strokeStyle='#ffffef';c.stroke()
 c.strokeStyle='#0e7d87';c.lineWidth=2.83;c.stroke();c.restore()
 }
 const [x,z]=pts.at(-1)
 c.fillStyle='#0f7d86';c.lineWidth=1.85*u;c.strokeStyle='#fff'
 c.beginPath();c.arc(x,z,4.63*u,0,tau);c.fill();c.stroke()
 }
}

const clipSlice=[new T.Plane(V(0,-1,0),2.683)]
function studyFloor(idx){
 guideEnd()
 cutIndex=(idx+studies.length)%studies.length
 const floor=studies[cutIndex]
 bird=true;aligned=false;cutZoom=1;bPitch=1.17;bYaw=floor.yaw;bFov=35
 birdTarget.set(floor.focus[0],.72,floor.focus[1])
 renderer.clippingPlanes=clipSlice;cutDetails.visible=true
 $('hud').hidden=false
 $('cutName').textContent=floor.name+' · 首层'
 $('cutNum').textContent=(cutIndex+1)+' / '+studies.length
 $('cutNotes').textContent=floor.source+floor.estimate
 $('place').textContent=floor.name
 $('cutPanel').hidden=false
 $('msg').style.opacity=0
 $('aerial').setAttribute('aria-label','回到角色 B')
 toggleMap(false);setMode()
}
function resetCut(){
 if(cutIndex<0)return
 cutIndex=-1;renderer.clippingPlanes=[];cutDetails.visible=false
 $('cutPanel').hidden=$('pinDoor').hidden=true
 birdTarget.set(-28,0,-20);bDist=213;bPitch=.92;bYaw=-.64;bFov=68
}
function leaveSection(){
 resetCut();bird=false;setMode()
}
function nearBuilding(){
 let near=0,nearest=Infinity
 studies.forEach(({focus:[x,z]},j)=>{
 const d=hypot(pos.x-x,pos.z-z)
 if(d<nearest){nearest=d;near=j}
 })
 return near
}
function cutCameraDistance(){
 const b=studies[cutIndex],w=b.width+1.8,d=b.depth+2.1
 const across=w*abs(cos(bYaw))+d*abs(sin(bYaw))
 const along=w*abs(sin(bYaw))+d*abs(cos(bYaw))
 let portrait=camera.aspect<.8
 const margin=portrait?1.19:1.27
 const size=max(across/camera.aspect,(sin(bPitch)*along+2.9*cos(bPitch))*(portrait?1.74:1.45))
 return min(550,(.5*margin*size/Math.tan(bFov*pi/360)+cos(bPitch)*along*.38)*cutZoom)
}
function entryPin(){
 if(cutIndex<0)return
 const pin=studies[cutIndex].pin,v=V(pin[0],.31,pin[1])
 camera.updateMatrixWorld()
 v.project(camera)
 const p=$('pinDoor')
 p.hidden=abs(v.x)>.95||abs(v.y)>.87
 if(!p.hidden)p.style.transform='translate('+Math.round(.5*innerWidth*(1+v.x))+'px,'+Math.round(.5*innerHeight*(1-v.y))+'px)'
}
$('cutBack').onclick=leaveSection
$('cutPrev').onclick=()=>studyFloor(cutIndex-1)
$('cutNext').onclick=()=>studyFloor(cutIndex+1)
$('inspect').onclick=()=>studyFloor(mapOpen()?0:nearBuilding())
$('visitDoor').onclick=()=>{const idx=studies[cutIndex]?.spot;if(idx!=null)go(idx)}
$('pinDoor').onclick=()=>$('visitDoor').click()

function notify(t){$('msg').textContent=t;$('msg').style.opacity=1;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('msg').style.opacity=0,1900)}
function lighting(i){
 lightIndex=i
 let [top,low,bg,sc,power,ambient,dx,dy,dz,emiss]=[
 [0x308fe2,0xfff9eb,0xf9eee0,0xffeed3,2.2,1.75,156,174,99,0],
 [0x6b85bd,0xffbf86,0xffc699,0xffaf67,2.65,1.47,-200,91,108,0x724627],
 [0x102542,0x516589,0x395779,0x9fc4ff,.54,.55,-112,210,130,0xd68945]
 ][i]
 sky.material.uniforms.top.value.set(top);sky.material.uniforms.low.value.set(low);scene.fog.color.set(bg)
 sun.color.set(sc);sun.intensity=power;skyLight.intensity=ambient;skyLight.color.set(i===2?0x8da7eb:0xfffaff)
 sun.target.position.set(-28,0,-18);sun.position.set(dx-28,dy,dz-18)
 mats.lit.emissiveIntensity=[.32,.7,1.13][i];mats.windows.emissive.set(emiss);renderer.shadowMap.needsUpdate=true
}
lighting(0)
function setMode(){
 if(!bird)resetCut()
 leaves.visible=!bird
 $('mode').textContent=cutIndex>=0?'首层剖视':bird?(aligned?'航拍对照':'全校鸟瞰'):first?'第一人称':'自由漫游'
 $('view').setAttribute('aria-label',first?'第三人称 V':'第一人称 V')
 $('aerial').setAttribute('aria-label',bird?'回到角色 B':'鸟瞰校园 B')
 $('hint').innerHTML=cutIndex>=0?'<span><kbd>← →</kbd>切换建筑</span><span>拖动旋转</span><span>滚轮缩放</span><span><kbd>L</kbd>返回</span>':bird?'<span>拖动旋转</span><span>滚轮缩放</span><span><kbd>B</kbd>回到角色</span>':'<span><kbd>W A S D</kbd>移动</span><span><kbd>Shift</kbd>奔跑</span><span><kbd>空格</kbd>跳跃</span><span><svg viewBox="0 0 24 24"><rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/></svg>拖动视角</span>'
 player.visible=!bird&&!first;contact.visible=!bird
 $('stick').hidden=$('jump').hidden=bird
 scene.fog.density=bird?.00115:.00425
 keys.clear()
}
function go(i){
 guideEnd()
 const [name,x,z,a]=spots[i]
 walkBase=.07;pos.set(x,walkBase,z);yaw=a;if(i>=20)first=true;pitch=i===16?.316:i===17?.225:i===18?.198:i===9?-.14:i===13?-.125:i===12?-.087:i===19?.135:i===0?.098:i===1?.085:i===14?-.047:i===10?-.038:i===3?-.071:i===15?.132:.11;player.rotation.y=-yaw
 bird=false;vy=motion=0;setMode();toggleMap(false)
 $('place').textContent=current();$('msg').style.opacity=0;drawMap()
}
function levelOf(){
 if(cutIndex===6)return 'library'
 if(cutIndex===5)return 'gym'
 if(bird)return ''
 if(abs(pos.x-libX)<22&&abs(pos.z-libZ)<19)return 'library'
 if(abs(pos.x-sportX)<21&&abs(pos.z-sportZ)<27)return 'gym'
 return ''
}
function switchFloor(where=levelOf(),n=0){
 if(!where)return
 const lib=where==='library'
 const f=n||(cutIndex>=0?2:walkBase>7.61?1:walkBase>3.7?3:2)
 const [x,z,h,a]=lib?[[libX+6,libZ,.07,-pi/2],[-20.21,libZ,3.87,-pi/2],[-30.79,loftZ-3.51,7.83,0]][f-1]:[[sportX,51.7,.07,pi],[sportX+1.5,78,5.21,.12],[sportX,74.3,8.95,0]][f-1]
 guideEnd();bird=false;walkBase=h;pos.set(x,h,z);yaw=a;pitch=.119;player.rotation.y=-a;motion=vy=0;setMode();toggleMap(false);notify(current())
}
$('level').onclick=()=>switchFloor()
function current(){
 const x=pos.x,z=pos.z
 if(cutIndex>=0)return studies[cutIndex].name
 if(bird)return aligned?'标注复核':'全景'
 if(x>24&&x<40.4&&z>47&&z<52.23)return '敦行楼'
 const b=buildings.find(b=>b.round?hypot(x-b.x,z-b.z)<18:abs(x-b.x)<b.w/2+.5&&abs(z-b.z)<b.d/2+.5)
 if(b?.name==='涵泳阁'&&walkBase>7.62)return '涵泳阁 · 三层阅览区'
 if(b?.name==='涵泳阁'&&walkBase>=3.79&&walkBase<3.95)return '涵泳阁 · 二层阅览区'
 if(b?.name==='涵泳阁'&&walkBase<.2)return '4号楼 · 首层待核'
 if(b?.name==='涵泳阁'&&walkBase>.16)return '涵泳阁 · 楼梯'
 if(b?.name==='行健馆'&&walkBase>8.5)return '行健馆 · 三层排球馆'
 if(b?.name==='行健馆'&&inStair(x,z))return '行健馆 · 楼梯'
 if(b?.name==='行健馆'&&walkBase>5)return '行健馆 · 二层乒乓房'
 if(b?.name==='行健馆')return '行健馆 · 一层泳池'
 if(b)return b.name==='自得楼'?'自得楼 · 大厅':b.name+' · 一层'
 if(abs(x+153.1)<9&&abs(z-79.6)<15.4)return '架高篮球场 · 推定'
 for(let i=0;i<2;i++)if(coveredRoutes[i].some(([u,v],j,p)=>j&&x>min(u,p[j-1][0])-1.18&&x<max(u,p[j-1][0])+1.18&&z>min(v,p[j-1][1])-1.18&&z<max(v,p[j-1][1])+1.18))return i?'操场长廊 · 推定':'食堂连廊 · 推定'
 if(hypot(x+83,z-12)<1.1)return '校名墙观景点'
 if(z>87&&x>-124)return '车站南路'
 if(hypot(x-18.2,z-59.3)<7.5)return '凉亭'
 if(hypot(x+3.4,z-63.5)<6.8)return '林间喷泉'
 if(hypot(x-60,z+36)<12.8)return '小道旁大门'
 if(z>-96&&x>-35&&x<52&&laneTrace.some(([u,v])=>(x-u)**2+(z-v)**2<11.5))return '食堂小道'
 if(x>-10.3&&x<48&&z>47&&z<80)return '喷泉花园'
 if(courts.some(([cx,cz])=>abs(cx-x)<10&&abs(cz-z)<17.4))return '篮球场'
 if(x<-45&&x>-139&&z<49&&z>-129)return abs(x+92)<33&&abs(z+40)<52?'足球场':'田径场'
 if(abs(x)<24&&z<31&&z>-26)return 'A 字花园 · 中庭'
 
 if(x>-45&&x<-8&&z>47)return '正门广场'
 if(x>41&&z>-43)return '林荫道'
 return '校园步道'
}
function collides(x,z,r=.34,y=.07){
 return x<edgeX(z)+r||z< -56&&x>8||z< -92&&x> -10||x< -165.6||x>64.2||z< -146.5||z>96.5||colliders.some(b=>b.y<y+1.83&&b.h>y+.009&&x>b.l-r&&x<b.r+r&&z>b.t-r&&z<b.b+r)
}
function move(dx,dz){
 const count=Math.ceil(hypot(dx,dz)/.14)
 for(let i=0;i<count;i++){
 const X=pos.x+dx/count,Z=pos.z+dz/count
 let Y=finishedLevel(X,pos.z)
 if(abs(Y-walkBase)<.25&&!collides(X,pos.z,.34,Y)){pos.x=X;walkBase=Y}
 Y=finishedLevel(pos.x,Z)
 if(abs(Y-walkBase)<.25&&!collides(pos.x,Z,.34,Y)){pos.z=Z;walkBase=Y}
 }
}
function update(dt){
 if(guide)updateGuide(dt)
 const on=k=>keys.has(k)?1:0
 if(bird){bYaw+=dt*(on('ArrowRight')-on('ArrowLeft'));return}
 yaw+=dt*2*(on('ArrowRight')-on('ArrowLeft'))
 pitch=clamp(pitch+dt*(on('KeyQ')-on('KeyE')),-.63,1.15)
 let x=on('KeyD')-on('KeyA')+joy.x,z=on('KeyW')+on('ArrowUp')-on('KeyS')-on('ArrowDown')-joy.y
 let length=hypot(x,z),run=on('ShiftLeft')||on('ShiftRight')||hypot(joy.x,joy.y)>.88
 if(length>0){
 let a=yaw+Math.atan2(x,z),v=(run?8:3.85)*dt*min(1,length)
 move(v*sin(a),-v*cos(a))
 let angle=-a-player.rotation.y
 player.rotation.y+=Math.atan2(sin(angle),cos(angle))*(1-Math.exp(-18*dt))
 step+=dt*(run?13:9)
 }
 if(guide&&!guide.paused){length=1;step+=dt*(run?13:10.2)}
 motion+=(min(1,length)-motion)*(1-Math.exp(-16*dt))
 const base=walkBase=finishedLevel(pos.x,pos.z)
 vy-=17*dt;pos.y+=vy*dt;if(pos.y<base){pos.y=base;vy=0}
 let air=pos.y>base+.03
 body.position.y=abs(sin(step))*.055*motion+.008*sin(clock*2.6)
 body.rotation.x=-motion*(run?.14:.05);body.rotation.z=sin(step)*motion*.035
 for(let i=0;i<2;i++){
 let a=step+i*pi,k=sin(a)*motion
 legs[i][0].rotation.x=air?(i?.7:-.35):k*(run?.99:.64)
 legs[i][1].rotation.x=air?-.54:-max(0,-cos(a))*motion*(run?1:.58)
 arms[i].rotation.x=air?.5:-k*(run?.92:.64)+.09
 arms[i].rotation.z=(i?1:-1)*(air?1.04:.08)
 }
 contact.position.set(pos.x,base+.011,pos.z);contact.material.opacity=.86-.44*(pos.y-base)
}
function cameraMove(){
 const f=bird?bFov:68
 const nearPlane=bird?1.4:.055
 if(camera.fov!==f||camera.near!==nearPlane){camera.fov=f;camera.near=nearPlane;camera.updateProjectionMatrix()}
 if(cutIndex>=0){
 if(!camera.view?.enabled||camera.view.fullWidth!==innerWidth||camera.view.fullHeight!==innerHeight){
 camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*(camera.aspect<.84?.015:.075),innerWidth,innerHeight)
 }
 }else if(camera.view?.enabled)camera.clearViewOffset()
 const dir=V(sin(yaw)*cos(pitch),-sin(pitch),-cos(yaw)*cos(pitch))
 if(bird){
 let p=birdTarget,len=cutIndex>=0?cutCameraDistance():min(535,bDist*max(1,(aligned?1.32:1)/camera.aspect))
 camera.position.copy(p).addScaledVector(V(-sin(bYaw)*cos(bPitch),sin(bPitch),cos(bYaw)*cos(bPitch)),len)
 camera.lookAt(p)
 }else if(first){
 camera.position.copy(pos);camera.position.y+=1.62
 camera.lookAt(camera.position.clone().add(dir))
 }else{
 let target=V(pos.x,pos.y+1.37,pos.z),back=V(-sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch))
 let length=dist
 for(const b of colliders){
 if(b.h<1.45||abs(pos.x-clamp(pos.x,b.l,b.r))>dist+1||abs(pos.z-clamp(pos.z,b.t,b.b))>dist+1)continue
 let near=0,far=length
 for(const [u,v,l,h] of [[pos.x,back.x,b.l-.19,b.r+.19],[pos.z,back.z,b.t-.19,b.b+.19],[target.y,back.y,b.y-.16,b.h+.16]]){
 if(abs(v)<.00001){if(u<l||u>h)far=-1;continue}
 let a=(l-u)/v,c=(h-u)/v
 near=max(near,min(a,c));far=min(far,max(a,c))
 }
 if(near<far)length=min(length,max(0,near-.07))
 }
 player.visible=length>1.45
 camera.position.copy(target).addScaledVector(back,length)
 camera.position.y=max(.39,camera.position.y)
 camera.lookAt(target.x,target.y+length*.217,target.z)
 if(!player.visible){camera.position.copy(pos);camera.position.y+=1.6;camera.lookAt(camera.position.clone().add(dir))}
 }
 sky.position.copy(camera.position)
}

// The local map uses the same footprints and coordinates as the 3D scene.
const mapBase=document.createElement('canvas');mapBase.width=1100;mapBase.height=960
function baseMap(){
 let c=mapBase.getContext('2d')
 c.fillStyle='#d1ddc4';c.fillRect(0,0,1100,960)
 c.translate(662,589);c.scale(3.75,3.75)
 function rect(x,z,w,h,col,r=0){c.fillStyle=col;c.beginPath();c.roundRect(x-w/2,z-h/2,w,h,r);c.fill()}
 rect(-53,-29,227,237,'#f4eddb',3);rect(66,-29,8.8,237,'#9eaaa5')
 rect(-28,95,277,10,'#b1bab2')
 for(let [x,z,w,d] of beds)rect(x,z,w,d,'#afcf91')
 for(const plot of gardenPlots){
 c.fillStyle='#a1c586';c.beginPath()
 plot.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z));c.closePath();c.fill()
 }
 for(let [j,line] of courtLines.entries()){
 c.lineWidth=2.2;c.strokeStyle=j<2?'#c6816f':'#f5ead9';c.beginPath();line.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z));c.stroke()
 }
 rect(0,2.5,43.1,4.06,'#fbf6e6')
 rect(35,-101.5,54,91,'#cdcac0');rect(-1,-120,18,55,'#cdcac0')
 for(let z of [-74,-101,-126])rect(z===-74?34:27,z,z===-74?45:58,12,'#ada19a')
 c.beginPath();c.moveTo(-166,-147);c.lineTo(-145,-147);for(let i=0;i<=30;i++){let z=-147+i*178/30;c.lineTo(edgeX(z),z)}c.fillStyle='#b1b9aa';c.fill()
 for(let [shift,w,color] of [[0,10.2,'#8d9094'],[0,8,'#d9d8d1'],[-2,1.1,'#695c57'],[2,1.1,'#695c57']]){
 c.lineWidth=w;c.strokeStyle=color;c.beginPath();c.moveTo(railX(-154)+shift,-154);c.lineTo(railX(103)+shift,103);c.stroke()
 }
 c.save();c.translate(-168,-105);c.rotate(1.711);c.fillStyle='#6e5424';c.font='bold 5px sans-serif';c.fillText('3 号线',-10,0);c.restore()
 rect(-92,-40,89,173,'#d58468',44.5)
 rect(-92,-40,82,166,'#fff4db',41)
 rect(-92,-40,81,165,'#d58468',40)
 rect(-92,-40,73,157,'#95c48b',36)
 c.strokeStyle='#fffdf1';c.lineWidth=.56;c.strokeRect(-125,-92,66,104);c.strokeRect(-125,-40,66,0)
 c.beginPath();c.arc(-92,-40,9,0,tau);c.stroke()
 rect(-145,92,42,10,'#f4eddb')
 for(let [x,z] of courts){rect(x,z,17,30,z>70?'#dc809b':'#408c7c');c.strokeRect(x-7.5,z-14,15,28);c.strokeRect(x-7.5,z,15,0);c.beginPath();c.arc(x,z,1.8,0,tau);c.stroke()}
 rect(-153.1,63.9,18,8.8,'#afb8b8')
 rect(47,2.5,14,15.67,'#e7dfd6')
 rect(28,-50,49,11,'#afcf91');rect(-5.94,-65.78,19.82,3.36,'#fef7ed');rect(-19,-86.8,43,14,'#afcf91')
 for(const {coords,w,kind} of [...gardenPaths].sort((a,b)=>Number(a.kind==='lane')-Number(b.kind==='lane'))){
 c.lineWidth=w;c.strokeStyle=kind==='lane'?'#bb4a38':kind==='jog'?'#d39481':'#fcf6e3'
 c.lineJoin='round';c.beginPath()
 const isLane=kind==='lane'
 const end=isLane?markedEnd:coords.length-1
 coords.slice(0,end+1).forEach(([x,z],j)=>j?c.lineTo(x,z):c.moveTo(x,z));c.stroke()
 if(isLane){
 c.strokeStyle='#df9653';c.setLineDash([2.23,1.28]);c.beginPath()
 coords.slice(end).forEach(([x,z],j)=>j?c.lineTo(x,z):c.moveTo(x,z));c.stroke();c.setLineDash([])
 }
 }
 rect(...gardenPos.pool,6.15,6.15,'#38a4be',3.07);rect(...gardenPos.pavilion,5.92,5.92,'#374d4e',2.96)
 rect(60,-36,2,12,'#97543f')
 for(let [x,z,h,t] of trees)rect(x,z,4,4,t===1?'#e7b34e':'#82b274',2)
 for(let {x,z,w,d,round} of buildings){
 rect(x+1,z+1.3,w,d,'#aca894',round?18:1)
 rect(x,z,w,d,'#b46450',round?18:1);rect(x,z,w-2,d-2,'#dc9275',round?17:.6)
 if(!round){if(x===libX){rect(x+6,z,8,3,'#f9f4de')}else if(z===39){rect(portal,z,5.2,11,'#f9f4de');rect(portal*.5,36.5,-portal+3,3,'#f9f4de');rect(0,34.4,3,6,'#f9f4de')}else if(w>d)rect(x,z,3,d,'#f9f4de');else rect(x,z,w,x===32?14:4,'#f9f4de')}
 }
 rect(32,49.6,16.34,5.4,'#d58b6f');rect(39.5,28,2,6,'#d58b6f');rect(39.5,-23,2,6,'#d58b6f')
 rect(portal+9,88,13,3,'#af4738');rect(-43,-58,7,54,'#c48773');rect(-41.5,34.3,4.39,5.7,'#ad5642');rect(portal,68,8,8,'#689698',4)
 for(let [j,line] of coveredRoutes.entries()){
 c.lineWidth=1.76;c.strokeStyle=j?'#366882':'#25776f';c.setLineDash([3,1]);c.beginPath();line.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z));c.stroke()
 }
}
baseMap()
function drawMap(big=false){
 let canvas=$(big?'map':'radar'),c=canvas.getContext('2d'),s=big?3.75:3.05
 c.save()
 c.fillStyle='#cbd9c3';c.fillRect(0,0,canvas.width,canvas.height)
 if(big)c.translate(662,589)
 else{c.translate(180,180)
 if(cutIndex>=0){const [x,z]=studies[cutIndex].focus;c.translate(-x*s,-z*s)}
 else{c.rotate(-yaw);c.translate(-pos.x*s,-pos.z*s)}
 }
 c.scale(s,s);c.drawImage(mapBase,-662/3.75,-589/3.75,1100/3.75,960/3.75)
 if(big)spots.forEach(([name,x,z,a,u,v],i)=>{
 c.fillStyle=i>=16?'#20654e':'#ad4037';c.strokeStyle='#fff';c.lineWidth=.72;c.beginPath();c.arc(u,v,5.25,0,tau);c.fill();c.stroke()
 c.fillStyle='white';c.font='bold 5.8px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(i+1,u,v+.35)
 })
 if(cutIndex>=0){
 const b=studies[cutIndex]
 c.strokeStyle='#fff9ef';c.lineWidth=2.43;c.strokeRect(b.focus[0]-b.width/2,b.focus[1]-b.depth/2,b.width,b.depth)
 c.strokeStyle='#1b5868';c.lineWidth=1.29;c.strokeRect(b.focus[0]-b.width/2,b.focus[1]-b.depth/2,b.width,b.depth)
 if(!big){c.restore();return}
 }
 c.translate(pos.x,pos.z);c.rotate(yaw)
 c.fillStyle='#007ec144';c.beginPath();c.moveTo(0,0);c.arc(0,0,14,-2.04,-1.1);c.fill()
 c.lineJoin='round';c.lineWidth=1.4;c.fillStyle='#1677e3';c.strokeStyle='white';c.beginPath();c.moveTo(0,-7);c.lineTo(5,5);c.lineTo(0,3.3);c.lineTo(-5,5);c.closePath();c.fill();c.stroke();c.restore()
}
function toggleMap(open=!mapOpen()){
 $('atlas').hidden=!open;keys.clear();joy.x=joy.y=0
 if(open){drawMap(true);$('close').focus()}else $('world').focus()
}
spots.forEach(([n],i)=>{let b=document.createElement('button');if(i>=16)b.dataset.trail='';b.innerHTML='<b>'+(i+1)+'</b>'+n;b.onclick=()=>go(i);$('list').appendChild(b)})
$('map').onclick=e=>{
 let r=e.target.getBoundingClientRect(),x=((e.clientX-r.left)*1100/r.width-662)/3.75,z=((e.clientY-r.top)*960/r.height-589)/3.75
 let distances=spots.map(p=>hypot(x-p[4],z-p[5]));let i=min(...distances)<10?distances.indexOf(min(...distances)):-1
 if(i>=0)go(i)
}
$('close').onclick=()=>toggleMap(false);$('mini').onclick=()=>toggleMap()
$('atlas').onclick=e=>{if(e.target===$('atlas'))toggleMap(false)}
$('aerial').onclick=$('bird').onclick=()=>{
 guideEnd()
 bird=mapOpen()||!bird
 if(bird&&cutIndex>=0)resetCut()
 if(bird&&aligned){
 aligned=false;birdTarget.set(-28,0,-20);bDist=213;bPitch=.92;bYaw=-.64;bFov=68
 }
 toggleMap(false);setMode()
 }
$('view').onclick=()=>{if(bird)bird=false;else first=!first;setMode();notify(first?'第一人称':'第三人称')}
$('light').onclick=()=>{lighting((lightIndex+1)%3);notify(['晴日','日落','夜色'][lightIndex])}
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('请用浏览器切换全屏')}}
function jump(){guideEnd();if(pos.y<finishedLevel(pos.x,pos.z)+.02&&!bird)vy=6.1}
$('jump').onpointerdown=jump
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return
 if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()
 if(e.repeat)return
 if(!mapOpen()&&e.code==='KeyC'){toggleDress();return}
 if(!closet.hidden){
 if(e.code==='Escape')toggleDress()
 if(['Digit1','Digit2','Digit3'].includes(e.code)){suit=Number(e.code.slice(-1))-1;showSuit()}
 if(e.code==='KeyG')$('bagToggle').click()
 return
 }
 if(e.code==='KeyP'){startWalk();return}
 if(e.code==='KeyJ'&&!mapOpen()){switchFloor();return}
 if(e.code==='KeyK'){aerialCompare();return}
 if(e.code==='KeyL'){
 if(cutIndex>=0&&!mapOpen())leaveSection()
 else $('inspect').click()
 return
 }
 if(cutIndex>=0&&!mapOpen()){
 if(e.code==='ArrowRight'){studyFloor(cutIndex+1);return}
 if(e.code==='ArrowLeft'){studyFloor(cutIndex-1);return}
 if(e.code==='Enter'){e.preventDefault();$('visitDoor').click();return}
 }
 if(guide&&!mapOpen()&&e.code==='Escape'){guideEnd('已回到自由漫游');return}
 if(!mapOpen()&&['KeyW','KeyS','KeyD','KeyA','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyQ','KeyE','Space'].includes(e.code))guideEnd()
 if(e.code==='KeyG'&&!mapOpen()){bag.visible=!bag.visible;showSuit();return}
 if(e.code==='Escape'){if(mapOpen())toggleMap(false);else if(bird){bird=false;setMode()}else $('hud').hidden=false;return}
 if(e.code==='KeyM'){toggleMap();return}
 if(mapOpen())return
 let act={KeyT:'light',KeyV:'view',KeyB:'aerial',KeyF:'full'}[e.code]
 if(act)$(act).click()
 else if(e.code==='KeyH')$('hud').hidden=!$('hud').hidden
 else if(e.code==='KeyR')go(0)
 else if(e.code==='Space')jump()
 else keys.add(e.code)
})
addEventListener('keyup',e=>keys.delete(e.code))
let drag=null,stick=null
const screen=$('world')
screen.onpointerdown=e=>{guideEnd();screen.focus();screen.setPointerCapture(e.pointerId);drag=e}
screen.onpointermove=e=>{
 if(!drag||drag.pointerId!==e.pointerId)return
 let dx=e.clientX-drag.clientX,dy=e.clientY-drag.clientY;drag=e
 if(bird){bYaw+=dx*.006;bPitch=clamp(bPitch+dy*.006,cutIndex>=0?.55:.16,1.55)}
 else{yaw+=dx*.006;pitch=clamp(pitch+dy*.004,-.63,1.15)}
}
screen.onlostpointercapture=()=>drag=null
screen.onwheel=e=>{if(cutIndex>=0)cutZoom=clamp(cutZoom+e.deltaY*.001,.46,1.93);else if(bird)bDist=clamp(bDist+e.deltaY*.12,60,360);else dist=clamp(dist+e.deltaY*.006,2.5,9)}
function joystick(e){
 if(e.pointerId!==stick)return
 let r=$('stick').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,k=max(38,hypot(x,y))
 joy.x=x/k;joy.y=y/k
 $('stick').firstChild.style.transform='translate('+joy.x*35+'px,'+joy.y*35+'px)'
}
$('stick').onpointerdown=e=>{guideEnd();stick=e.pointerId;$('stick').setPointerCapture(stick);joystick(e)}
$('stick').onpointermove=joystick
function release(){stick=null;joy.x=joy.y=0;$('stick').firstChild.style.transform='none'}
$('stick').onlostpointercapture=release
addEventListener('blur',()=>{keys.clear();drag=null;release()})
let suit=0,angle=pi-.32,spin=null,preview
const mirror=$('mirror'),closet=$('closet')
const fitScene=new T.Scene(),fitCam=new T.OrthographicCamera(-.84,.84,1.2,-1.2,.05,15)
fitCam.position.set(0,1.52,5);fitCam.lookAt(0,1,0)
const keyLight=new T.DirectionalLight(0xfff6eb,2.45)
keyLight.position.set(2,4,4);fitScene.add(keyLight,new T.HemisphereLight(0xf7faff,0xfff7ef,1.75))
function showSuit(save=true){
 suits.forEach((group,i)=>group.forEach(o=>o.visible=suit===i))
 $('styles').querySelectorAll('[data-suit]').forEach((b,i)=>b.setAttribute('aria-pressed',suit===i))
 $('bagToggle').textContent=bag.visible?'取下书包':'背上书包'
 if(save)try{localStorage.setItem('fxUniformV1',JSON.stringify([suit,bag.visible]))}catch{}
 if(closet.hidden)return
 if(!preview)preview=new T.WebGLRenderer({canvas:mirror,antialias:true,alpha:true})
 const outfit=body.clone()
 outfit.position.set(0,0,0);outfit.rotation.set(0,angle,0)
 legs.forEach(([l],i)=>{
 const leg=outfit.children[body.children.indexOf(l)]
 leg.rotation.set(0,0,0);leg.children[0].rotation.set(0,0,0)
 outfit.children[body.children.indexOf(arms[i])].rotation.set(.06,0,i?.12:-.12)
 })
 fitScene.add(outfit);preview.render(fitScene,fitCam);fitScene.remove(outfit)
}
function toggleDress(){
 keys.clear();release();closet.hidden=!closet.hidden
 if(!closet.hidden){angle=pi-.32;showSuit(false);$('done').focus()}
 else screen.focus()
}
bag.visible=false
try{let [outfit,pack]=JSON.parse(localStorage.getItem('fxUniformV1')||'[0,false]');if([0,1,2].includes(outfit)){suit=outfit;bag.visible=!!pack}}catch{}
showSuit(false)
$('dress').onclick=$('exitDress').onclick=$('done').onclick=toggleDress
closet.onclick=e=>{if(e.target===closet)toggleDress()}
$('styles').querySelectorAll('[data-suit]').forEach((b,i)=>b.onclick=()=>{suit=i;showSuit()})
$('bagToggle').onclick=()=>{bag.visible=!bag.visible;angle=bag.visible?.45:pi-.32;showSuit()}
mirror.onpointerdown=e=>{mirror.setPointerCapture(e.pointerId);spin=e.clientX}
mirror.onpointermove=e=>{if(spin!==null){angle+=(e.clientX-spin)*.022;spin=e.clientX;showSuit(false)}}
mirror.onlostpointercapture=()=>spin=null
function enterAtHash(){
 const key=location.hash.slice(1)
 let index={covered:20,trackside:21,pink:22,garden:16,pavilion:17,lane:18,gate:19,foyer:15,sign:14,food:12}[key]
 if(/^spot-(?:[1-9]|1[0-9]|2[0-3])$/.test(key))index=Number(key.slice(5))-1
 go(index??0)
 if(/^floor-[1-9]$/.test(key))studyFloor(Number(key.slice(6))-1)
 if(/^(gym|library)-[123]$/.test(key))switchFloor(key.split('-')[0],Number(key.at(-1)))
 if(key==='route')startWalk()
 if(key==='compare')align()
 if(key==='map'){toggleMap(true);$('loading').hidden=true}
}
enterAtHash()
addEventListener('hashchange',enterAtHash)
let then=performance.now(),last=0
function animate(t){
 requestAnimationFrame(animate)
 let dt=min(.1,(t-then)/1000);then=t
 if(mapOpen()||!closet.hidden||document.hidden)return
 clock+=dt;update(dt);cameraMove();entryPin();surveyMarks();fountainTick(clock);impactRings(clock)
 const here=current()
 $('level').hidden=!levelOf()||!!guide
 localLight.position.set(pos.x,walkBase+2.46,pos.z)
 localLight.intensity=bird?0:here.includes('大厅')?16:here.includes('层')?(lightIndex===2?14:6):lightIndex===2?2:0
 // Project the moving figure onto the pavement.
 const delta=sun.position.clone().sub(sun.target.position)
 const sx=-delta.x/delta.y,sz=-delta.z/delta.y
 player.updateMatrixWorld(true)
 for(let [o,src] of shadowPairs){
 const center=src.getWorldPosition(V());if(src===body)center.y+=1.02
 center.x+=sx*(center.y-.07);center.z+=sz*(center.y-.07);center.y=finishedLevel(pos.x,pos.z)+.009
 o.position.copy(center)
 o.rotation.y=Math.atan2(sx,sz)
 o.visible=!bird&&lightIndex!==2&&!here.includes('层')&&!here.includes('大厅')&&!here.includes('楼梯')
 }
 fall.forEach(([x,y,z,f],i)=>{
 M.compose(P.set(x+sin(clock+f),10-(clock*(.62+f*.046)+y)%10,z+cos(clock+f)),Q.setFromEuler(E.set(clock+f,clock*.8,f+clock*2)),S.set(.049,.091,.009))
 leaves.setMatrixAt(i,M)
 })
 leaves.instanceMatrix.needsUpdate=true
 if(t-last>60||!last||$('place').textContent!==here){last=t;$('place').textContent=here;drawMap()}
 renderer.render(scene,camera)
 $('loading').hidden=true
}
requestAnimationFrame(animate)
if(__EXPORT__){
 window.readGLB=async data=>{let g=await new GLTFLoader().parseAsync(data,'');let n=0,t=0;g.scene.traverse(o=>{if(o.isMesh){n++;t+=o.geometry.index.count/3;if(!Number.isFinite(o.geometry.boundingSphere.radius))throw Error(o.name)}});return [n,t,g.scene.children[0].children.map(m=>m.name)]}
 window.sim={coveredRoutes,edgeX,railX,switchFloor,courts,floorWalks,studyFloor,studies,get cutIndex(){return cutIndex},align,get guide(){return guide},startWalk,guideEnd,routeLength,chapters,libX,libZ,loftZ,get floor(){return walkBase},current,stairX,sportX,portal,colliders,trees,gardenPos,gardenPaths,laneTrace,pose:(x,z,a,p=-.07,f=false)=>{bird=false;first=f;yaw=a;pitch=p;walkBase=.07;pos.set(x,.07,z);player.rotation.y=-a;setMode()},go,spots,pos,collides,move,buildings,renderer,camera,keys,update,info:()=>[pos.x,pos.z,yaw,first,bird,player.visible,renderer.info.render.triangles]}
 window.exportWorld=async()=>{
 campus.name='复旦大学附属复兴中学'
 const groups=new Map()
 for(let m of [...campus.children]){
 const key=m.name.split(' · ')[0]
 if(!groups.has(key)){let g=new T.Group();g.name=key;groups.set(key,g);campus.add(g)}
 groups.get(key).add(m);m.geometry=mergeVertices(m.geometry,.00001)
 if(m.material.isMeshLambertMaterial){
 const orig=m.material
 m.material=new T.MeshStandardMaterial({map:orig.map,vertexColors:true,color:orig.color,roughness:.84,metalness:0,alphaTest:orig.alphaTest,transparent:orig.transparent,opacity:orig.opacity,emissive:orig.emissive,emissiveIntensity:orig.emissiveIntensity,side:orig.side})
 m.material.name=orig.name
 }
 }
 const out=await new GLTFExporter().parseAsync(campus,{binary:true})
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([out]));a.download='Fuxing.glb';a.click()
 }
}


