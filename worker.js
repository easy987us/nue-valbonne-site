// Nue Valbonne Mobile Bars website Worker.
// Serves the page and images from KV, and stores quote requests in D1.
// Bindings: DB (D1 nue-valbonne-quotes), ASSETS_KV (KV nue-valbonne-assets),
// GA_ID (plain text, optional), UPLOAD_KEY (secret; rotated to an unknown value after each upload).
// NOTIFY (send_email, verified destination hemal@theseshbars.com) emails each new quote request.
// Files are written to KV by .github/workflows/upload.yml through PUT /__upload/<key>.
import { EmailMessage } from "cloudflare:email";

const SECURITY_HEADERS = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
};

// KV key -> content type. Only these keys can be uploaded or served.
const FILES = {
  "page/index.html": "text/html; charset=utf-8",
  "brand/nue-valbonne-360.webp": "image/webp",
  "brand/nue-valbonne-720.webp": "image/webp",
  "brand/nue-valbonne-1440.webp": "image/webp",
  "brand/nue-valbonne-720.png": "image/png",
  "brand/party-at-the-bar-720.webp": "image/webp",
  "brand/party-at-the-bar-1440.webp": "image/webp",
  "brand/wedding-cocktails-480.webp": "image/webp",
  "brand/wedding-cocktails-960.webp": "image/webp",
  "brand/sesh-bars-team-600.webp": "image/webp",
  "brand/sesh-bars-team-1200.webp": "image/webp",
  "social/profile.png": "image/png",
  "social/cover.png": "image/png",
};

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...SECURITY_HEADERS, ...extra },
  });
}

function clean(v, max) {
  if (v === undefined || v === null) return null;
  const s = String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim();
  return s ? s.slice(0, max) : null;
}

const OCCASIONS = ["Birthday", "Wedding", "Reunion", "Anniversary", "Other party"];

async function handleQuote(request, env) {
  if (!(request.headers.get("content-type") || "").includes("application/json")) {
    return json({ error: "Please use the form on the page." }, 415);
  }
  const raw = await request.text();
  if (raw.length > 10000) return json({ error: "That message is too long." }, 413);
  let d;
  try {
    d = JSON.parse(raw);
  } catch {
    return json({ error: "Please use the form on the page." }, 400);
  }
  // Honeypot: bots fill the hidden field. Pretend success.
  if (clean(d.website, 200)) return json({ ok: true });

  const name = clean(d.name, 120);
  const email = clean(d.email, 200);
  const occasion = clean(d.occasion, 40);
  if (!name || !email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !OCCASIONS.includes(occasion)) {
    return json({ error: "Please add your name, a valid email and the occasion." }, 400);
  }
  const eventDate = clean(d.event_date, 10);
  const guestsN = parseInt(d.guests, 10);
  const guests = Number.isFinite(guestsN) && guestsN > 0 && guestsN <= 5000 ? guestsN : null;

  await env.DB.prepare(
    "INSERT INTO quote_requests (name, email, phone, occasion, event_date, guests, location, message, source, user_agent) VALUES (?,?,?,?,?,?,?,?,?,?)",
  )
    .bind(
      name,
      email,
      clean(d.phone, 40),
      occasion,
      eventDate && /^\d{4}-\d{2}-\d{2}$/.test(eventDate) ? eventDate : null,
      guests,
      clean(d.location, 200),
      clean(d.message, 3000),
      new URL(request.url).hostname,
      clean(request.headers.get("user-agent"), 300),
    )
    .run();
  try {
    await notify(env, { name, email, phone: clean(d.phone, 40), occasion, eventDate, guests, location: clean(d.location, 200), message: clean(d.message, 3000) });
  } catch (err) {
    console.error("quote email failed", err && err.message);
  }
  return json({ ok: true });
}

