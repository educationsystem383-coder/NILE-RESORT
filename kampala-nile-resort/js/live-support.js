(() => {
  'use strict';
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const $ = id => document.getElementById(id);

  function init() {
    const launch = $('guestChatLaunch');
    const panel = $('guestChatPanel');
    const form = $('guestChatForm');
    if (!launch || !panel || !form) return;

    let visitorId = localStorage.getItem('moonChatVisitorId');
    if (!visitorId) {
      visitorId = (window.crypto && crypto.randomUUID)
        ? crypto.randomUUID()
        : `guest-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      localStorage.setItem('moonChatVisitorId', visitorId);
    }
    const profile = read('moonCurrentUser', null) || read('moonGuestProfile', {});
    const guestName = profile?.name || profile?.fullName || 'Website guest';
    const chats = () => read('moonLiveChats', []);
    const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

    function ensureConversation() {
      const all = chats();
      let chat = all.find(item => item.visitorId === visitorId);
      if (!chat) {
        chat = { id: visitorId, visitorId, guestName, created: new Date().toISOString(), updated: new Date().toISOString(), messages: [] };
        all.push(chat);
        write('moonLiveChats', all);
      }
      return chat;
    }
    function render() {
      const chat = ensureConversation();
      const messages = $('guestChatMessages');
      if (!messages) return;
      messages.innerHTML = (chat.messages || []).map(message =>
        `<div class="guest-chat-bubble ${message.sender === 'guest' ? 'mine' : 'theirs'}"><p>${safe(message.text)}</p><time>${safe(new Date(message.created).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}))}</time></div>`
      ).join('') || '<p class="guest-chat-empty">Send us a message and our team will respond here.</p>';
      messages.scrollTop = messages.scrollHeight;
    }
    function sendMessage(raw) {
      const value = String(raw || '').trim();
      if (!value) return false;
      const all = chats();
      let chat = all.find(item => item.visitorId === visitorId);
      if (!chat) {
        chat = { id: visitorId, visitorId, guestName, created: new Date().toISOString(), messages: [] };
        all.push(chat);
      }
      chat.messages = chat.messages || [];
      chat.messages.push({ sender: 'guest', text: value, created: new Date().toISOString(), readByAdmin: false });
      chat.updated = new Date().toISOString();
      write('moonLiveChats', all);
      render();
      return true;
    }

    ensureConversation();
    launch.addEventListener('click', () => {
      panel.hidden = false;
      launch.hidden = true;
      render();
      $('guestChatInput')?.focus();
    });
    $('guestChatClose')?.addEventListener('click', () => {
      panel.hidden = true;
      launch.hidden = false;
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      const input = $('guestChatInput');
      if (!input) return;
      if (sendMessage(input.value)) input.value = '';
    });
    window.addEventListener('storage', event => {
      if (event.key === 'moonLiveChats' && !panel.hidden) render();
    });
    // Refresh replies written in the admin tab. Storage events cover other tabs;
    // this interval also keeps the open guest chat current during the demo.
    window.setInterval(() => { if (!panel.hidden) render(); }, 1200);
  }

  function trackPageView() {
    const visits = read('moonAnalytics', []);
    visits.push({ created: new Date().toISOString(), page: location.pathname });
    write('moonAnalytics', visits.slice(-5000));
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { trackPageView(); init(); }, { once: true });
  } else {
    trackPageView();
    init();
  }
})();
