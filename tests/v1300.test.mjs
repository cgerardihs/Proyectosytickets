// v1.30: mover un ticket a un proyecto existente (tarea nueva en Standby o una existente), estado y aviso al usuario.
import test from 'node:test';
import assert from 'node:assert/strict';

process.env.SUPERADMIN_PASSWORD = 'Super-Clave-Muy-Larga-2026';
process.env.RESEND_API_KEY = 're_prueba';
process.env.MAIL_FROM = 'Mesa de Ayuda <soporte@hanseatica.com>';
const sent = [];
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, opts = {}) => {
  if (String(url).startsWith('https://api.resend.com/')) { sent.push(JSON.parse(opts.body)); return new Response(JSON.stringify({ id: 're_x' }), { status: 200, headers: { 'content-type': 'application/json' } }); }
  return realFetch(url, opts);
};
const { makeClient } = await import('./helpers.mjs');
const { one } = await import('../lib/db.js');
const admin = makeClient();
const ok = (r, msg) => assert.ok(r.status < 300, `${msg || ''} → ${r.status} ${JSON.stringify(r.data)?.slice(0, 300)}`);
const SECRET = { 'x-inbound-secret': 'secreto-de-prueba' };
const until = async (fn, ms = 3000) => { const end = Date.now() + ms; while (Date.now() < end) { if (fn()) return true; await new Promise((r) => setTimeout(r, 25)); } return false; };
let num;
let lead;
let waiting;

test('preparación: proyecto CT y un ticket de Martín por correo', async () => {
  ok(await admin.post('/setup', { preset: 'hanseatica', admin: { name: 'Carlos Gerardi', email: 'cgerardi@hanseatica.com', password: 'Sol-de-Mayo-2026' }, demo: false }));
  const meta = (await admin.get('/meta')).data;
  lead = meta.users.find((u) => /Ayala/.test(u.name)).id;
  waiting = meta.statuses.find((s) => /espera.*desarrollo/i.test(s.name));
  ok(await admin.post('/projects', { key: 'CT', name: 'Cotizador de transporte V2', template: 'dev', lead_id: lead, phases: [{ name: 'Relevamiento' }] }));
  const r = await admin.post('/inbound/email', { From: 'Martin Palacios <mpalacios@hanseatica.com>', Subject: 'Cotizador de transporte - Hoja "Armar Formulario"', InternetMessageId: '<mp1@x>',
    Body: '<p>Necesito que las variables usadas desaparezcan de la lista.</p>' }, SECRET);
  ok(r);
  num = r.data.results[0].ticket;
});

test('la ventana recibe el estado de espera y las tareas abiertas del proyecto', async () => {
  const r = (await admin.get('/ticket-move/info?project=ct')).data;
  if (waiting) assert.equal(r.waiting_status.id, waiting.id);
  assert.deepEqual(r.tasks.map((x) => x.title), ['Relevamiento']);
});

test('mover crea la tarea en Standby, vincula, cambia el estado y le avisa al usuario', async () => {
  sent.length = 0;
  const r = await admin.post(`/tickets/${num}/move-to-project`, { project_key: 'ct', status_id: waiting?.id || null, notify: true,
    message: 'Hola Martín:\n\nSu pedido {{ticket}} va al proyecto "{{proyecto}}" como {{tarea}}.' });
  ok(r);
  const key = r.data.issue.key;
  assert.equal(r.data.issue.created, true);
  const issue = (await admin.get(`/issues/${key}`)).data;
  assert.equal(issue.issue.task_state, 'standby');
  assert.equal(issue.issue.title, 'Cotizador de transporte - Hoja "Armar Formulario"');
  assert.equal(issue.issue.assignee_id, lead, 'de entrada, el líder del proyecto');
  assert.match(issue.issue.description_html, /variables usadas/);
  assert.match(issue.issue.description_html, new RegExp(`ticket #${num}`));
  const d = (await admin.get(`/tickets/${num}`)).data;
  assert.ok(d.issues.some((i) => i.key === key), 'el ticket queda vinculado a la tarea');
  assert.equal(d.projects.length, 0, 'no se vincula al proyecto entero');
  if (waiting) assert.equal(d.ticket.status_id, waiting.id);
  assert.ok(d.messages.some((m) => m.kind === 'note' && m.body_html.includes(key)));
  const reply = d.messages.find((m) => m.kind === 'reply');
  assert.match(reply.body_html, new RegExp(`Su pedido #${num} va al proyecto &quot;Cotizador de transporte V2&quot; como ${key}`));
  assert.ok(await until(() => sent.some((m) => [].concat(m.to).join().includes('mpalacios'))));
});

test('sumarlo a una tarea existente, sin aviso; validaciones', async () => {
  const t2 = await admin.post('/tickets', { subject: 'Otro pedido del cotizador', contact_email: 'mpalacios@hanseatica.com' });
  const n2 = t2.data.number ?? t2.data.ticket?.number;
  const target = (await one(`select key from issues where title='Relevamiento'`)).key;
  sent.length = 0;
  const r = await admin.post(`/tickets/${n2}/move-to-project`, { project_key: 'CT', issue_key: target });
  ok(r);
  assert.deepEqual(r.data.issue, { key: target, created: false });
  assert.equal(sent.length, 0);
  ok(await admin.post('/projects', { key: 'OT', name: 'Otro', template: 'dev', phases: [{ name: 'X' }] }));
  assert.equal((await admin.post(`/tickets/${n2}/move-to-project`, { project_key: 'OT', issue_key: target })).status, 404, 'la tarea tiene que ser de ese proyecto');
  assert.equal((await admin.post(`/tickets/${n2}/move-to-project`, { project_key: 'NOEX' })).status, 404);
});

test('cuando la tarea se finaliza, el ticket recibe la nota del cierre de ciclo', async () => {
  const key = (await admin.get(`/tickets/${num}`)).data.issues[0].key;
  ok(await admin.patch(`/issues/${key}`, { task_state: 'done' }));
  const d = (await admin.get(`/tickets/${num}`)).data;
  assert.ok(d.messages.some((m) => m.meta?.dev_cycle && m.body_html.includes(key)));
});
