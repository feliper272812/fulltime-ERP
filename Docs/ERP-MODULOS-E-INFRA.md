# Infraestrutura e Módulos — FullTime ERP (`fulltime-ERP`)

**Classe:** `FullTimeERPServer extends FullTimeServer`  
**Documentação Central do Núcleo:** `../fulltime-core/Docs/`

---

## 1. Escopo Arquitetural

O **FullTime ERP** é a distribuição focada exclusivamente na gestão administrativa e comercial, herdando toda a camada de servidor, logs (`fulltime-erp-<PORT>.log`), sessões MySQL e RBAC da classe base `FullTimeServer`.

### Rotas Registradas (`registerRoutes`)
* `/` (`routes/clientes.js`): Cadastro unificado de Clientes Pessoa Física (`clientes_pf`) e Pessoa Jurídica (`clientes`).
* `/fornecedores` (`routes/fornecedores.js`): Gestão de fornecedores e dados fiscais.
* `/` (`routes/produtos.js`): Catálogo de produtos, controle de estoque, imagens e estados (`Ativo` / `Inativo` via tokens nativos Bootstrap 5.3).
* `/` (`routes/orcamentos.js`): Emissão e cálculo de orçamentos e itens vinculados (`orcamentos`, `orcamento_itens`).
* `/os` (`routes/ordens-servico.js`): Controle de Ordens de Serviço (`ordens_servico`).
* `/retaguarda` (via `FullTimeServer`): Menu dropdown administrativo agrupando `Usuários & Permissões`, `Empresa` e `Créditos`.

---

## 2. Mecanismo de Busca Inteligente (`smart-search-engine.js`)

As listagens administrativas utilizam filtragem server-side e contadores dinâmicos (`filtrarComContadores` em `fulltime-core/private/js/shared.js`), permitindo pesquisas instantâneas por nome, CPF/CNPJ, código ou status sem sobrecarregar o cliente.
