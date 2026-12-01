// lyh_图像识别路由
// 上传图片 → 调视觉模型 → 返回描述文本
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();

const UPLOAD_DIR = path.join(__dirname, '..', 'data', 'uploads');
const HISTORY_FILE = path.join(__dirname, '..', 'data', 'lyh_image_history.json');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, 'img_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8) + ext);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 }, // 8MB
  fileFilter: (req, file, cb) => {
    const ok = /\.(png|jpe?g|gif|webp)$/i.test(file.originalname);
    ok ? cb(null, true) : cb(new Error('仅支持 png/jpg/jpeg/gif/webp'));
  }
});

function lyh_readHist() {
  try { return JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf-8')); } catch { return []; }
}
function lyh_writeHist(data) {
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(data.slice(-100), null, 2));
}

// lyh_图片 → base64 data URL
function lyh_toDataUrl(filePath) {
  const ext = path.extname(filePath).toLowerCase().replace('.', '');
  const mime = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp' }[ext] || 'image/png';
  const b64 = fs.readFileSync(filePath).toString('base64');
  return `data:${mime};base64,${b64}`;
}

// POST /image/describe  lyh_图像描述
router.post('/describe', upload.single('image'), async (req, res) => {
  if (!req.file) return res.json({ code: 4001, msg: '未收到图片', data: null });

  try {
    const dataUrl = lyh_toDataUrl(req.file.path);

    const messages = [
      {
        role: 'user',
        content: [
          { type: 'text', text: '请详细描述这张图片：画面中有什么主体？是什么场景？有什么值得注意的细节？（用中文回答，200字以内）' },
          { type: 'image_url', image_url: { url: dataUrl } }
        ]
      }
    ];

    console.log(`\n[lyh_图像识别] ${req.file.originalname} (${(req.file.size / 1024).toFixed(1)}KB)`);

    // lyh_用视觉模型（硅基流动支持 deepseek-v3 / qwen-vl-plus 等）
    const VISION_MODEL = process.env.LLM_VISION_MODEL || 'deepseek-ai/DeepSeek-V3';

    const resp = await fetch(process.env.LLM_BASE_URL + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + process.env.LLM_API_KEY
      },
      body: JSON.stringify({
        model: VISION_MODEL,
        messages, stream: false, temperature: 0.4
      })
    });
    const data = await resp.json();
    const desc = data.choices?.[0]?.message?.content || '（模型返回空）';
    console.log(`[lyh_图像描述] ${desc.slice(0, 100)}...`);

    // lyh_保存历史
    const hists = lyh_readHist();
    hists.push({
      file: req.file.originalname,
      size: req.file.size,
      description: desc,
      model: VISION_MODEL,
      time: new Date().toISOString()
    });
    lyh_writeHist(hists);

    res.json({
      code: 0, msg: 'ok',
      data: { description: desc, model: VISION_MODEL }
    });
  } catch (e) {
    console.error('[lyh_图像识别错误]', e.message);
    res.json({ code: 5001, msg: '图像识别失败：' + e.message, data: null });
  }
});

// GET /image/history  lyh_历史记录
router.get('/history', (req, res) => {
  const hists = lyh_readHist().slice(-30).reverse();
  res.json({ code: 0, msg: 'ok', data: hists });
});

module.exports = router;
