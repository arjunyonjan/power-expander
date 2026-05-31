const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const FILE = 'shortcuts.json';
const LOG_FILE = 'expansion.log';
const HTML_FILE = 'index.html';

if (!fs.existsSync(LOG_FILE)) {
    fs.writeFileSync(LOG_FILE, '', 'utf8');
}

function logExpansion(alias, value) {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] ${alias} -> ${value.substring(0, 100)}${value.length > 100 ? '...' : ''}\n`;
    fs.appendFileSync(LOG_FILE, logEntry, 'utf8');
}

const server = http.createServer((req, res) => {
    // Serve HTML file
    if (req.url === '/') {
        fs.readFile(HTML_FILE, 'utf8', (err, data) => {
            if (err) {
                res.writeHead(500);
                res.end('Error loading page');
                return;
            }
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(data);
        });
    }
    else if (req.url === '/api/list') {
        const data = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {};
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(data));
    }
    else if (req.url === '/api/add' && req.method === 'POST') {
        let body = '';
        req.on('data', c => body += c);
        req.on('end', () => {
            const { alias, value } = JSON.parse(body);
            const data = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {};
            data[alias] = value;
            fs.writeFileSync(FILE, JSON.stringify(data, null, 2), 'utf8');
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ ok: true }));
        });
    }
    else if (req.url === '/api/delete' && req.method === 'POST') {
        let body = '';
        req.on('data', c => body += c);
        req.on('end', () => {
            const { alias } = JSON.parse(body);
            const data = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {};
            delete data[alias];
            fs.writeFileSync(FILE, JSON.stringify(data, null, 2), 'utf8');
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ ok: true }));
        });
    }
    else if (req.url === '/api/logs') {
        const logs = fs.existsSync(LOG_FILE) ? fs.readFileSync(LOG_FILE, 'utf8') : '';
        const entries = logs.split('\n').filter(l => l.trim()).map(l => {
            const m = l.match(/\[(.*?)\] (.*?) -> (.*)/);
            return m ? { timestamp: m[1], alias: m[2], preview: m[3] } : null;
        }).filter(l => l).reverse().slice(0, 100);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(entries));
    }
    else if (req.url === '/api/stats') {
        const data = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {};
        const logs = fs.existsSync(LOG_FILE) ? fs.readFileSync(LOG_FILE, 'utf8') : '';
        const lastLine = logs.split('\n').filter(l => l.trim()).pop();
        let last = null;
        if (lastLine) { const m = lastLine.match(/\[(.*?)\]/); if (m) last = m[1]; }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
            totalShortcuts: Object.keys(data).length,
            totalExpansions: logs.split('\n').filter(l => l.trim()).length,
            lastExpansion: last
        }));
    }
    else if (req.url === '/api/clear-logs' && req.method === 'POST') {
        fs.writeFileSync(LOG_FILE, '', 'utf8');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true }));
    }
    else if (req.url === '/api/log' && req.method === 'POST') {
        let body = '';
        req.on('data', c => body += c);
        req.on('end', () => {
            const { alias, value } = JSON.parse(body);
            logExpansion(alias, value);
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ ok: true }));
        });
    }
    else {
        res.writeHead(404);
        res.end();
    }
});

server.listen(PORT, () => {
    console.log('Server: http://localhost:' + PORT);
    const cmd = process.platform === 'win32' ? 'start' : (process.platform === 'darwin' ? 'open' : 'xdg-open');
    require('child_process').exec(cmd + ' http://localhost:' + PORT);
});