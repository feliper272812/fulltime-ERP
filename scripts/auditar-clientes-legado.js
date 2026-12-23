/* =========================================================
   ARQUIVO: fulltime-ERP/scripts/auditar-clientes-legado.js
   DESCRIÇÃO: Audita e compara cadclientesPF/PJ.json com MySQL.
   TECNOLOGIAS: Node.js, MySQL2/Promise, @fulltime/core
   AUTOR: Felipe Rodrigues - FullTime Technology (2026)
   ========================================================= */
const fs = require('fs');
const path = require('path');

const satRoot = path.resolve(__dirname, '..');
const coreDir = path.resolve(satRoot, '..', 'fulltime-core');
const sharedMod = require(path.join(coreDir, 'private', 'js', 'shared'));
const shared = typeof sharedMod.criarShared === 'function' ? sharedMod.criarShared(satRoot) : sharedMod;
const { CLIENTES_UI_SCHEMA } = require(path.join(coreDir, 'private', 'js', 'clientes-schema'));
const { normalizarCliente, normalizarDocumento } = require('../private/js/clientes');

async function auditar() {
  const pf = JSON.parse(fs.readFileSync(path.join(satRoot, 'data', 'cadclientesPF.json'), 'utf8'));
  const pj = JSON.parse(fs.readFileSync(path.join(satRoot, 'data', 'cadclientesPJ.json'), 'utf8'));
  console.log(`\n[1] JSONs lidos -> PF: ${pf.length} | PJ: ${pj.length} | Total: ${pf.length + pj.length}`);

  const portes = CLIENTES_UI_SCHEMA.campos.find(c => c.campo === 'porte')?.opcoes || [];
  const lista = [], alertas = [];

  for (const r of pf) {
    const c = normalizarCliente({ ...r, tipo: 'PF', documento: r.cpf }, { permitirDocumentoInvalido: true });
    if (!c.documentoValido) alertas.push(`[PF #${r.id}] CPF inválido: ${r.cpf}`);
    if (r.observacoes && r.observacoes !== r.observacoes.trim()) alertas.push(`[PF #${r.id}] Obs com quebra de linha`);
    lista.push({ origem: 'PF', idOrig: r.id, ...c });
  }
  for (const r of pj) {
    if (r.porte && !portes.includes(r.porte)) alertas.push(`[PJ #${r.id}] Porte "${r.porte}" fora do schema`);
    const c = normalizarCliente({ ...r, tipo: 'PJ', documento: r.cnpj }, { permitirDocumentoInvalido: true });
    if (!c.documentoValido) alertas.push(`[PJ #${r.id}] CNPJ inválido: ${r.cnpj}`);
    lista.push({ origem: 'PJ', idOrig: r.id, ...c });
  }

  console.log(`\n[2] Alertas Schema (${alertas.length}):`);
  alertas.forEach(a => console.log('  -', a));

  const conn = await shared.obterConexao();
  try {
    const [rows] = await conn.query('SELECT id, tipo, documento, nome_razao, cidade FROM clientes');
    const banco = new Map(rows.map(r => [normalizarDocumento(r.documento), r]));
    let ok = 0, pend = 0, div = 0;

    console.log(`\n[3] Comparação MySQL (${rows.length} registro(s) na tabela clientes):`);
    for (const c of lista) {
      const b = banco.get(c.documento);
      if (!b) { pend++; console.log(`  [PENDENTE]   ${c.origem} #${c.idOrig} | ${c.documento} | ${c.nomeRazao}`); }
      else {
        ok++;
        if (b.tipo !== c.tipo || b.nome_razao.trim() !== c.nomeRazao.trim()) {
          div++; console.log(`  [DIVERGENTE] Doc ${c.documento} (DB #${b.id})`);
        }
      }
    }
    console.log(`\n=== RESUMO: No MySQL=${ok} | Pendentes=${pend} | Divergentes=${div} ===\n`);
  } finally {
    conn.release();
    if (shared.pool) await shared.pool.end();
  }
}

auditar().catch(e => { console.error('[ERRO]:', e.message); process.exitCode = 1; });