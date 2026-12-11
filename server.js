const express = require('express');
const http = require('http');
const { Server } = require('@colyseus/core');
const { WebSocketTransport } = require('@colyseus/ws-transport');
const { DuelRoom } = require('./rooms/DuelRoom');

const app = express();
app.get('/', (_req, res) => {
  res.status(200).send('SkyAce3D multiplayer server is running.');
});
app.get('/health', (_req, res) => {
  res.status(200).json({ ok: true, service: 'SkyAce3D', time: new Date().toISOString() });
});

const httpServer = http.createServer(app);
const gameServer = new Server({
  transport: new WebSocketTransport({ server: httpServer })
});

gameServer.define('duel', DuelRoom);

const port = Number(process.env.PORT) || 2567;
gameServer.listen(port).then(() => {
  console.log(`SkyAce3D server listening on port ${port}`);
}).catch((err) => {
  console.error('Failed to start SkyAce3D server:', err);
  process.exit(1);
});
