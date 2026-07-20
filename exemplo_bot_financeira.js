// ============================================================
// EXEMPLO: como usar a Annylink dentro de outro sistema seu.
// Aqui simulamos um bot de atendimento de uma financeira.
//
// Rodar (com o servidor da Annylink já ligado):
//   node exemplo_bot_financeira.js
// ============================================================

const ANNYLINK_URL = "http://localhost:3777/chat";

// Contexto que o SEU sistema injeta na Annylink.
// No bot real, você monta isso com os dados do banco de dados.
const contextoDaFinanceira = `
Você está atendendo clientes da financeira "CredFácil".
Regras deste atendimento:
- Horário de atendimento humano: seg a sex, 8h às 18h.
- Empréstimo pessoal: taxa a partir de 2,9% ao mês.
- Para renegociar dívida, o cliente deve informar o CPF (mas NUNCA peça senha).
- Se o cliente quiser falar de valores específicos do contrato dele, diga que vai transferir para um atendente humano.
`;

async function perguntarParaAnnylink(clienteId, mensagemDoCliente) {
  const r = await fetch(ANNYLINK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mensagem: mensagemDoCliente,
      sessao: "financeira-cliente-" + clienteId, // cada cliente tem sua própria memória
      contexto: contextoDaFinanceira,
    }),
  });
  const dados = await r.json();
  if (dados.erro) throw new Error(dados.erro);
  return dados.resposta;
}

// Simulação de uma conversa
(async () => {
  const perguntas = [
    "Oi, bom dia! Vocês fazem empréstimo?",
    "Qual a taxa de juros?",
    "E se eu quiser renegociar uma dívida que já tenho?",
  ];

  for (const pergunta of perguntas) {
    console.log("\n🧑 Cliente:", pergunta);
    const resposta = await perguntarParaAnnylink("12345", pergunta);
    console.log("🤖 Annylink:", resposta);
  }
})();
