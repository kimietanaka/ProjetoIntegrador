// script.js — Lógica do fluxo de triagem e integração com a API

const API_URL = '';  // vazio = mesmo servidor (relativo)

// ===================== DADOS DO FLUXO =====================
const flow = {
  start: 'q1',

  questions: {
    q1: {
      icon: '🤒',
      text: 'Qual é o seu principal motivo de vinda hoje?',
      hint: 'Escolha a opção que melhor descreve a situação.',
      options: [
        { icon: '🚨', label: 'Dor forte, dificuldade para respirar, desmaio ou sintoma grave', next: 'q_emergencia' },
        { icon: '🤧', label: 'Febre, dor de cabeça, gripe, dor de garganta ou sintomas leves',  next: 'q2' },
        { icon: '📋', label: 'Consulta agendada, retorno ou renovação de receita',              next: 'q_agendado' },
        { icon: '💉', label: 'Vacina, curativo, injeção ou procedimento simples',               next: 'q_procedimento' },
        { icon: '📄', label: 'Pegar resultado de exame ou buscar documento',                    next: 'q_administrativo' },
      ],
    },
    q_emergencia: {
      icon: '🚨',
      text: 'O paciente está consciente e consegue se comunicar?',
      hint: 'Isso ajuda a definir a urgência do atendimento.',
      options: [
        { icon: '✅', label: 'Sim, está consciente, mas com dor ou sintoma grave',  next: 'result_urgencia' },
        { icon: '❌', label: 'Não está totalmente consciente ou não consegue falar', next: 'result_emergencia' },
      ],
    },
    q2: {
      icon: '🌡️',
      text: 'Há quanto tempo você está com esses sintomas?',
      hint: 'Isso determina se é prioridade ou consulta comum.',
      options: [
        { icon: '⚡', label: 'Começou hoje ou ontem',                     next: 'result_prioridade' },
        { icon: '📅', label: 'Há mais de 2 dias, mas melhorou um pouco',  next: 'result_consulta' },
        { icon: '📆', label: 'Há mais de uma semana',                     next: 'result_consulta_agendada' },
      ],
    },
    q_agendado: {
      icon: '📋',
      text: 'Você tem um documento de agendamento ou encaminhamento?',
      hint: 'Como comprovante impresso, pelo celular ou cartão SUS.',
      options: [
        { icon: '✅', label: 'Sim, tenho o comprovante',             next: 'result_agendado' },
        { icon: '❓', label: 'Não tenho, mas sei que está no sistema', next: 'result_agendado_sem_doc' },
        { icon: '❌', label: 'Não tenho agendamento',                next: 'result_demanda_espontanea' },
      ],
    },
    q_procedimento: {
      icon: '💉',
      text: 'Qual procedimento você precisa realizar?',
      hint: 'Marque a opção mais próxima.',
      options: [
        { icon: '💉', label: 'Vacina (criança ou adulto)',               next: 'result_vacina' },
        { icon: '🩹', label: 'Curativo ou retirada de ponto',            next: 'result_enfermagem' },
        { icon: '💊', label: 'Injeção ou medicação prescrita',           next: 'result_enfermagem' },
        { icon: '🩸', label: 'Coleta de sangue / exame laboratorial',    next: 'result_laboratorio' },
      ],
    },
    q_administrativo: {
      icon: '📄',
      text: 'O que você precisa buscar?',
      hint: 'Escolha a opção correta.',
      options: [
        { icon: '🔬', label: 'Resultado de exame laboratorial',                next: 'result_laboratorio_resultado' },
        { icon: '📄', label: 'Declaração, atestado ou outro documento médico', next: 'result_administrativo' },
        { icon: '💊', label: 'Retirada de medicamento (Farmácia Popular/SUS)', next: 'result_farmacia' },
      ],
    },
  },

  results: {
    result_emergencia:         { color: 'red',    icon: '🚑', badge: 'EMERGÊNCIA',          title: 'Vá imediatamente à recepção de emergências',       desc: 'O paciente precisa de atendimento imediato.',       info: { title: 'O que fazer agora:', text: 'Chame um funcionário da unidade imediatamente ou se dirija à entrada de emergências. Fora da unidade, ligue para o SAMU: 192.' } },
    result_urgencia:           { color: 'red',    icon: '⚠️', badge: 'URGÊNCIA',            title: 'Fila de Urgência / Triagem de Manchester',          desc: 'Seu caso tem prioridade. Informe à recepção.',      info: { title: 'O que fazer:', text: 'Dirija-se à recepção e informe o sintoma urgente. Você passará pela triagem de enfermagem antes de aguardar.' } },
    result_prioridade:         { color: 'yellow', icon: '🌡️', badge: 'CONSULTA PRIORITÁRIA', title: 'Fila de Atendimento Rápido / Demanda Espontânea',   desc: 'Sintomas recentes têm prioridade.',                  info: { title: 'O que fazer:', text: 'Vá à recepção, apresente o Cartão SUS (ou CPF) e informe os sintomas.' } },
    result_consulta:           { color: 'blue',   icon: '🩺', badge: 'CONSULTA COMUM',       title: 'Fila de Demanda Espontânea',                        desc: 'Seu caso pode ser atendido hoje se houver vagas.',   info: { title: 'O que fazer:', text: 'Vá à recepção, retire uma ficha e aguarde ser chamado. Leve Cartão SUS, CPF e comprovante de endereço.' } },
    result_consulta_agendada:  { color: 'blue',   icon: '📅', badge: 'CONSULTA',             title: 'Agende uma consulta ou busque encaminhamento',       desc: 'Para sintomas longos, o ideal é uma consulta regular.', info: { title: 'O que fazer:', text: 'Pergunte na recepção sobre agendamento pelo sistema. Pode precisar de encaminhamento da UBS de referência.' } },
    result_agendado:           { color: 'green',  icon: '✅', badge: 'CONSULTA AGENDADA',   title: 'Fila de Consultas Agendadas',                       desc: 'Você está no lugar certo.',                         info: { title: 'O que fazer:', text: 'Apresente seu comprovante na recepção e aguarde na sala indicada. Leve também o Cartão SUS e documento com foto.' } },
    result_agendado_sem_doc:   { color: 'green',  icon: '🔎', badge: 'CONSULTA AGENDADA',   title: 'Consulta Agendada — Validar na recepção',           desc: 'A recepção pode confirmar pelo CPF ou Cartão SUS.',  info: { title: 'O que fazer:', text: 'Informe seu CPF ou Cartão SUS na recepção para localizar o agendamento.' } },
    result_demanda_espontanea: { color: 'blue',   icon: '🗂️', badge: 'DEMANDA ESPONTÂNEA',  title: 'Fila de Demanda Espontânea (sem agendamento)',       desc: 'Você será atendido conforme a disponibilidade.',    info: { title: 'O que fazer:', text: 'Vá à recepção, retire uma ficha e aguarde. Para casos urgentes, informe à equipe.' } },
    result_vacina:             { color: 'green',  icon: '💉', badge: 'VACINAÇÃO',           title: 'Sala de Vacinação',                                 desc: 'Sem triagem médica para vacinação de rotina.',      info: { title: 'O que fazer:', text: 'Dirija-se à sala de vacinação. Leve a caderneta de vacinação e o Cartão SUS.' } },
    result_enfermagem:         { color: 'green',  icon: '🩹', badge: 'ENFERMAGEM',          title: 'Sala de Procedimentos / Enfermagem',                desc: 'Curativos, injeções e retirada de pontos.',          info: { title: 'O que fazer:', text: 'Informe na recepção que é para procedimento de enfermagem. Leve a prescrição médica e o Cartão SUS.' } },
    result_laboratorio:        { color: 'blue',   icon: '🩸', badge: 'LABORATÓRIO',         title: 'Coleta de Exames — Laboratório',                    desc: 'Para coleta de sangue e outros exames.',            info: { title: 'O que fazer:', text: 'Vá ao laboratório com a requisição médica assinada, Cartão SUS e documento. Verifique se precisa de jejum.' } },
    result_laboratorio_resultado: { color: 'blue', icon: '🔬', badge: 'RESULTADO DE EXAME', title: 'Balcão de Resultados / Laboratório',                desc: 'Resultados são retirados em local específico.',      info: { title: 'O que fazer:', text: 'Vá ao balcão de resultados com seu Cartão SUS e documento com foto.' } },
    result_administrativo:     { color: 'blue',   icon: '📄', badge: 'ADMINISTRATIVO',      title: 'Recepção / Setor Administrativo',                   desc: 'Documentos são emitidos pelo setor administrativo.', info: { title: 'O que fazer:', text: 'Dirija-se à recepção e solicite o documento informando nome completo e Cartão SUS.' } },
    result_farmacia:           { color: 'green',  icon: '💊', badge: 'FARMÁCIA',            title: 'Farmácia do SUS / Popular',                         desc: 'Medicamentos do SUS são retirados na farmácia.',    info: { title: 'O que fazer:', text: 'Vá à farmácia com a receita médica válida, Cartão SUS e documento com foto.' } },
  },
};

