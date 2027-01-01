import { parseSpec, mountApp, downloadApp } from './studio-core.js?v=10';
const $ = id => document.getElementById(id);
const id = new URLSearchParams(location.search).get('id');
let apps = {};
try { apps = JSON.parse(localStorage.getItem('sajda-apps-v1') || '{}') || {}; } catch {}
let spec = parseSpec(apps[id]);
const types = ['text','number','date','textarea','checkbox'];
function fieldRow(field) {
  const row = document.createElement('div'); row.className = 'field-row';
  const label = document.createElement('input'); label.value = field.label; label.maxLength = 60; label.setAttribute('aria-label','Field name');
  const type = document.createElement('select'); type.setAttribute('aria-label','Field type');
  for (const t of types) type.add(new Option(t,t));
  type.value = field.type;
  const remove = document.createElement('button'); remove.textContent = 'Remove'; remove.onclick = () => row.remove();
  row.append(label, type, remove); $('fields').append(row);
}
function renderEditor() {
  $('title').value = spec.title; $('description').value = spec.description;
  $('fields').replaceChildren();
  for (const field of spec.fields) fieldRow(field);
  $('editor').hidden = false;
}
function readEditor() {
  return parseSpec({ title: $('title').value, description: $('description').value,
    fields: [...$('fields').children].map(row => ({ label: row.children[0].value, type: row.children[1].value })) });
}
function save() {
  const next = readEditor();
  if (!next) { $('status').textContent = 'App name aur kam se kam ek field likhein.'; return false; }
  spec = next; apps[id] = spec;
  try { localStorage.setItem('sajda-apps-v1', JSON.stringify(apps)); }
  catch { $('status').textContent = 'Browser storage mein save nahi hua.'; return false; }
  mountApp(spec, 'sajda-generated-' + id);
  $('status').textContent = 'App settings save ho gayi.';
  return true;
}
if (!spec) $('status').textContent = 'Yeh app is browser mein nahi mili. Sajda AI se nayi app banayein.';
else {
  renderEditor(); mountApp(spec, 'sajda-generated-' + id);
  $('status').textContent = 'App preview · Neeche fields badal sakte hain.';
  $('addField').onclick = () => { if ($('fields').children.length < 8) fieldRow({ label: '', type: 'text' }); };
  $('update').onclick = save;
  $('download').onclick = () => { if (save()) downloadApp(spec, id); };
}
