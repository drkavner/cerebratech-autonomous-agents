#!/usr/bin/env node
/**
 * Cerebratech Visual Office Dashboard Server
 * Serves the 8-bit office workspace visualization
 */

const http = require('http');
const fs = require('fs').promises;
const path = require('path');
const WebSocket = require('ws');

const PORT = 8080;
const ORCHESTRATOR_URL = 'http://localhost:3000';

// Create HTTP server
const server = http.createServer(async (req, res) => {
  if (req.url === '/' || req.url === '/index.html') {
    try {
      const html = await fs.readFile(path.join(__dirname, 'dashboard', 'index.html'), 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(html);
    } catch (err) {
      res.writeHead(500);
      res.end('Dashboard error: ' + err.message);
    }
  } else if (req.url === '/status') {
    // Proxy to orchestrator
    try {
      const response = await fetch(ORCHESTRATOR_URL + '/status');
      const data = await response.text();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(data);
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Orchestrator not available' }));
    }
  } else {
    res.writeHead(404);
    res.end('Not found');
  }
});

// Create WebSocket server
const wss = new WebSocket.Server({ server });

wss.on('connection', (ws) => {
  console.log('📱 Dashboard connected');
  
  ws.send(JSON.stringify({
    type: 'welcome',
    message: 'Connected to Cerebratech Office'
  }));

  // Send periodic updates
  const interval = setInterval(async () => {
    try {
      const response = await fetch(ORCHESTRATOR_URL + '/status');
      const status = await response.json();
      
      ws.send(JSON.stringify({
        type: 'status_update',
        data: status
      }));
    } catch (err) {
      console.log('Status update failed:', err.message);
    }
  }, 5000);

  ws.on('close', () => {
    clearInterval(interval);
    console.log('📱 Dashboard disconnected');
  });
});

server.listen(PORT, () => {
  console.log('🖥️  Cerebratech Office Dashboard');
  console.log('   http://100.113.137.105:' + PORT);
  console.log('   WebSocket: ws://100.113.137.105:' + PORT);
  console.log('');
  console.log('   Orchestrator: ' + ORCHESTRATOR_URL);
  console.log('');
  console.log('✨ Dashboard ready!');
});
