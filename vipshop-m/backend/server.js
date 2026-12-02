// lyh_唯品会移动端后端入口
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

// lyh_统一响应格式
function ok(data, msg='ok'){ return { code:0, msg, data }; }
function fail(code, msg){ return { code, msg, data:null }; }

// lyh_静态托管 frontend（前端可直接 fetch /api 同域调用）
const FE = path.resolve(__dirname, '../frontend');
app.use(express.static(FE));

// lyh_数据从 frontend/../data/lyh_mock.js 提取 → 用 JSON 文件更方便
const DATA_PATH = path.resolve(__dirname, '../data/lyh_data.json');
let LYH = {};
try { LYH = JSON.parse(fs.readFileSync(DATA_PATH,'utf-8')); }
catch(e){ console.error('[lyh_data] 加载失败：', e.message); }

// lyh_--- 接口 1：列表 ---
app.get('/api/lyh_product/list', (req,res)=>{
  const page = Number(req.query.page)||1;
  const size = Number(req.query.size)||10;
  const cid = Number(req.query.cid)||0;
  let list = LYH.lyh_products.filter(p=> !cid || p.lyh_cid===cid);
  const total = list.length;
  const start = (page-1)*size;
  list = list.slice(start, start+size);
  res.json(ok({ list, total, page, size }));
});

// lyh_--- 接口 2：详情 ---
app.get('/api/lyh_product/detail', (req,res)=>{
  const id = Number(req.query.id);
  const d = LYH.lyh_details[id];
  if(!d) return res.json(fail(404,'商品不存在'));
  res.json(ok(d));
});

// lyh_--- 接口 3：搜索 ---
app.get('/api/lyh_product/search', (req,res)=>{
  const kw = (req.query.kw||'').trim();
  if(!kw) return res.json(fail(400,'关键词不能为空'));
  const list = LYH.lyh_products.filter(p=> p.lyh_name.includes(kw) || (p.lyh_tags||[]).some(t=>t.includes(kw)));
  res.json(ok({ list, total: list.length }));
});

// lyh_--- 接口 4：登录 ---
const LYH_USERS = [
  { phone:'13800000001', password:'123456', nickname:'林奕含', avatar:'👤' }
];
app.post('/api/lyh_user/login', (req,res)=>{
  const { phone, password } = req.body;
  if(!phone||!password) return res.json(fail(400,'请输入手机号和密码'));
  const u = LYH_USERS.find(x=>x.phone===phone && x.password===password);
  if(!u) return res.json(fail(401,'手机号或密码错误'));
  const token = 'mock_' + phone + '_' + Date.now();
  res.json(ok({ token, user:{ phone:u.phone, nickname:u.nickname, avatar:u.avatar } }));
});

// lyh_--- 接口 5：注册 ---
app.post('/api/lyh_user/register', (req,res)=>{
  const { phone, password, nickname } = req.body;
  if(!/^1\d{10}$/.test(phone)) return res.json(fail(400,'手机号格式不对'));
  if(password.length<6) return res.json(fail(400,'密码至少 6 位'));
  if(LYH_USERS.find(x=>x.phone===phone)) return res.json(fail(409,'该手机号已注册'));
  LYH_USERS.push({ phone, password, nickname:nickname||'新用户', avatar:'👤' });
  res.json(ok(null,'注册成功'));
});

// lyh_--- 接口 6：购物车列表（需 token）---
app.get('/api/lyh_cart/list', auth, (req,res)=>{
  res.json(ok(LYH.lyh_cart));
});

// lyh_--- 接口 7：购物车新增（需 token）---
app.post('/api/lyh_cart/add', auth, (req,res)=>{
  const { pid, qty=1 } = req.body;
  const product = LYH.lyh_products.find(p=>p.lyh_id===pid);
  if(!product) return res.json(fail(404,'商品不存在'));
  LYH.lyh_cart.push({
    lyh_id: Date.now(), lyh_pid: pid,
    lyh_emoji: product.lyh_emoji, lyh_name: product.lyh_name,
    lyh_price: product.lyh_price, lyh_qty: qty
  });
  res.json(ok(LYH.lyh_cart));
});

// lyh_--- 接口 8：LLM 评论情感分析（硅基流动 deepseek-v4.1-flash）---
app.post('/api/lyh_ai/analyze', async (req,res)=>{
  const { comments, product_name } = req.body;
  if(!process.env.LLM_API_KEY || process.env.LLM_API_KEY.startsWith('sk-xxxx')){
    return res.json(fail(5001,'API Key 未配置：复制 .env.example 为 .env 填入真实 Key'));
  }
  const prompt = `你是电商评论情感分析专家。
商品：${product_name||'唯品会商品'}
用户评论：${comments||'（暂无）'}
请严格返回 JSON：{sentiment:"positive|neutral|negative", confidence:0.0-1.0, aspects:["物流","包装","质量","价格","客服"], entities:[{name,type}], summary:"≤30字摘要"}
只返回 JSON，不要额外文字，不要用 \`\`\`json 包裹。`;
  try {
    const resp = await fetch(process.env.LLM_BASE_URL + '/chat/completions', {
      method:'POST',
      headers:{ 'Content-Type':'application/json', Authorization:'Bearer '+process.env.LLM_API_KEY },
      body: JSON.stringify({
        model: process.env.LLM_MODEL,
        messages: [ { role:'system', content:prompt } ],
        temperature: 0.3, stream: false
      })
    });
    const json = await resp.json();
    const raw = json.choices?.[0]?.message?.content || '';
    // lyh_双层兜底：正则提取首个 { ... } 块
    let parsed;
    try { parsed = JSON.parse(raw); }
    catch {
      const m = raw.match(/\{[\s\S]*\}/);
      if(m) try { parsed = JSON.parse(m[0]); } catch {}
    }
    if(!parsed) return res.json(fail(5002,'模型返回解析失败：'+raw.slice(0,100)));
    // lyh_字段安全化
    const result = {
      sentiment: ['positive','neutral','negative'].includes(parsed.sentiment) ? parsed.sentiment : 'neutral',
      confidence: Math.min(1, Math.max(0, Number(parsed.confidence)||0.5)),
      aspects: Array.isArray(parsed.aspects) ? parsed.aspects : [],
      entities: Array.isArray(parsed.entities) ? parsed.entities : [],
      summary: parsed.summary || ''
    };
    res.json(ok(result));
  } catch(err){
    console.error('[lyh_LLM]', err.message);
    res.json(fail(5003,'大模型调用失败：'+err.message));
  }
});

// lyh_鉴权中间件（mock 验证 token 非空）
function auth(req,res,next){
  const token = req.headers.authorization?.replace('Bearer ','');
  if(!token) return res.status(401).json(fail(401,'请先登录'));
  next();
}

// lyh_健康检查
app.get('/api/health', (req,res)=> res.json(ok({ ok:true })));

const PORT = Number(process.env.PORT)||8226;
app.listen(PORT, ()=>{
  console.log(`\n🚀 lyh_唯品会后端已启动：http://localhost:${PORT}`);
  console.log(`   前端页面：http://localhost:${PORT}\n`);
});
