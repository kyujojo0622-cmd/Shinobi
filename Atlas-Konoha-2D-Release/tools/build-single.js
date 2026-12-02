// Fabrique JOUER.html : tout le jeu (CSS, polices, JS) dans UN seul fichier, à double-cliquer.
const fs = require('fs'), path = require('path');
const app = path.join(__dirname, '..', 'app'), out = process.argv[2] || path.join(__dirname, '..', 'dist', 'Atlas-FR', 'JOUER.html');
const html = fs.readFileSync(path.join(app, 'index.html'), 'utf8');
let css = fs.readFileSync(path.join(app, 'css', 'style.css'), 'utf8');
css = css.replace(/url\(\.\.\/assets\/fonts\/([^)]+)\)/g, (m, f) => 'url(data:font/ttf;base64,' + fs.readFileSync(path.join(app, 'assets', 'fonts', f)).toString('base64') + ')');
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const js0 = scripts.map((s) => '/* ' + s + ' */\n' + fs.readFileSync(path.join(app, s), 'utf8').replace(/<\/script/gi, '<\\/script')).join('\n;\n');
const sheet = fs.readFileSync(path.join(app, 'assets', 'world2d', 'shinobi_sheet.png')).toString('base64');
const js = js0.replaceAll('assets/world2d/shinobi_sheet.png', 'data:image/png;base64,' + sheet);
const single = html
  .replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; font-src data:; connect-src \'none\'">')
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>\n' + css + '\n</style>')
  .replace(/<script src="[^"]+"><\/script>\n?/g, '')
  .replace('</body>', () => '<script>\n' + js + '\n</script>\n</body>');
fs.writeFileSync(out, single);
console.log('JOUER.html', (single.length / 1024).toFixed(0), 'Ko,', scripts.length, 'scripts');
