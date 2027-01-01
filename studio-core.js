export function parseSpec(value) {
  let spec = value;
  if (typeof value === 'string') {
    const start = value.indexOf('{'), end = value.lastIndexOf('}');
    if (start < 0 || end < start) return null;
    try { spec = JSON.parse(value.slice(start, end + 1)); } catch { return null; }
  }
  if (!spec || typeof spec.title !== 'string' || !Array.isArray(spec.fields)) return null;
  const fields = spec.fields.slice(0, 8).filter(f => f && typeof f.label === 'string' && f.label.trim())
    .map(f => ({ label: f.label.trim().slice(0, 60), type: ['text','number','date','textarea','checkbox'].includes(f.type) ? f.type : 'text' }));
  if (!fields.length || !spec.title.trim()) return null;
  return { title: spec.title.trim().slice(0, 80), description: String(spec.description || '').slice(0, 240), fields };
}

export function appRequest(text) {
  const q = text.toLowerCase();
  return /(app|tracker|diary|tool|application|ऐप|एप)/.test(q) &&
    /(bana|banado|banao|create|make|build|generate|बना|बनाओ)/.test(q);
}

export function fallbackSpec(text) {
  const q = text.toLowerCase();
  if (/work\s*out|wark|exercise|kasrat|कसरत|वर्कआउट/.test(q)) return {
    title: 'Daily Workout Diary', description: 'Roz ki activity aur notes save karein.',
    fields: [{ label: 'Date', type: 'date' }, { label: 'Activity', type: 'text' },
      { label: 'Minutes', type: 'number' }, { label: 'Notes', type: 'textarea' }]
  };
  if (/task|todo|to.do|kaam|काम/.test(q)) return {
    title: 'Task List', description: 'Apne kaam ki list banayein.',
    fields: [{ label: 'Task', type: 'text' }, { label: 'Date', type: 'date' }, { label: 'Done', type: 'checkbox' }]
  };
  if (/expense|kharch|kharche|खर्च/.test(q)) return {
    title: 'Expense Diary', description: 'Apne kharch ki entries likhein.',
    fields: [{ label: 'Date', type: 'date' }, { label: 'Item', type: 'text' }, { label: 'Amount', type: 'number' }]
  };
  return null;
}

// The same renderer powers the preview and the downloaded standalone app.
export function mountApp(spec, storageKey) {
  const root = document.getElementById('generated');
  const el = (tag, text) => { const node = document.createElement(tag); if (text) node.textContent = text; return node; };
  const title = el('h1', spec.title), desc = el('p', spec.description);
  const form = el('form'), list = el('div'), notice = el('p');
  notice.setAttribute('role', 'status');
  let rows = [], editing = -1;
  try { rows = JSON.parse(localStorage.getItem(storageKey) || '[]'); if (!Array.isArray(rows)) rows = []; } catch {}
  const inputs = spec.fields.map(f => {
    const label = el('label', f.label);
    const input = el(f.type === 'textarea' ? 'textarea' : 'input');
    if (f.type !== 'textarea') input.type = f.type;
    if (f.type === 'number') input.step = 'any';
    if (f.type === 'date') {
      const d = new Date();
      input.value = [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
    }
    label.append(input); form.append(label); return input;
  });
  const save = el('button', 'Save entry'); save.type = 'submit';
  const cancel = el('button', 'Cancel edit'); cancel.type = 'button'; cancel.hidden = true;
  form.append(save, cancel, notice);
  function persist() {
    try { localStorage.setItem(storageKey, JSON.stringify(rows)); notice.textContent = 'Saved in this browser.'; }
    catch { notice.textContent = 'Browser storage unavailable. Entry could not be saved permanently.'; }
  }
  function reset() { editing = -1; form.reset(); save.textContent = 'Save entry'; cancel.hidden = true; }
  function render() {
    list.replaceChildren();
    if (!rows.length) list.append(el('p', 'No entries yet.'));
    rows.forEach((row, index) => {
      const card = el('article');
      spec.fields.forEach((f, i) => card.append(el('p', f.label + ': ' + (f.type === 'checkbox' ? (row[i] ? 'Yes' : 'No') : (row[i] || '—')))));
      const edit = el('button', 'Edit'); edit.type = 'button';
      edit.onclick = () => {
        editing = index; inputs.forEach((input, i) => {
          if (spec.fields[i].type === 'checkbox') input.checked = Boolean(row[i]);
          else input.value = row[i] || '';
        });
        save.textContent = 'Update entry'; cancel.hidden = false; inputs[0].focus();
      };
      const remove = el('button', 'Delete'); remove.type = 'button';
      remove.onclick = () => { if (!confirm('Delete this entry?')) return; rows.splice(index, 1); reset(); persist(); render(); };
      card.append(edit, remove); list.append(card);
    });
  }
  cancel.onclick = reset;
  form.onsubmit = e => {
    e.preventDefault();
    const row = inputs.map((input, i) => spec.fields[i].type === 'checkbox' ? input.checked : input.value.trim());
    if (!row.some(v => v !== '' && v !== false)) { notice.textContent = 'Pehle entry likhein.'; return; }
    if (editing < 0) rows.unshift(row); else rows[editing] = row;
    reset(); persist(); render();
  };
  root.replaceChildren(title, desc, form, el('h2', 'Saved entries'), list); render();
}

export function downloadApp(spec, id) {
  const json = JSON.stringify(spec).replace(/</g, '\\u003c');
  const css = 'body{font:16px system-ui;background:#10151e;color:#edf1f7;margin:0}main{max-width:680px;margin:auto;padding:20px}form,article{background:#171e29;padding:16px;border-radius:12px;margin:12px 0}label{display:block;margin:10px 0}input,textarea{display:block;max-width:100%;padding:8px}button{padding:8px 12px;margin:5px;cursor:pointer}[hidden]{display:none!important}';
  const html = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title> S ajda App </title><style>' + css + '</style></head><body><main id="generated"></main><script>' +
    '(' + mountApp.toString() + ')(' + json + ',' + JSON.stringify('sajda-generated-' + id) + ');' + '<' + '/script></body></html>';
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  const a = document.createElement('a'); a.href = url; a.download = (spec.title.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'sajda-app') + '.html'; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
