<div align="center">

# 💜 Annylink

### Sua IA pessoal · Ilimitada · Sem tokens · Sob seu controle

*Um cérebro central de IA que conversa com você e comanda todos os seus bots e sistemas.*

</div>

---

## 📑 Índice

1. [O que é a Annylink](#-o-que-é-a-annylink)
2. [⚠️ O que falta para funcionar](#%EF%B8%8F-o-que-falta-para-funcionar)
3. [Estrutura do projeto](#-estrutura-do-projeto)
4. [Como ligar](#-como-ligar)
5. [Documentação da API](#-documentação-da-api)
6. [Integrando nos seus sistemas](#-integrando-nos-seus-sistemas)
7. [Configuração (config.json)](#%EF%B8%8F-configuração-configjson)
8. [Personalidade](#-personalidade)
9. [Memória e sessões](#-memória-e-sessões)
10. [Acessar de fora do PC](#-acessar-de-fora-do-pc)
11. [Problemas comuns](#-problemas-comuns)

---

## ✨ O que é a Annylink

A Annylink é um **servidor de IA que roda no seu computador**. Em vez de pagar
por token em APIs de terceiros, você tem a sua própria IA, que:

- 💬 Conversa com você pelo navegador, tipo ChatGPT
- 🤖 Serve de cérebro para qualquer sistema seu (bot de financeira, WhatsApp, Discord, site...)
- 🧠 Tem memória separada por sessão (cada cliente do seu bot tem sua própria conversa)
- 🔌 Funciona offline (com Ollama), sem limite de uso e sem mensalidade
- 🎭 Tem personalidade 100% editável por você
- 🪶 Zero dependências — só precisa do Node.js (já instalado no seu PC)

**Como funciona por dentro:** a Annylink é composta de duas partes.
O **corpo** (este projeto: API, memória, personalidade, chat) está pronto.
O **motor** (o modelo de IA que gera as respostas) você pluga por baixo —
Ollama no seu PC ou Groq na nuvem.

```
Seus sistemas (bot financeira, site, scripts...)
        │  POST /chat
        ▼
┌─────────────────────┐      ┌──────────────────────────┐
│  ANNYLINK (pronto)  │ ───► │  MOTOR DE IA (falta)     │
│  API + memória +    │      │  Ollama (seu PC)  ou     │
│  personalidade      │ ◄─── │  Groq (nuvem grátis)     │
└─────────────────────┘      └──────────────────────────┘
```

---

## ⚠️ O que falta para funcionar

O servidor liga, o chat abre, a API responde — **mas a Annylink ainda não
consegue pensar**, porque falta instalar o motor de IA. É **uma única coisa**,
com duas opções. Escolha UMA:

### Opção A — Ollama (recomendada · ilimitada de verdade · offline)

1. Baixe e instale: **https://ollama.com/download** (instalador do Windows, grátis)
2. Abra um terminal e rode:
   ```powershell
   ollama pull qwen2.5:3b
   ```
   (baixa o modelo de IA, ~1,9 GB — só na primeira vez)
3. **Pronto.** Não precisa mexer em mais nada — o `config.json` já vem
   configurado para o Ollama com esse modelo. É só reiniciar a Annylink.

### Opção B — Groq (nuvem · grátis · modelo mais forte · tem limite diário)

1. Crie uma conta grátis em **https://console.groq.com**
2. Gere uma chave de API (API Keys → Create API Key)
3. No `config.json`, cole a chave em `groq.apiKey` e mude `"backend"` para `"groq"`
4. Reinicie a Annylink.

> 💡 **Qual escolher?** Ollama = ilimitado e privado, roda no seu PC (sua RTX 3050
> aguenta bem). Groq = respostas mais inteligentes (Llama 70B) e rápidas, mas com
> cota diária gratuita. Dá pra trocar entre os dois a qualquer momento no `config.json`.

---

## 📁 Estrutura do projeto

```
annylink/
├── servidor.js               ← o cérebro (servidor da API)
├── personalidade.txt         ← quem a Annylink é (edite à vontade!)
├── config.json               ← porta, motor de IA e modelo
├── chat.html                 ← interface de chat no navegador
├── exemplo_bot_financeira.js ← exemplo de integração num bot real
├── iniciar.bat               ← clique 2x para ligar a Annylink
└── README.md                 ← você está aqui :)
```

---

## 🚀 Como ligar

**Jeito fácil:** clique duas vezes no arquivo **`iniciar.bat`**
(liga o servidor e já abre o chat no navegador)

**Ou pelo terminal:**
```powershell
cd "C:\Users\Administrator\Downloads\ia propia\annylink"
node servidor.js
```

Depois é só abrir:

| Endereço | O que é |
|---|---|
| http://localhost:3777 | 💬 Chat no navegador |
| `POST http://localhost:3777/chat` | 🔌 API para seus sistemas |
| http://localhost:3777/status | ✅ Verificar se está online |

Para desligar: feche a janela do terminal (ou `Ctrl+C`).

---

## 📡 Documentação da API

### `POST /chat` — conversar com a Annylink

**Corpo da requisição (JSON):**

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `mensagem` | string | ✅ sim | O que o usuário disse |
| `sessao` | string | não | Identificador da conversa. Cada sessão tem memória própria. Padrão: `"padrao"` |
| `contexto` | string | não | Instruções extras do SEU sistema (regras da empresa, dados do cliente, etc.). É somado à personalidade dela só nesta conversa |

**Resposta de sucesso (HTTP 200):**
```json
{ "resposta": "texto gerado pela Annylink" }
```

**Resposta de erro (HTTP 500):**
```json
{ "erro": "descrição do que deu errado" }
```

**Exemplo com curl:**
```powershell
curl http://localhost:3777/chat -H "Content-Type: application/json" -d "{\"mensagem\":\"oi\",\"sessao\":\"teste\"}"
```

### `GET /status` — verificar se está online

```json
{ "ok": true, "nome": "Annylink", "backend": "ollama" }
```

### `GET /` — abre o chat no navegador

---

## 🔌 Integrando nos seus sistemas

Qualquer linguagem que faça requisição HTTP consegue falar com a Annylink.

**JavaScript / Node:**
```js
const r = await fetch("http://localhost:3777/chat", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    mensagem: "Oi, vocês fazem empréstimo?",   // o que o usuário disse
    sessao: "cliente-123",                     // memória separada por cliente
    contexto: "Regras da financeira aqui..."   // (opcional) regras do SEU sistema
  }),
});
const { resposta } = await r.json();
```

**Python:**
```python
import requests
r = requests.post("http://localhost:3777/chat", json={
    "mensagem": "Oi, vocês fazem empréstimo?",
    "sessao": "cliente-123",
})
print(r.json()["resposta"])
```

**O truque do `contexto`:** é assim que a mesma Annylink vira "atendente" de
sistemas diferentes. O bot da financeira manda as regras da financeira; um bot
de loja mandaria o catálogo de produtos. A personalidade base é sempre a dela,
e o contexto especializa a conversa.

➡️ **Exemplo completo e funcional:** `exemplo_bot_financeira.js` — simula um
cliente conversando com o bot de uma financeira. Rode com o servidor ligado:
```powershell
node exemplo_bot_financeira.js
```

---

## ⚙️ Configuração (config.json)

```json
{
  "porta": 3777,
  "backend": "ollama",
  "ollama": { "url": "http://localhost:11434", "modelo": "qwen2.5:3b" },
  "groq":   { "apiKey": "COLE_SUA_CHAVE_AQUI", "modelo": "llama-3.3-70b-versatile" }
}
```

| Campo | O que faz |
|---|---|
| `porta` | Porta do servidor (mude se 3777 estiver ocupada) |
| `backend` | Motor em uso: `"ollama"` ou `"groq"` |
| `ollama.url` | Endereço do Ollama (o padrão serve) |
| `ollama.modelo` | Qual modelo local usar |
| `groq.apiKey` | Sua chave da Groq (Opção B) |
| `groq.modelo` | Qual modelo da Groq usar |

**Modelos recomendados para o seu PC (RTX 3050 + 16 GB RAM):**

| Modelo | Tamanho | Perfil |
|---|---|---|
| `qwen2.5:3b` | ~1,9 GB | ⚡ Rápido e bom em português (padrão) |
| `llama3.1:8b` | ~4,7 GB | 🧠 Mais inteligente, um pouco mais lento |

Para trocar: `ollama pull llama3.1:8b`, mude o nome no `config.json` e reinicie.

> Alterou o `config.json`? Reinicie o servidor para valer.

---

## 🎭 Personalidade

Abra o **`personalidade.txt`** e escreva como quiser que ela seja: o jeito de
falar, o que pode e não pode fazer, como se apresenta. Esse texto é enviado ao
modelo em TODA conversa — é literalmente quem a Annylink é.

Regras que já estão lá (e valem manter num bot de atendimento):
- Não inventar valores, contratos ou dados de clientes
- Encaminhar para humano quando não souber
- Respostas curtas e objetivas

Salvou? Reinicie o servidor e pronto — nova Annylink.

---

## 🧠 Memória e sessões

- Cada `sessao` guarda as **últimas 20 mensagens** daquela conversa.
- Sessões diferentes não se enxergam: o `cliente-123` não sabe o que o
  `cliente-456` falou.
- A memória vive na RAM: **reiniciou o servidor, as conversas zeram**.
  (Se um dia quiser memória permanente em arquivo/banco de dados, dá pra adicionar.)

---

## 🌍 Acessar de fora do PC

Se seus bots rodarem na nuvem e precisarem chamar a Annylink no seu PC, use o
**Cloudflare Tunnel** (grátis) — cria uma URL pública apontando para o
`localhost:3777`, sem abrir portas no roteador:
https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/

> ⚠️ Se expor na internet, considere adicionar uma senha/token na API antes,
> pra ninguém usar sua IA sem permissão.

---

## 🩹 Problemas comuns

| Sintoma | Causa provável | Solução |
|---|---|---|
| Chat diz que não conseguiu falar com o servidor | Servidor desligado | Rode o `iniciar.bat` |
| Erro `fetch failed` ao usar o chat/API | Ollama não instalado ou não está rodando | Faça a [Opção A](#opção-a--ollama-recomendada--ilimitada-de-verdade--offline); o Ollama liga sozinho com o Windows depois de instalado |
| Erro `Ollama respondeu 404` | Modelo não baixado | `ollama pull qwen2.5:3b` |
| Erro `Groq respondeu 401` | Chave da Groq errada/faltando | Confira `groq.apiKey` no `config.json` |
| Erro `Groq respondeu 429` | Cota diária gratuita da Groq acabou | Espere renovar, ou mude para o Ollama |
| Porta 3777 ocupada (`EADDRINUSE`) | Outro programa (ou outra Annylink) usando a porta | Mude `porta` no `config.json` |
| Respostas lentas no Ollama | Modelo grande demais pro PC | Use o `qwen2.5:3b` |

---

<div align="center">

*Feita com 💜 por Pedro — sem tokens, sem limites, sem chefe.*

</div>
