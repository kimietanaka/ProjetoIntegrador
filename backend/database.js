// database.js — Banco de dados em arquivo JSON (compatível com qualquer Node.js)
// Para um projeto em produção, substituiria por PostgreSQL, MySQL ou SQLite com driver nativo.

const fs   = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'triagem.db.json');

// Inicializa o banco se não existir
function carregarBanco() {
  if (!fs.existsSync(DB_PATH)) {
    const inicial = { triagens: [], passos: [], nextId: 1 };
    fs.writeFileSync(DB_PATH, JSON.stringify(inicial, null, 2));
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}

function salvarBanco(dados) {
  fs.writeFileSync(DB_PATH, JSON.stringify(dados, null, 2));
}

// ---- Funções de acesso ----

function salvarTriagem({ session_id, resultado, badge, caminho, passos }) {
  const banco = carregarBanco();

  const id         = banco.nextId++;
  const created_at = new Date().toLocaleString('pt-BR');

  banco.triagens.push({ id, session_id, resultado, badge, caminho, created_at });

  passos.forEach((passo, index) => {
    banco.passos.push({
      id:          banco.nextId++,
      triagem_id:  id,
      ordem:       index + 1,
      pergunta_id: passo.pergunta_id,
      opcao_texto: passo.opcao_texto,
    });
  });

  salvarBanco(banco);
  return id;
}

function buscarEstatisticas() {
  const banco = carregarBanco();

  const total = banco.triagens.length;

  // Agrupa por badge
  const contagem = {};
  banco.triagens.forEach(t => {
    if (!contagem[t.badge]) contagem[t.badge] = { badge: t.badge, resultado: t.resultado, total: 0 };
    contagem[t.badge].total++;
  });
  const porResultado = Object.values(contagem).sort((a, b) => b.total - a.total);

  // Últimas 10 triagens (mais recentes primeiro)
  const ultimas10 = banco.triagens.slice(-10).reverse();

  // Triagens por dia (últimos 7 dias)
  const porDiaMap = {};
  banco.triagens.forEach(t => {
    const dia = t.created_at.split(', ')[0];
    porDiaMap[dia] = (porDiaMap[dia] || 0) + 1;
  });
  const porDia = Object.entries(porDiaMap)
    .map(([dia, total]) => ({ dia, total }))
    .slice(-7);

  return { total, porResultado, ultimas10, porDia };
}

function buscarTriagem(id) {
  const banco = carregarBanco();
  const triagem = banco.triagens.find(t => t.id === id);
  if (!triagem) return null;
  const passos = banco.passos.filter(p => p.triagem_id === id).sort((a, b) => a.ordem - b.ordem);
  return { ...triagem, passos };
}

module.exports = { salvarTriagem, buscarEstatisticas, buscarTriagem };
