const fs=require('fs')
const bundle=require('esbuild').buildSync({entryPoints:['game.js'],bundle:true,minify:true,write:false,define:{'__EXPORT__':String(!!process.argv[2])}}).outputFiles[0].text
fs.writeFileSync(process.argv[2]||'复兴校园漫游.html',fs.readFileSync('ui.html','utf8').replace('/*APP*/',()=>bundle.replace(/<\/script/gi,'<\\/script'))+'\n<!--\n'+fs.readFileSync('node_modules/three/LICENSE','utf8')+'\n-->')
