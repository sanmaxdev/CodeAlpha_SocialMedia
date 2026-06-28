'use strict';

const express = require('express');
const { userFromJwt } = require('../auth');
const stream = require('../stream');

const router = express.Router();

router.get('/', (req, res) => {
  const user = userFromJwt(req.query.token);
  if (!user) return res.status(401).end();

  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  if (res.flushHeaders) res.flushHeaders();
  res.write('retry: 5000\n\n');

  stream.add(user.id, res);
  const heartbeat = setInterval(() => {
    try {
      res.write(': heartbeat\n\n');
    } catch (e) {}
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    stream.remove(user.id, res);
  });
});

module.exports = router;