// Emails a new quote request to the Sesh Bars inbox. The request is already saved, so a failure here is only logged.
async function notify(env, q) {
  if (!env.NOTIFY) return;
  const from = "quotes@nuevalbonne.co.uk";
  const to = "hemal@theseshbars.com";
  const oneLine = (v) => String(v || "").replace(/[\r\n]+/g, " ");
  const lines = [
    "New quote request from nuevalbonne.co.uk",
    "",
    "Name: " + oneLine(q.name),
    "Email: " + oneLine(q.email),
    "Phone: " + oneLine(q.phone || "-"),
    "Occasion: " + oneLine(q.occasion),
    "Date: " + oneLine(q.eventDate || "-"),
    "Guests: " + oneLine(q.guests || "-"),
    "Venue or town: " + oneLine(q.location || "-"),
    "",
    "Message:",
    q.message || "-",
    "",
    "Reply to this email to answer them directly.",
  ];
  const b64 = (str) => btoa(String.fromCharCode(...new TextEncoder().encode(str)));
  const subject = "=?UTF-8?B?" + b64("New Nue Valbonne quote: " + oneLine(q.occasion) + " - " + oneLine(q.name)) + "?=";
  const replyTo = /^[^@\s<>",;]+@[^@\s<>",;]+$/.test(q.email) ? q.email : from;
  const body = b64(lines.join("\r\n")).replace(/(.{76})/g, "$1\r\n");
  const raw = [
    "From: Nue Valbonne website <" + from + ">",
    "To: " + to,
    "Reply-To: " + replyTo,
    "Subject: " + subject,
    "Message-ID: <" + crypto.randomUUID() + "@nuevalbonne.co.uk>",
    "Date: " + new Date().toUTCString(),
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    body,
  ].join("\r\n");
  await env.NOTIFY.send(new EmailMessage(from, to, raw));
}

async function handleUpload(request, env, key) {
  const want = env.UPLOAD_KEY;
  if (!want || want.length < 32 || request.headers.get("x-upload-key") !== want) {
    return json({ error: "Not allowed" }, 403);
  }
  if (request.method !== "PUT" || !FILES[key]) return json({ error: "Bad request" }, 400);
  const body = await request.arrayBuffer();
  if (body.byteLength > 5 * 1024 * 1024) return json({ error: "Too large" }, 413);
  const digest = await crypto.subtle.digest("SHA-256", body);
  const sha = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  await env.ASSETS_KV.put(key, body, { metadata: { sha256: sha, bytes: body.byteLength } });
  return json({ ok: true, key, bytes: body.byteLength, sha256: sha });
}

async function serveFile(env, key, request, extraHeaders = {}) {
  const type = FILES[key];
  if (!type) return new Response("Not found", { status: 404 });
  const data = await env.ASSETS_KV.get(key, { type: "arrayBuffer", cacheTtl: 300 });
  if (!data) return new Response("Not found", { status: 404 });
  return new Response(request.method === "HEAD" ? null : data, {
    headers: { "content-type": type, "cache-control": "public, max-age=86400", ...SECURITY_HEADERS, ...extraHeaders },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    // Send www and the workers.dev preview to the main address.
    if (url.hostname === "www.nuevalbonne.co.uk") {
      return Response.redirect("https://nuevalbonne.co.uk" + path + url.search, 301);
    }

    if (path === "/api/quote") {
      if (request.method !== "POST") return json({ error: "Not allowed" }, 405);
      try {
        return await handleQuote(request, env);
      } catch (err) {
        console.error("quote failed", err && err.message);
        return json({ error: "Sorry, something went wrong. Please email hello@nuevalbonne.co.uk." }, 500);
      }
    }
    if (path.startsWith("/__upload/")) return handleUpload(request, env, path.slice(10));
    if (path.startsWith("/brand/")) return serveFile(env, path.slice(1), request);
    if (path.startsWith("/social/")) {
      return serveFile(env, path.slice(1), request, { "access-control-allow-origin": "*" });
    }
    if (path === "/robots.txt") {
      return new Response("User-agent: *\nAllow: /\n", { headers: { "content-type": "text/plain" } });
    }
    if (path === "/" || path === "/index.html") {
      if (request.method !== "GET" && request.method !== "HEAD") return new Response("Not allowed", { status: 405 });
      const page = await env.ASSETS_KV.get("page/index.html", { cacheTtl: 60 });
      if (!page) return new Response("Nue Valbonne Mobile Bars: back soon.", { status: 503 });
      const ga = /^G-[A-Z0-9]+$/.test(env.GA_ID || "") ? env.GA_ID : "";
      return new Response(page.replace("__GA_ID__", ga), {
        headers: {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "public, max-age=300",
          "x-frame-options": "DENY",
          ...SECURITY_HEADERS,
        },
      });
    }
    return Response.redirect(url.origin + "/", 302);
  },
};