// ===================== ESTADO =====================
let history  = [];   // pilha de IDs de pergunta (para voltar)
let passos   = [];   // log de passos para salvar no backend
let current  = flow.start;
const TOTAL_STEPS = 4;

const app = document.getElementById('app');

// ===================== RENDER =====================
function render() {
  if (flow.results[current])   renderResult(flow.results[current]);
  else if (flow.questions[current]) renderQuestion(flow.questions[current]);
}

function getProgress() {
  return history.length === 0 ? 0 : Math.min(100, Math.round((history.length / TOTAL_STEPS) * 100));
}

function progressHTML(pct) {
  return `
    <div class="progress-wrap">
      <div class="progress-label"><span>Progresso</span><span>${pct}%</span></div>
      <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
    </div>`;
}

function renderQuestion(q) {
  const isFirst = history.length === 0;
  app.innerHTML = `
    ${!isFirst ? progressHTML(getProgress()) : ''}
    <span class="question-icon">${q.icon}</span>
    <div class="question-text">${q.text}</div>
    <div class="question-hint">${q.hint}</div>
    <div class="options">
      ${q.options.map((o, i) => `
        <button class="option-btn" data-index="${i}">
          <span class="opt-icon">${o.icon}</span>
          <span>${o.label}</span>
        </button>`).join('')}
    </div>
    ${!isFirst ? '<button class="btn-back" id="btn-back">← Voltar à pergunta anterior</button>' : ''}`;

  app.querySelectorAll('.option-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx  = parseInt(btn.dataset.index);
      const opcao = flow.questions[current].options[idx];
      // Registra o passo
      passos.push({ pergunta_id: current, opcao_texto: opcao.label });
      history.push(current);
      current = opcao.next;
      render();
    });
  });

  document.getElementById('btn-back')?.addEventListener('click', goBack);
}

