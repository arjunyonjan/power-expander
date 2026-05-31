const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const JSON_FILE = path.join(__dirname, '..', 'data', 'shortcuts.json');
const HTML_FILE = path.join(__dirname, '..', 'web', 'index.html');
const LOG_FILE = path.join(__dirname, '..', 'data', 'expansion.log');

// Ensure data directory exists
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

// Ensure log file exists
if (!fs.existsSync(LOG_FILE)) fs.writeFileSync(LOG_FILE, '', 'utf8');

function logExpansion(alias, value) {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] ${alias} -> ${value.substring(0, 100)}${value.length > 100 ? '...' : ''}\n`;
    fs.appendFileSync(LOG_FILE, logEntry, 'utf8');
}

const server = http.createServer((req, res) => {
    console.log(`${req.method} ${req.url}`);
    
    if (req.url === '/') {
        fs.readFile(HTML_FILE, 'utf8', (err, data) => {
            if (err) {
                console.error('Error reading HTML:', err);
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                res.end('Error loading page: ' + err.message);
                return;
            }
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(data);
        });
    }
    else if (req.url === '/api/list') {
        try {
            const data = fs.existsSync(JSON_FILE) ? JSON.parse(fs.readFileSync(JSON_FILE, 'utf8')) : {};
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(data));
        } catch (err) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: err.message }));
        }
    }
    else if (req.url === '/api/add' && req.method === 'POST') {
        let body = '';
        req.on('data', c => body += c);
        req.on('end', () => {
            try {
                const { alias, value } = JSON.parse(body);
                const data = fs.existsSync(JSON_FILE) ? JSON.parse(fs.readFileSync(JSON_FILE, 'utf8')) : {};
                data[alias] = value;
                fs.writeFileSync(JSON_FILE, JSON.stringify(data, null, 2), 'utf8');
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ ok: true }));
            } catch (err) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: err.message }));
            }
        });
    }
    else if (req.url === '/api/delete' && req.method === 'POST') {
        let body = '';
        req.on('data', c => body += c);
        req.on('end', () => {
            try {
                const { alias } = JSON.parse(body);
                const data = fs.existsSync(JSON_FILE) ? JSON.parse(fs.readFileSync(JSON_FILE, 'utf8')) : {};
                delete data[alias];
                fs.writeFileSync(JSON_FILE, JSON.stringify(data, null, 2), 'utf8');
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ ok: true }));
            } catch (err) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: err.message }));
            }
        });
    }
    else if (req.url === '/api/logs') {
        try {
            const logs = fs.existsSync(LOG_FILE) ? fs.readFileSync(LOG_FILE, 'utf8') : '';
            const entries = logs.split('\n').filter(l => l.trim()).map(l => {
                const m = l.match(/\[(.*?)\] (.*?) -> (.*)/);
                return m ? { timestamp: m[1], alias: m[2], preview: m[3] } : null;
            }).filter(l => l).reverse().slice(0, 100);
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(entries));
        } catch (err) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: err.message }));
        }
    }
    else if (req.url === '/api/stats') {
        try {
            const data = fs.existsSync(JSON_FILE) ? JSON.parse(fs.readFileSync(JSON_FILE, 'utf8')) : {};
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
        } catch (err) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: err.message }));
        }
    }
    else if (req.url === '/api/clear-logs' && req.method === 'POST') {
        try {
            fs.writeFileSync(LOG_FILE, '', 'utf8');
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ ok: true }));
        } catch (err) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: err.message }));
        }
    }
    else if (req.url === '/api/log' && req.method === 'POST') {
        let body = '';
        req.on('data', c => body += c);
        req.on('end', () => {
            try {
                const { alias, value } = JSON.parse(body);
                logExpansion(alias, value);
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ ok: true }));
            } catch (err) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: err.message }));
            }
        });
    }
    else {
        res.writeHead(404);
        res.end('Not found');
    }
});

server.listen(PORT, () => {
    console.log(`✅ Server: http://localhost:${PORT}`);
    console.log(`📁 JSON: ${JSON_FILE}`);
    console.log(`📄 HTML: ${HTML_FILE}`);
    const cmd = process.platform === 'win32' ? 'start' : (process.platform === 'darwin' ? 'open' : 'xdg-open');
    require('child_process').exec(`${cmd} http://localhost:${PORT}`);
});