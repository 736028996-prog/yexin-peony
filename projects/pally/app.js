/* Pally · demo */
(function () {
  const DB = window.DB;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- 可爱头像（纯 SVG 生成） ---------- */
  const PAL = [
    { bg: '#eaf6f1', skin: '#f7d3b8', hair: '#4a3b32', shirt: '#7fb4a6', style: 0 },
    { bg: '#fdf0e9', skin: '#f9d7bd', hair: '#3b302a', shirt: '#e8a887', style: 1 },
    { bg: '#eef3fd', skin: '#f6cfb2', hair: '#5b4636', shirt: '#93b7dd', style: 2 },
    { bg: '#f6eefc', skin: '#fadcc4', hair: '#40342d', shirt: '#b4a0dc', style: 3 },
    { bg: '#fdf6e3', skin: '#f5ccae', hair: '#5a4433', shirt: '#e6bf72', style: 4 },
    { bg: '#eaf7f7', skin: '#f8d5bb', hair: '#463a30', shirt: '#8fc9c6', style: 5 }
  ];
  function avatar(look, seed = 0) {
    const p = PAL[(look ?? seed) % PAL.length];
    const s = p.style;
    const hairBack = {
      0: `<path d="M24 46c0-16 11-26 26-26s26 10 26 26v10c0 4-4 6-6 2V44H30v14c-2 4-6 2-6-2z" fill="${p.hair}"/>`,
      1: `<circle cx="50" cy="26" r="10" fill="${p.hair}"/><path d="M24 48c0-16 11-26 26-26s26 10 26 26v6c0 4-4 5-6 2V44H30v12c-2 3-6 2-6-2z" fill="${p.hair}"/>`,
      2: `<path d="M23 50c0-17 12-28 27-28s27 11 27 28v14c0 3-4 4-5 1-2-6-4-16-5-24H33c-1 8-3 18-5 24-1 3-5 2-5-1z" fill="${p.hair}"/>`,
      3: `<path d="M25 45c0-15 11-25 25-25s25 10 25 25c0 3-3 4-5 2-4-4-14-7-20-7s-16 3-20 7c-2 2-5 1-5-2z" fill="${p.hair}"/>`,
      4: `<path d="M24 46c0-16 11-26 26-26s26 10 26 26v22c0 3-4 4-5 1-3-9-5-20-5-28H34c0 8-2 19-5 28-1 3-5 2-5-1z" fill="${p.hair}"/>`,
      5: `<path d="M25 44c0-15 11-24 25-24s25 9 25 24v8c0 3-3 4-5 2-3-2-3-8-4-10H34c-1 2-1 8-4 10-2 2-5 1-5-2z" fill="${p.hair}"/>`
    }[s];
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="100" height="100" rx="50" fill="${p.bg}"/>
      <path d="M18 100c2-16 15-25 32-25s30 9 32 25z" fill="${p.shirt}"/>
      <rect x="44" y="66" width="12" height="12" rx="5" fill="${p.skin}"/>
      <ellipse cx="50" cy="50" rx="21" ry="22" fill="${p.skin}"/>
      ${hairBack}
      <ellipse cx="42" cy="52" rx="2.6" ry="3.4" fill="#3a2c25"/>
      <ellipse cx="58" cy="52" rx="2.6" ry="3.4" fill="#3a2c25"/>
      <circle cx="43" cy="51" r=".9" fill="#fff"/>
      <circle cx="59" cy="51" r=".9" fill="#fff"/>
      <ellipse cx="36" cy="58" rx="3.6" ry="2.2" fill="#f3a58f" opacity=".55"/>
      <ellipse cx="64" cy="58" rx="3.6" ry="2.2" fill="#f3a58f" opacity=".55"/>
      <path d="M47 60c1.6 2.2 4.4 2.2 6 0" stroke="#8a5a49" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    </svg>`;
  }
  const ava = (look, seed) => `<div class="avatar">${avatar(look, seed)}</div>`;

  /* ---------- 图标 ---------- */
  const I = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    chat: '<path d="M21 12a8 8 0 0 1-8 8H8l-4 3v-4.6A8 8 0 0 1 13 4a8 8 0 0 1 8 8z"/>',
    check: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M18.5 15.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/>',
    people: '<circle cx="9" cy="8" r="3.4"/><path d="M3 20c.6-3.4 3-5.2 6-5.2s5.4 1.8 6 5.2"/><path d="M17 9.5a3 3 0 0 1 0 6"/><path d="M18 20c-.3-2-1-3.6-2-4.6"/>',
    users: '<circle cx="8.5" cy="8" r="3.2"/><path d="M3 19.5c.5-3.2 2.8-5 5.5-5s5 1.8 5.5 5"/><circle cx="17" cy="8.5" r="2.6"/><path d="M15.5 19.5c.4-2.7 2.2-4.2 4.5-4.2"/>',
    briefcase: '<rect x="3" y="7.5" width="18" height="12" rx="3"/><path d="M9 7.5V6a3 3 0 0 1 3-3h0a3 3 0 0 1 3 3v1.5"/><path d="M3 12.5h18"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M20 18v3H6.5"/>',
    bell: '<path d="M18 15.5V11a6 6 0 1 0-12 0v4.5L4.5 18h15z"/><path d="M10 21h4"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    arrow: '<path d="M5 12h13"/><path d="M13 6l6 6-6 6"/>',
    chevron: '<path d="M9 6l6 6-6 6"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="16" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.6"/>',
    wallet: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/><circle cx="17" cy="14.5" r="1.2"/>',
    star: '<path d="M12 4l2.3 5.1 5.5.6-4.1 3.7 1.1 5.4L12 16l-4.8 2.8 1.1-5.4L4.2 9.7l5.5-.6z"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    flow: '<circle cx="6" cy="6" r="2.6"/><circle cx="18" cy="18" r="2.6"/><path d="M6 9v4a5 5 0 0 0 5 5h4"/>',
    sparkle: '<path d="M12 3.5l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5L4.5 11l5.5-2z"/>'
  };
  const ico = (k, sz = 18) => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${I[k] || ''}</svg>`;

  /* ---------- 状态 ---------- */
  const state = { view: 'overview', talentFilter: '全部', todoDone: [], chat: null, toastTimer: null, opened: {} };
  let todos = DB.todos.slice();

  /* ---------- 布局 ---------- */
  function navGroups() {
    return [
      { id: 'overview', label: '今日总览', icon: 'grid' },
      { id: 'chat', label: 'AI 对话', icon: 'chat' },
      { id: 'todo', label: '待办审批', icon: 'check', badge: todos.length },
      { id: 'talent', label: '人才库', icon: 'spark' },
      { id: 'coworkers', label: 'AI 同事', icon: 'people' },
      { id: 'skills', label: '技能广场', icon: 'sparkle' },
      { id: 'recruit', label: '招聘管理', icon: 'briefcase', children: [['jobs', '岗位需求'], ['candidates', '候选人与面试'], ['questions', '面试题库'], ['offers', 'Offer 与入职']] },
      { id: 'staff', label: '员工管理', icon: 'users', children: [['orgmap', '组织地图'], ['salary', '薪酬台账'], ['goals', '目标绩效'], ['training', '新人培训']] }
    ];
  }

  function renderSidebar() {
    const groups = navGroups();
    return `
      <aside class="sidebar">
        <div class="brand">
          <div class="brand-mark">${ico('people', 20)}</div>
          <div class="brand-text">
            <div class="brand-name">Pally</div>
            <div class="brand-sub">招聘 · 薪酬 · 绩效 · 培训</div>
          </div>
        </div>
        ${groups.map((g) => {
          const open = g.children && (g.children.some(([id]) => id === state.view) || state.opened[g.id]);
          const active = state.view === g.id || (g.children || []).some(([id]) => id === state.view);
          return `
            <div class="nav-group ${open ? 'open' : ''}">
              <button class="nav-item ${active && !g.children ? 'active' : ''} ${active && g.children ? 'active' : ''}" data-nav="${g.id}">
                ${ico(g.icon)}<span>${g.label}</span>
                ${g.badge ? `<em class="nav-badge">${g.badge}</em>` : ''}
                ${g.children ? `<span class="nav-caret">${ico('chevron', 14)}</span>` : ''}
              </button>
              ${g.children ? `<div class="nav-children">${g.children.map(([id, label]) => `<button data-nav="${id}" class="${state.view === id ? 'active' : ''}">${label}</button>`).join('')}</div>` : ''}
            </div>`;
        }).join('')}
        <div class="side-foot">
          <div class="workspace">
            <div class="workspace-ava">${ico('doc', 16)}</div>
            <div class="workspace-text">
              <div class="workspace-name">${DB.company.name}</div>
              <div class="workspace-tag">${DB.company.tag}</div>
            </div>
          </div>
        </div>
      </aside>`;
  }

  function renderTopbar() {
    return `
      <header class="topbar">
        <div class="crumb">工作台 <span class="sep">›</span> <b>${crumbName()}</b></div>
        <div class="top-right">
          <button class="icon-btn" data-act="bell">${ico('bell')}<i class="dot"></i></button>
          <div class="me">
            <div class="me-ava">${avDoodle()}</div>
            <div><div class="me-name">${DB.company.owner}</div><div class="me-role">${DB.company.role}</div></div>
          </div>
          <a class="project-return" href="https://yexinai.com/projects/">返回项目 ↗</a>
        </div>
      </header>`;
  }
  const avDoodle = () => avatar(2, 2);

  function crumbName() {
    const map = {
      overview: '今日总览', chat: 'AI 对话', todo: '待办审批', talent: '人才库', coworkers: 'AI 同事', skills: '技能广场',
      jobs: '招聘管理 · 岗位需求', candidates: '招聘管理 · 候选人与面试', questions: '招聘管理 · 面试题库', offers: '招聘管理 · Offer 与入职',
      orgmap: '员工管理 · 组织地图', salary: '员工管理 · 薪酬台账', goals: '员工管理 · 目标绩效', training: '员工管理 · 新人培训'
    };
    return map[state.view] || '今日总览';
  }

  /* ---------- 今日总览 ---------- */
  function viewOverview() {
    const depts = DB.departments.map((d) => {
      const people = DB.employees.filter((e) => e.dept === d.name).slice(0, 6);
      const cells = people.map((e) => `
        <button class="seat" data-emp="${e.id}">
          ${ava(e.look, 1)}
          <span class="nm">${e.name}</span>
          <span class="st"><i class="dot-status ${e.status === '试用期' ? 'warn' : e.status === '休假中' ? 'cool' : ''}"></i>${e.status}</span>
        </button>`).join('');
      const filler = d.need ? `<div class="seat empty" data-act="plan">+ 待补 ${d.need} 人</div>` : '';
      return `
        <div class="dept">
          <div class="dept-head"><i class="bar"></i>${d.name}
            <span class="pill pill-line">${people.length} 人${d.need ? ` · 缺 ${d.need}` : ''}</span>
          </div>
          <div class="seats">${cells}${filler}</div>
        </div>`;
    }).join('');

    return `
      <div class="page-head">
        <div>
          <h1 class="page-title">今日总览</h1>
          <div class="page-sub">${DB.company.name} · ${DB.company.date}</div>
        </div>
        <div class="spacer"></div>
        <button class="btn btn-dark" data-nav="jobs">${ico('briefcase', 15)} 招聘管理</button>
      </div>

      <div class="ai-banner">
        <div class="spark">${ico('spark', 15)}</div>
        <div><b>AI 同事已整理 ${todos.length} 项待确认事项</b> <span class="muted">（含排期、人才库匹配与催评）</span></div>
        <button class="link" data-nav="todo">去处理 ${ico('arrow', 14)}</button>
      </div>

      <div class="stat-grid">
        ${DB.stats.map((s) => `
          <div class="stat" ${s.key === 'staff' ? 'data-act="plan"' : ''}>
            <div class="stat-top">${s.label}<span class="stat-ico">${ico(s.icon, 14)}</span></div>
            <div class="stat-value">${s.value}<small>${s.unit}</small></div>
            <div class="stat-hint">${s.hint}</div>
          </div>`).join('')}
      </div>

      <div class="card map-card">
        <div class="map-head">
          <h3>组织地图</h3>
          <span class="pill pill-line">全部部门</span>
          <div class="spacer" style="flex:1"></div>
          <div class="search" style="width:180px">${ico('search', 14)}<input placeholder="查找员工工位" id="mapSearch"></div>
          <div class="tabs"><button class="active">人员</button><button data-act="plan">招聘</button><button data-act="plan">培训</button></div>
        </div>
        <div class="map-body" id="mapBody">${depts}</div>
        <div class="map-foot">
          <span class="legend"><i style="background:#3fc1a0"></i>在职</span>
          <span class="legend"><i style="background:#ffd166"></i>试用期</span>
          <span class="legend"><i style="background:#b9c3c0"></i>休假中</span>
          <span class="legend"><i style="background:#e6ebe9"></i>待补岗位</span>
          <span style="margin-left:auto">共 ${DB.employees.length} 个在册工位 · 点开工位看档案</span>
        </div>
        <div class="coworker-strip">
          ${DB.coworkers.map((c) => `<button class="coworker-chip" data-nav="coworkers">${ava(c.look, c.look)}<b>${c.name}</b><span>${c.pending || c.runs}</span></button>`).join('')}
        </div>
      </div>

      <div class="bottom-grid">
        <div class="card">
          <div class="panel-head"><h3>今日事项</h3><span class="count muted">11 / 24</span></div>
          ${[
            ['calendar', '面试安排', '2 场面试排在今天', 'candidates'],
            ['check', '待办跟进', '1 项今天到期或已逾期', 'todo'],
            ['book', '新人培训', '5 项学习任务待跟进', 'training'],
            ['target', '绩效回顾', '14 项评估进行中', 'goals']
          ].map(([ic, t, c, nav]) => `
            <button class="list-row" data-nav="${nav}">
              <span class="ico">${ico(ic, 15)}</span>
              <span class="grow"><span class="t">${t}</span><br><span class="c">${c}</span></span>
              <span class="go">${ico('chevron', 14)}</span>
            </button>`).join('')}
        </div>
        <div class="card">
          <div class="panel-head"><h3>人事进度</h3><span class="count muted">2026-11</span></div>
          ${[
            ['wallet', '月度核薪', '52 / 65 笔已确认', 'salary'],
            ['target', '绩效回顾', '14 项正在跟进', 'goals'],
            ['book', '新人培养', '13 项学习任务待完成', 'training']
          ].map(([ic, t, c, nav]) => `
            <button class="list-row" data-nav="${nav}">
              <span class="ico">${ico(ic, 15)}</span>
              <span class="grow"><span class="t">${t}</span><br><span class="c">${c}</span></span>
              <span class="go">${ico('chevron', 14)}</span>
            </button>`).join('')}
        </div>
        <div class="card">
          <div class="panel-head"><h3>人事简报</h3></div>
          ${DB.notices.map((n) => `<div class="brief-item"><span class="b">·</span><span>${n}</span></div>`).join('')}
          <div class="row" style="margin-top:12px;gap:8px">
            <button class="btn btn-sm" data-nav="jobs">核对这个岗位</button>
            <button class="btn btn-sm btn-dark" data-nav="chat">进入 AI 对话 ${ico('arrow', 13)}</button>
          </div>
        </div>
      </div>`;
  }

  /* ---------- AI 对话 ---------- */
  const CHAT_DEFAULT = [
    { role: 'q', text: '对比这个岗位的预算和候选人的期望薪资，哪些人需要再确认？' },
    { role: 'a', kind: 'table', title: '候选人期望薪资与岗位预算', sub: '共 3 人 · 在预算区间内 1 人；未登记期望薪资 2 人',
      head: ['候选人', '期望薪资', '岗位预算', '核对结果'],
      rows: [['唐晓晓', '24,000–28,000 元/月', '22,000–32,000 元/月', '在预算区间内'], ['沈逸', '未登记', '22,000–32,000 元/月', '未登记期望薪资'], ['江沐', '未登记', '22,000–32,000 元/月', '未登记期望薪资']] }
  ];
  function viewChat() {
    const job = DB.jobs[0];
    const msgs = state.chat || CHAT_DEFAULT;
    return `
      <div class="chat-wrap">
        <div class="chat-main">
          <div class="chat-head">
            <button class="btn btn-ghost btn-sm" data-act="newchat">${ico('plus', 13)} 新建对话</button>
            <span class="crumb-chip">${job.name}</span>
          </div>
          <div class="chat-body" id="chatBody" style="max-height:none">
            ${msgs.map((m) => m.role === 'q' ? `
              <div class="chat-q"><div class="bubble">${esc(m.text)}</div></div>` : chatAnswer(m)).join('')}
          </div>
          <div class="chat-input-wrap">
            <div class="chat-input">
              <textarea id="chatInput" rows="1" placeholder="询问岗位进展、候选人面试安排，或让它帮你核算薪资…"></textarea>
              <div class="chat-tools">
                <button class="icon-btn" data-act="plan" style="width:26px;height:26px">${ico('plus', 15)}</button>
                <span style="cursor:pointer" data-act="rule">内置规则引擎（离线秒查）⌄</span>
                <span style="margin-left:auto">${ico('sparkle', 13)}</span>
                <button class="send-btn" data-act="send">${ico('arrow', 15)}</button>
              </div>
            </div>
          </div>
        </div>
        <aside class="chat-side">
          <div class="side-card">
            <div class="row">
              <div class="stat-ico" style="width:30px;height:30px">${ico('briefcase', 15)}</div>
              <div class="grow"><div style="font-weight:600;font-size:14px">${job.name}</div><div class="hint">${job.dept}</div></div>
              <span class="pill pill-mint">${job.status}</span>
            </div>
            <div class="hr"></div>
            <div class="hint">招聘条件</div>
            <div class="kv"><span class="k">预算月薪</span><span class="v">${job.salary}</span></div>
            <div class="kv"><span class="k">经验要求</span><span class="v">${job.exp}</span></div>
            <div class="kv"><span class="k">学历要求</span><span class="v">${job.edu}</span></div>
            <div class="kv"><span class="k">招聘编制</span><span class="v">${job.headcount}</span></div>
            <div class="kv"><span class="k">招聘负责人</span><span class="v">${job.owner}</span></div>
            <div class="kv"><span class="k">需求日期</span><span class="v">${job.due}</span></div>
            <div class="hr"></div>
            <div class="hint">岗位职责</div>
            ${job.duties.map((d) => `<div style="font-size:12.5px;color:#5a6663;margin-bottom:6px">${d}</div>`).join('')}
            <div class="hint" style="margin-top:10px">任职要求</div>
            ${job.reqs.map((d) => `<div style="font-size:12.5px;color:#5a6663;margin-bottom:6px">${d}</div>`).join('')}
            <div class="hr"></div>
            <div class="hint">薪酬福利</div>
            <div style="font-size:12.5px;color:#5a6663">${job.perks}</div>
          </div>
        </aside>
      </div>`;
  }
  function chatAnswer(m) {
    if (m.kind === 'generic') {
      return `<div class="msg"><div class="ai-ava">${ico('sparkle', 14)}</div><div class="grow">
        <div class="who">内置规则引擎 · 离线秒查</div>
        <div class="msg-card" style="padding:14px 16px;font-size:13.5px;color:#5a6663">${esc(m.text)}</div></div></div>`;
    }
    if (m.kind === 'table') {
      return `<div class="msg"><div class="ai-ava">${ico('sparkle', 14)}</div><div class="grow">
        <div class="who">内置规则引擎</div>
        <div class="msg-card">
          <h4>${m.title}</h4>
          <div class="sub">${m.sub}</div>
          <table class="table"><thead><tr>${m.head.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
          <tbody>${m.rows.map((r) => `<tr>${r.map((c, i) => `<td>${i === r.length - 1 ? badge(c) : c}</td>`).join('')}</tr>`).join('')}</tbody></table>
          <div class="msg-foot">${ico('doc', 13)} 数据来源 · 已查候选人薪资对照 <span style="margin-left:auto">+ 建立跟进待办</span></div>
        </div></div></div>`;
    }
    return '';
  }
  function badge(text) {
    const map = { '在预算区间内': 'pill-mint', '未登记期望薪资': 'pill-sun', '需要再确认': 'pill-peach', '可激活': 'pill-mint', '冷却期中': 'pill-line' };
    const cls = map[text] || 'pill';
    return `<span class="pill ${cls}">${text}</span>`;
  }
  function chatReply(text) {
    const t = text.replace(/\s/g, '');
    if (/薪资|预算|期望/.test(t)) {
      return { role: 'a', kind: 'table', title: '候选人期望薪资与岗位预算', sub: '共 3 人 · 在预算区间内 1 人；未登记期望薪资 2 人',
        head: ['候选人', '期望薪资', '岗位预算', '核对结果'],
        rows: [['唐晓晓', '24,000–28,000 元/月', '22,000–32,000 元/月', '在预算区间内'], ['沈逸', '未登记', '22,000–32,000 元/月', '未登记期望薪资'], ['江沐', '未登记', '22,000–32,000 元/月', '未登记期望薪资']] };
    }
    if (/面试|安排|排期|催/.test(t)) {
      return { role: 'a', kind: 'table', title: '本周待安排与待催评', sub: '2 场待排期 · 3 场已排 · 2 条反馈超时',
        head: ['候选人', '岗位', '状态', '建议'],
        rows: [['唐晓晓', '资深产品设计师', '二面待排', '需要再确认'], ['许安然', '前端工程师', '一面待排', '需要再确认'], ['陶一凡', '测试工程师', '反馈超 26h', '需要再确认']] };
    }
    if (/人才库|翻库|银牌|激活/.test(t)) {
      return { role: 'a', kind: 'table', title: '可激活的人才库人选', sub: '按岗位要求命中 5/6 项技能，冷却期均已过',
        head: ['候选人', '原任职', '期望薪资', '核对结果'],
        rows: [['陈予安', '星云互娱', '24,000–27,000', '可激活'], ['周明远', '领羊数科', '27,000–31,000', '可激活'], ['许嘉铭', '轻舟传媒', '15,000–18,000', '冷却期中']] };
    }
    return { role: 'a', kind: 'generic', text: '收到。这个 demo 里的规则引擎只内置了三类离线查询：薪资预算对照、面试排期与催评、人才库翻库推荐。换一个说法再问，或者点对话下方的「内置规则引擎」看示例。' };
  }

  /* ---------- 待办审批 ---------- */
  function viewTodo() {
    const groups = {};
    todos.forEach((t) => { (groups[t.group] = groups[t.group] || []).push(t); });
    return `
      <div class="page-head">
        <div><h1 class="page-title">待办审批</h1><div class="page-sub">日常待办与 AI 建议同屏处理，确认后会记住你的偏好</div></div>
        <div class="spacer"></div>
        <div class="tabs" data-tabs="todo"><button class="active">待我确认 ${todos.length}</button><button>日常待办</button><button>已处理</button></div>
      </div>
      <div class="grid" style="grid-template-columns:1.5fr 1fr 1fr" id="todoPanels">
        ${Object.entries(groups).map(([g, list]) => `
          <div class="card">
            <div class="panel-head"><h3>${g}</h3><span class="count muted">${list.length}</span></div>
            ${list.map((t) => `
              <div class="lrow" style="padding:12px 4px;border-color:#f1f5f3;align-items:flex-start">
                <div class="grow">
                  <div style="font-size:13.5px;font-weight:600">${t.title}</div>
                  <div class="hint" style="margin:2px 0 6px">${t.who}</div>
                  <div class="pill pill-mint" style="font-size:11.5px">${ico('sparkle', 11)} ${t.ai}</div>
                </div>
                <div class="row" style="gap:6px;flex:none">
                  <button class="btn btn-sm btn-mint" data-confirm="${t.id}">确认</button>
                  <button class="btn btn-sm" data-act="plan">改期</button>
                </div>
              </div>`).join('')}
          </div>`).join('')}
        <div class="card">
          <div class="panel-head"><h3>已处理</h3><span class="count muted">${DB.doneTodos.length}</span></div>
          ${DB.doneTodos.map((d) => `
            <div class="lrow" style="padding:12px 4px;border-color:#f1f5f3">
              <div class="grow"><div style="font-size:13px;font-weight:500">${d.title}</div><div class="hint">${d.who}</div></div>
              <span class="pill pill-line">${d.result}</span>
            </div>`).join('')}
        </div>
      </div>`;
  }

  /* ---------- 人才库 ---------- */
  function viewTalent() {
    const filters = ['全部', '银牌与前员工', '可激活', '在职活水'];
    let list = DB.talents;
    if (state.talentFilter === '银牌与前员工') list = list.filter((t) => t.tag === '银牌' || t.tag === '前员工');
    if (state.talentFilter === '可激活') list = list.filter((t) => ['银牌', '前员工'].includes(t.tag) && !t.cool);
    if (state.talentFilter === '在职活水') list = list.filter((t) => ['跟进中', '一面', '二面'].includes(t.tag));
    return `
      <div class="page-head">
        <div><h1 class="page-title">人才库</h1><span class="page-count">${list.length} 人</span></div>
        <div class="spacer"></div>
        <div class="tabs"><button class="active">人才列表</button><button data-act="plan">按岗位匹配</button></div>
        <button class="btn btn-dark" data-act="plan">${ico('sparkle', 14)} 一句话建岗</button>
      </div>
      <div class="row" style="margin-bottom:14px">
        <div class="chips">${filters.map((f) => `<button class="chip ${state.talentFilter === f ? 'active' : ''}" data-filter="${f}">${f}</button>`).join('')}</div>
        <div class="spacer" style="flex:1"></div>
        <div class="search" style="width:260px">${ico('search', 14)}<input id="talentSearch" placeholder="搜索姓名、岗位或技能…"></div>
      </div>
      <div class="talent-grid" id="talentGrid">
        ${list.map((t) => `
          <div class="talent" data-talent="${t.id}">
            <div class="talent-top">
              <span class="talent-name">${t.name}</span>
              <span class="pill ${t.tag === '银牌' ? 'pill-sun' : t.tag === '前员工' ? 'pill-lilac' : t.tag === '冷却期' ? 'pill-peach' : 'pill-line'}">${t.tag}</span>
              <span class="talent-pay">${t.exp}</span>
            </div>
            <div class="talent-sub">${t.title} · ${t.from} · ${t.city}</div>
            <div class="skill-tags">${t.skills.map((s, i) => `<span class="${i === 0 ? 'ok' : ''}">${i === 0 ? '✓' : ''} ${s}</span>`).join('')}</div>
          </div>`).join('')}
      </div>`;
  }

  /* ---------- AI 同事 ---------- */
  function viewCoworkers() {
    return `
      <div class="page-head">
        <div><h1 class="page-title">AI 同事</h1><span class="page-count">4 / 4 运行中</span></div>
        <div class="spacer"></div>
        <div class="tabs"><button class="active">同事列表</button><button data-act="plan">运行记录 (16)</button><button data-nav="skills">技能广场</button></div>
      </div>
      <div class="cw-grid">
        ${DB.coworkers.map((c) => `
          <div class="cw-card">
            <div class="cw-head">
              ${ava(c.look, c.look)}
              <div class="grow"><div class="cw-name">${c.name}</div><div class="cw-desc">${c.desc}</div></div>
              <span class="pill pill-mint"><i class="dot-status"></i> 运行中</span>
            </div>
            <div class="cw-body">
              <div class="kv"><span class="k">触发时机</span><span class="v">${c.trigger}</span></div>
              <div class="kv"><span class="k">执行方式</span><span class="v">${c.how}</span></div>
            </div>
            <div class="cw-foot">
              运行设置 · ${c.prefs} 条偏好
              <span style="margin-left:auto"></span>
              ${c.pending ? `<button class="btn btn-sm btn-dark" data-nav="todo">待确认 (${c.pending})</button>` : `<span class="pill pill-line">累计处理 ${c.runs} 次</span>`}
            </div>
          </div>`).join('')}
      </div>`;
  }

  /* ---------- 技能广场 ---------- */
  function viewSkills() {
    return `
      <div class="page-head">
        <div><h1 class="page-title">技能广场</h1><div class="page-sub">按招聘、面试、薪酬与组织场景沉淀标准技能，也能导入 SKILL.md 扩展流程</div></div>
        <div class="spacer"></div>
        <button class="btn" data-act="import">${ico('plus', 14)} 导入 SKILL.md</button>
        <button class="btn btn-dark" data-act="plan">新建技能</button>
      </div>
      <div class="grid" style="grid-template-columns:repeat(3,1fr)">
        ${DB.skills.map((s) => `
          <div class="card">
            <div class="row" style="margin-bottom:6px">
              <div class="stat-ico" style="width:30px;height:30px">${ico('sparkle', 15)}</div>
              <div class="grow" style="font-weight:600;font-size:14px">${s.name}</div>
            </div>
            <div class="hint" style="min-height:44px">${s.desc}</div>
            <div class="row" style="margin-top:10px">
              <span class="pill pill-line">${s.scene}</span>
              <span class="hint">已用 ${s.used} 次</span>
              <button class="btn btn-sm" style="margin-left:auto" data-act="runchat">带入对话</button>
            </div>
          </div>`).join('')}
      </div>`;
  }

  /* ---------- 招聘：岗位 ---------- */
  function viewJobs() {
    return `
      <div class="page-head">
        <div><h1 class="page-title">岗位需求</h1><span class="page-count">${DB.jobs.length} 个岗位 · 5 个待补齐</span></div>
        <div class="spacer"></div>
        <div class="search" style="width:220px">${ico('search', 14)}<input placeholder="搜索岗位"></div>
        <button class="btn btn-dark" data-act="plan">${ico('plus', 14)} 新建岗位</button>
      </div>
      <div class="grid" style="grid-template-columns:repeat(2,1fr)">
        ${DB.jobs.map((j) => {
          const cands = DB.candidates.filter((c) => c.job === j.name);
          return `
          <div class="card">
            <div class="row">
              <div class="grow">
                <div style="font-size:15px;font-weight:600">${j.name}</div>
                <div class="hint">${j.dept} · 招聘负责人 ${j.owner}</div>
              </div>
              <span class="pill ${j.status === '招聘中' ? 'pill-mint' : j.status === '面试中' ? 'pill-sun' : 'pill-line'}">${j.status}</span>
            </div>
            <div class="hr"></div>
            <div class="kv"><span class="k">薪资预算</span><span class="v">${j.salary}</span></div>
            <div class="kv"><span class="k">招聘编制</span><span class="v">${j.headcount}</span></div>
            <div class="kv"><span class="k">任职条件</span><span class="v">${j.exp} · ${j.edu}</span></div>
            <div class="kv"><span class="k">需求日期</span><span class="v">${j.due}</span></div>
            <div class="row" style="margin-top:12px;gap:8px">
              <button class="btn btn-sm" data-nav="candidates">关联候选人 ${cands.length}</button>
              <button class="btn btn-sm" data-nav="chat">用 AI 盘这个岗位</button>
            </div>
          </div>`;
        }).join('')}
      </div>`;
  }

  /* ---------- 招聘：候选人与面试（看板） ---------- */
  function viewCandidates() {
    return `
      <div class="page-head">
        <div><h1 class="page-title">候选人与面试</h1><div class="page-sub">拖动卡片可以换阶段，松手即更新</div></div>
        <div class="spacer"></div>
        <div class="chips">
          ${['全部岗位', '资深产品设计师', '前端工程师'].map((f, i) => `<button class="chip ${i === 0 ? 'active' : ''}" data-act="plan">${f}</button>`).join('')}
        </div>
      </div>
      <div class="kanban" id="kanban">
        ${DB.stages.map((st) => {
          const list = DB.candidates.filter((c) => c.stage === st);
          return `
          <div class="col" data-stage="${st}">
            <div class="col-head"><i class="dot-status ${st === 'Offer' ? 'warn' : ''}"></i>${st}<span class="n">${list.length}</span></div>
            ${list.map((c) => `
              <div class="cand" draggable="true" data-cand="${c.id}">
                <div class="nm">${c.name}</div>
                <div class="jb">${c.job} · ${c.step}</div>
                <div class="mt"><span class="pill pill-line" style="height:20px;font-size:11px">${c.exp}</span><span>${c.src}</span></div>
              </div>`).join('')}
          </div>`;
        }).join('')}
      </div>`;
  }

  /* ---------- 招聘：题库 ---------- */
  function viewQuestions() {
    return `
      <div class="page-head">
        <div><h1 class="page-title">面试题库</h1><div class="page-sub">按能力维度整理，展开可看考察重点、参考追问与评分锚点</div></div>
        <div class="spacer"></div>
        <button class="btn btn-dark" data-act="plan">${ico('sparkle', 14)} 按岗位生成题集</button>
      </div>
      <div class="grid" style="grid-template-columns:1fr">
        ${DB.questions.map((q) => `
          <div class="card">
            <div class="row">
              <span class="pill pill-mint">${q.dim}</span>
              <span class="hint">资深产品设计师 · 二面</span>
              <button class="btn btn-sm" style="margin-left:auto" data-nav="candidates">用它做面试演练</button>
            </div>
            <div style="font-size:15px;font-weight:600;margin:8px 0 10px">${q.q}</div>
            <div class="kv"><span class="k">考察重点</span><span class="v">${q.focus}</span></div>
            <div class="kv"><span class="k">参考追问</span><span class="v">${q.probe}</span></div>
            <div class="kv"><span class="k">评分锚点</span><span class="v">${q.anchor}</span></div>
          </div>`).join('')}
      </div>`;
  }

  /* ---------- 招聘：Offer 与入职 ---------- */
  function viewOffers() {
    const groups = {
      '薪酬沟通': DB.candidates.filter((c) => c.step === '待谈薪'),
      'Offer 发放': DB.candidates.filter((c) => c.step === '待发 Offer' || c.step === '已发 Offer'),
      '入职交接': DB.candidates.filter((c) => c.step === '入职交接')
    };
    return `
      <div class="page-head">
        <div><h1 class="page-title">Offer 与入职</h1><div class="page-sub">人选按薪酬沟通、Offer 发放与入职交接分列</div></div>
        <div class="spacer"></div>
        <button class="btn" data-act="plan">导出交接清单</button>
      </div>
      <div class="grid" style="grid-template-columns:repeat(3,1fr)">
        ${Object.entries(groups).map(([g, list]) => `
          <div class="card">
            <div class="panel-head"><h3>${g}</h3><span class="count muted">${list.length}</span></div>
            ${list.length ? list.map((c) => `
              <div class="lrow" style="padding:12px 0;border-color:#f1f5f3">
                <div class="grow">
                  <div style="font-weight:600;font-size:13.5px">${c.name}</div>
                  <div class="hint">${c.job} · 期望 ${c.exp}</div>
                  <div class="hint" style="margin-top:4px">${c.note}</div>
                </div>
                <button class="btn btn-sm" data-act="plan">办理</button>
              </div>`).join('') : `<div class="hint" style="padding:10px 0">暂无</div>`}
          </div>`).join('')}
      </div>`;
  }

  /* ---------- 员工：组织地图 ---------- */
  function viewOrgmap() {
    const depts = DB.departments.map((d) => {
      const people = DB.employees.filter((e) => e.dept === d.name);
      return `
        <div class="dept">
          <div class="dept-head"><i class="bar"></i>${d.name}
            <span class="pill pill-line">${people.length} 人${d.need ? ` · 缺 ${d.need}` : ''}</span>
          </div>
          <div class="seats">
            ${people.map((e) => `
              <button class="seat" data-emp="${e.id}">
                ${ava(e.look, 1)}
                <span class="nm">${e.name}</span>
                <span class="st"><i class="dot-status ${e.status === '试用期' ? 'warn' : e.status === '休假中' ? 'cool' : ''}"></i>${e.status}</span>
              </button>`).join('')}
            ${d.need ? `<div class="seat empty">+ 待补 ${d.need} 人</div>` : ''}
          </div>
        </div>`;
    }).join('');
    return `
      <div class="page-head">
        <div><h1 class="page-title">组织地图</h1><div class="page-sub">点开工位查看这位同事的岗位职责、工作经历与在司奖励</div></div>
        <div class="spacer"></div>
        <div class="search" style="width:200px">${ico('search', 14)}<input placeholder="查找员工工位" id="mapSearch"></div>
        <button class="btn" data-act="plan">人员调动</button>
      </div>
      <div class="card map-card"><div class="map-body" id="mapBody">${depts}</div>
        <div class="map-foot">
          <span class="legend"><i style="background:#3fc1a0"></i>在职</span>
          <span class="legend"><i style="background:#ffd166"></i>试用期</span>
          <span class="legend"><i style="background:#b9c3c0"></i>休假中</span>
          <span style="margin-left:auto">共 ${DB.employees.length} 个工位</span>
        </div>
      </div>`;
  }

  /* ---------- 员工：薪酬台账 ---------- */
  function viewSalary() {
    const total = DB.salaryRows.reduce((a, r) => a + r.base + r.bonus - r.deduct, 0);
    return `
      <div class="page-head">
        <div><h1 class="page-title">薪酬台账</h1><div class="page-sub">2026 年 11 月 · 52 / 65 笔已确认</div></div>
        <div class="spacer"></div>
        <button class="btn" data-act="plan">导出</button>
        <button class="btn btn-dark" data-act="plan">批量确认其余草稿</button>
      </div>
      <div class="list-card">
        <table class="table">
          <thead><tr><th>姓名</th><th>固定薪资</th><th>奖津</th><th>扣减</th><th>应发合计</th><th>说明</th><th></th></tr></thead>
          <tbody>
            ${DB.salaryRows.map((r) => `
              <tr>
                <td style="font-weight:600">${r.name}</td>
                <td>¥${r.base.toLocaleString()}</td>
                <td>${r.bonus ? '¥' + r.bonus.toLocaleString() : '—'}</td>
                <td>${r.deduct ? '<span style="color:#d9724c">-¥' + r.deduct.toLocaleString() + '</span>' : '—'}</td>
                <td style="font-weight:600">¥${(r.base + r.bonus - r.deduct).toLocaleString()}</td>
                <td class="hint">${r.note}</td>
                <td>${r.flag === '异动' ? '<span class="pill pill-peach">异动</span>' : '<span class="pill pill-mint">已确认</span>'}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
      <div class="row" style="margin-top:12px">
        <span class="hint">本月应发合计 ¥${total.toLocaleString()}（示例，仅展示前 6 人）</span>
        <span class="pill pill-sun" style="margin-left:auto">${ico('sparkle', 11)} 核薪搭子发现 3 笔异动待你确认</span>
      </div>`;
  }

  /* ---------- 员工：目标绩效 ---------- */
  function viewGoals() {
    return `
      <div class="page-head">
        <div><h1 class="page-title">目标绩效</h1><div class="page-sub">按考核周期查看目标、进度与反馈</div></div>
        <div class="spacer"></div>
        <div class="tabs"><button class="active">2026 Q4</button><button data-act="plan">2026 Q3</button></div>
      </div>
      <div class="grid" style="grid-template-columns:repeat(2,1fr)">
        ${DB.goals.map((g) => `
          <div class="card">
            <div class="row">
              <div class="grow"><div style="font-weight:600">${g.name}</div><div class="hint">${g.period}</div></div>
              <span style="font-weight:700;font-size:18px">${g.progress}<small style="font-size:12px;color:#93a09c">%</small></span>
            </div>
            <div style="font-size:13.5px;margin:10px 0 8px">${g.goal}</div>
            <div class="progress"><i style="width:${g.progress}%"></i></div>
            <div class="hint" style="margin-top:8px">${g.note}</div>
          </div>`).join('')}
      </div>`;
  }

  /* ---------- 员工：新人培训 ---------- */
  function viewTraining() {
    return `
      <div class="page-head">
        <div><h1 class="page-title">新人培训</h1><div class="page-sub">8 位新人 · 5 项学习任务待跟进</div></div>
        <div class="spacer"></div>
        <button class="btn btn-dark" data-act="plan">安排集中学习</button>
      </div>
      <div class="list-card">
        ${DB.courses.map((c) => `
          <div class="lrow">
            <div class="stat-ico" style="width:34px;height:34px">${ico('book', 16)}</div>
            <div class="grow">
              <div class="name">${c.name}</div>
              <div class="sub">${c.who} 人 · 截止 ${c.due}</div>
            </div>
            <div style="width:140px">
              <div class="progress"><i style="width:${c.progress}%"></i></div>
              <div class="hint" style="margin-top:4px">完成 ${c.progress}%</div>
            </div>
            <span class="pill ${c.status === '已逾期' ? 'pill-peach' : c.status === '进行中' ? 'pill-sun' : 'pill-line'}">${c.status}</span>
            <button class="btn btn-sm" data-act="plan">登记完成</button>
          </div>`).join('')}
      </div>`;
  }

  /* ---------- 抽屉 ---------- */
  function openEmployee(id) {
    const e = DB.employees.find((x) => x.id === id);
    if (!e) return;
    drawer(`
      <div class="drawer-head">
        <div class="avatar" style="width:44px;height:44px">${avatar(e.look, 1)}</div>
        <div class="grow"><div style="font-weight:700;font-size:16px">${e.name}</div><div class="hint">${e.title} · ${e.dept}</div></div>
        <span class="pill ${e.status === '试用期' ? 'pill-sun' : e.status === '休假中' ? 'pill-line' : 'pill-mint'}">${e.status}</span>
        <button class="icon-btn" data-act="closedrawer">${ico('close')}</button>
      </div>
      <div class="drawer-body">
        <div class="section-title">基本信息</div>
        <div class="kv"><span class="k">入职日期</span><span class="v">${e.since}</span></div>
        <div class="kv"><span class="k">司龄</span><span class="v">${e.tenure}</span></div>
        <div class="kv"><span class="k">薪资范围</span><span class="v">${e.due} 元/月</span></div>
        <div class="section-title">岗位职责</div>
        <div style="font-size:13px;color:#5a6663">${e.duty}</div>
        <div class="section-title">工作经历</div>
        <div style="font-size:13px;color:#5a6663">${e.bio}</div>
        ${e.award ? `<div class="section-title">在司奖励</div><div class="pill pill-sun">${ico('star', 12)} ${e.award}</div>` : ''}
        <div class="section-title">薪酬记录</div>
        <div class="kv"><span class="k">本月应发</span><span class="v">¥${e.salary.toLocaleString()}</span></div>
        <div class="kv"><span class="k">最近调薪</span><span class="v">${e.id === 'e1' ? '2026-11 · +2,000' : '2025-04 · +1,500'}</span></div>
        <div class="section-title">绩效回顾</div>
        <div class="progress"><i style="width:${e.goal}%"></i></div>
        <div class="hint" style="margin-top:6px">本周期目标完成度 ${e.goal}% · 待跟进 ${e.training} 项学习任务</div>
        <div class="row" style="margin-top:20px;gap:8px">
          <button class="btn btn-dark" data-nav="chat">为 ${e.name} 开一段 AI 对话</button>
          <button class="btn" data-act="closedrawer">关闭</button>
        </div>
      </div>`);
  }

  function openCandidate(id) {
    const c = DB.candidates.find((x) => x.id === id);
    if (!c) return;
    const job = DB.jobs.find((j) => j.name === c.job);
    drawer(`
      <div class="drawer-head">
        <div class="grow"><div style="font-weight:700;font-size:16px">${c.name}</div><div class="hint">${c.job} · ${c.stage} · ${c.step}</div></div>
        <button class="icon-btn" data-act="closedrawer">${ico('close')}</button>
      </div>
      <div class="drawer-body">
        <div class="section-title">候选人信息</div>
        <div class="kv"><span class="k">来源</span><span class="v">${c.src}</span></div>
        <div class="kv"><span class="k">期望薪资</span><span class="v">${c.exp}</span></div>
        <div class="kv"><span class="k">岗位预算</span><span class="v">${job ? job.salary : '—'}</span></div>
        <div class="section-title">简历要点</div>
        <div style="font-size:13px;color:#5a6663">${c.note}</div>
        <div class="section-title">面试反馈</div>
        <div style="font-size:13px;color:#5a6663">${c.feedback || '尚未填写，面试搭子会在 24 小时后生成催评待办。'}</div>
        <div class="section-title">下一步要核实</div>
        <div class="brief-item"><span class="b">·</span><span>确认离职时间与最早到岗日</span></div>
        <div class="brief-item"><span class="b">·</span><span>核对作品集里负责的范围</span></div>
        <div class="brief-item"><span class="b">·</span><span>补充期望薪资，便于和预算比对</span></div>
        <div class="row" style="margin-top:18px;gap:8px">
          <button class="btn btn-dark" data-nav="questions">准备面试问题</button>
          <button class="btn" data-act="plan">安排面试</button>
        </div>
      </div>`);
  }

  function openTalent(id) {
    const t = DB.talents.find((x) => x.id === id);
    if (!t) return;
    drawer(`
      <div class="drawer-head">
        <div class="grow"><div style="font-weight:700;font-size:16px">${t.name}</div><div class="hint">${t.title} · ${t.from}</div></div>
        <span class="pill ${t.tag === '银牌' ? 'pill-sun' : 'pill-line'}">${t.tag}</span>
        <button class="icon-btn" data-act="closedrawer">${ico('close')}</button>
      </div>
      <div class="drawer-body">
        <div class="section-title">人才资产</div>
        <div class="kv"><span class="k">期望薪资</span><span class="v">${t.exp}</span></div>
        <div class="kv"><span class="k">城市</span><span class="v">${t.city}</span></div>
        <div class="kv"><span class="k">冷却期</span><span class="v">${t.cool ? '仍在冷却，建议 12 月后再联系' : '已过，可随时联系'}</span></div>
        <div class="kv"><span class="k">授权状态</span><span class="v">${t.cool ? '未授权' : '允许联系'}</span></div>
        <div class="section-title">经面试验证的技能</div>
        <div class="skill-tags">${t.skills.map((s) => `<span class="ok">✓ ${s}</span>`).join('')}</div>
        <div class="section-title">匹配建议</div>
        <div style="font-size:13px;color:#5a6663">与在招的「资深产品设计师」「前端工程师」技能命中 ${t.skills.length}/3，可在开新岗时优先翻库。</div>
        <div class="row" style="margin-top:18px;gap:8px">
          <button class="btn btn-dark" data-act="plan">一键加入候选人</button>
          <button class="btn" data-act="closedrawer">关闭</button>
        </div>
      </div>`);
  }

  function drawer(html) {
    let host = $('#drawerHost');
    if (!host) {
      host = document.createElement('div');
      host.id = 'drawerHost';
      document.body.appendChild(host);
    }
    host.innerHTML = `<div class="overlay show" data-act="closedrawer"></div><aside class="drawer">${html}</aside>`;
    setTimeout(() => { const d = host.querySelector('.drawer'); if (d) d.classList.add('show'); }, 16);
  }
  function closeDrawer() {
    const host = $('#drawerHost');
    if (!host) return;
    $('.drawer') && $('.drawer').classList.remove('show');
    $('.overlay') && $('.overlay').classList.remove('show');
    setTimeout(() => { host.innerHTML = ''; }, 260);
  }

  function toast(msg) {
    let t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    setTimeout(() => t.classList.add('show'), 16);
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  /* ---------- 渲染 ---------- */
  const VIEWS = {
    overview: viewOverview, chat: viewChat, todo: viewTodo, talent: viewTalent, coworkers: viewCoworkers,
    skills: viewSkills, jobs: viewJobs, candidates: viewCandidates, questions: viewQuestions, offers: viewOffers,
    orgmap: viewOrgmap, salary: viewSalary, goals: viewGoals, training: viewTraining
  };
  function render() {
    const isChat = state.view === 'chat';
    document.body.innerHTML = `
      <div class="app">
        ${renderSidebar()}
        <div class="main">
          ${renderTopbar()}
          <div class="view" id="view" style="${isChat ? 'padding:0;display:flex;flex-direction:column;overflow:hidden' : ''}">
            ${(VIEWS[state.view] || viewOverview)()}
          </div>
        </div>
      </div>`;
    if (isChat) {
      const v = $('#view'); v.style.flex = '1';
      const body = $('#chatBody'); if (body) body.scrollTop = body.scrollHeight;
    }
  }

  function go(view) {
    if (!VIEWS[view]) return;
    state.view = view;
    render();
    const v = $('#view'); if (v) v.scrollTop = 0;
  }

  /* ---------- 事件 ---------- */
  document.addEventListener('click', (e) => {
    const nav = e.target.closest('[data-nav]');
    if (nav) {
      const g = navGroups().find((x) => x.id === nav.dataset.nav);
      if (g && g.children) {
        const group = nav.closest('.nav-group');
        const isOpen = group ? group.classList.contains('open') : false;
        state.opened[g.id] = !isOpen;
        render();
        return;
      }
      go(nav.dataset.nav);
      return;
    }
    const emp = e.target.closest('[data-emp]');
    if (emp) return openEmployee(emp.dataset.emp);
    const cand = e.target.closest('[data-cand]');
    if (cand) return openCandidate(cand.dataset.cand);
    const tal = e.target.closest('[data-talent]');
    if (tal) return openTalent(tal.dataset.talent);

    const filter = e.target.closest('[data-filter]');
    if (filter) { state.talentFilter = filter.dataset.filter; render(); return; }

    const confirmBtn = e.target.closest('[data-confirm]');
    if (confirmBtn) {
      const id = confirmBtn.dataset.confirm;
      todos = todos.filter((t) => t.id !== id);
      state.todoDone.push(id);
      render();
      toast('已确认，AI 同事会记住你的处理偏好');
      return;
    }

    const act = e.target.closest('[data-act]');
    if (act) {
      const a = act.dataset.act;
      if (a === 'closedrawer') return closeDrawer();
      if (a === 'send') return sendChat();
      if (a === 'rule') return toast('内置规则引擎：薪资预算、排期催评、人才库翻库三类离线查询');
      if (a === 'newchat') {
        state.chat = [{ role: 'q', text: '帮我看看这个岗位现在的进展和下一步。' }, { role: 'a', kind: 'table', title: '岗位进展概览', sub: '资深产品设计师 · 5 人在流程中', head: ['候选人', '阶段', '预算核对', '建议'], rows: [['唐晓晓', '二面待排', '在预算区间内', '在预算区间内'], ['沈逸', '一面', '未登记', '未登记期望薪资'], ['江沐', '待谈薪', '未登记', '未登记期望薪资']] }];
        render();
        return;
      }
      if (a === 'import') return toast('Demo 中导入 SKILL.md 只做演示，不会真的读取文件');
      if (a === 'runchat') { go('chat'); return toast('已把技能带入新对话'); }
      render();
      toast('这个操作在 demo 里是示意，未接入后端');
      return;
    }

    const tab = e.target.closest('.tabs button');
    if (tab) {
      [...tab.parentElement.children].forEach((b) => b.classList.toggle('active', b === tab));
      if (!tab.hasAttribute('data-act')) toast('其余标签页在 demo 里共用同一份示例数据');
    }

    const chip = e.target.closest('.chip');
    if (chip && !chip.dataset.filter) {
      [...chip.parentElement.children].forEach((b) => b.classList.toggle('active', b === chip));
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && state.view === 'chat') sendChat();
  });

  document.addEventListener('input', (e) => {
    if (e.target.id === 'talentSearch') {
      const q = e.target.value.trim();
      const grid = $('#talentGrid');
      if (!grid) return;
      [...grid.children].forEach((card) => {
        card.style.display = card.textContent.includes(q) ? '' : 'none';
      });
    }
    if (e.target.id === 'mapSearch') {
      const q = e.target.value.trim();
      document.querySelectorAll('.seat').forEach((s) => {
        if (s.classList.contains('empty')) return;
        s.style.display = !q || s.textContent.includes(q) ? '' : 'none';
      });
    }
  });

  function sendChat() {
    const input = $('#chatInput');
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;
    state.chat = (state.chat || CHAT_DEFAULT.slice()).concat([{ role: 'q', text }]);
    state.chat.push(chatReply(text));
    render();
  }

  /* 看板拖拽 */
  document.addEventListener('dragstart', (e) => {
    const c = e.target.closest('.cand');
    if (!c) return;
    c.classList.add('dragging');
    e.dataTransfer.setData('text/plain', c.dataset.cand);
    e.dataTransfer.effectAllowed = 'move';
  });
  document.addEventListener('dragend', (e) => {
    const c = e.target.closest('.cand');
    if (c) c.classList.remove('dragging');
    document.querySelectorAll('.col').forEach((c2) => c2.classList.remove('drop-over'));
  });
  document.addEventListener('dragover', (e) => {
    const col = e.target.closest('.col');
    if (!col) return;
    e.preventDefault();
    document.querySelectorAll('.col').forEach((c2) => c2.classList.toggle('drop-over', c2 === col));
  });
  document.addEventListener('drop', (e) => {
    const col = e.target.closest('.col');
    if (!col) return;
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain');
    const c = DB.candidates.find((x) => x.id === id);
    if (c && c.stage !== col.dataset.stage) {
      c.stage = col.dataset.stage;
      c.step = c.stage === 'Offer' ? '待发 Offer' : c.stage === '入职' ? '入职交接' : c.step;
      render();
      toast(`已把 ${c.name} 移到「${c.stage}」`);
    }
  });

  render();
})();
