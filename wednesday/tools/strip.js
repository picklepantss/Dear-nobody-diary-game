const { open, sheet } = require('./lib'); const fs=require('fs');
(async()=>{const [,,out,from,to,n,cols]=process.argv; const g=await open({}); const {page}=g; const dir=out+'-f'; fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir,{recursive:true});
 console.log(await page.evaluate("JSON.stringify(Object.fromEntries(KKEYS.map(k=>[k,+K[k].toFixed(1)])))+' END '+TEND.toFixed(1)"));
 await page.evaluate("window.__s=1; window.requestAnimationFrame=()=>0"); await page.waitForTimeout(200);
 const a=await page.evaluate(from), b=await page.evaluate(to), files=[]; 
 for(let i=0;i<+n;i++){const t=a+(b-a)*i/(n-1); await page.evaluate(`(()=>{const t=${t}; fast=false; const now=performance.now()+5000; OPENAT=-1e5; for(let j=8;j>=0;j--){ T=t-j*.03; last=now; draw(now);} })()`); const f=`${dir}/${String(i).padStart(2,'0')}_${t.toFixed(1)}.png`; await page.screenshot({path:f}); files.push(f);}
 await sheet(g.browser,files,out+'.png',+cols||8,+process.argv[7]||230); console.log('err',g.errors.slice(0,5)); await g.close();})();
