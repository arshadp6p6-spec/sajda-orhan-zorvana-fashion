const $ = id => document.getElementById(id);
let worker;
let ready = false;
let busy = false;
let messages = [];
let draft;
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
  return body;
}
function controls() {
  $('prompt').disabled = !ready || busy;
  $('send').disabled = !ready || busy;
  $('reset').disabled = busy;
}
// Common questions can be answered immediately without waiting for the small
// browser model. These are maintained app responses.
function quickAnswer(input) {
  const q = input.toLowerCase().replace(/[?!.,।]/g, ' ').replace(/\s+/g, ' ').trim();
  const devanagari = /[\u0900-\u097f]/.test(q);
  const english = /\b(what|who|how|hello|hi|thanks|thank you)\b/.test(q) && !/\b(kaise|kya|aap|tum|mujhe|kis|batao)\b/.test(q);
  const choose = (hi, roman, en) => devanagari ? hi : english ? en : roman;
  if (/^(hi|hii|hiii|hlo|hello|helo|hey|namaste|नमस्ते)$/.test(q)) {
    return choose('नमस्ते! आप क्या जानना चाहते हैं?', 'Namaste! Kya poochna chahte ho?', 'Hello! What would you like to know?');
  }
  if ((/(banaya|banaya|banai|banaya|बनाया|बनाय|creator)/.test(q) && /(aap|apko|tum|sajda|you|आप|तुम|सजदा)/.test(q)) ||
      /\b(who made you|who created you|who built you)\b/.test(q)) {
    return choose(
      'Sajda AI को Orhan के प्रोजेक्ट के लिए बनाया गया है। इसमें Qwen का खुला AI मॉडल इस्तेमाल होता है।',
      'Sajda AI Orhan ke project ke liye banaya gaya hai. Ismein Qwen ka open AI model use hota hai.',
      'Sajda AI was built for Orhan’s project. It uses the open Qwen AI model.'
    );
  }
  if (/(crore ?pati|caror ?pati|karor ?pati|crorepati|करोड़पति|करोडपति|करोड़ पति|rich|wealthy|ameer|amir|अमीर)/.test(q)) {
    return choose(
      'करोड़पति बनने का कोई पक्का शॉर्टकट नहीं है। पहले कोई उपयोगी कौशल सीखें, पढ़ाई जारी रखें और छोटे कामों से अनुभव लें। कमाई शुरू हो तो खर्च समझें और नियमित बचत करें। जल्दी अमीर बनाने वाले वादों से बचें। आपकी रुचि किस काम में है?',
      'Crorepati banne ka koi guaranteed shortcut nahi hai. Ek useful skill seekho, padhai jaari rakho aur chhote projects se experience lo. Kamai shuru ho to kharch samjho aur regular saving karo. Jaldi ameer banane wale promises se bacho. Tumhe kis kaam mein interest hai?',
      'There is no guaranteed shortcut to wealth. Build useful skills, keep learning and gain experience through small projects. When you earn, track expenses and save regularly. Be wary of quick-money promises. What kind of work interests you?'
    );
  }
  if (/^(thanks|thank you|shukriya|dhanyavad|धन्यवाद)$/.test(q)) {
    return choose('आपका स्वागत है!', 'Koi baat nahi!', 'You’re welcome!');
  }
  return null;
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
    } else if (data.type === 'chunk') {
      if (!draft) draft = bubble('assistant', '');
      draft.textContent += data.text;
      $('scroll').scrollTop = $('scroll').scrollHeight;
    } else if (data.type === 'reply') {
      messages.push({ role: 'assistant', content: data.text });
      if (draft) draft.textContent = data.text;
      else bubble('assistant', data.text);
      draft = null; busy = false; $('status').textContent = 'AI ready'; controls(); $('prompt').focus();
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
  bubble('user', text); $('prompt').value = '';
  const answer = quickAnswer(text);
  if (answer) {
    messages.push({ role: 'assistant', content: answer });
    bubble('assistant', answer); $('prompt').focus(); return;
  }
  busy = true; controls();
  $('status').textContent = 'Thinking…';
  draft = null;
  const context = [{ role: 'system', content: 'You are Sajda AI. Answer the user’s actual question directly and helpfully. The user may write Hindi in Roman letters (Hinglish). Reply in the same language and script. Keep the answer short and useful.' }, ...messages.slice(-6)];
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
