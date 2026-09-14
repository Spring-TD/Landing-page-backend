'use strict';

/**
 * Vercel serverless entry. NestJS is compiled with `tsc` first (`vercel-build`)
 * so decorator metadata is preserved — @vercel/node's TS transform cannot do that.
 */
let serverPromise;

function getServer() {
  if (!serverPromise) {
    const { getExpressInstance } = require('../dist/bootstrap');
    serverPromise = getExpressInstance();
  }
  return serverPromise;
}

module.exports = async (req, res) => {
  const server = await getServer();
  server(req, res);
};
