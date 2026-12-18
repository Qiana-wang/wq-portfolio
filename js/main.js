/* =========================================================
   kineta — two-screen engine
   环形展开 · 轨迹拖尾 · 向上翻转 · 3D 立体 · 详情页 · 跑马灯 · 滚动渐显
   内容来源：王倩-产品运营-简历.xlsx（图像 / 对应标题 / 对应正文文案）
   ========================================================= */
(() => {
  'use strict';

  const doc = document;
  const root = doc.documentElement;
  const $ = s => doc.querySelector(s);
  const $$ = s => Array.from(doc.querySelectorAll(s));

  const TAU = Math.PI * 2;
  const RAD = 180 / Math.PI;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const E = {
    out3: t => 1 - Math.pow(1 - t, 3),
    io3: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    outExpo: t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  };
  const f = n => Math.round(n * 100) / 100;
  const pad = n => String(n).padStart(2, '0');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  let vw = window.innerWidth;
  let vh = window.innerHeight;

  /* ───────── 卡片内容：与表格 7 行一一对应（ar = 宽高比） ───────── */
  const SHOTS = [
    {
      src: 'assets/img/r01-basic.jpg', ar: 1050 / 1400,
      title: '基本信息', sub: 'Basic Information',
      blocks: [
        { type: 'head', lines: ['王倩 Qiana', '26岁 女'] },
        { type: 'p', lines: ['1年内容运营 & 2年产品运营工作经验', '技能：原型设计 文案编辑 数据分析 用户调研 英语'] },
        { type: 'p', lines: ['毕业院校：黄淮学院/翻译专业'] },
        { type: 'p', lines: ['TEL:197****0151', 'E-Mail:erqian****@163.com'] },
      ],
    },
    {
      src: 'assets/img/r02-qianwen.jpg', ar: 1050 / 1400,
      title: '工作经历', sub: 'Work Experience',
      blocks: [
        { type: 'role', date: '2026.3-2026.11', org: '千问实验室', role: 'AI产品运营' },
        { type: 'item', n: '1', label: 'AI Agent 产品评测', text: '围绕高频场景，搭建标准化评测用例库，完成500+Agent 任务场景评测，识别功能、体验类问题200+，输出评测报告，同步产品与研发团队跟进问题修复，推动问题闭环率达 85%。' },
        { type: 'item', n: '2', label: 'Prompt体系搭建', text: '结构化设计、迭代提示词，沉淀可复用Prompt库，持续提升内容生成效率与质量，提升UGC产出内容10W+，Goodcase产出率提升40%' },
        { type: 'item', n: '3', label: '内容分发与benchmark评测', text: '通过Goodcase引导UGC内容产出10W+，负责万相官网AIGC内容审核、安全把关及质量评测，建立AI生成内容的质量监控体系，联动上下游持续提升内容安全与质量' },
        { type: 'item', n: '4', label: 'Skill设计', text: '撰写 Skill 交互逻辑、提示词规范，输出30+可上线创意 Skill 设计文档，沉淀标准化 Goodcase/ Badcase 案例库，用于模型效果迭代与产品体验优化，上线后官网DAU增长约20%' },
      ],
    },
    {
      src: 'assets/img/r03-netease.jpg', ar: 1050 / 1400,
      title: '工作经历', sub: 'Work Experience',
      blocks: [
        { type: 'role', date: '2024.11-2026.3', org: '网易云音乐', role: '产品运营' },
        { type: 'item', n: '1', label: '产品维护与支持', text: '参与B端产品的日常运营，搭建全流程反馈闭环流程，通过预警系统实现问题实时监控，协助产品功能更新，通过A/B测试跑通基础使用流程，建立"反馈-分析-优化-验证"的循环' },
        { type: 'item', n: '2', label: '产品文档撰写', text: '根据产品迭代，撰写并更新功能说明、操作指南等产品文档，累计输出超3万字' },
        { type: 'item', n: '3', label: '竞品&用户分析', text: '定期跟踪3-4款核心竞品动态，搜集其功能更新及市场活动信息，通过用户分层体系，调研核心用户的真实需求，协助团队整理成分析简报，为产品优化方向提供参考' },
        { type: 'item', n: '4', label: '社区运营', text: '搭建音乐人社群&SOP体系，设计分层化社群运营模型，与活动、产品协同，分享B端活动700+条，成功在社群孵化多名KOC，有效拉动站内活动曝光与点击UV提升30%' },
      ],
    },
    {
      src: 'assets/img/r04-kada.jpg', ar: 1050 / 1400,
      title: '工作经历', sub: 'Work Experience',
      blocks: [
        { type: 'role', date: '2023.8-2024.10', org: 'KaDa阅读', role: '内容运营' },
        { type: 'item', n: '1', label: '内容生态构建', text: '从0-1搭建了二级频道内容库，策划“月度精选”等主题内容。站内图书累计增加了阅读量5W+，收藏量3K+，提高了内容生命周期价值，将站内优质长尾内容的复用率提升了60%，拉动平台收入20%' },
        { type: 'item', n: '2', label: '爆款内容与增长', text: '深入分析用户行为数据，挖掘优质内容供给，累计输出push文案1K+，扩大了10K+新内容、主题活动等曝光量级，提升了用户粘性，拉动了10%内容消费' },
        { type: 'item', n: '3', label: '数据驱动优化', text: '使用BI数据分析工具监测内容转化、DAU、MAU等，根据数据结果优化运营策略和内容方向，扩大优质转化内容曝光，拉动收入30%' },
        { type: 'item', n: '4', label: '跨部门协作', text: '对接产品&开发，反馈并解决APP页面问题200+，提出优化建议100+，有效提升工作效率与用户体验' },
      ],
    },
    {
      src: 'assets/img/r05-zhichuan.jpg', ar: 575 / 1023,
      title: '项目经历', sub: 'Project Experience',
      blocks: [
        { type: 'role', date: '2026.8', org: '知穿', role: 'AI产品项目负责人' },
        { type: 'item', label: '项目背景', text: '分析电商平台成交量和社交平台搜索数据，发现服装类需求是人群刚需，针对白领通勤穿衣搭配痛点，结合实时天气、职业场景、流行趋势等多维个性化因素，从0到1搭建智能推荐服装平台' },
        { type: 'item', label: 'PRD需求文档撰写', text: '结合用户需求，独立输出PRD产品需求文档，详细定义用户画像、功能清单、逻辑内容与AI交互说明、业务原型图、异常情况处理' },
        { type: 'item', label: 'UI设计与原型制作', text: '设计包括“开始登录”、“个人收藏”“商品卡片”“模特试穿”等在内的10+核心页面，输出完整交互说明文档' },
        { type: 'item', label: '技术落地', text: '使用 Claude 作为核心开发工具，Workbuddy辅助开发。通过自然语言描述需求，让AI生成需求文档、设计文档、原型图，进一步产出前端和后端组件代码，同时对代码进行逻辑校验、交互调整与Bug修复' },
        { type: 'link', href: 'works/zhichuan_outfit_v11.html', label: '打开知穿网页' },
      ],
    },
    {
      src: 'assets/img/r06-agent.jpg', ar: 788 / 1400,
      title: '项目经历', sub: 'Project Experience',
      blocks: [
        { type: 'role', date: '2026.10', org: '智能金融客服Agent', role: '' },
        { type: 'item', label: '项目背景', text: '用户问题中包含大量重复内容，高峰期占用人工客服资源，为了提升客服效率，满足业务更深层需求，沉淀企业数据资产，打造面向C端用户场景的AI智能金融客服系统' },
        { type: 'item', label: '核心能力建设', text: '金融业务咨询、贷款利率查询、还款计算、风险评估、工单生成、人工转接等核心skill，通过prompt完成角色设定、意图识别、合规约束、输出限制等能力设计，支持用户通过自然语言了解具体业务内容、查询相关利率及还款状态，降低人工答疑成本' },
        { type: 'item', label: 'RAG知识库搭建', text: '通过市场调研生成200+常见金融咨询类问题，结合专业数据生成对应回答，规划RAG检索增强、个人知识库及全局问答，设计短/中/长期记忆的分类、更新、衰减及检索规则，以及召回率口径' },
        { type: 'item', label: '评测体系构建', text: '结合Agent后台日志构建评测数据50+，搭建对应评测集，结合预置评估器，创建评测实验，并进行AB实验对比，分析Agent关键任务的完成率和准确率，确保达到90%以上' },
        { type: 'link', href: 'https://lite.trae.cn/store/agent/7719449376015532058?from=store_search_suggestion&bid=6m9012jgo1g0f', label: '打开金融客服 Agent' },
      ],
    },
    {
      src: 'assets/img/r07-works.jpg', ar: 788 / 1400,
      title: '作品概览', sub: 'Project Experience',
      works: [
        { src: 'assets/img/work-zhichuan.jpg', cap: '知穿网页', href: 'works/zhichuan_outfit_v11.html' },
        { src: 'assets/img/work-agent.jpg', cap: '金融客服 Agent', href: 'https://lite.trae.cn/store/agent/7719449376015532058?from=store_search_suggestion&bid=6m9012jgo1g0f' },
      ],
    },
  ];
  const N = SHOTS.length;

  /* ───────── 第二屏跑马灯媒体：10 张图 + 3 个视频（统一 3:4，视频用首帧作封面） ───────── */
  const MEDIA = [
    { type: 'img', src: 'assets/img/gallery/g01.jpg', full: 'assets/img/gallery/g01-full.jpg' },
    { type: 'img', src: 'assets/img/gallery/g02.jpg', full: 'assets/img/gallery/g02-full.jpg' },
    { type: 'img', src: 'assets/img/gallery/g03.jpg', full: 'assets/img/gallery/g03-full.jpg' },
    { type: 'img', src: 'assets/img/gallery/g04.jpg', full: 'assets/img/gallery/g04-full.jpg' },
    { type: 'video', src: 'assets/img/gallery/v01-daoxiu-card.jpg', video: 'assets/video/v01-daoxiu.mp4', poster: 'assets/img/gallery/v01-daoxiu-poster.jpg' },
    { type: 'img', src: 'assets/img/gallery/g05.jpg', full: 'assets/img/gallery/g05-full.jpg' },
    { type: 'img', src: 'assets/img/gallery/g06.jpg', full: 'assets/img/gallery/g06-full.jpg' },
    { type: 'img', src: 'assets/img/gallery/g07.jpg', full: 'assets/img/gallery/g07-full.jpg' },
    { type: 'video', src: 'assets/img/gallery/v02-blue-card.jpg', video: 'assets/video/v02-blue.mp4', poster: 'assets/img/gallery/v02-blue-poster.jpg' },
    { type: 'img', src: 'assets/img/gallery/g08.jpg', full: 'assets/img/gallery/g08-full.jpg' },
    { type: 'img', src: 'assets/img/gallery/g09.jpg', full: 'assets/img/gallery/g09-full.jpg' },
    { type: 'video', src: 'assets/img/gallery/v03-cbd-card.jpg', video: 'assets/video/v03-cbd.mp4', poster: 'assets/img/gallery/v03-cbd-poster.jpg' },
    { type: 'img', src: 'assets/img/gallery/g10.jpg', full: 'assets/img/gallery/g10-full.jpg' },
  ];

  /* ───────── pointer ───────── */
  const ptr = { x: 0, y: 0, tx: 0, ty: 0, px: vw / 2, py: vh / 2, moved: -10 };
  const fine = window.matchMedia('(pointer: fine)').matches;
  if (fine) root.classList.add('has-cursor');

  window.addEventListener('pointermove', e => {
    ptr.px = e.clientX;
    ptr.py = e.clientY;
    ptr.tx = (e.clientX / vw) * 2 - 1;
    ptr.ty = (e.clientY / vh) * 2 - 1;
    ptr.moved = performance.now() / 1000;
    trailPush(e.clientX, e.clientY);
  }, { passive: true });
  window.addEventListener('pointerdown', () => cur.classList.add('is-down'));
  window.addEventListener('pointerup', () => cur.classList.remove('is-down'));

  /* ───────── custom cursor ───────── */
  const cur = $('.cursor');
  const curDot = $('.cursor-dot');
  const curRing = $('.cursor-ring');
  let cx = ptr.px, cy = ptr.py;
  doc.addEventListener('pointerover', e => {
    if (e.target.closest && e.target.closest('a,button,.hero-stage .ph,.work,.m-card')) cur.classList.add('is-hover');
    else cur.classList.remove('is-hover');
  });

  /* ───────── 轨迹拖尾 · pointer ribbon ───────── */
  const cv = $('#trail');
  const ctx = cv.getContext('2d');
  const trail = [];
  function sizeCanvas() {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = vw * d;
    cv.height = vh * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  function trailPush(x, y) { trail.push({ x, y }); if (trail.length > 56) trail.shift(); }
  function drawTrail() {
    if (!fine) return;
    ctx.clearRect(0, 0, vw, vh);
    if (trail.length) trail.shift();
    const n = trail.length;
    if (n < 2) return;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 1; i < n; i++) {
      const a = i / n;
      const p0 = trail[i - 1], p1 = trail[i];
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineWidth = 1 + a * a * 16;
      ctx.strokeStyle = 'rgba(' + (root.classList.contains('is-dark') ? '255,255,255' : '29,29,31') + ',' + f(a * a * 0.14) + ')';
      ctx.stroke();
    }
  }

  /* ───────── 打字机标题：逐字打出，60ms/字，末尾保留闪烁光标 ───────── */
  const typeEl = $('[data-type]');
  const typeText = $('.type-text');
  const TYPE_TEXT = typeEl ? typeEl.dataset.type : '';
  let typeTimer = 0;
  function runTypewriter() {
    if (!typeEl || !typeText) return;
    clearTimeout(typeTimer);
    const chars = Array.from(TYPE_TEXT);
    let i = 0;
    typeText.textContent = '';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      typeText.textContent = TYPE_TEXT;                    // 减少动态效果：直接显示全文
      return;
    }
    const tick = () => {
      if (i >= chars.length) return;
      typeText.textContent += chars[i++];
      typeTimer = setTimeout(tick, 60);                    // 每字间隔 60ms
    };
    tick();
  }

  /* ───────── split text · 向上翻转 reveal ───────── */
  function split(el) {
    let i = 0;
    const walk = node => {
      Array.from(node.childNodes).forEach(ch => {
        if (ch.nodeType === 3) {
          const frag = doc.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach(tok => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { frag.appendChild(doc.createTextNode(' ')); return; }
            const w = doc.createElement('span');
            w.className = 'w';
            const wi = doc.createElement('span');
            wi.className = 'wi';
            wi.textContent = tok;
            wi.style.setProperty('--i', i++);
            w.appendChild(wi);
            frag.appendChild(w);
          });
          node.replaceChild(frag, ch);
        } else if (ch.nodeType === 1 && ch.tagName !== 'BR') {
          walk(ch);
        }
      });
    };
    walk(el);
  }

  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.15 });
  $$('[data-split]').forEach(el => { split(el); io.observe(el); });
  $$('[data-reveal]').forEach(el => {
    const sibs = Array.from(el.parentElement.querySelectorAll('[data-reveal]'));
    el.style.setProperty('--i', Math.max(0, sibs.indexOf(el)));
    io.observe(el);
  });

  /* ───────── nav ───────── */
  const nav = $('#nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('is-scrolled', window.scrollY > 8);
  }, { passive: true });

  /* ═════════════════ 背景 · 跟随光标（浅灰中性色） ═════════════════ */
  const bg = $('[data-bg]');
  const light = { x: vw / 2, y: vh / 2 };
  function updateBg(t) {
    const idle = t - ptr.moved > 2.5;
    const tx = idle ? vw / 2 + Math.cos(t * 0.45) * vw * 0.2 : ptr.px;
    const ty = idle ? vh * 0.45 + Math.sin(t * 0.36) * vh * 0.16 : ptr.py;
    light.x = lerp(light.x, tx, 0.09);
    light.y = lerp(light.y, ty, 0.09);
    bg.style.setProperty('--mx', f((light.x / vw) * 100) + '%');
    bg.style.setProperty('--my', f((light.y / vh) * 100) + '%');
  }

  /* ═════════════════ 详情页 ═════════════════ */
  const detail = {
    el: $('[data-detail]'),
    panel: $('.detail-panel'),
    main: $('.detail-main'),
    img: $('[data-detail-img]'),
    media: $('.detail-media'),
    title: $('[data-detail-title]'),
    meta: $('[data-detail-meta]'),
    text: $('[data-detail-text]'),
    works: $('[data-detail-works]'),
    count: $('[data-detail-count]'),
    i: 0,
    open: false,
    opener: null,
  };

  /* 详情页淡入：进入视口时 opacity 0→1 并上移 24px，0.6s ease-out，只触发一次 */
  const fadeIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-in');
      fadeIO.unobserve(en.target);
    });
  }, { threshold: 0.08 });
  function armFades() {
    $$('[data-fade]').forEach(el => { if (!el.classList.contains('is-in')) fadeIO.observe(el); });
  }
  function disarmFades() {
    $$('[data-fade]').forEach(el => { if (!el.classList.contains('is-in')) fadeIO.unobserve(el); });
  }

  function blocksHTML(blocks) {
    return blocks.map(b => {
      if (b.type === 'role') {
        return '<div class="role"><span class="date">' + esc(b.date) + '</span>' +
          '<span class="org">' + esc(b.org) + '</span>' +
          (b.role ? '<span class="pos">' + esc(b.role) + '</span>' : '') + '</div>';
      }
      if (b.type === 'head') return '<p class="p is-lead">' + b.lines.map(esc).join('<br>') + '</p>';
      if (b.type === 'link') {
        return '<a class="btn btn-line btn-m detail-link" href="' + esc(b.href) +
          '" target="_blank" rel="noopener">' + esc(b.label) + ' <span aria-hidden="true">↗</span></a>';
      }
      if (b.type === 'item') {
        const body = '<b>' + esc(b.label) + '</b>：' + esc(b.text);
        return b.n
          ? '<div class="item"><span class="num">' + esc(b.n) + '</span><p class="p">' + body + '</p></div>'
          : '<p class="p is-item">' + body + '</p>';
      }
      return '<p class="p">' + b.lines.map(esc).join('<br>') + '</p>';
    }).join('');
  }

  function worksHTML(d) {
    return '<p class="works-hint">点击图片跳转至对应网页</p><div class="works-grid">' +
      d.works.map(w =>
        '<a class="work" href="' + esc(w.href) + '" target="_blank" rel="noopener">' +
        '<figure class="work-media"><img src="' + esc(w.src) + '" alt="' + esc(w.cap) + '" loading="lazy"></figure>' +
        '<span class="work-cap">' + esc(w.cap) + '<i aria-hidden="true">↗</i></span></a>'
      ).join('') + '</div>';
  }

  function renderDetail() {
    const d = SHOTS[detail.i];
    detail.panel.classList.toggle('is-works', !!d.works);
    detail.media.hidden = !!d.works;
    detail.img.src = d.src;
    detail.img.alt = d.title;
    detail.title.textContent = d.title;
    detail.meta.textContent = d.sub;
    detail.text.innerHTML = d.blocks ? blocksHTML(d.blocks) : '';
    detail.works.innerHTML = d.works ? worksHTML(d) : '';
    detail.count.textContent = pad(detail.i + 1) + ' / ' + pad(N);
    detail.main.scrollTop = 0;
  }

  function openDetail(i, opener) {
    detail.i = (i + N) % N;
    detail.opener = opener || null;
    renderDetail();
    detail.open = true;
    detail.el.classList.add('is-open');
    detail.el.setAttribute('aria-hidden', 'false');
    doc.body.classList.add('is-locked');
    armFades();
    const closeBtn = $('.detail-close');
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }
  function closeDetail() {
    if (!detail.open) return;
    detail.open = false;
    disarmFades();
    detail.el.classList.remove('is-open');
    detail.el.setAttribute('aria-hidden', 'true');
    doc.body.classList.remove('is-locked');
    if (detail.opener) detail.opener.focus({ preventScroll: true });
  }
  function stepDetail(d) { detail.i = (detail.i + d + N) % N; renderDetail(); }

  $$('[data-detail-close]').forEach(b => b.addEventListener('click', closeDetail));
  $('[data-detail-prev]').addEventListener('click', () => stepDetail(-1));
  $('[data-detail-next]').addEventListener('click', () => stepDetail(1));
  window.addEventListener('keydown', e => {
    if (lb.open) { if (e.key === 'Escape') closeLightbox(); return; }
    if (!detail.open) return;
    if (e.key === 'Escape') closeDetail();
    else if (e.key === 'ArrowLeft') stepDetail(-1);
    else if (e.key === 'ArrowRight') stepDetail(1);
  });

  /* ═════════════════ HERO · 环形展开 ═════════════════ */
  const hero = { el: $('[data-hero]'), ring: $('[data-hero-ring]'), cards: [], t0: performance.now() / 1000 };

  function setCardImage(c, idx) {
    c.idx = idx;
    const d = SHOTS[idx];
    c.img.src = d.src;
    c.el.style.width = f(c.h * d.ar) + 'px';
    c.el.style.height = f(c.h) + 'px';
    c.el.setAttribute('aria-label', '查看 ' + d.title);
  }

  function buildHero() {
    hero.ring.innerHTML = '';
    hero.cards = [];
    const m = Math.min(vw, vh);
    const hOut = clamp(m * 0.25, 92, 300) * 1.15;          // 图片组件放大 15%（尺寸保持不变）
    const hIn = hOut * 0.6;
    // 环形整体宽度 = 画面宽度的 2/3（侧向卡片侧立，可见宽度≈2.09R）；卡片尺寸不变，间距随之放大
    // 卡片间距缩小 20% 后再缩小 15%（累计 ×0.8×0.85=0.68）：内外两圈半径同乘，卡片尺寸与交互保持不变
    const R0 = clamp(vw * 0.318, m * 0.3, vw * 0.45) * 0.68;
    const R1 = R0 * 0.56;

    for (let ring = 0; ring < 2; ring++) {
      for (let i = 0; i < N; i++) {
        const el = doc.createElement('figure');
        el.className = 'ph';
        el.setAttribute('role', 'button');
        el.setAttribute('tabindex', '0');
        const img = doc.createElement('img');
        img.alt = '';
        img.decoding = 'async';
        el.appendChild(img);
        hero.ring.appendChild(el);
        const c = {
          el, img, i, n: N, ring,
          h: ring ? hIn : hOut,
          r: ring ? R1 : R0,
          idx: -1,
          hover: false, hv: 0,
          flip: 0, flipFrom: 0, flipTo: 0, flipStart: 0, next: 0, swapped: true,
        };
        setCardImage(c, ring ? (N - 1 - i) : i);
        el.addEventListener('click', () => openDetail(c.idx, el));
        el.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDetail(c.idx, el); }
        });
        el.addEventListener('pointerenter', () => { c.hover = true; });
        el.addEventListener('pointerleave', () => { c.hover = false; });
        hero.cards.push(c);
      }
    }
  }

  function updateHero(t) {
    const intro = t - hero.t0;
    hero.ring.style.transform =
      'translate3d(' + f(-ptr.x * 10) + 'px,' + f(-ptr.y * 8) + 'px,0) rotateX(' + f(-10 + ptr.y * -5) +
      'deg) rotateY(' + f(ptr.x * 9) + 'deg)';

    for (let k = 0; k < hero.cards.length; k++) {
      const c = hero.cards[k];

      // 洗牌：整圈 360° 翻转，侧面时换图
      if (c.flipTo > c.flip && t >= c.flipStart) {
        const p = clamp((t - c.flipStart) / 0.85);
        c.flip = lerp(c.flipFrom, c.flipTo, E.io3(p));
        if (p >= 0.5 && !c.swapped) { setCardImage(c, c.next); c.swapped = true; }
        if (p >= 1) { c.flip = c.flipTo; c.flipTo = c.flip; }
      }

      c.hv = lerp(c.hv, c.hover ? 1 : 0, 0.14);              // 悬停时向镜头抬起
      const delay = 0.12 + c.i * 0.04 + c.ring * 0.2;
      const e = E.outExpo(clamp((intro - delay) / 1.5));       // 环形展开
      // 图片依次渐变出场：外圈 7 张 → 内圈 7 张，逐张淡入
      const order = (c.ring ? N : 0) + c.i;
      const fade = E.out3(clamp((intro - (0.2 + order * 0.14)) / 0.85));
      const R = c.r * (0.03 + 0.97 * e) * (1 + c.hv * 0.07);
      const a = (c.i / c.n) * TAU + t * (c.ring ? -0.14 : 0.1) + (1 - e) * 2.4;
      const y = Math.sin(a * 2 + t * 0.8) * 10 * e;
      c.el.style.transform =
        'translate(-50%,-50%) translate3d(' + f(Math.sin(a) * R) + 'px,' + f(y) + 'px,' + f(Math.cos(a) * R) +
        'px) rotateY(' + f(a * RAD + c.flip) + 'deg) scale(' + f(lerp(0.2, 1, e) * (1 + c.hv * 0.08)) + ')';
      c.el.style.opacity = f(fade * clamp(e * 1.5));
    }

    // 滚动渐显：第一屏随滚动淡出
    const y = window.scrollY || 0;
    hero.el.style.setProperty('--out', f(1 - seg(y, vh * 0.06, vh * 0.72)));
  }

  let now = 0;
  function replay() {
    if (window.scrollY > vh * 0.3) window.scrollTo({ top: 0, behavior: 'smooth' });
    hero.t0 = now || performance.now() / 1000;
    runTypewriter();                                       // 标题重新打字
  }
  function shuffle() {
    const shift = 1 + Math.floor(Math.random() * (N - 1));
    hero.cards.forEach((c, k) => {
      c.next = (c.idx + shift) % N;
      c.flipFrom = c.flip;
      c.flipTo = c.flip + 360;
      c.flipStart = now + k * 0.045;
      c.swapped = false;
    });
  }
  $$('[data-replay]').forEach(b => b.addEventListener('click', replay));
  $$('[data-shuffle]').forEach(b => b.addEventListener('click', shuffle));

  /* ═════════════════ GALLERY · 跑马灯 + 滚动渐显 ═════════════════ */
  const WORDS = ['Image', 'Video', 'Art', 'Creativity', 'View'];
  const PHRASES = ['Image', 'Video', 'Art', 'Creativity', 'View'];
  const gal = { sec: $('[data-gallery]'), rows: $$('[data-row]') };

  function buildMarquee() {
    const fill = (name, html, html2) => {
      const track = $('[data-track="' + name + '"]');
      track.innerHTML = '<div class="marquee-half">' + html + '</div>' +
        '<div class="marquee-half" aria-hidden="true">' + (html2 || html) + '</div>';
    };
    const card = (m, i, focusable) =>
      '<figure class="ph m-card' + (m.type === 'video' ? ' is-video' : '') + '" data-media="' + i + '"' +
      (focusable ? ' role="button" tabindex="0" aria-label="' + (m.type === 'video' ? '播放完整视频' : '放大查看图片') + '"' : '') +
      '><img src="' + m.src + '" alt="" loading="lazy" decoding="async">' +
      '<i class="m-spot" aria-hidden="true"></i><i class="m-flow" aria-hidden="true"></i>' +
      (m.type === 'video' ? '<span class="play" aria-hidden="true"></span>' : '') + '</figure>';
    fill('words', WORDS.map(w => '<span class="m-word">' + w + '</span>').join(''));
    fill('media',
      MEDIA.map((m, i) => card(m, i, true)).join(''),
      MEDIA.map((m, i) => card(m, i, false)).join(''));
    fill('phrases', PHRASES.map((w, i) => '<span class="m-word' + (i % 2 ? ' is-muted' : '') + '">' + w + '</span>').join(''));
  }

  /* ═════════════════ LIGHTBOX · 放大看图 / 看完整视频 ═════════════════ */
  const lb = {
    el: $('[data-lightbox]'),
    img: $('[data-lb-img]'),
    video: $('[data-lb-video]'),
    open: false,
    opener: null,
  };
  function openLightbox(i, opener) {
    const m = MEDIA[i];
    if (!m) return;
    lb.opener = opener || null;
    if (m.type === 'video') {
      lb.img.hidden = true;
      lb.video.hidden = false;
      lb.video.poster = m.poster;
      lb.video.src = m.video;
      lb.video.load();
      const p = lb.video.play();
      if (p && p.catch) p.catch(() => {});
    } else {
      lb.video.pause();
      lb.video.hidden = true;
      lb.img.hidden = false;
      lb.img.src = m.full;
    }
    lb.open = true;
    lb.el.classList.add('is-open');
    lb.el.setAttribute('aria-hidden', 'false');
    doc.body.classList.add('is-locked');
  }
  function closeLightbox() {
    if (!lb.open) return;
    lb.open = false;
    lb.video.pause();
    lb.el.classList.remove('is-open');
    lb.el.setAttribute('aria-hidden', 'true');
    doc.body.classList.remove('is-locked');
    if (lb.opener) lb.opener.focus({ preventScroll: true });
  }
  $$('[data-lb-close]').forEach(b => b.addEventListener('click', closeLightbox));
  const mediaTrack = $('[data-track="media"]');

  /* 聚光灯卡片：圆心跟随鼠标坐标，径向渐变裁在卡片内；边框流光常转 */
  let spotCard = null;
  function clearSpot() {
    if (spotCard) { spotCard.classList.remove('is-spot'); spotCard = null; }
  }
  mediaTrack.addEventListener('pointermove', e => {
    const c = e.target.closest && e.target.closest('.m-card');
    if (!c) { clearSpot(); return; }
    if (spotCard !== c) { clearSpot(); spotCard = c; c.classList.add('is-spot'); }
    const r = c.getBoundingClientRect();
    c.style.setProperty('--sx', f(e.clientX - r.left) + 'px');
    c.style.setProperty('--sy', f(e.clientY - r.top) + 'px');
  });
  mediaTrack.addEventListener('pointerleave', clearSpot);
  mediaTrack.addEventListener('pointerout', e => {
    if (!e.relatedTarget || !e.relatedTarget.closest || !e.relatedTarget.closest('.m-card')) clearSpot();
  });

  mediaTrack.addEventListener('click', e => {
    const c = e.target.closest('.m-card');
    if (c) openLightbox(Number(c.dataset.media), c);
  });
  mediaTrack.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const c = e.target.closest('.m-card');
    if (c) { e.preventDefault(); openLightbox(Number(c.dataset.media), c); }
  });

  function updateGallery() {
    const r = gal.sec.getBoundingClientRect();
    if (r.top > vh + 60 || r.bottom < -60) return;
    const p = clamp((vh - r.top) / (vh * 0.9));
    const drift = (vh - r.top) * 0.14;
    gal.rows.forEach((row, i) => {
      const q = E.out3(clamp(p * 1.3 - i * 0.16));          // 滚动渐显：逐行淡入
      // 图片行不做横向漂移，保持贴住右侧边缘
      const dx = i === 1 ? 0 : drift * Number(row.dataset.dir || 1);
      row.style.opacity = f(q);
      row.style.transform = 'translate3d(' + f(dx) + 'px,' + f((1 - q) * 48) + 'px,0)';
    });
  }

  /* ═════════════════ 夜间模式 + 背景音乐 ═════════════════ */
  const themeBtn = $('[data-theme]');
  function setDark(on) {
    root.classList.toggle('is-dark', on);
    if (themeBtn) {
      themeBtn.classList.toggle('is-on', on);
      themeBtn.setAttribute('aria-pressed', String(on));
      themeBtn.title = on ? '切换日间模式' : '切换夜间模式';
    }
    try { localStorage.setItem('kineta-theme', on ? 'dark' : 'light'); } catch (e) {}
  }
  let savedTheme = null;
  try { savedTheme = localStorage.getItem('kineta-theme'); } catch (e) {}
  setDark(savedTheme === 'dark');
  if (themeBtn) themeBtn.addEventListener('click', () => setDark(!root.classList.contains('is-dark')));

  const bgm = $('[data-bgm]');
  const musicBtn = $('[data-music]');
  let musicOn = false, userMuted = false;
  function syncMusic() {
    if (!musicBtn) return;
    musicBtn.classList.toggle('is-on', musicOn);
    musicBtn.setAttribute('aria-pressed', String(musicOn));
    musicBtn.setAttribute('aria-label', musicOn ? '关闭背景音乐' : '开启背景音乐');
    musicBtn.title = musicOn ? '关闭背景音乐' : '开启背景音乐';
  }
  function playMusic() {
    if (!bgm || musicOn) return;
    bgm.volume = 0.5;
    musicOn = true; syncMusic();
    const p = bgm.play();
    if (p && p.catch) p.catch(() => { musicOn = false; syncMusic(); });
  }
  function stopMusic() {
    if (!bgm) return;
    musicOn = false; bgm.pause(); syncMusic();
  }
  if (musicBtn) musicBtn.addEventListener('click', () => {
    if (musicOn) { userMuted = true; stopMusic(); }
    else { userMuted = false; playMusic(); }
  });
  if (bgm) {
    bgm.volume = 0.5;
    const auto = bgm.play();                               // 尝试自动播放
    if (auto && auto.then) {
      auto.then(() => { musicOn = true; syncMusic(); }).catch(() => {
        // 浏览器拦截自动播放：首次交互后开启（点音乐按钮本身不算）
        const rm = () => {
          window.removeEventListener('pointerdown', kick, true);
          window.removeEventListener('keydown', kick, true);
        };
        const kick = e => {
          rm();
          if (e && e.target && e.target.closest && e.target.closest('[data-music]')) return;
          if (!userMuted && !musicOn) playMusic();
        };
        window.addEventListener('pointerdown', kick, true);
        window.addEventListener('keydown', kick, true);
      });
    }
  }

  /* ═════════════════ boot ═════════════════ */
  function measure() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    sizeCanvas();
    buildHero();
  }
  buildMarquee();
  measure();
  runTypewriter();
  let rz;
  window.addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(measure, 160);
  });

  function frame(ms) {
    now = ms / 1000;
    ptr.x = lerp(ptr.x, ptr.tx, 0.08);
    ptr.y = lerp(ptr.y, ptr.ty, 0.08);

    if (fine) {
      cx = lerp(cx, ptr.px, 0.2);
      cy = lerp(cy, ptr.py, 0.2);
      curDot.style.transform = 'translate3d(' + f(ptr.px) + 'px,' + f(ptr.py) + 'px,0) translate(-50%,-50%)';
      curRing.style.transform = 'translate3d(' + f(cx) + 'px,' + f(cy) + 'px,0) translate(-50%,-50%)';
    }
    drawTrail();
    updateBg(now);
    updateHero(now);
    updateGallery();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
