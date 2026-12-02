/* lyh_唯品会共享 JS · 所有函数 lyh_ 前缀 */

// lyh_渲染分类 tab
function lyh_renderCats(){
  const nav = document.getElementById('lyh_cats');
  if(!nav) return;
  const params = new URLSearchParams(location.search);
  const cid = Number(params.get('cid') || 0);
  nav.innerHTML = LYH_DATA.lyh_categories.map(c=>
    `<a href="list.html?cid=${c.lyh_id}" class="${cid===c.lyh_id?'lyh_active':''}">${c.lyh_name}</a>`).join('');
}

// lyh_渲染首页 banner swiper + 自动轮播
function lyh_renderBanner(){
  const slides = document.getElementById('lyh_banner_slides');
  const dots = document.getElementById('lyh_banner_dots');
  if(!slides) return;
  slides.innerHTML = LYH_DATA.lyh_banners.map(b=>
    `<div class="lyh_slide" style="background:linear-gradient(135deg,${b.lyh_color},${b.lyh_color}aa)">
       <div style="text-align:center">${b.lyh_title}<br><span style="font-size:13px;opacity:.9">${b.lyh_sub}</span></div>
     </div>`).join('');
  dots.innerHTML = LYH_DATA.lyh_banners.map((b,i)=>
    `<div class="lyh_dot ${i===0?'lyh_on':''}"></div>`).join('');
  // lyh_自动轮播 + 点 banner 跳 list
  let idx=0;
  setInterval(()=>{
    idx = (idx+1) % LYH_DATA.lyh_banners.length;
    slides.style.transform = `translateX(-${idx*100}%)`;
    document.querySelectorAll('.lyh_dot').forEach((d,i)=> d.classList.toggle('lyh_on', i===idx));
  }, 3000);
}

// lyh_渲染秒杀
function lyh_renderFlash(){
  const box = document.getElementById('lyh_flash_list');
  if(!box) return;
  box.innerHTML = LYH_DATA.lyh_flash.map(p=>
    `<div class="lyh_flash_item" onclick="location.href='detail.html?id=${p.lyh_id}'">
       <div class="lyh_img">${p.lyh_emoji}</div>
       <div class="lyh_name">${p.lyh_name}</div>
       <div class="lyh_price">¥${p.lyh_price}<small>¥${p.lyh_old}</small></div>
     </div>`).join('');
}

// lyh_渲染品牌墙
function lyh_renderBrands(){
  const box = document.getElementById('lyh_brand_grid');
  if(!box) return;
  box.innerHTML = LYH_DATA.lyh_brands.map(b=>`<div class="lyh_brand">${b.lyh_name}</div>`).join('');
}

// lyh_渲染商品卡片（通用，首页+列表页都用）
function lyh_renderProducts(id, list){
  const box = typeof id==='string' ? document.getElementById(id) : id;
  if(!box) return;
  box.innerHTML = list.map(p=>
    `<a class="lyh_card" href="detail.html?id=${p.lyh_id}">
       <div class="lyh_img">${p.lyh_emoji}</div>
       <div class="lyh_info">
         <div class="lyh_name">${p.lyh_name}</div>
         ${p.lyh_tags&&p.lyh_tags.length?`<div class="lyh_tags">${p.lyh_tags.map(t=>`<span class="lyh_tag">${t}</span>`).join('')}</div>`:''}
         <div class="lyh_foot">
           <span class="lyh_price">¥${p.lyh_price}<small>¥${p.lyh_old}</small></span>
           <span class="lyh_sold">${p.lyh_sold||''}</span>
         </div>
       </div>
     </a>`).join('');
}
// lyh_首页商品（限 8 件）
function lyh_renderProducts(){ lyh_renderProducts('lyh_products', LYH_DATA.lyh_products.slice(0,8)); }

// lyh_秒杀倒计时（2:34:56 格式）
function lyh_startCountdown(){
  const h=document.getElementById('lyh_h'),m=document.getElementById('lyh_m'),s=document.getElementById('lyh_s');
  if(!s) return;
  let t = 2*3600 + 34*60 + 56;
  setInterval(()=>{
    t--; if(t<0) t=2*3600 + 34*60 + 56;
    h.textContent = String(Math.floor(t/3600)).padStart(2,'0');
    m.textContent = String(Math.floor(t%3600/60)).padStart(2,'0');
    s.textContent = String(t%60).padStart(2,'0');
  },1000);
}

// lyh_鉴权拦截（后端 401 时调用）
function lyh_needLogin(){
  if(!localStorage.getItem('lyh_token')){
    alert('请先登录！'); location.href = 'login.html';
    return true;
  }
  return false;
}
