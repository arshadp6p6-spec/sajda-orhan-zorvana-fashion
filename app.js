const $ = id => document.getElementById(id);
let worker;
let ready = false;
let busy = false;
let messages = [];
function bubble(role, text) {
  const item = document.createElement('div');
  item.className = 'message ' + role;
  const label = document.createElement('b');
  label.textContent = role === 'user' ? 'You' : 'Sajda AI';
  const body = document.createElement('div');
  body.textContent = text;
  item.append(label, body);
  $('messages').append(item);
  $('scroll').scrollTop = $('scroll').scrollHeight;
}
function controls() {
  $('prompt').disabled = !ready || busy;
  $('send').disabled = !ready || busy;
  $('reset').disabled = busy;
}
$('load').onclick = () => {
  $('load').disabled = true;
  $('status').textContent = 'Loading…';
  $('progress').textContent = 'Model load ho raha hai. Internet chalu rakhein.';
  worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data }) => {
    if (data.type === 'progress') {
      $('progress').textContent = (data.file || 'Model') + ' · ' + data.percent + '%';
    } else if (data.type === 'ready') {
      ready = true; $('status').textContent = 'AI ready';
      $('welcome').hidden = true; controls(); $('prompt').focus();
    } else if (data.type === 'reply') {
      messages.push({ role: 'assistant', content: data.text });
      bubble('assistant', data.text); busy = false; $('status').textContent = 'AI ready'; controls(); $('prompt').focus();
    } else if (data.type === 'error') {
      busy = false; ready = false; worker.terminate(); controls();
      $('welcome').hidden = false; $('load').disabled = false;
      $('status').textContent = 'Load failed';
      $('progress').textContent = 'AI load nahi hua. Internet aur device memory check karke dobara try karein. ' + data.message;
    }
  };
  worker.onerror = () => {
    busy = false; ready = false; controls(); $('welcome').hidden = false;
    $('load').disabled = false; $('status').textContent = 'Load failed';
    $('progress').textContent = 'Browser AI load nahi hua. Updated Chrome ya Edge try karein.';
    worker.terminate();
  };
  worker.postMessage({ type: 'load' });
};
$('composer').onsubmit = event => {
  event.preventDefault();
  const text = $('prompt').value.trim();
  if (!ready || busy || !text) return;
  messages.push({ role: 'user', content: text });
  bubble('user', text); $('prompt').value = ''; busy = true; controls();
  $('status').textContent = 'Thinking…';
  const context = [{ role: 'system', content: 'You are Sajda AI. Reply clearly in the language the user uses.' }, ...messages.slice(-8)];
  worker.postMessage({ type: 'chat', messages: context });
};
$('prompt').onkeydown = event => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault(); $('composer').requestSubmit();
  }
};
$('reset').onclick = () => {
  if (busy) return;
  messages = []; $('messages').replaceChildren(); $('prompt').value = '';
  if (ready) $('prompt').focus();
};
