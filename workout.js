const $ = id => document.getElementById(id);
const key = 'sajda-workout-diary-v1';
const today = () => {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
};
let entries = [];
let editing = null;
try {
  const data = JSON.parse(localStorage.getItem(key) || '[]');
  if (Array.isArray(data)) entries = data;
} catch {}
$('day').value = today();
function persist() {
  try { localStorage.setItem(key, JSON.stringify(entries)); return true; }
  catch { $('notice').textContent = 'Browser mein save nahi ho paaya.'; return false; }
}
function resetForm() {
  editing = null; $('entryForm').reset(); $('day').value = today();
  $('saveEntry').textContent = 'Entry save karein'; $('cancelEdit').hidden = true;
}
function render() {
  const list = $('entries'); list.replaceChildren();
  const filtered = entries.filter(e => !$('filter').value || e.day === $('filter').value)
    .sort((a,b) => b.day.localeCompare(a.day) || b.id.localeCompare(a.id));
  if (!filtered.length) {
    const li = document.createElement('li'); li.textContent = 'Abhi koi entry nahi hai.'; list.append(li);
  }
  for (const e of filtered) {
    const li = document.createElement('li');
    const title = document.createElement('strong');
    title.textContent = e.day + ' · ' + e.activity + (e.minutes ? ' · ' + e.minutes + ' min' : '');
    li.append(title);
    if (e.notes) { const p = document.createElement('p'); p.textContent = e.notes; li.append(p); }
    const edit = document.createElement('button'); edit.textContent = 'Edit';
    edit.onclick = () => {
      editing = e.id; $('day').value = e.day; $('activity').value = e.activity;
      $('minutes').value = e.minutes || ''; $('notes').value = e.notes || '';
      $('saveEntry').textContent = 'Changes save karein'; $('cancelEdit').hidden = false;
      $('activity').focus();
    };
    const remove = document.createElement('button'); remove.textContent = 'Delete';
    remove.onclick = () => {
      if (!confirm('Yeh entry delete karein?')) return;
      entries = entries.filter(x => x.id !== e.id); if (editing === e.id) resetForm();
      persist(); render();
    };
    li.append(edit, remove); list.append(li);
  }
}
$('entryForm').onsubmit = event => {
  event.preventDefault();
  const activity = $('activity').value.trim();
  if (!activity) { $('notice').textContent = 'Activity ka naam likhein.'; return; }
  const entry = { id: editing || Date.now().toString(36) + Math.random().toString(36).slice(2),
    day: $('day').value, activity, minutes: $('minutes').value, notes: $('notes').value.trim() };
  entries = [entry, ...entries.filter(e => e.id !== entry.id)];
  const saved = persist(); resetForm(); $('filter').value = ''; render();
  if (saved) $('notice').textContent = 'Entry save ho gayi.';
};
$('cancelEdit').onclick = resetForm;
$('filter').onchange = render;
$('allDates').onclick = () => { $('filter').value = ''; render(); };
render();
