/* The app on this computer for the tests, and what every test needs. answer: the stand-in database of tests/clinic.cjs. */
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), root = path.resolve(__dirname, '..');
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', m4a: 'audio/mp4', mp3: 'audio/mpeg', woff2: 'font/woff2', json: 'application/json' };
exports.playwright = require(process.env.PLAYWRIGHT || '../../vocabulary-builder/node_modules/playwright');
exports.serve = answer => new Promise(ready => { const server = http.createServer((req, res) => {
    if (req.url === '/stand-in' && answer) { let body = ''; req.on('data', part => { body += part; }).on('end', () => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(answer(JSON.parse(body)))); }); return; }
    const file = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!file.startsWith(root)) { res.writeHead(403); res.end(); return; }
    fs.readFile(file, (e, data) => { const range = /bytes=(\d+)-(\d*)/.exec(req.headers.range || ''), type = { 'Content-Type': TYPES[file.split('.').pop()] || 'text/plain', 'Accept-Ranges': 'bytes' }; if (e) { res.writeHead(404); res.end(); return; } if (!range) { res.writeHead(200, type); res.end(data); return; } const from = +range[1], to = Math.min(range[2] ? +range[2] : data.length - 1, data.length - 1); res.writeHead(206, { ...type, 'Content-Range': `bytes ${from}-${to}/${data.length}`, 'Content-Length': to - from + 1 }); res.end(data.subarray(from, to + 1)); });
}); server.listen(0, () => ready({ server, port: server.address().port })); });
