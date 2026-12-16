const nodemailer = require('nodemailer');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bucket = new Map(); // simple per-instance rate limit

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0] || 'x';
  const now = Date.now(), hits = (bucket.get(ip) || []).filter(t => now - t < 600000);
  if (hits.length >= 5) return res.status(429).json({ ok: false });
  bucket.set(ip, [...hits, now]);

  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  if (b.aon_honeypot) return res.status(200).json({ ok: true });
  const name = String(b.name || '').trim().slice(0, 120);
  const email = String(b.email || '').trim().slice(0, 200);
  const service = String(b.service || '').trim().slice(0, 80);
  const message = String(b.message || '').trim().slice(0, 5000);
  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || /[\r\n]/.test(name + email)) {
    return res.status(400).json({ ok: false });
  }
  const user = process.env.SMTP_USER, pass = process.env.SMTP_PASS;
  if (!user || !pass) return res.status(500).json({ ok: false });
  const to = process.env.MAIL_TO || user;

  const transporter = nodemailer.createTransport({ host: process.env.SMTP_HOST || 'smtp.ionos.de', port: 465, secure: true, auth: { user, pass } });
  try {
    await transporter.sendMail({
      from: `"AONSI Web-Kontakt" <${user}>`, to, replyTo: email,
      subject: `Neue Anfrage: ${service} von ${name}`.replace(/[\r\n]/g, ' '),
      html: `<div style="font-family:sans-serif;color:#1C443C"><h2 style="color:#F15A24">Neue Anfrage</h2><p><b>Name:</b> ${esc(name)}</p><p><b>E-Mail:</b> ${esc(email)}</p><p><b>Thema:</b> ${esc(service)}</p><p><b>Nachricht:</b><br>${esc(message).replace(/\n/g, '<br>')}</p></div>`
    });
    await transporter.sendMail({
      from: `"AONSI DIGITAL" <${user}>`, to: email,
      subject: 'Eingangsbestätigung: Ihre Anfrage bei AONSI DIGITAL',
      html: `<div style="font-family:sans-serif;color:#1C443C;max-width:560px"><h2 style="color:#F15A24">Vielen Dank, ${esc(name)}!</h2><p>Wir haben Ihre Nachricht erhalten und melden uns in der Regel innerhalb von 24 Stunden.</p><p>Ihr Team von AONSI DIGITAL<br>info@aonsi.de</p></div>`
    });
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(502).json({ ok: false });
  }
};
