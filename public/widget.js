(function () {
  "use strict";

  var currentScript = document.currentScript;
  var AGENT_ID = currentScript.getAttribute("data-agent-id");
  var BASE_URL = (currentScript.getAttribute("data-base-url") || "").replace(/\/$/, "");

  if (!AGENT_ID) {
    console.error("[BizAgent] Missing data-agent-id on the widget script tag.");
    return;
  }
  if (!BASE_URL) {
    console.error("[BizAgent] Missing data-base-url on the widget script tag.");
    return;
  }

  var VISITOR_KEY = "bizagent_visitor_id";
  var visitorId = localStorage.getItem(VISITOR_KEY);
  if (!visitorId) {
    visitorId = "visitor_" + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
    localStorage.setItem(VISITOR_KEY, visitorId);
  }

  var conversationId = null;
  var config = null;
  var open = false;

  var style = document.createElement("style");
  style.textContent = [
    "#bizagent-root{position:fixed;bottom:24px;right:24px;z-index:999999;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif}",
    "#bizagent-bubble{width:56px;height:56px;border-radius:50%;border:none;cursor:pointer;box-shadow:0 12px 28px rgba(0,0,0,0.22);display:flex;align-items:center;justify-content:center;transition:transform .15s ease;color:#fff}",
    "#bizagent-bubble:hover{transform:scale(1.06)}",
    "#bizagent-panel{position:fixed;bottom:92px;right:24px;width:370px;max-width:calc(100vw - 32px);height:70vh;max-height:560px;background:#fff;border-radius:18px;box-shadow:0 24px 60px rgba(0,0,0,0.24);display:none;flex-direction:column;overflow:hidden;border:1px solid rgba(0,0,0,0.06)}",
    "#bizagent-panel.bizagent-open{display:flex}",
    "#bizagent-header{padding:16px 18px;color:#fff;display:flex;align-items:center;gap:10px}",
    "#bizagent-header .bizagent-avatar{width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,0.22);display:flex;align-items:center;justify-content:center;font-size:16px}",
    "#bizagent-header .bizagent-meta{flex:1;min-width:0}",
    "#bizagent-header .bizagent-name{font-weight:600;font-size:13px;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    "#bizagent-header .bizagent-status{font-size:11px;opacity:.85;margin:2px 0 0;display:flex;align-items:center;gap:5px}",
    "#bizagent-header .bizagent-dot{width:6px;height:6px;border-radius:50%;background:#34C79A;display:inline-block}",
    "#bizagent-close{background:rgba(255,255,255,0.15);border:none;color:#fff;width:26px;height:26px;border-radius:50%;cursor:pointer;font-size:14px;line-height:1}",
    "#bizagent-messages{flex:1;overflow-y:auto;padding:16px;background:#FAF9F5;display:flex;flex-direction:column;gap:10px}",
    ".bizagent-row{display:flex}",
    ".bizagent-row.user{justify-content:flex-end}",
    ".bizagent-bubble-msg{max-width:80%;padding:10px 14px;border-radius:16px;font-size:13.5px;line-height:1.5;white-space:pre-wrap}",
    ".bizagent-row.assistant .bizagent-bubble-msg{background:#fff;color:#14171F;border:1px solid rgba(0,0,0,0.06);border-bottom-left-radius:4px}",
    ".bizagent-row.user .bizagent-bubble-msg{color:#fff;border-bottom-right-radius:4px}",
    "#bizagent-quick{display:flex;flex-wrap:wrap;gap:6px;padding:0 4px}",
    ".bizagent-chip{font-size:11.5px;padding:6px 12px;border-radius:999px;border:1px solid rgba(0,0,0,0.12);background:#fff;cursor:pointer;color:rgba(20,23,31,0.8)}",
    ".bizagent-chip:hover{border-color:rgba(0,0,0,0.25)}",
    "#bizagent-typing{display:flex;gap:4px;background:#fff;border:1px solid rgba(0,0,0,0.06);padding:12px 14px;border-radius:16px;border-bottom-left-radius:4px;width:fit-content}",
    "#bizagent-typing span{width:6px;height:6px;border-radius:50%;background:#7A8194;animation:bizagent-pulse 1.4s ease-in-out infinite}",
    "#bizagent-typing span:nth-child(2){animation-delay:.15s}",
    "#bizagent-typing span:nth-child(3){animation-delay:.3s}",
    "@keyframes bizagent-pulse{0%,80%,100%{transform:scale(.7);opacity:.4}40%{transform:scale(1);opacity:1}}",
    "#bizagent-composer{padding:12px;border-top:1px solid rgba(0,0,0,0.06);display:flex;gap:8px;background:#fff}",
    "#bizagent-input{flex:1;border:1px solid rgba(0,0,0,0.12);border-radius:999px;padding:10px 14px;font-size:13px;outline:none;background:#FAF9F5}",
    "#bizagent-send{width:36px;height:36px;border-radius:50%;border:none;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0}",
    "#bizagent-badge{text-align:center;font-size:10px;color:#7A8194;padding:6px 0 10px;background:#fff}",
  ].join("\n");
  document.head.appendChild(style);

  var root = document.createElement("div");
  root.id = "bizagent-root";
  document.body.appendChild(root);

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (html !== undefined) e.innerHTML = html;
    return e;
  }

  function escapeHtml(str) {
    var d = document.createElement("div");
    d.innerText = str;
    return d.innerHTML;
  }

  function render() {
    var color = (config && config.primaryColor) || "#4B3FC7";
    var emoji = (config && config.avatarEmoji) || "💬";
    var name = (config && config.name) || "Support";

    root.innerHTML = "";

    var bubble = el(
      "button",
      { id: "bizagent-bubble", style: "background:" + color },
      open
        ? '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
        : '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>'
    );
    bubble.addEventListener("click", function () {
      open = !open;
      render();
    });
    root.appendChild(bubble);

    var panel = el("div", { id: "bizagent-panel" });
    if (open) panel.classList.add("bizagent-open");

    var header = el(
      "div",
      { id: "bizagent-header", style: "background:" + color },
      '<div class="bizagent-avatar">' +
        emoji +
        '</div><div class="bizagent-meta"><p class="bizagent-name">' +
        escapeHtml(name) +
        '</p><p class="bizagent-status"><span class="bizagent-dot"></span>Online now</p></div>'
    );
    var closeBtn = el("button", { id: "bizagent-close" }, "\u2715");
    closeBtn.addEventListener("click", function () {
      open = false;
      render();
    });
    header.appendChild(closeBtn);
    panel.appendChild(header);

    var messagesEl = el("div", { id: "bizagent-messages" });
    messages.forEach(function (m) {
      var row = el("div", { class: "bizagent-row " + m.role });
      var bubbleMsg = el("div", { class: "bizagent-bubble-msg" }, escapeHtml(m.content));
      if (m.role === "user") bubbleMsg.style.background = color;
      row.appendChild(bubbleMsg);
      messagesEl.appendChild(row);
    });

    if (typing) {
      var typingEl = el("div", { id: "bizagent-typing" }, "<span></span><span></span><span></span>");
      messagesEl.appendChild(typingEl);
    }

    if (messages.length === 1 && config && config.quickReplies && config.quickReplies.length) {
      var quick = el("div", { id: "bizagent-quick" });
      config.quickReplies.forEach(function (q) {
        var chip = el("button", { class: "bizagent-chip" }, escapeHtml(q));
        chip.addEventListener("click", function () {
          send(q);
        });
        quick.appendChild(chip);
      });
      messagesEl.appendChild(quick);
    }

    panel.appendChild(messagesEl);

    var composer = el("div", { id: "bizagent-composer" });
    var input = el("input", { id: "bizagent-input", placeholder: "Type your message\u2026" });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") send(input.value);
    });
    var sendBtn = el(
      "button",
      { id: "bizagent-send", style: "background:" + color },
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>'
    );
    sendBtn.addEventListener("click", function () {
      send(input.value);
    });
    composer.appendChild(input);
    composer.appendChild(sendBtn);
    panel.appendChild(composer);
    panel.appendChild(el("div", { id: "bizagent-badge" }, "Powered by BizAgent AI"));

    root.appendChild(panel);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    if (open) input.focus();
  }

  var messages = [];
  var typing = false;

  function send(text) {
    text = (text || "").trim();
    if (!text) return;
    var inputEl = document.getElementById("bizagent-input");
    if (inputEl) inputEl.value = "";

    messages.push({ role: "user", content: text });
    typing = true;
    render();

    fetch(BASE_URL + "/api/public/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        agentPublicId: AGENT_ID,
        message: text,
        visitorId: visitorId,
        conversationId: conversationId,
      }),
    })
      .then(function (r) {
        return r.json();
      })
      .then(function (data) {
        conversationId = data.conversationId;
        typing = false;
        messages.push({ role: "assistant", content: data.reply || "Sorry, something went wrong." });
        render();
      })
      .catch(function () {
        typing = false;
        messages.push({ role: "assistant", content: "Sorry, something went wrong. Please try again." });
        render();
      });
  }

  fetch(BASE_URL + "/api/public/agent/" + AGENT_ID)
    .then(function (r) {
      return r.json();
    })
    .then(function (data) {
      config = data;
      messages = [{ role: "assistant", content: data.welcomeMessage || "Hi! How can I help?" }];
      render();
    })
    .catch(function () {
      config = { name: "Support", primaryColor: "#4B3FC7", avatarEmoji: "\uD83D\uDCAC", quickReplies: [] };
      messages = [{ role: "assistant", content: "Hi! How can I help?" }];
      render();
    });
})();
