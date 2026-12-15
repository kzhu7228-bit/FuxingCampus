const {chromium}=require('playwright')
;(async()=>{let b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{let p=await b.newPage({viewport:{width:640,height:420}})
await p.addInitScript(()=>{
let q=[],t
window.requestAnimationFrame=f=>q.push(f)
window.tick=(dt=.08)=>{t=(t||performance.now())+dt*1000;q.splice(0).forEach(f=>f(t))}
let C=CanvasRenderingContext2D.prototype
for(let k of ['translate','rotate']){let f=C[k];C[k]=function(...a){if(this.canvas.id==='radar')window[k]=a;return f.apply(this,a)}}
for(let k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
let c=WebGL2RenderingContext.prototype,fn=c[k];c[k]=function(...args){if(!window.fast)return fn.apply(this,args)}}
})
await p.goto(require('url').pathToFileURL(require('path').resolve('复兴校园漫游.html')).href)
console.log(await p.evaluate(()=>{
tick();window.fast=true
let log=[]
function key(code,d=0){let press=t=>window.dispatchEvent(new KeyboardEvent(t,{code}));press('keydown');while(d>1e-7){tick(Math.min(.098,d));d-=.098}press('keyup');tick()}
function check(x,z){if(Math.hypot(x-translate[0],z-translate[1])>.035)throw Error([x,z,'actual',...translate,...rotate])}
function walk(x,z){let dx=x-translate[0],dz=z-translate[1],a=Math.atan2(dx,-dz)-rotate[0];a=Math.atan2(Math.sin(a),Math.cos(a));key(a>0?'ArrowRight':'ArrowLeft',Math.abs(a)/2);key('KeyW',Math.hypot(dx,dz)/3.85);check(x,z)}
for(let [i,x,z,r] of [[17,-3.4,63.5,4.08],[18,18.2,59.3,3.77]]){
key('KeyM');document.querySelectorAll('#list button')[i-1].click();tick()
log.push([i,document.querySelector('#place').textContent,...translate])
let a=Math.atan2(translate[1]-z,translate[0]-x)
for(let j=0;j<=24;j++){let h=a+j*Math.PI/12;walk(x+r*Math.cos(h),z+r*Math.sin(h))}
if(i===18){walk(x,z);walk(x,50.8)}
}
for(let [i,path] of [
[21,[[0,-34],[0,-44.6],[-38.61,-44.6],[-38.61,-87.2],[-33,-87.2],[-33,-105.38]]],
[22,[[-42.8,30],[-42.8,9],[-45.92,9],[-45.92,-7],[-42.8,-7],[-42.8,-30]]],
[23,[[-143.9,79.6],[-153.1,79.6]]]]){
key('KeyM');document.querySelectorAll('#list button')[i-1].click();tick()
check(...path[0])
for(let pt of path.slice(1))walk(...pt)
log.push([i,document.querySelector('#place').textContent,...translate])
for(let pt of path.slice().reverse().slice(1))walk(...pt)
}
key('KeyP');for(let i=0;i<960&&!document.querySelector('#tourStrip').hidden;i++)tick(.099)
check(-33,-105.38);log.push(['PASS',...translate]);return log
}))
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
