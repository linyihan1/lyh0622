// lyh_多模块前端逻辑
const API = ''; // lyh_同域托管，直接相对路径

// ═══ 导航切换 ═══
document.querySelectorAll('.lyh_nav a').forEach(a => {
  a.addEventListener('click', e => {
    e.preventDefault();
    document.querySelectorAll('.lyh_nav a').forEach(x => x.classList.remove('active'));
    document.querySelectorAll('.lyh_page').forEach(x => x.classList.remove('active'));
    a.classList.add('active');
    document.getElementById('page-' + a.dataset.tab).classList.add('active');
    lyh_onTab(a.dataset.tab);
  });
});

function lyh_onTab(tab) {
  if (tab === 'kb') lyh_loadKB();
  if (tab === 'rag') lyh_ragInit();
  if (tab === 'ai') lyh_aiInit();
}

// ═══ ① 情感分析 ═══
function lyh_aiInit() {
  // lyh_健康检查
  fetch(API + '/api/health').then(r => r.json()).then(d => {
    if (d.code === 0) console.log('[lyh] 后端在线，模块:', d.data.modules.join('/'));
  });
}

async function lyh_doAI() {
  const comment = document.getElementById('lyh_comment').value.trim();
  if (!comment) { alert('先输入点啥～'); return; }
  const box = document.getElementById('lyh_ai_result');
  box.innerHTML = '<div class="lyh_card">⏳ 正在分析...</div>';
  try {
    const r = await fetch(API + '/api/ai/chat', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ comment })
    });
    const d = await r.json();
    if (d.code !== 0) { box.innerHTML = '<div class="lyh_err">' + d.msg + '</div>'; return; }
    const s = d.data;
    const cls = s.sentiment === 'positive' ? 'pos' : s.sentiment === 'negative' ? 'neg' : 'neu';
    const emoji = { positive:'😊', neutral:'😐', negative:'😠' }[s.sentiment];
    box.innerHTML = `
      <div class="lyh_result_card ${cls}">
        <div class="lyh_big">${emoji} ${s.sentiment}</div>
        <div style="color:var(--muted);font-size:13px;margin-top:4px">置信度</div>
        <div class="lyh_conf_bar"><div class="lyh_conf_fill" style="width:${Math.round(s.confidence*100)}%"></div></div>
        <div style="font-size:13px;margin-top:6px">${Math.round(s.confidence*100)}%</div>
        <div style="margin-top:16px"><strong>🎯 维度标签：</strong>${(s.aspects||[]).map(a=>`<span class="lyh_tag">${a}</span>`).join('') || '—'}</div>
        <div style="margin-top:8px"><strong>🏷️ 命名实体：</strong>${(s.entities||[]).map(e=>`<span class="lyh_tag green">${e.name}·${e.type}</span>`).join('') || '—'}</div>
        <div style="margin-top:8px"><strong>📝 摘要：</strong>${s.summary || '—'}</div>
        ${s.need_review ? '<div style="margin-top:8px" class="lyh_tag red">⚠️ 需人工复核</div>' : ''}
      </div>`;
  } catch (e) { box.innerHTML = '<div class="lyh_err">' + e.message + '</div>'; }
}

// ═══ ② 知识库管理 ═══
document.addEventListener('DOMContentLoaded', () => {
  // lyh_上传
  const drop = document.getElementById('lyh_drop');
  const fileInput = document.getElementById('lyh_kb_file');
  drop.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', e => lyh_uploadKB(e.target.files));
  ['dragover','dragenter'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('drag'); }));
  ['dragleave','drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('drag'); }));
  drop.addEventListener('drop', e => lyh_uploadKB(e.dataTransfer.files));
  // lyh_图片上传
  const idrop = document.getElementById('lyh_img_drop');
  const iinput = document.getElementById('lyh_img_file');
  idrop.addEventListener('click', () => iinput.click());
  iinput.addEventListener('change', e => { lyh_previewImg(e.target.files[0]); });
  ['dragover','dragenter'].forEach(ev => idrop.addEventListener(ev, e => { e.preventDefault(); }));
  idrop.addEventListener('drop', e => { e.preventDefault(); lyh_previewImg(e.dataTransfer.files[0]); });
  // lyh_回车发 RAG
  document.getElementById('lyh_rag_q').addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); lyh_doRAG(); }
  });
  lyh_onTab('ai');
});

async function lyh_uploadKB(files) {
  for (const f of files) {
    const fd = new FormData(); fd.append('file', f);
    try {
      const r = await fetch(API + '/api/kb/upload', { method:'POST', body: fd });
      const d = await r.json();
      if (d.code === 0) console.log('[lyh_kb] 上传成功:', d.data.name, d.data.words, '字');
      else alert('上传失败: ' + d.msg);
    } catch (e) { alert('网络错误: ' + e.message); }
  }
  lyh_loadKB();
}

