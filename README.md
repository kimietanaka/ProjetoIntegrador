# 🏥 Triagem Orientativa SUS

MVP de aplicação web de triagem orientativa com **frontend separado**, **backend Node.js/Express** e **banco de dados SQLite**.

## 🗂 Estrutura do Projeto

```
ProjetoIntegrador/
├── backend/
│   ├── server.js       ← API REST com Express
│   ├── database.js     ← Configuração e queries do SQLite
│   ├── package.json
│   └── triagem.db      ← Banco de dados (criado automaticamente)
├── frontend/
│   ├── index.html      ← Estrutura HTML
│   ├── style.css       ← Estilos CSS
│   ├── script.js       ← Lógica JavaScript + chamadas à API
│   └── stats.html      ← Painel de estatísticas
└── README.md
```

## 🛠 Tecnologias

| Camada    | Tecnologia            |
|-----------|-----------------------|
| Frontend  | HTML5, CSS3, JavaScript (Vanilla) |
| Backend   | Node.js + Express     |
| Banco     | SQLite (better-sqlite3) |

## 🚀 Como rodar

### Pré-requisitos
- Node.js instalado (https://nodejs.org)

### Passos

```bash
# 1. Clone o repositório
git clone https://github.com/kimietanaka/ProjetoIntegrador.git
cd ProjetoIntegrador

# 2. Instale as dependências do backend
cd backend
npm install

# 3. Inicie o servidor
node server.js

# 4. Acesse no navegador
# http://localhost:3000          ← Sistema de triagem
# http://localhost:3000/stats.html ← Painel de estatísticas
```

## 🔌 API REST

| Método | Rota              | Descrição                        |
|--------|-------------------|----------------------------------|
| POST   | `/api/triagem`    | Salva uma triagem concluída      |
| GET    | `/api/stats`      | Retorna estatísticas gerais      |
| GET    | `/api/triagem/:id`| Busca uma triagem específica     |

### Exemplo — POST /api/triagem
```json
{
  "resultado": "Fila de Urgência / Triagem de Manchester",
  "badge": "URGÊNCIA",
  "caminho": ["q1", "q_emergencia", "result_urgencia"],
  "passos": [
    { "pergunta_id": "q1", "opcao_texto": "Dor forte, dificuldade para respirar..." },
    { "pergunta_id": "q_emergencia", "opcao_texto": "Sim, está consciente..." }
  ]
}
```

## ⚠️ Disclaimer

Sistema **orientativo**. Não substitui avaliação médica. Em emergências: **SAMU 192**.

## 👩‍💻 Autoria

Projeto Integrador — Kimie Tanaka
