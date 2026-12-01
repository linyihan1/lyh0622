// lyh_知识库管理路由
// 功能：文件上传(doc/docx/pdf/txt/md) + 文本提取 + 文档列表 + 关键词检索 + 统计
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const router = express.Router();

const KB_FILE = path.join(__dirname, '..', 'data', 'lyh_kb.json');
const UPLOAD_DIR = path.join(__dirname, '..', 'data', 'uploads');

// lyh_multer 配置
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const id = 'kb_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
    cb(null, id + ext);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const ok = /\.(doc|docx|pdf|txt|md)$/i.test(file.originalname);
    ok ? cb(null, true) : cb(new Error('仅支持 doc/docx/pdf/txt/md'));
  }
});

// lyh_读取/写入 KB JSON
function lyh_readKB() {
  try { return JSON.parse(fs.readFileSync(KB_FILE, 'utf-8')); }
  catch { return []; }
}
function lyh_writeKB(data) {
  fs.writeFileSync(KB_FILE, JSON.stringify(data, null, 2));
}

// lyh_提取文本（支持 pdf / docx / txt / md）
async function lyh_extractText(filePath, ext) {
  try {
    if (ext === '.pdf') {
      const buf = fs.readFileSync(filePath);
      const r = await pdfParse(buf);
      return r.text || '';
    }
    if (ext === '.docx' || ext === '.doc') {
      const r = await mammoth.extractRawText({ path: filePath });
      return r.value || '';
    }
    // txt / md
    return fs.readFileSync(filePath, 'utf-8');
  } catch (e) {
    console.error('[lyh_extractText]', e.message);
    return '';
  }
}

// POST /kb/upload  lyh_上传文件 → 提取文本 → 入库
router.post('/upload', upload.single('file'), async (req, res) => {
  if (!req.file) return res.json({ code: 4001, msg: '未收到文件', data: null });
  const ext = path.extname(req.file.originalname).toLowerCase();
  const text = await lyh_extractText(req.file.path, ext);
  const docs = lyh_readKB();
  const doc = {
    id: req.file.filename,
    name: req.file.originalname,
    type: ext.replace('.', ''),
    size: req.file.size,
    words: text.length,
    text: text.slice(0, 20000), // lyh_只存前 2 万字（够 RAG 检索）
    created: new Date().toISOString()
  };
  docs.unshift(doc);
  lyh_writeKB(docs);
  res.json({ code: 0, msg: 'ok', data: doc });
});

// GET /kb/list  lyh_文档列表
router.get('/list', (req, res) => {
  const docs = lyh_readKB().map(d => ({
    id: d.id, name: d.name, type: d.type,
    size: d.size, words: d.words, created: d.created
  }));
  res.json({ code: 0, msg: 'ok', data: docs });
});

// DELETE /kb/:id  lyh_删除文档
router.delete('/:id', (req, res) => {
  const docs = lyh_readKB();
  const idx = docs.findIndex(d => d.id === req.params.id);
  if (idx < 0) return res.json({ code: 4004, msg: '文档不存在', data: null });
  docs.splice(idx, 1);
  lyh_writeKB(docs);
  const f = path.join(UPLOAD_DIR, req.params.id);
  if (fs.existsSync(f)) fs.unlinkSync(f);
  res.json({ code: 0, msg: 'ok', data: null });
});

// GET /kb/search?q=xxx  lyh_关键词检索（简单 token 匹配）
router.get('/search', (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) return res.json({ code: 0, msg: 'ok', data: [] });
  const docs = lyh_readKB();
  const hits = [];
  for (const d of docs) {
    const idx = d.text.toLowerCase().indexOf(q.toLowerCase());
    if (idx >= 0) {
      const start = Math.max(0, idx - 40);
      const end = Math.min(d.text.length, idx + q.length + 80);
      hits.push({
        doc_id: d.id, doc_name: d.name,
        snippet: '...' + d.text.slice(start, end).replace(/\s+/g, ' ') + '...'
      });
    }
  }
  res.json({ code: 0, msg: 'ok', data: hits.slice(0, 10) });
});

// GET /kb/stats  lyh_统计（文档数 / 类型分布 / Top4 关键词）
router.get('/stats', (req, res) => {
  const docs = lyh_readKB();
  const typeMap = {};
  for (const d of docs) typeMap[d.type] = (typeMap[d.type] || 0) + 1;

  // lyh_简单分词 → Top 关键词（中文按 2-gram 粗分，英文按空格）
  const stopwords = new Set('的了是在和与或及不也这那我你他她它们一个有些就都要把让被从到对向以为可以没有但是如果因为所以'.split(''));
  const freq = {};
  for (const d of docs) {
    // 英文词
    for (const w of d.text.toLowerCase().split(/[^a-z0-9]+/)) {
      if (w.length >= 2) freq[w] = (freq[w] || 0) + 1;
    }
    // 中文 2-gram
    const t = d.text.replace(/[^\u4e00-\u9fa5]/g, '');
    for (let i = 0; i < t.length - 1; i++) {
      const bi = t.slice(i, i + 2);
      if (!stopwords.has(bi[0]) && !stopwords.has(bi[1])) {
        freq[bi] = (freq[bi] || 0) + 1;
      }
    }
  }
  const top = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 4)
    .map(([word, count]) => ({ word, count }));

  res.json({
    code: 0, msg: 'ok',
    data: {
      total: docs.length,
      types: typeMap,
      top_keywords: top
    }
  });
});

module.exports = router;
