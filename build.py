# Bundle src/ + assets/ into a single offline index.html
import base64, json, subprocess, os
R = os.path.dirname(os.path.abspath(__file__))
os.chdir(R)
esbuild = os.path.join('node_modules', '.bin', 'esbuild.cmd' if os.name == 'nt' else 'esbuild')
r = subprocess.run([esbuild, 'src/main.js', '--bundle', '--minify', '--format=iife',
                    '--target=es2019', '--legal-comments=none', '--outfile=dist_bundle.js'], capture_output=True, text=True)
print(r.stdout, r.stderr); assert r.returncode == 0
js = open('dist_bundle.js', encoding='utf-8').read().replace('</script', '<\\/script'); os.remove('dist_bundle.js')
frogs = ['data:image/png;base64,' + base64.b64encode(open(f'assets/{c}.png', 'rb').read()).decode() for c in ['n_front', 'n_front2', 'n_back']]
html = open('src/shell.html', encoding='utf-8').read().replace('__FROGS__', json.dumps(frogs)).replace('__BUNDLE__', js)
open('index.html', 'w', encoding='utf-8').write(html)
print('index.html', os.path.getsize('index.html'))
