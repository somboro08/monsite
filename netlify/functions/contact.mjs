// Formulaire de contact : envoie le message à Georges, puis une confirmation au visiteur (Resend).
// Variables d'environnement Netlify : RESEND_API_KEY, EMAIL_FROM, EMAIL_FROM_NAME.
// Facultative : CONTACT_TO_EMAIL (adresse qui reçoit les messages).

const json = (status, body) => Response.json(body, { status });

const escapeHtml = (s) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

async function sendEmail(apiKey, email) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'User-Agent': 'portfolio-contact/1.0',
    },
    body: JSON.stringify(email),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Resend ${res.status} : ${await res.text()}`);
}

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'method_not_allowed' });

  let data;
  try {
    data = await req.json();
  } catch {
    return json(400, { error: 'invalid' });
  }

  const field = (key) => (typeof data?.[key] === 'string' ? data[key].trim() : '');
  const name = field('name').replace(/\s+/g, ' ');
  const email = field('email');
  const message = field('message');

  // Champ piège invisible : seuls les robots le remplissent.
  if (field('website')) return json(200, { ok: true, confirmed: false });

  if (
    !name || name.length > 80 ||
    email.length > 254 || !/^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[^\s@<>(),;:"]{2,}$/.test(email) ||
    !message || message.length > 5000
  ) {
    return json(400, { error: 'invalid' });
  }

  // retire les guillemets éventuellement saisis autour d'une valeur
  const env = (key) => (process.env[key] || '').trim().replace(/^(["'])(.*)\1$/, '$2');
  const apiKey = env('RESEND_API_KEY');
  const fromEmail = env('EMAIL_FROM');
  const fromName = env('EMAIL_FROM_NAME');
  const from = fromName ? `${fromName} <${fromEmail}>` : fromEmail;
  const to = env('CONTACT_TO_EMAIL') || 'georgeskorogone1@gmail.com';
  if (!apiKey || !fromEmail) {
    console.error('RESEND_API_KEY ou EMAIL_FROM manquant');
    return json(500, { error: 'not_configured' });
  }

  // 1. Le message pour Georges : s'il échoue, le visiteur doit le savoir.
  try {
    await sendEmail(apiKey, {
      from,
      to: [to],
      reply_to: email,
      subject: `Portfolio : message de ${name}`,
      text: `Nom : ${name}\nEmail : ${email}\n\n${message}`,
    });
  } catch (err) {
    console.error(err);
    return json(502, { error: 'send_failed' });
  }

  // 2. La confirmation. Elle ne reprend pas le message, et le nom seulement s'il ne
  // contient ni lien ni symbole, pour que le formulaire ne serve pas à envoyer du spam.
  const hello = /^[\p{L}\p{M}' -]{1,60}$/u.test(name) ? `Bonjour ${name},` : 'Bonjour,';
  const lines = [
    "J'ai bien reçu votre message et je vous contacterai dès que possible.",
    "Merci d'avoir pris le temps de m'écrire.",
  ];
  let confirmed = true;
  try {
    await sendEmail(apiKey, {
      from,
      to: [email],
      reply_to: to,
      subject: "J'ai bien reçu votre message",
      text: `${hello}\n\n${lines.join('\n')}\n\nGeorges Somboro Korogone\nhttps://korogone.site`,
      html: `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#171717;max-width:520px">
<p>${escapeHtml(hello)}</p>
<p>${lines.map(escapeHtml).join('<br>')}</p>
<p style="border-top:2px solid #0f6b4f;padding-top:12px;margin-top:28px"><strong>Georges Somboro Korogone</strong><br>
<a href="https://korogone.site" style="color:#0f6b4f">korogone.site</a></p>
</div>`,
    });
  } catch (err) {
    console.error(err);
    confirmed = false;
  }

  return json(200, { ok: true, confirmed });
};

export const config = {
  path: '/api/contact',
  rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
