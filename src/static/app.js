const form = document.querySelector("#chat-form");
const input = document.querySelector("#message");
const sendButton = document.querySelector("#send");
const messages = document.querySelector("#messages");
const statusBadge = document.querySelector("#status");

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  }[char]));
}

function formatAnswer(value) {
  const safe = escapeHtml(value);
  const lines = safe.split("\n");
  const output = [];
  let listType = null;

  function closeList() {
    if (listType) {
      output.push(`</${listType}>`);
      listType = null;
    }
  }

  for (const line of lines) {
    const ordered = line.match(/^(\d+)\.\s+(.+)/);
    const unordered = line.match(/^-\s+(.+)/);
    if (ordered) {
      if (listType !== "ol") {
        closeList();
        listType = "ol";
        output.push("<ol>");
      }
      output.push(`<li>${ordered[2]}</li>`);
    } else if (unordered) {
      if (listType !== "ul") {
        closeList();
        listType = "ul";
        output.push("<ul>");
      }
      output.push(`<li>${unordered[1]}</li>`);
    } else {
      closeList();
      if (line.trim()) {
        output.push(`<p>${line.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")}</p>`);
      }
    }
  }
  closeList();
  return output.join("");
}

function addMessage(kind, content, sources = [], meta = "") {
  const article = document.createElement("article");
  article.className = `message ${kind}`;

  if (kind === "assistant") {
    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = "PG";
    article.appendChild(avatar);
  }

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.innerHTML = kind === "assistant"
    ? formatAnswer(content)
    : `<p>${escapeHtml(content)}</p>`;

  if (sources.length) {
    const sourceBlock = document.createElement("div");
    sourceBlock.className = "sources";
    sourceBlock.innerHTML = `<p class="meta"><strong>Fontes consultadas</strong></p>` +
      sources.map((source) =>
        `<p class="meta"><a href="${escapeHtml(source.url)}" target="_blank" rel="noopener">${escapeHtml(source.id)} · ${escapeHtml(source.organization)}</a></p>`
      ).join("");
    bubble.appendChild(sourceBlock);
  }

  if (meta) {
    const metaLine = document.createElement("p");
    metaLine.className = "meta";
    metaLine.textContent = meta;
    bubble.appendChild(metaLine);
  }

  article.appendChild(bubble);
  messages.appendChild(article);
  messages.scrollTop = messages.scrollHeight;
}

async function ask(question) {
  addMessage("user", question);
  input.value = "";
  sendButton.disabled = true;
  sendButton.textContent = "Analisando";

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: question }),
    });
    if (!response.ok) {
      throw new Error("Falha na resposta");
    }
    const data = await response.json();
    addMessage(
      "assistant",
      data.answer,
      data.sources || [],
      `${data.engine} · ${data.latency_ms} ms`
    );
  } catch (error) {
    addMessage(
      "assistant",
      "Não consegui consultar a base agora. Verifique se o servidor local continua em execução."
    );
  } finally {
    sendButton.disabled = false;
    sendButton.textContent = "Enviar";
    input.focus();
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const question = input.value.trim();
  if (question) {
    ask(question);
  }
});

input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

document.querySelectorAll("[data-question]").forEach((button) => {
  button.addEventListener("click", () => ask(button.dataset.question));
});

fetch("/api/health")
  .then((response) => response.json())
  .then((data) => {
    statusBadge.textContent = data.ollama_enabled ? "Ollama + base local" : "Base local";
  })
  .catch(() => {
    statusBadge.textContent = "Servidor indisponível";
  });
