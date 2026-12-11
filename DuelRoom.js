const { Room } = require('@colyseus/core');

function finiteNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

class DuelRoom extends Room {
  onCreate(options = {}) {
    this.maxClients = 2;
    this.autoDispose = true;
    this.mode = options.mode === 'friend' ? 'friend' : 'public';

    // Private friend rooms should not be selected by public matchmaking.
    if (this.mode === 'friend' && typeof this.setPrivate === 'function') {
      this.setPrivate(true);
    }

    this.onMessage('state', (client, data) => {
      if (!data || typeof data !== 'object') return;

      // Only relay the small set of values used by the HTML client.
      const state = {
        x: finiteNumber(data.x),
        y: finiteNumber(data.y),
        z: finiteNumber(data.z),
        rx: finiteNumber(data.rx),
        ry: finiteNumber(data.ry),
        rz: finiteNumber(data.rz),
        color: Math.max(0, Math.min(0xffffff, Math.floor(finiteNumber(data.color, 0x37c6e0)))),
        jet: Boolean(data.jet)
      };

      // Send this player's position to the other player, not back to itself.
      this.broadcast('state', state, { except: client });
    });
  }

  onJoin(client) {
    this.broadcast('count', { players: this.clients.length });
  }

  onLeave(client, consented) {
    this.broadcast('count', { players: this.clients.length });
  }
}

module.exports = { DuelRoom };