function renderResult(r) {
  app.innerHTML = `
    ${progressHTML(100)}
    <div class="result-card">
      <span class="question-icon">${r.icon}</span>
      <div class="result-badge ${r.color}">${r.badge}</div>
      <div class="result-title">${r.title}</div>
      <div class="result-desc">${r.desc}</div>
      <div class="result-info ${r.color}">
        <strong>${r.info.title}</strong>${r.info.text}
      </div>
      <span class="saved-tag" id="saved-tag">💾 Salvando triagem...</span>
      <button class="btn-restart" id="btn-restart">🔄 Recomeçar — Nova triagem</button>
      <button class="btn-back" id="btn-back">← Voltar à pergunta anterior</button>
    </div>`;

  document.getElementById('btn-restart').addEventListener('click', restart);
  document.getElementById('btn-back').addEventListener('click', goBack);

  // Salva no backend
  salvarTriagem(r);
}

// ===================== API =====================
async function salvarTriagem(r) {
  const tag = document.getElementById('saved-tag');
  try {
    const res = await fetch(API_URL + '/api/triagem', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        resultado: r.title,
        badge:     r.badge,
        caminho:   history.concat([current]),
        passos:    passos,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      if (tag) tag.textContent = '✅ Triagem registrada (ID #' + data.id + ')';
    } else {
      if (tag) tag.textContent = '⚠️ Não foi possível registrar agora.';
    }
  } catch {
    // sem backend rodando — modo offline
    if (tag) tag.textContent = '📴 Modo offline — triagem não salva no servidor.';
  }
}

// ===================== NAVEGAÇÃO =====================
function goBack() {
  if (history.length > 0) {
    current = history.pop();
    passos.pop();
    render();
  }
}

function restart() {
  history = [];
  passos  = [];
  current = flow.start;
  render();
}

// ===================== INICIALIZA =====================
render();
