import hashlib,base64
src='src/'
lib=open('vendor/peerjs.min.js','rb').read()
sri='sha384-'+base64.b64encode(hashlib.sha384(lib).digest()).decode()
html=open(src+'shell.html').read()
html=html.replace('<script src="https://unpkg.com/peerjs@1.5.5/dist/peerjs.min.js"></script>',f'<script src="https://unpkg.com/peerjs@1.5.5/dist/peerjs.min.js" integrity="{sri}" crossorigin="anonymous"></script>')
games='\n'.join(open(src+f).read() for f in ['lib.js','omok.js','janggi.js','chess.js','go.js','othello.js','connect4.js','checkers.js','dots.js','kalah.js','mill.js','rummy.js','cards.js'])
core=open(src+'core.js').read()
html=html.replace('<!--GAMES-->','<script id="games">\n'+games+'\n</script>\n<script>\n'+core+'\n</script>')
open('index.html','w').write(html)
print(len(html.splitlines()),'lines')
