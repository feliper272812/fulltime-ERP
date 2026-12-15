const path = require('path');
/* =========================================================
  ARQUIVO: server.js - FULLTIME ERP (OOP via FullTimeServer)
  Autor: Felipe Rodrigues - FullTime Technology (2026)
========================================================= */

const fs = require('fs');
const coreIrmaoPath = path.resolve(__dirname, '..', 'fulltime-core');
const { FullTimeServer } = fs.existsSync(coreIrmaoPath)
  ? require(coreIrmaoPath)
  : require('fulltime-core');

class FullTimeERPServer extends FullTimeServer {
  constructor() {
    super({
      appName: 'FullTime ERP',
      logPrefix: 'fulltime-erp',
      rootDir: __dirname
    });
  }

  registerRoutes(app) {
    app.use('/', require('./routes/clientes'));
    app.use('/fornecedores', require('./routes/fornecedores'));
    app.use('/', require('./routes/produtos'));
    app.use('/', require('./routes/orcamentos'));
    app.use('/os', require('./routes/ordens-servico'));
  }
}

const server = new FullTimeERPServer();
server.start().catch((err) => {
  server.logger.fatal({ err }, 'Falha crítica ao iniciar o FullTime ERP.');
  process.exitCode = 1;
});
