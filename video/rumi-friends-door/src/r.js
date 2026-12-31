const {chromium}=require('playwright');const fs=require('fs');const {spawn}=require('child_process');
(async()=>{const [,,mode,a,b]=process.argv;const br=await chromium.launch();const p=await br.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/a.html');await p.evaluate(()=>document.fonts.ready);
const g=t=>p.evaluate(t=>{draw(t);return C.toDataURL('image/jpeg',.93).slice(23)},t);
if(mode=='s'){for(const t of a.split(','))fs.writeFileSync(`s_${(+t).toFixed(1).padStart(4,'0')}.jpg`,Buffer.from(await g(+t),'base64'))}
else{const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-threads','1','-crf','17','-pix_fmt','yuv420p',`p_${a.padStart(5,'0')}.mp4`],{stdio:['pipe','inherit','inherit']});
for(let i=+a;i<+b;i++){if(!ff.stdin.write(Buffer.from(await g(i/30),'base64')))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',r))}
await br.close()})()
