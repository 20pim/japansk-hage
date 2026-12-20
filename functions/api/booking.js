/**
 * Cloudflare Pages Function: POST /api/booking
 *
 * Tar imot bestillingsskjemaet, validerer alt på serveren, stopper spam og sender
 * forespørselen på e-post via Resend. Ingen hemmelige nøkler ligger i nettsiden;
 * de settes som miljøvariabler i Cloudflare:
 *
 *   RESEND_API_KEY        (hemmelig)  API-nøkkel fra resend.com
 *   BOOKING_FROM          avsender, f.eks. "Den japanske hagen <booking@ikebana.no>" (domenet må være verifisert i Resend)
 *   BOOKING_TO            mottaker (standard: lisbeth@ikebana.no)
 *   TURNSTILE_SECRET_KEY  (hemmelig)  fra Cloudflare Turnstile. Settes sammen med PUBLIC_TURNSTILE_SITE_KEY ved bygging.
 */

const VISIT_TYPES = {
  hagevandring: 'Hagevandring med foredrag',
  teseremoni: 'Teseremoni med foredrag',
};
const SERVICES = {
  servering: 'Servering (sushi og japansk grønn te)',
  skogbading: 'Skogbading',
};
const MAX_PEOPLE = 15;
const MIN_FILL_MS = 3000; // raskere enn dette er nesten alltid en robot
const THANKS = { no: '/planlegg-besoket/takk/', en: '/en/plan-your-visit/thanks/' };
const FORM = { no: '/planlegg-besoket/', en: '/en/plan-your-visit/' };

const clip = (v, n) => String(v ?? '').replace(/\r\n?/g, '\n').trim().slice(0, n);
const oneLine = (v, n) => clip(v, n).replace(/[\n\t]+/g, ' ');
const isEmail = (v) => /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z]{2,}$/i.test(v);
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v + 'T12:00:00Z'));
const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

function wantsJson(request) {
  return (request.headers.get('Accept') || '').includes('application/json');
}

function reply(request, lang, ok, error) {
  if (wantsJson(request)) {
    return new Response(JSON.stringify(ok ? { ok: true } : { ok: false, error }), {
      status: ok ? 200 : error === 'server' ? 502 : 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }
  if (ok) return Response.redirect(new URL(THANKS[lang], request.url).toString(), 303);
  const msg = lang === 'en'
    ? 'The request could not be sent. Please go back, check the form and try again, or email lisbeth@ikebana.no.'
    : 'Forespørselen kunne ikke sendes. Gå tilbake, sjekk skjemaet og prøv igjen, eller send en e-post til lisbeth@ikebana.no.';
  return new Response(
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Feil</title><body style="font-family:system-ui;background:#F5F1E8;color:#242923;padding:48px;max-width:640px;margin:auto"><p>${esc(msg)}</p><p><a href="${FORM[lang]}">←</a></p></body>`,
    { status: 400, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  );
}

async function verifyTurnstile(secret, token, ip) {
  if (!token) return false;
  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
  const data = await res.json().catch(() => ({}));
  return data.success === true;
}

export async function onRequestPost({ request, env }) {
  let form;
  try {
    form = await request.formData();
  } catch {
    return reply(request, 'no', false, 'invalid');
  }
  const lang = form.get('lang') === 'en' ? 'en' : 'no';

  // 1) Spamfeller: skjult felt og for rask utfylling. Svar "ok" så robotene ikke lærer noe.
  const started = Number(form.get('started'));
  if (clip(form.get('website') || form.get('_gotcha'), 200) !== '' || (started && Date.now() - started < MIN_FILL_MS)) {
    return reply(request, lang, true);
  }

  // 2) Turnstile (når den er satt opp).
  if (env.TURNSTILE_SECRET_KEY) {
    const ok = await verifyTurnstile(env.TURNSTILE_SECRET_KEY, form.get('cf-turnstile-response'), request.headers.get('CF-Connecting-IP'));
    if (!ok) return reply(request, lang, false, 'captcha');
  }

  // 3) Validering på serveren.
  const data = {
    name: oneLine(form.get('name'), 120),
    email: oneLine(form.get('email'), 200),
    phone: oneLine(form.get('phone'), 40),
    people: Number.parseInt(String(form.get('people') || ''), 10),
    date: oneLine(form.get('date'), 10),
    date2: oneLine(form.get('date2'), 10),
    visitType: String(form.get('besokstype') || ''),
    services: form.getAll('tillegg').map(String).filter((s) => s in SERVICES),
    message: clip(form.get('message'), 3000),
    consent: form.get('consent') === 'yes',
  };
  const errors = [];
  if (data.name.length < 2) errors.push('name');
  if (!isEmail(data.email)) errors.push('email');
  if (data.phone && !/^[+0-9 ()-]{5,40}$/.test(data.phone)) errors.push('phone');
  if (!Number.isInteger(data.people) || data.people < 1 || data.people > MAX_PEOPLE) errors.push('people');
  if (!isDate(data.date)) errors.push('date');
  if (data.date2 && !isDate(data.date2)) errors.push('date2');
  if (!(data.visitType in VISIT_TYPES)) errors.push('besokstype');
  if (!data.consent) errors.push('consent');
  const links = (data.message.match(/https?:\/\//gi) || []).length;
  if (links > 2) errors.push('message');
  if (errors.length) return reply(request, lang, false, 'invalid:' + errors.join(','));

  if (!env.RESEND_API_KEY || !env.BOOKING_FROM) {
    console.error('Mangler RESEND_API_KEY eller BOOKING_FROM');
    return reply(request, lang, false, 'server');
  }

  // 4) E-post til familien. Svar-til er den som spør, så Lisbeth kan svare direkte.
  const services = data.services.map((s) => SERVICES[s]).join(', ') || '–';
  const rows = [
    ['Navn', data.name], ['E-post', data.email], ['Telefon', data.phone || '–'],
    ['Antall personer', String(data.people)], ['Ønsket dato', data.date], ['Alternativ dato', data.date2 || '–'],
    ['Type besøk', VISIT_TYPES[data.visitType]], ['Tillegg', services], ['Språk', lang === 'en' ? 'Engelsk' : 'Norsk'],
  ];
  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n') + `\n\nMelding:\n${data.message || '–'}\n`;
  const html = `<h2 style="font-family:Georgia,serif;font-weight:400">Ny forespørsel om hagevandring</h2>
<table cellpadding="6" style="border-collapse:collapse;font-family:system-ui">${rows.map(([k, v]) => `<tr><td style="color:#4d5448">${esc(k)}</td><td><b>${esc(v)}</b></td></tr>`).join('')}</table>
<p style="font-family:system-ui;white-space:pre-wrap">${esc(data.message || '–')}</p>`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.BOOKING_FROM,
      to: [env.BOOKING_TO || 'lisbeth@ikebana.no'],
      reply_to: data.email,
      subject: `Forespørsel om besøk: ${data.name}, ${data.date} (${data.people} pers.)`,
      text,
      html,
    }),
  });
  if (!res.ok) {
    console.error('Resend svarte', res.status, await res.text().catch(() => ''));
    return reply(request, lang, false, 'server');
  }
  return reply(request, lang, true);
}

export function onRequest() {
  return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
}
