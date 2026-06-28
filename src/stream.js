'use strict';

// Server-Sent Events hub: maps a user id to their open connections so we can
// push live notifications and messages without polling or extra dependencies.
const clients = new Map();

function add(userId, res) {
  if (!clients.has(userId)) clients.set(userId, new Set());
  clients.get(userId).add(res);
}

function remove(userId, res) {
  const set = clients.get(userId);
  if (set) {
    set.delete(res);
    if (!set.size) clients.delete(userId);
  }
}

function send(userId, event, data) {
  const set = clients.get(userId);
  if (!set) return;
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of set) {
    try {
      res.write(payload);
    } catch (e) {}
  }
}

module.exports = { add, remove, send };
