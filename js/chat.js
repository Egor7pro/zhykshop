// ===== Сообщения =====

function renderChatList() {
  const chats = store.chats;
  $("chat-list").innerHTML = chats.length
    ? chats.map((c, i) => `
        <div class="chat-item" onclick="openChat(${i})">
          <div class="avatar">${(c.with || "?")[0].toUpperCase()}</div>
          <div>
            <b>${c.with}</b>
            <div class="muted">${c.product || ""}</div>
            <div class="muted">${c.msgs[c.msgs.length - 1]?.text || ""}</div>
          </div>
        </div>`).join("")
    : `<p class="muted">Писем пока нет. Нажми «Написать продавцу» в любом объявлении.</p>`;
}

function openChat(i) {
  $("chat-list").classList.add("hidden");
  $("chat-dialog").classList.remove("hidden");
  $("chat-dialog").dataset.index = i;
  renderMessages();
}

function renderMessages() {
  const i = $("chat-dialog").dataset.index;
  if (i === undefined) return;
  const msgs = store.chats[i].msgs;
  $("chat-messages").innerHTML = msgs
    .map((m) => `<div class="msg ${m.who}">${m.text}</div>`).join("");
}

$("chat-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const i = $("chat-dialog").dataset.index;
  if (i === undefined) return;
  const text = $("chat-input").value.trim();
  if (!text) return;
  store.chats[i].msgs.push({ who: "me", text });
  $("chat-input").value = "";
  setTimeout(() => {
    store.chats[i].msgs.push({ who: "them", text: "Ок, договорились!" });
    renderMessages();
  }, 1000);
  renderMessages();
});

// Тап по шапке чата возвращает к списку
document.querySelector("#view-chat .topbar").addEventListener("click", () => {
  $("chat-dialog").classList.add("hidden");
  $("chat-list").classList.remove("hidden");
  $("chat-dialog").dataset.index = undefined;
});
