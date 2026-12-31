const {chromium}=require('playwright');const fs=require('fs');
const src=fs.readFileSync('a.html','utf8').replace("c.save();c.translate(3,-312);c.rotate(.2);","c.beginPath();c.moveTo(-20,-292);c.lineTo(-8,-330);c.lineTo(14,-330);c.lineTo(22,-292);c.fill();c.save();c.translate(3,-312);c.rotate(.2);");
const f=w=>fs.readFileSync(`package/files/cinzel-latin-${w}-normal.woff2`).toString('base64');
const css=`<style>${[600,700].map(w=>`@font-face{font-family:Cz;font-weight:${w};src:url(data:font/woff2;base64,${f(w)})}`).join('')}</style>`;
const lib=`
const SKY=[[0,'#07112e'],[.42,'#123a5c'],[.72,'#2f7f86'],[.9,'#e3b06a']];
function sky(st){const g=X.createLinearGradient(0,0,0,H);st.forEach(([p,k])=>g.addColorStop(p,k));X.fillStyle=g;X.fillRect(0,0,W,H)}
function st(n,ym,s){for(let i=0;i<n;i++){X.globalAlpha=.3+.6*rnd(i+9);X.fillStyle='#fff2d8';X.beginPath();X.arc(rnd(i)*W,rnd(i+500)*ym,(.8+rnd(i+77)*2)*s,0,7);X.fill()}X.globalAlpha=1}
function ros(x,y,r0,step,n0,k,lw,al){X.strokeStyle='rgba(255,225,160,'+al+')';X.lineWidth=lw;for(let i=0;i<k;i++){X.beginPath();const n=n0+i*4,r=r0+i*step;for(let j=0;j<=n*2;j++){const a=j*P/n,q=j%2?r*.9:r;X.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}X.stroke()}}
function sky2(y,col,seed,h,s=1){for(let x=0;x<W/s;x+=1300){X.save();X.scale(s,s);X.translate(x,0);X.beginPath();X.rect(0,0,1302,3000);X.clip();skyline(X,y/s,col,seed+x/1300*7,h);X.restore()}}
function hill(x,y,rx,ry){X.fillStyle='#081120';X.beginPath();X.ellipse(x,y+ry,rx,ry,0,0,7);X.fill();X.fillRect(0,y+ry,W,H)}
function motes(x,y,s,n){X.save();X.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const a=i*.7,r=(150+rnd(i)*300)*s;X.fillStyle='rgba(255,215,140,'+(.3+.5*rnd(i+3))+')';X.beginPath();X.arc(x+Math.cos(a)*r,y-rnd(i+4)*560*s,(1.5+3*rnd(i+9))*s,0,7);X.fill()}X.restore()}
function avatar(){sky(SKY);st(110,700,1.4);ros(540,520,440,44,12,2,4,.4);moon(X,540,520,370);sky2(960,'#12283f',12,90);hill(540,950,760,60);
 motes(540,960,1.2,36);sil(X,k=>dervish(k,526,968,1.66,.35),'#0a1022','#ffe2a4',5,4);
 const g=X.createRadialGradient(540,540,430,540,540,560);g.addColorStop(0,'rgba(5,8,22,0)');g.addColorStop(1,'rgba(5,8,22,.55)');X.fillStyle=g;X.fillRect(0,0,W,H);
 X.strokeStyle='#e9b65c';X.lineWidth=14;X.beginPath();X.arc(540,540,524,0,7);X.stroke()}
function cover(cx,cy,s,tw){ // cx,cy centre of safe area
 sky(SKY);st(W/9|0,cy+60*s,1.2*s);const mx=cx-395*s,by=cy+190*s;ros(mx,cy,225*s,34*s,12,3,2.5*s,.3);moon(X,mx,cy,195*s);
 sky2(by+25*s,'#1b4a63',5,70*s,1);sky2(by+75*s,'#12283f',47,100*s,1);hill(W/2,by+8*s,W*.85,90*s);
 motes(mx,by,s*.9,40);sil(X,k=>dervish(k,mx-8*s,by+20*s,.86*s,.35),'#0a1022','#ffe2a4',3,2);
 X.textAlign='left';X.textBaseline='alphabetic';X.shadowColor='rgba(4,8,24,.8)';X.shadowBlur=22*s;const tx=cx-110*s;
 X.fillStyle='#fff4dc';X.font='700 '+138*s+'px Cz';X.fillText('MRODIL01',tx,cy-8*s);
 const w=X.measureText('MRODIL01').width;X.fillStyle='#e9b65c';X.fillRect(tx,cy+28*s,w,4*s);
 X.fillStyle='#ffcf78';X.font='600 '+50*s+'px Cz';let a='RUMI STORIES & WISDOM',fs=50*s;while(X.measureText(a).width>w){fs-=1;X.font='600 '+fs+'px Cz'}X.fillText(a,tx,cy+96*s);X.shadowBlur=0}
`;
(async()=>{const br=await chromium.launch();
for(const [n,w,h,call] of [['avatar',1080,1080,'avatar()'],['youtube-banner',2560,1440,'cover(1280,720,1)'],['facebook-cover',1640,624,'cover(820,300,.86)']]){
 const p=await br.newPage();p.on('pageerror',e=>console.log(n,e.message));
 fs.writeFileSync('t.html',css+src.replace('width=1080 height=1920',`width=${w} height=${h}`).replace('W=1080,H=1920',`W=${w},H=${h}`).replace(/<\/script>\s*$/,lib+'</script>'));
 await p.goto('file://'+__dirname+'/t.html');
 const d=await p.evaluate(async c=>{await document.fonts.load('700 50px Cz');await document.fonts.load('600 50px Cz');X.setTransform(1,0,0,1,0,0);eval(c);return C.toDataURL('image/png').slice(22)},call);
 fs.writeFileSync(n+'.png',Buffer.from(d,'base64'))}
await br.close()})()
