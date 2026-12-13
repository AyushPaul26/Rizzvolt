const fs = require('node:fs')
const dir='assets/wallpapers/'
const names=fs.readFileSync(dir+'CREDITS.md','utf8').split('\n').filter(x=>x.startsWith('- w')).map(x=>x.split(' · ')[1])
if(names.length!==25)throw Error('Expected 25 wallpapers')
const cards=names.map((name,i)=>'<figure><div style="background-image:url(data:image/jpeg;base64,'+fs.readFileSync(dir+'t'+i+'.jpg').toString('base64')+')"><strong>09:41</strong><span>⚡ 68% &nbsp; | &nbsp; Target 85%</span></div><figcaption>'+name+'</figcaption></figure>').join('')
fs.writeFileSync('../deliverables/Rizzvolt-Gallery.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Rizzvolt • Wallpaper collection</title>
<style>
body{background:#fff9f3;color:#392332;font:16px system-ui;margin:4% auto;padding:0 4%;max-width:1220px}
b{color:#933956}h1{font: bold clamp(32px,5vw,62px) Georgia;letter-spacing:-.04em;margin:15px 0}
main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(165px,44%),1fr));gap:26px 3%;margin:32px 0}
figure{margin:0}div{position:relative;isolation:isolate;aspect-ratio:9/17;background-position:center;background-size:cover;border-radius:24px;overflow:hidden;color:white;display:flex;flex-direction:column;justify-content:space-between;align-items:center}
div:before{position:absolute;inset:0;content:"";background:linear-gradient(#25132588,transparent 43%,transparent 70%,#25132566);z-index:-1}
strong{font-size:clamp(24px,3.2vw,39px);margin-top:18%;font-weight:400}
span{font-size:clamp(10px,1.2vw,14px);font-weight:600;background:#241222de;padding:10px 12px;border-radius:22px;margin-bottom:13%}
figcaption{font-weight:600;padding:10px 2px}p{color:#755e69}
</style>
<b>✿ &nbsp; Rizzvolt</b><h1>Wallpaper collection</h1><p>20 photographs and 5 original illustrations. Sample previews show a 68% charge and an 85% target.</p><main>${cards}</main></html>`)