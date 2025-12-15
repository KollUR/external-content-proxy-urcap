/**
 * Test External Server
 * 
 * Simulates an external webserver with realistic security headers
 * that would normally block iframe embedding.
 * 
 * Run with: node server.js
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const HOST = '0.0.0.0'; // Bind to all interfaces (important for external access!)

const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
    const clientIP = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const timestamp = new Date().toISOString();
    
    console.log(`[${timestamp}] ${req.method} ${req.url} - from ${clientIP}`);

    // Set security headers that would block direct iframe embedding
    // The proxy should handle these by stripping/rewriting them
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Content-Security-Policy', "frame-ancestors 'self'");
    
    // Set a cookie to test cookie rewriting
    res.setHeader('Set-Cookie', [
        `server_session=sess_${Date.now()}; Path=/; HttpOnly; SameSite=Strict; Max-Age=3600`,
        `server_id=srv_${Math.random().toString(36).substr(2, 8)}; Path=/; SameSite=Lax; Max-Age=3600`
    ]);

    // API endpoint for testing
    if (req.url === '/api/test' || req.url.endsWith('/api/test')) {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({
            success: true,
            message: 'API endpoint working!',
            timestamp: timestamp,
            clientIP: clientIP,
            headers: {
                host: req.headers.host,
                'user-agent': req.headers['user-agent'],
                'x-forwarded-for': req.headers['x-forwarded-for'] || 'not set',
                'x-real-ip': req.headers['x-real-ip'] || 'not set'
            }
        }, null, 2));
        return;
    }

    // Health check
    if (req.url === '/health' || req.url.endsWith('/health')) {
        res.setHeader('Content-Type', 'text/plain');
        res.end('OK - Test server is healthy!');
        return;
    }

    // Serve static files
    let filePath = req.url === '/' ? '/index.html' : req.url;
    // Handle proxy paths - strip /proxy prefix if present
    filePath = filePath.replace(/^\/proxy/, '');
    filePath = path.join(__dirname, filePath);

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (err, content) => {
        if (err) {
            if (err.code === 'ENOENT') {
                // File not found - serve index.html for SPA-like behavior
                fs.readFile(path.join(__dirname, 'index.html'), (err2, indexContent) => {
                    if (err2) {
                        res.writeHead(404, { 'Content-Type': 'text/plain' });
                        res.end('404 - File not found');
                    } else {
                        res.writeHead(200, { 'Content-Type': 'text/html' });
                        res.end(indexContent);
                    }
                });
            } else {
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                res.end('500 - Server error');
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content);
        }
    });
});

server.listen(PORT, HOST, () => {
    const interfaces = require('os').networkInterfaces();
    const addresses = [];
    
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) {
                addresses.push(iface.address);
            }
        }
    }

    console.log(`
╔══════════════════════════════════════════════════════════════════╗
║                    TEST EXTERNAL SERVER                          ║
╠══════════════════════════════════════════════════════════════════╣
║                                                                  ║
║  Server running on port ${PORT}                                     ║
║                                                                  ║
║  Access URLs:                                                    ║
║    Local:    http://localhost:${PORT}                               ║
${addresses.map(addr => `║    Network:  http://${addr}:${PORT}`.padEnd(67) + '║').join('\n')}
║                                                                  ║
╠══════════════════════════════════════════════════════════════════╣
║  This server simulates a real external server with:             ║
║                                                                  ║
║    ✓ X-Frame-Options: SAMEORIGIN                                ║
║    ✓ Content-Security-Policy: frame-ancestors 'self'            ║
║    ✓ SameSite cookies (Strict and Lax)                          ║
║                                                                  ║
║  Without proxy: Would be blocked in iframe ❌                   ║
║  With proxy:    Works perfectly ✅                               ║
║                                                                  ║
╠══════════════════════════════════════════════════════════════════╣
║  Configure nginx.conf in proxy-test-backend:                    ║
║                                                                  ║
║    set $backend "${addresses[0] || 'YOUR_IP'}:${PORT}";                          ║
║                                                                  ║
╚══════════════════════════════════════════════════════════════════╝
    `);
});

