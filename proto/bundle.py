import base64
s=open('proto/rehearsal.html').read()
font=base64.b64encode(open('assets/nanum-pen-script.woff2','rb').read()).decode()
open('proto/rehearsal-play.html','w').write(s.replace('url(../assets/nanum-pen-script.woff2)','url(data:font/woff2;base64,'+font+')').replace('<script src="bea-rig.js"></script>','<script>\n'+open('proto/bea-rig.js').read()+'\n</script>'))
