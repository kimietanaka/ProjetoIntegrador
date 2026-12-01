# 🏥 Triagem Orientativa SUS — "Qual fila devo entrar?"

MVP de aplicação web de triagem orientativa para pacientes em UPAs e Postos de Saúde do SUS.

## 📌 Sobre o Projeto

Pacientes que chegam a unidades de saúde pública frequentemente não sabem qual fila entrar, quais documentos levar ou para onde ir. Isso gera confusão, aglomeração e sobrecarga nos atendentes.

Este sistema resolve esse problema com um **fluxograma interativo simples**: 3–5 perguntas que guiam o paciente à orientação correta.

## 🛠 Tecnologias

- HTML5
- CSS3 (sem frameworks externos)
- JavaScript puro (sem dependências)

## 🚀 Como usar

Basta abrir o arquivo `index.html` em qualquer navegador moderno. Nenhuma instalação necessária.

```bash
# Clone o repositório
git clone https://github.com/<usuario>/triagem-sus.git

# Abra no navegador
open index.html
```

## 🔄 Fluxo de triagem

1. Motivo da visita (emergência, sintomas, consulta agendada, procedimento, administrativo)
2. Perguntas de aprofundamento conforme o contexto
3. Resultado com orientação clara: **qual fila entrar** e o que levar

## 📋 Resultados possíveis

| Código | Descrição |
|--------|-----------|
| 🚑 Emergência | Atendimento imediato, entrada de emergência |
| ⚠️ Urgência | Triagem de Manchester, prioridade |
| 🌡️ Consulta Prioritária | Demanda espontânea com sintoma recente |
| 🩺 Consulta Comum | Fila de demanda espontânea |
| ✅ Consulta Agendada | Fila de agendados |
| 💉 Vacinação | Sala de vacinas |
| 🩹 Enfermagem | Sala de procedimentos |
| 🩸 Laboratório | Coleta de exames |
| 💊 Farmácia | Farmácia do SUS |
| 📄 Administrativo | Recepção / Setor Administrativo |

## ⚠️ Disclaimer

Este sistema é **orientativo**. Não substitui avaliação médica. Em emergências graves, ligue para o **SAMU: 192**.

## 👩‍💻 Autoria

Projeto Integrador — Kimie Tanaka  
Curso de Análise e Desenvolvimento de Sistemas
