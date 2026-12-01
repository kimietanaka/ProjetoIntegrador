// server.js — Backend Express da Triagem Orientativa SUS

const express = require('express');
const cors    = require('cors');
const path    = require('path');
const { v4: uuidv4 } = require('uuid');
const { salvarTriagem, buscarEstatisticas, buscarTriagem } = require('./database');

const app  = express();
const PORT = process.env.PORT || 3000;

// ---- Middlewares ----
// Restringe CORS apenas ao próprio servidor (uso local/demo acadêmico)
app.use(cors({ origin: ['http://localhost:3000', 'http://127.0.0.1:3000'] }));
app.use(express.json());

// Serve os arquivos estáticos do frontend
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ==========================================
//  ROTAS DA API
// ==========================================

// POST /api/triagem — salva uma triagem concluída no banco
app.post('/api/triagem', (req, res) => {
  const { resultado, badge, caminho, passos } = req.body;

  if (!resultado || !badge || !Array.isArray(caminho) || !Array.isArray(passos)) {
    return res.status(400).json({ erro: 'Dados incompletos.' });
  }

  const session_id = uuidv4();

  try {
    const id = salvarTriagem({ session_id, resultado, badge, caminho, passos });
    res.status(201).json({ id, session_id, mensagem: 'Triagem salva com sucesso.' });
  } catch (err) {
    console.error('Erro ao salvar triagem:', err);
    res.status(500).json({ erro: 'Erro interno ao salvar a triagem.' });
  }
});

// GET /api/stats — retorna estatísticas gerais
app.get('/api/stats', (req, res) => {
  try {
    const stats = buscarEstatisticas();
    res.json(stats);
  } catch (err) {
    console.error('Erro ao buscar estatísticas:', err);
    res.status(500).json({ erro: 'Erro ao buscar estatísticas.' });
  }
});

// GET /api/triagem/:id — retorna uma triagem com seus passos
app.get('/api/triagem/:id', (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ erro: 'ID inválido.' });

  try {
    const triagem = buscarTriagem(id);
    if (!triagem) return res.status(404).json({ erro: 'Triagem não encontrada.' });
    res.json(triagem);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro interno.' });
  }
});

// Fallback SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

app.listen(PORT, () => {
  console.log('Triagem SUS rodando em http://localhost:' + PORT);
  console.log('Estatisticas em http://localhost:' + PORT + '/stats.html');
});
