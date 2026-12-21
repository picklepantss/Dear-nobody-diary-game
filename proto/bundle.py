# one self-contained file to play anywhere: the font, Bea's rig and her voice inlined
import base64, csv, json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
s = open('rehearsal.html').read()
font = base64.b64encode(open('../assets/nanum-pen-script.woff2', 'rb').read()).decode()
rows = list(csv.reader(open('vo/lines.tsv'), delimiter='\t'))
vo = {r[0]: base64.b64encode(open('vo/' + r[0] + '.mp3', 'rb').read()).decode() for r in rows if os.path.exists('vo/' + r[0] + '.mp3')}
vomap = {r[1]: r[0] for r in rows}
s = s.replace('url(../assets/nanum-pen-script.woff2)', 'url(data:font/woff2;base64,' + font + ')').replace('<script src="bea-rig.js"></script>', '<script>\n' + open('bea-rig.js').read() + '\n</script>').replace('<script src="hand-felix.js"></script>', '<script>\n' + open('hand-felix.js').read() + '\n</script>')
s = s.replace('/*VO*/{}/*VO*/', json.dumps(vo)).replace('/*VOMAP*/{}/*VOMAP*/', json.dumps(vomap))
open('rehearsal-play.html', 'w').write(s); print(len(s), len(vo), 'lines')
