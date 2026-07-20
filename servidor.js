// ============================================================
// ANNYLINK — servidor central de IA
// Qualquer sistema seu (bot, site, script) chama esta API.
//
// Iniciar:  node servidor.js
// Endpoint: POST http://localhost:3777/chat
// Corpo:    { "mensagem": "oi", "sessao": "cliente-123" }
// Resposta: { "resposta": "..." }
// ============================================================

const http = require("http");
const fs = require("fs");
const path = require("path");

const config = JSON.parse(fs.readFileSync(path.join(__dirname, "config.json"), "utf8"));
const personalidade = fs.readFileSync(path.join(__dirname, "personalidade.txt"), "utf8");

// Memória de conversas por sessão (guarda as últimas 20 mensagens de cada)
const sessoes = new Map();

function pegarHistorico(sessao) {
  if (!sessoes.has(sessao)) sessoes.set(sessao, []);
  return sessoes.get(sessao);
}

// ---------- Backend: Ollama (roda no seu PC, ilimitado) ----------
async function chamarOllama(mensagens) {
  const r = await fetch(`${config.ollama.url}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: config.ollama.modelo,
      messages: mensagens,
      stream: false,
    }),
  });
  if (!r.ok) throw new Error(`Ollama respondeu ${r.status}: ${await r.text()}`);
  const dados = await r.json();
  return dados.message.content;
}

// ---------- Backend: Groq (nuvem, plano gratuito) ----------
async function chamarGroq(mensagens) {
  const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.groq.apiKey}`,
    },
    body: JSON.stringify({ model: config.groq.modelo, messages: mensagens }),
  });
  if (!r.ok) throw new Error(`Groq respondeu ${r.status}: ${await r.text()}`);
  const dados = await r.json();
  return dados.choices[0].message.content;
}

async function pensar(sessao, mensagemUsuario, contextoExtra) {
  const historico = pegarHistorico(sessao);
  historico.push({ role: "user", content: mensagemUsuario });
  while (historico.length > 20) historico.shift();

  let sistema = personalidade;
  if (contextoExtra) {
    sistema += `\n\nContexto do sistema que está te chamando agora:\n${contextoExtra}`;
  }

  const mensagens = [{ role: "system", content: sistema }, ...historico];

  const resposta =
    config.backend === "groq" ? await chamarGroq(mensagens) : await chamarOllama(mensagens);

  historico.push({ role: "assistant", content: resposta });
  return resposta;
}

// ---------- Servidor HTTP ----------
const servidor = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  if (req.method === "OPTIONS") return res.end();

  if (req.method === "GET" && req.url === "/") {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.end(fs.readFileSync(path.join(__dirname, "chat.html")));
  }

  if (req.method === "GET" && req.url === "/status") {
    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify({ ok: true, nome: "Annylink", backend: config.backend }));
  }

  if (req.method === "POST" && req.url === "/chat") {
    let corpo = "";
    req.on("data", (p) => (corpo += p));
    req.on("end", async () => {
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      try {
        const { mensagem, sessao = "padrao", contexto } = JSON.parse(corpo);
        if (!mensagem) throw new Error("Envie o campo 'mensagem'.");
        const resposta = await pensar(sessao, mensagem, contexto);
        res.end(JSON.stringify({ resposta }));
      } catch (erro) {
        res.statusCode = 500;
        res.end(JSON.stringify({ erro: erro.message }));
      }
    });
    return;
  }

  res.statusCode = 404;
  res.end(JSON.stringify({ erro: "Rota não encontrada. Use POST /chat" }));
});

servidor.listen(config.porta, () => {
  console.log("");
  console.log("  ✦ ANNYLINK online ✦");
  console.log(`  Chat no navegador: http://localhost:${config.porta}`);
  console.log(`  API para seus bots: POST http://localhost:${config.porta}/chat`);
  console.log(`  Backend atual: ${config.backend}`);
  console.log("");
});
