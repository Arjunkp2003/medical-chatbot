// =============================================
// MEDIASSIST AI — Chat JavaScript
// =============================================

const messagesEl = document.getElementById('messages');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const typingIndicator = document.getElementById('typingIndicator');
const messagesWrapper = document.getElementById('messagesWrapper');
const charCount = document.getElementById('charCount');
const clearHistoryBtn = document.getElementById('clearHistory');

let isLoading = false;

// ===== AUTO-RESIZE TEXTAREA =====
messageInput.addEventListener('input', () => {
  messageInput.style.height = 'auto';
  messageInput.style.height = Math.min(messageInput.scrollHeight, 150) + 'px';
  charCount.textContent = `${messageInput.value.length}/2000`;
  charCount.style.color = messageInput.value.length > 1800 ? 'var(--danger)' : 'var(--text-subtle)';
});

// ===== KEYBOARD HANDLING =====
messageInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    if (!isLoading) sendMessage();
  }
});

// ===== SEND BUTTON =====
sendBtn.addEventListener('click', () => {
  if (!isLoading) sendMessage();
});

// ===== QUICK TOPICS =====
document.querySelectorAll('.topic-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    messageInput.value = btn.dataset.query;
    messageInput.style.height = 'auto';
    messageInput.style.height = Math.min(messageInput.scrollHeight, 150) + 'px';
    charCount.textContent = `${messageInput.value.length}/2000`;
    sendMessage();
  });
});

// ===== CLEAR HISTORY =====
clearHistoryBtn.addEventListener('click', async () => {
  if (!confirm('Clear all chat history?')) return;
  try {
    await fetch('/api/clear-history', { method: 'POST' });
    messagesEl.innerHTML = '';
    addWelcomeMessage();
  } catch (err) {
    console.error('Failed to clear history:', err);
  }
});

// ===== SEND MESSAGE FUNCTION =====
async function sendMessage() {
  const message = messageInput.value.trim();
  if (!message || isLoading) return;

  isLoading = true;
  sendBtn.disabled = true;
  messageInput.value = '';
  messageInput.style.height = 'auto';
  charCount.textContent = '0/2000';

  // Add user message
  appendMessage('user', message);

  // Show typing indicator
  typingIndicator.style.display = 'flex';
  scrollToBottom();

  // Animate loading steps
  animateLoadingSteps();

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });

    const data = await response.json();

    if (response.ok) {
      appendMessage('assistant', data.response);
    } else {
      appendMessage('assistant', `❌ Error: ${data.error || 'Something went wrong. Please try again.'}`);
    }
  } catch (err) {
    appendMessage('assistant', '❌ Network error. Please check your connection and try again.');
    console.error('Chat error:', err);
  } finally {
    typingIndicator.style.display = 'none';
    isLoading = false;
    sendBtn.disabled = false;
    messageInput.focus();
    scrollToBottom();
  }
}

// ===== APPEND MESSAGE =====
function appendMessage(role, content) {
  const messageEl = document.createElement('div');
  messageEl.classList.add('message', `${role}-message`);

  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const avatarContent = role === 'assistant'
    ? `<svg width="22" height="22" viewBox="0 0 28 28" fill="none">
        <circle cx="14" cy="14" r="13" stroke="#00C6A7" stroke-width="2"/>
        <path d="M14 7v14M7 14h14" stroke="#00C6A7" stroke-width="2.5" stroke-linecap="round"/>
       </svg>`
    : '👤';

  const formattedContent = role === 'assistant' ? formatMarkdown(content) : escapeHTML(content);

  messageEl.innerHTML = `
    <div class="message-avatar">${avatarContent}</div>
    <div class="message-content">
      <div class="message-text">${formattedContent}</div>
      <div class="message-meta">
        <span class="message-time">${timeStr}</span>
      </div>
    </div>
  `;

  messagesEl.appendChild(messageEl);
  scrollToBottom();
}

// ===== FORMAT MARKDOWN (basic) =====
function formatMarkdown(text) {
  // Escape HTML first
  let html = escapeHTML(text);

  // Bold: **text**
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

  // Italic: *text* or _text_
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');

  // Headers: ## heading
  html = html.replace(/^### (.*$)/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.*$)/gm, '<h2>$1</h2>');

  // Unordered lists
  html = html.replace(/^\s*[-*•] (.+)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');

  // Numbered lists
  html = html.replace(/^\d+\. (.+)$/gm, '<li>$1</li>');

  // Code inline
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

  // Paragraphs (double newline)
  const paragraphs = html.split('\n\n').filter(p => p.trim());
  html = paragraphs.map(p => {
    p = p.trim();
    if (p.startsWith('<h') || p.startsWith('<ul') || p.startsWith('<ol') || p.startsWith('<li')) return p;
    return `<p>${p.replace(/\n/g, '<br>')}</p>`;
  }).join('');

  return html;
}

// ===== ESCAPE HTML =====
function escapeHTML(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ===== SCROLL TO BOTTOM =====
function scrollToBottom() {
  setTimeout(() => {
    messagesWrapper.scrollTop = messagesWrapper.scrollHeight;
  }, 50);
}

// ===== ANIMATE LOADING STEPS =====
function animateLoadingSteps() {
  // No-op if no loading steps UI in typing indicator
}

// ===== WELCOME MESSAGE =====
function addWelcomeMessage() {
  const welcomeEl = document.createElement('div');
  welcomeEl.classList.add('message', 'assistant-message', 'welcome-message');
  welcomeEl.innerHTML = `
    <div class="message-avatar">
      <svg width="22" height="22" viewBox="0 0 28 28" fill="none">
        <circle cx="14" cy="14" r="13" stroke="#00C6A7" stroke-width="2"/>
        <path d="M14 7v14M7 14h14" stroke="#00C6A7" stroke-width="2.5" stroke-linecap="round"/>
      </svg>
    </div>
    <div class="message-content">
      <div class="message-text">
        <p>👋 Hello! I'm <strong>MediAssist AI</strong>. How can I help with your health questions today?</p>
        <p class="disclaimer-inline">⚠️ <em>I provide information only — always consult a doctor for medical advice.</em></p>
      </div>
      <div class="message-meta"><span class="message-time">Just now</span></div>
    </div>
  `;
  messagesEl.appendChild(welcomeEl);
}

// ===== INIT =====
messageInput.focus();
