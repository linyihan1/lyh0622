// lyh_RAG 智能问答路由
// 流程：用户问题 → 关键词匹配知识库 → 拼 Prompt → 调 LLM → 返回答案
const express = require('express');
const path = require('path');
const fs = require('fs');
const router = express.Router();

const KB_FILE = path.join(__dirname, '..', 'data', 'lyh_kb.json');
const HISTORY_FILE = path.join(__dirname, '..', 'data', 'lyh_rag_history.json');

function lyh_readKB() {
  try { return JSON.parse(fs.readFileSync(KB_FILE, 'utf-8')); } catch { return []; }
}
function lyh_readHist() {
  try { return JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf-8')); } catch { return []; }
}
function lyh_writeHist(data) {
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(data.slice(-200), null, 2));
}

// lyh_简单检索：从 KB 中找最相关的片段
function lyh_retrieve(question) {
  const kb = lyh_readKB();
  const q = question.toLowerCase();
  // lyh_拆关键词（中文 2-gram + 英文词）
  const grams = [];
  const cn = question.replace(/[^\u4e00-\u9fa5]/g, '');
  for (let i = 0; i < cn.length - 1; i++) grams.push(cn.slice(i, i + 2));
  const en = question.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length >= 2);
  const kws = [...new Set([...grams, ...en])].filter(k => k.length >= 2);

  const scored = [];
  for (const d of kb) {
    let score = 0;
    for (const kw of kws) {
      const count = (d.text.toLowerCase().match(new RegExp(kw, 'g')) || []).length;
      score += count * (kw.length >= 3 ? 2 : 1);
    }
    if (score > 0) scored.push({ doc: d, score });
  }
  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, 3);

  // lyh_从 Top3 文档中各截取最相关的段落
  const contexts = [];
  for (const { doc, score } of top) {
    let snippet = doc.text;
    // lyh_找问题中的关键词出现位置，截取上下文
    let best = { idx: -1, kw: '' };
    for (const kw of kws) {
      const i = snippet.toLowerCase().indexOf(kw);
      if (i > best.idx) best = { idx: i, kw };
    }
    if (best.idx >= 0) {
      const start = Math.max(0, best.idx - 300);
      const end = Math.min(snippet.length, best.idx + best.kw.length + 700);
      snippet = snippet.slice(start, end);
    } else {
      snippet = snippet.slice(0, 800);
    }
    contexts.push(`【来源：${doc.name}（相关度 ${score}）】\n${snippet}`);
  }
  return contexts.join('\n\n') || '（知识库暂无相关内容）';
}

// POST /rag/chat  lyh_RAG 问答核心
router.post('/chat', async (req, res) => {
  const { question } = req.body;
  if (!question?.trim()) return res.json({ code: 4001, msg: '问题不能为空', data: null });

  const contexts = lyh_retrieve(question);
  const kb = lyh_readKB();

  const systemPrompt = `你是唯品会电商平台的智能客服助手。请根据以下知识库内容回答用户问题。
规则：
1. 如果知识库有相关内容，优先引用并标注来源文件名
2. 如果知识库没有相关内容，坦诚说"知识库里暂无相关信息"，然后给出通用回答
3. 回答要清晰、专业、友好，字数控制在 200 字以内

---知识库内容---
${contexts}
---知识库结束---`;

  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: question.trim() }
  ];

  try {
    console.log(`\n[lyh_RAG请求] 用户: ${question}`);
    console.log(`[lyh_RAG检索] 命中 ${lyh_readKB().length} 个文档 → ${contexts.slice(0, 100)}...`);

    const resp = await fetch(process.env.LLM_BASE_URL + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + process.env.LLM_API_KEY
      },
      body: JSON.stringify({
        model: process.env.LLM_MODEL,
        messages, stream: false, temperature: 0.6
      })
    });
    const data = await resp.json();
    const answer = data.choices?.[0]?.message?.content || '（模型返回空）';
    console.log(`[lyh_RAG回答] ${answer.slice(0, 100)}...`);

    // lyh_保存历史
    const hists = lyh_readHist();
    hists.push({ question, answer, contexts, time: new Date().toISOString() });
    lyh_writeHist(hists);

    res.json({
      code: 0, msg: 'ok',
      data: {
        answer,
        sources: contexts ? contexts.split('【来源：').slice(1).map(s => s.split('】')[0]) : [],
        total_kb_docs: kb.length
      }
    });
  } catch (e) {
    console.error('[lyh_RAG错误]', e.message);
    res.json({ code: 5001, msg: '大模型调用失败', data: null });
  }
});

// GET /rag/history  lyh_历史记录
router.get('/history', (req, res) => {
  const hists = lyh_readHist().slice(-50).reverse();
  res.json({ code: 0, msg: 'ok', data: hists });
});

module.exports = router;
