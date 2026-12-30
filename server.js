/* ==========================================================================
   PFitness — Local Static Server + Same-Origin AI Chat Proxy (/api/chat)
   Zero npm dependencies! Uses Node.js built-in http & https.
   Usage:
     set GEMINI_API_KEY=your_key   (hoặc OPENAI_API_KEY=your_key)
     node server.js
   Then open http://localhost:3000
   ========================================================================== */

'use strict';

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ics': 'text/calendar; charset=utf-8'
};

// Server-side DLP masking before forwarding any text to an external AI provider
function maskCardServerSide(text) {
  let out = String(text || '');
  out = out.replace(/(?:\d[\s\-.]?){13,19}/g, (match) => {
    const digits = match.replace(/\D/g, '');
    return digits.length >= 13 && digits.length <= 19 ? '[ĐÃ CHE SỐ THẺ BẢO MẬT]' : match;
  });
  out = out.replace(/\b(cvv|cvc|csc|otp|mã\s*otp|mã\s*bảo\s*mật)\s*[:=\-]?\s*(\d{3,8})\b/gi, (_, label) => {
    return label.toUpperCase() + ': [ĐÃ CHE]';
  });
  return out;
}

function httpsJsonPost(urlStr, headers, bodyObj) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const payload = JSON.stringify(bodyObj);
    const req = https.request({
      hostname: u.hostname,
      path: u.pathname + u.search,
      method: 'POST',
      headers: Object.assign({
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }, headers)
    }, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        if (res.statusCode < 200 || res.statusCode >= 300) {
          return reject(new Error('Upstream HTTP ' + res.statusCode + ': ' + data.slice(0, 180)));
        }
        try {
          resolve(JSON.parse(data));
        } catch (err) {
          reject(err);
        }
      });
    });
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

async function handleApiChat(req, res) {
  const chunks = [];
  let size = 0;
  req.on('data', (c) => {
    size += c.length;
    if (size < 100000) chunks.push(c);
  });
  req.on('end', async () => {
    try {
      const body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
      const systemPrompt = String(body.systemPrompt || '');
      const safeMessages = (Array.isArray(body.messages) ? body.messages : []).slice(-10).map((m) => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: maskCardServerSide(m.content)
      }));

      const geminiKey = process.env.GEMINI_API_KEY;
      const openaiKey = process.env.OPENAI_API_KEY;

      if (geminiKey) {
        const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
        const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(geminiKey);
        const result = await httpsJsonPost(url, {}, {
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: safeMessages.map((m) => ({
            role: m.role === 'user' ? 'user' : 'model',
            parts: [{ text: m.content }]
          })),
          generationConfig: { temperature: 0.55, maxOutputTokens: 450 }
        });
        const reply = result && result.candidates && result.candidates[0] && result.candidates[0].content && result.candidates[0].content.parts
          ? result.candidates[0].content.parts.map((p) => p.text || '').join('').trim()
          : '';
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        return res.end(JSON.stringify({ reply, source: 'Gemini AI Proxy (' + model + ')' }));
      }

      if (openaiKey) {
        const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
        const result = await httpsJsonPost('https://api.openai.com/v1/chat/completions', {
          Authorization: 'Bearer ' + openaiKey
        }, {
          model,
          messages: [{ role: 'system', content: systemPrompt }].concat(safeMessages),
          temperature: 0.55,
          max_tokens: 450
        });
        const reply = result && result.choices && result.choices[0] && result.choices[0].message
          ? result.choices[0].message.content.trim()
          : '';
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        return res.end(JSON.stringify({ reply, source: 'OpenAI Proxy (' + model + ')' }));
      }

      res.writeHead(501, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Chưa cấu hình GEMINI_API_KEY hoặc OPENAI_API_KEY trên máy chủ.' }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: err.message }));
    }
  });
}

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url, 'http://localhost:' + PORT);

  if (req.method === 'POST' && urlObj.pathname === '/api/chat') {
    return handleApiChat(req, res);
  }

  let relPath = decodeURIComponent(urlObj.pathname);
  if (relPath === '/') relPath = '/index.html';
  const safePath = path.normalize(path.join(ROOT, relPath));
  if (!safePath.startsWith(ROOT)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.readFile(safePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Not found');
    }
    const ext = path.extname(safePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin'
    });
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log('PFitness demo server đang chạy tại http://localhost:' + PORT);
  console.log('AI Proxy (/api/chat):', process.env.GEMINI_API_KEY ? 'Gemini API sẵn sàng' : (process.env.OPENAI_API_KEY ? 'OpenAI API sẵn sàng' : 'Chưa đặt API key (dùng AI nội bộ PFitness hoặc nhập key trong mục ⚙ AI)'));
});
