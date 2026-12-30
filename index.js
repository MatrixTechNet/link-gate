const express = require('express');
const app = express();
app.use(express.urlencoded({ extended: true }));

const ADMIN_SECRET = process.env.ADMIN_SECRET || '1234';

// 1. Admin Page: Create a WhatsApp Link
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Link Creator</title>
      <style>
        body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 20px; max-width: 480px; margin: auto; }
        input, button { width: 100%; padding: 12px; margin: 8px 0; border-radius: 8px; border: 1px solid #334155; box-sizing: border-box; font-size: 16px; }
        input { background: #1e293b; color: white; }
        button { background: #22c55e; color: #052e16; font-weight: bold; border: none; cursor: pointer; }
      </style>
    </head>
    <body>
      <h2>Create WhatsApp Link</h2>
      <form method="POST" action="/create">
        <input name="secret" type="password" placeholder="Admin Secret (1234)" required />
        <input name="title" placeholder="Title (e.g. Champions League Live)" required />
        <input name="target_url" type="url" placeholder="Destination URL (https://...)" required />
        <button type="submit">Generate Link</button>
      </form>
    </body>
    </html>
  `);
});

// 2. Generate Shareable Link
app.post('/create', (req, res) => {
  const { secret, title, target_url } = req.body;
  if (secret !== ADMIN_SECRET) return res.status(401).send('Wrong secret password. Use 1234.');

  const payload = Buffer.from(JSON.stringify({ t: title, u: target_url })).toString('base64url');
  const fullUrl = `${req.protocol}://${req.get('host')}/go?d=${payload}`;

  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Link Ready</title>
    </head>
    <body style="font-family:sans-serif;background:#0f172a;color:white;padding:20px;max-width:480px;margin:auto;">
      <h3>Link Ready! Copy and share:</h3>
      <input value="${fullUrl}" style="width:100%;padding:12px;font-size:16px;border-radius:8px;" onclick="this.select()" readonly />
      <p><a href="${fullUrl}" target="_blank" style="color:#22c55e;">Test this link now &rarr;</a></p>
      <p><a href="/" style="color:#38bdf8;">Create another link</a></p>
    </body>
    </html>
  `);
});

// 3. Instant Unlock Gate Page (No Timer)
app.get('/go', (req, res) => {
  try {
    if (!req.query.d) return res.status(400).send('Missing link data.');
    const decoded = JSON.parse(Buffer.from(req.query.d, 'base64url').toString('utf8'));
    const title = String(decoded.t || 'Download Link').replace(/</g, '&lt;');
    const targetUrl = String(decoded.u || 'https://google.com');

    res.send(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${title}</title>
        <style>
          body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; margin: 0; padding: 16px; text-align: center; }
          .card { max-width: 480px; margin: 20px auto; background: #1e293b; padding: 24px; border-radius: 14px; box-shadow: 0 10px 25px rgba(0,0,0,0.3); }
          .ad-slot { background: #0f172a; border: 1px dashed #475569; min-height: 100px; margin: 18px 0; display: flex; align-items: center; justify-content: center; border-radius: 8px; overflow: hidden; }
          .btn { display: block; width: 100%; padding: 16px; background: #22c55e; color: #052e16; font-size: 18px; font-weight: bold; text-decoration: none; border-radius: 10px; box-sizing: border-box; margin: 16px 0; }
          .btn:active { transform: scale(0.98); }
        </style>
      </head>
      <body>
        <div class="card">
          <h2 style="margin-top:0;">${title}</h2>
          <p style="color:#94a3b8;font-size:14px;">Your link is ready. Tap the button below to continue.</p>
          
          <!-- TOP AD SLOT -->
          <div class="ad-slot" id="ad-top"><span style="color:#64748b;font-size:12px;">Advertisement</span></div>
          
          <a href="${targetUrl}" class="btn" id="go-btn">Open Link Now &rarr;</a>
          
          <!-- BOTTOM AD SLOT -->
          <div class="ad-slot" id="ad-bottom"><span style="color:#64748b;font-size:12px;">Advertisement</span></div>
        </div>

        <!-- SOCIAL BAR / POPUNDER AD SCRIPT GOES RIGHT ABOVE THIS LINE -->
      </body>
      </html>
    `);
  } catch (e) {
    res.status(400).send('Invalid link.');
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Server running on port ' + PORT));
