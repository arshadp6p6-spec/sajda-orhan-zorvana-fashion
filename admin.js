const $ = id => document.getElementById(id);
function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
const saved = read('sajda-chats-v2', []);
const chats = Array.isArray(saved) ? saved : [];
const settings = read('sajda-settings-v1', {});
$('model').value = settings.model === 'better' ? 'better' : 'fast';
$('chatCount').textContent = chats.length;
$('messageCount').textContent = chats.reduce((n, c) => n + (Array.isArray(c.messages) ? c.messages.filter(m => m.role === 'user').length : 0), 0);
if (!chats.length) {
  const item = document.createElement('li');
  item.textContent = 'Abhi koi saved chat nahi hai.';
  $('chats').append(item);
}
for (const chat of chats) {
  const item = document.createElement('li');
  item.textContent = chat.title || 'Untitled chat';
  $('chats').append(item);
}
$('save').onclick = () => {
  try {
    localStorage.setItem('sajda-settings-v1', JSON.stringify({ model: $('model').value }));
    $('notice').textContent = 'Settings isi browser mein save ho gayi.';
  } catch { $('notice').textContent = 'Settings save nahi ho paayi.'; }
};
$('export').onclick = () => {
  const blob = new Blob([JSON.stringify(chats, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'sajda-chats.json'; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
