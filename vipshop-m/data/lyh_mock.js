// lyh_唯品会 mock 数据（前端直接 fetch 此文件或后端接口）
// 所有字段以 lyh_ 前缀
const LYH_DATA = {
  lyh_banners: [
    { lyh_id:1, lyh_color:"#E60012", lyh_title:"双11狂欢节·全场5折起", lyh_sub:"新用户立减50" },
    { lyh_id:2, lyh_color:"#ff8c42", lyh_title:"超级品牌日·满300减50", lyh_sub:"TOP品牌限时抢" },
    { lyh_id:3, lyh_color:"#1a1a1a", lyh_title:"冬季新品·羽绒服专场", lyh_sub:"反季囤货最划算" }
  ],
  lyh_categories: [
    { lyh_id:0, lyh_name:"推荐" },
    { lyh_id:1, lyh_name:"女装" },
    { lyh_id:2, lyh_name:"男装" },
    { lyh_id:3, lyh_name:"鞋靴" },
    { lyh_id:4, lyh_name:"箱包" },
    { lyh_id:5, lyh_name:"美妆" },
    { lyh_id:6, lyh_name:"家居" },
    { lyh_id:7, lyh_name:"童装" }
  ],
  lyh_flash: [
    { lyh_id:101, lyh_emoji:"👗", lyh_name:"法式复古连衣裙", lyh_price:299, lyh_old:599 },
    { lyh_id:102, lyh_emoji:"👟", lyh_name:"轻便运动鞋", lyh_price:199, lyh_old:399 },
    { lyh_id:103, lyh_emoji:"👜", lyh_name:"真皮通勤手提包", lyh_price:599, lyh_old:1299 },
    { lyh_id:104, lyh_emoji:"🧥", lyh_name:"加厚羽绒服", lyh_price:899, lyh_old:1999 },
    { lyh_id:105, lyh_emoji:"💄", lyh_name:"哑光口红套装", lyh_price:199, lyh_old:399 }
  ],
  lyh_brands: [
    { lyh_id:1, lyh_name:"ONLY" },
    { lyh_id:2, lyh_name:"ZARA" },
    { lyh_id:3, lyh_name:"优衣库" },
    { lyh_id:4, lyh_name:"Nike" },
    { lyh_id:5, lyh_name:"Adidas" },
    { lyh_id:6, lyh_name:"李宁" },
    { lyh_id:7, lyh_name:"完美日记" },
    { lyh_id:8, lyh_name:"海澜之家" }
  ],
  lyh_products: [
    { lyh_id:1, lyh_cid:1, lyh_emoji:"👗", lyh_name:"法式复古碎花连衣裙 春秋新款收腰显瘦仙女裙", lyh_price:299, lyh_old:599, lyh_tags:[lyh_新, lyh_包邮], lyh_sold:"已售 2.3万" },
    { lyh_id:2, lyh_cid:1, lyh_emoji:"👚", lyh_name:"简约通勤针织开衫女 2026秋季新款上衣", lyh_price:189, lyh_old:399, lyh_tags:[lyh_热卖], lyh_sold:"已售 8521" },
    { lyh_id:3, lyh_cid:2, lyh_emoji:"👔", lyh_name:"商务休闲衬衫男 免烫抗皱修身长袖", lyh_price:259, lyh_old:499, lyh_tags:[lyh_包邮], lyh_sold:"已售 1.2万" },
    { lyh_id:4, lyh_cid:3, lyh_emoji:"👟", lyh_name:"轻便透气运动鞋女 软底防滑跑步鞋", lyh_price:329, lyh_old:699, lyh_tags:[lyh_新, lyh_热卖], lyh_sold:"已售 3.1万" },
    { lyh_id:5, lyh_cid:4, lyh_emoji:"👜", lyh_name:"真皮通勤手提包女 百搭斜挎单肩包", lyh_price:599, lyh_old:1299, lyh_tags:[lyh_限时], lyh_sold:"已售 4521" },
    { lyh_id:6, lyh_cid:5, lyh_emoji:"💄", lyh_name:"哑光丝绒口红套装 不脱色持久显色", lyh_price:199, lyh_old:399, lyh_tags:[lyh_热卖], lyh_sold:"已售 5.6万" },
    { lyh_id:7, lyh_cid:1, lyh_emoji:"🧥", lyh_name:"羊毛呢大衣女 中长款双面羊绒显瘦", lyh_price:899, lyh_old:1999, lyh_tags:[lyh_包邮], lyh_sold:"已售 6721" },
    { lyh_id:8, lyh_cid:6, lyh_emoji:"🛋️", lyh_name:"北欧风抱枕套 纯棉家居沙发靠垫", lyh_price:59, lyh_old:129, lyh_tags:[lyh_新], lyh_sold:"已售 9821" }
  ],
  lyh_details: {
    1: { lyh_id:1, lyh_emoji:"👗", lyh_name:"法式复古碎花连衣裙 春秋新款收腰显瘦仙女裙", lyh_price:299, lyh_old:599, lyh_desc:"精选优质面料，轻盈透气。法式复古碎花设计，收腰显瘦版型，适合日常通勤与约会场合。尺码 S M L XL 可选，颜色：白底红花 / 蓝底白花 / 粉底黄花。", lyh_sub:"限时特惠 · 立省300元", lyh_reviews:[
      { lyh_user:"小甜", lyh_star:"★★★★★", lyh_text:"面料很舒服，穿上显气质，朋友都说好看！" },
      { lyh_user:"Lily", lyh_star:"★★★★☆", lyh_text:"颜色和图片一致，做工也不错，就是领口有点大。" },
      { lyh_user:"匿名用户", lyh_star:"★★★★★", lyh_text:"发货很快，包装完好，值得购买！" }
    ]},
    2: { lyh_id:2, lyh_emoji:"👚", lyh_name:"简约通勤针织开衫女", lyh_price:189, lyh_old:399, lyh_desc:"柔软针织面料，舒适亲肤。简约开衫款式，百搭各种内搭。", lyh_sub:"已售 8521 件", lyh_reviews:[
      { lyh_user:"阿May", lyh_star:"★★★★★", lyh_text:"质量很好，不起球，穿了一个月还是很新。" }
    ]},
    3: { lyh_id:3, lyh_emoji:"👔", lyh_name:"商务休闲衬衫男", lyh_price:259, lyh_old:499, lyh_desc:"免烫抗皱面料，商务休闲两宜。", lyh_sub:"买2件9折", lyh_reviews:[
      { lyh_user:"张先生", lyh_star:"★★★★☆", lyh_text:"版型不错，就是扣子有点松。" }
    ]},
    4: { lyh_id:4, lyh_emoji:"👟", lyh_name:"轻便透气运动鞋女", lyh_price:329, lyh_old:699, lyh_desc:"透气网面 + 缓震鞋底，日常运动通勤都能穿。", lyh_sub:"热卖爆款", lyh_reviews:[]},
    5: { lyh_id:5, lyh_emoji:"👜", lyh_name:"真皮通勤手提包女", lyh_price:599, lyh_old:1299, lyh_desc:"头层牛皮，五金精致，容量能装下14寸电脑。", lyh_sub:"限量 500 件", lyh_reviews:[]},
    6: { lyh_id:6, lyh_emoji:"💄", lyh_name:"哑光丝绒口红套装", lyh_price:199, lyh_old:399, lyh_desc:"5色套装，丝绒质地，持久不脱色。", lyh_sub:"买1送1", lyh_reviews:[]},
    7: { lyh_id:7, lyh_emoji:"🧥", lyh_name:"羊毛呢大衣女", lyh_price:899, lyh_old:1999, lyh_desc:"双面羊绒，中长款剪裁，显瘦气质。", lyh_sub:"反季特惠", lyh_reviews:[]},
    8: { lyh_id:8, lyh_emoji:"🛋️", lyh_name:"北欧风抱枕套", lyh_price:59, lyh_old:129, lyh_desc:"纯棉面料，隐形拉链，多色可选。", lyh_sub:"4个包邮", lyh_reviews:[]}
  },
  lyh_cart: [
    { lyh_id:1001, lyh_pid:1, lyh_emoji:"👗", lyh_name:"法式复古碎花连衣裙", lyh_price:299, lyh_qty:1 },
    { lyh_id:1002, lyh_pid:4, lyh_emoji:"👟", lyh_name:"轻便透气运动鞋女", lyh_price:329, lyh_qty:2 }
  ]
};
const lyh_新 = "新品"; const lyh_热卖 = "热卖"; const lyh_包邮 = "包邮"; const lyh_限时 = "限时";