async function lyh_loadKB() {
  const listR = await fetch(API + '/api/kb/list').then(r => r.json());
  const statsR = await fetch(API + '/api/kb/stats').then(r => r.json());
  const list = listR.data || [];
  const s = statsR.data || {};
  // lyh_统计
  document.getElementById('kb_total').textContent = list.length;
  document.getElementById('kb_types').textContent = Object.keys(s.types||{}).join(' ') || '-';
  document.getElementById('kb_words').textContent = list.reduce((a,b)=>a+(b.words||0),0);
  document.getElementById('kb_top').textContent = (s.top_keywords||[]).map(k=>k.word).join(' ') || '-';
  // lyh_列表
  const box = document.getElementById('lyh_kb_list');
  if (!list.length) { box.innerHTML = '<div style="color:var(--muted);text-align:center;padding:30px">暂无文档，上传一些吧～</div>'; return; }
  box.innerHTML = list.map(d => `
    <div class="lyh_file">
      <span class="name">📄 ${d.name}</span>
      <span class="meta">${d.type} · ${d.words}字</span>
      <span class="meta">${new Date(d.created).toLocaleDateString()}</span>
      <button onclick="lyh_delKB('${d.id}')">删除</button>
    </div>
  `).join('');
}

async function lyh_delKB(id) {
  if (!confirm('确定删除？')) return;
  await fetch(API + '/api/kb/' + id, { method: 'DELETE' });
  lyh_loadKB();
}

async function lyh_kbSearch() {
  const q = document.getElementById('lyh_kb_q').value.trim();
  if (!q) { document.getElementById('lyh_kb_hits').innerHTML = ''; return; }
  const r = await fetch(API + '/api/kb/search?q=' + encodeURIComponent(q)).then(r => r.json());
  const hits = r.data || [];
  const box = document.getElementById('lyh_kb_hits');
  if (!hits.length) { box.innerHTML = '<div style="color:var(--muted)">没找到...</div>'; return; }
  box.innerHTML = hits.map(h => `<div style="margin-bottom:10px;padding:10px;background:var(--card2);border-radius:6px;font-size:13px">
    <span class="lyh_tag">${h.doc_name}</span> ${h.snippet}
  </div>`).join('');
}

// ═══ ③ RAG 问答 ═══
async function lyh_ragInit() {
  const r = await fetch(API + '/api/kb/list').then(x => x.json());
  document.getElementById('rag_kb_cnt').textContent = (r.data || []).length;
}
function lyh_ask(q) { document.getElementById('lyh_rag_q').value = q; lyh_doRAG(); }

async function lyh_doRAG() {
  const q = document.getElementById('lyh_rag_q').value.trim();
  if (!q) return;
  const chat = document.getElementById('lyh_rag_chat');
  chat.innerHTML += `<div class="lyh_msg user"><div class="lyh_bubble">${q}</div></div>`;
  document.getElementById('lyh_rag_q').value = '';
  const tmpId = 'lyh_tmp_' + Date.now();
  chat.innerHTML += `<div class="lyh_msg bot" id="${tmpId}"><div class="lyh_bubble">⏳ 思考中...</div></div>`;
  chat.scrollTop = chat.scrollHeight;
  try {
    const r = await fetch(API + '/api/rag/chat', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ question: q })
    });
    const d = await r.json();
    const el = document.getElementById(tmpId);
    if (d.code === 0) {
      const srcs = d.data.sources.filter(Boolean).map(s => `<span class="lyh_tag">${s}</span>`).join(' ');
      el.innerHTML = `<div class="lyh_bubble">${d.data.answer}</div>${srcs ? `<div class="lyh_src">📎 参考来源：${srcs}</div>` : ''}`;
    } else {
      el.innerHTML = `<div class="lyh_bubble" style="color:#fca5a5">❌ ${d.msg}</div>`;
    }
  } catch (e) {
    document.getElementById(tmpId).innerHTML = `<div class="lyh_bubble" style="color:#fca5a5">❌ ${e.message}</div>`;
  }
  chat.scrollTop = chat.scrollHeight;
}

// ═══ ④ 图像识别 ═══
let lyh_selectedImg = null;
function lyh_previewImg(file) {
  if (!file) return;
  lyh_selectedImg = file;
  const drop = document.getElementById('lyh_img_drop');
  const reader = new FileReader();
  reader.onload = e => {
    drop.innerHTML = `<img src="${e.target.result}">`;
  };
  reader.readAsDataURL(file);
}

async function lyh_doImage() {
  if (!lyh_selectedImg) { alert('先上传一张图片～'); return; }
  const desc = document.getElementById('lyh_img_desc');
  desc.innerHTML = '⏳ 视觉模型正在识别...';
  const fd = new FormData(); fd.append('image', lyh_selectedImg);
  try {
    const r = await fetch(API + '/api/image/describe', { method: 'POST', body: fd });
    const d = await r.json();
    if (d.code === 0) {
      desc.innerHTML = `<div style="font-size:12px;color:var(--muted);margin-bottom:8px">模型：${d.data.model}</div>${d.data.description}`;
    } else {
      desc.innerHTML = '<div class="lyh_err">' + d.msg + '</div>';
    }
  } catch (e) {
    desc.innerHTML = '<div class="lyh_err">' + e.message + '</div>';
  }
}
