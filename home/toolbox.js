(() => {
  const tools = [
    ['harness', 'Harness', '#cbeee4', '把工具、上下文和执行流程接到 Agent 上。'],
    ['codex', 'Codex', '#e4dcff', '读代码、改实现，也用来跑测试。'],
    ['pi-agent', 'Pi Agent', '#dfefab', '在终端里跑轻量、可扩展的编码 Agent。'],
    ['claude-code', 'Claude Code', '#f9dfd2', '在终端里理解项目并协作改代码。'],
    ['hermes-agent', 'Hermes Agent', '#ffdc8b', '把重复任务整理成可复用的工作流。'],
    ['qwen', 'Qwen 千问', '#edd6fa', '用中文模型做方案推演和内容整理。'],
    ['vscode', 'VS Code', '#cdeee9', '写代码、看差异和调试的编辑器。'],
    ['opencode', 'OpenCode', '#efbdce', '在终端里用不同模型协作写代码。'],
    ['deepseek', 'DeepSeek', '#d4e6ff', '用来拆解复杂问题和检查推理。'],
    ['openbot', 'OpenBot', '#dce9fc', '管理 AI 助手，分配任务并跟进执行。', 'openbot.png'],
    ['doubao', '豆包', '#f9dcea', '中文问答、文字改写和快速查资料。'],
    ['muse', 'Muse', '#eadeff', '拆解任务、推演想法和整理思路。'],
    ['chatbox', 'Chatbox', '#ffecd2', '在一个聊天客户端里切换不同 AI 模型。', 'chatbox.png'],
    ['chatgpt', 'ChatGPT', '#d4f0e1', '讨论产品方案、写初稿和梳理问题。'],
    ['gemini', 'Gemini', '#dce5ff', '结合文本、图片和文件做分析。'],
    ['notebooklm', 'NotebookLM', '#e5e4f6', '围绕导入的资料提问，并回看引用原文。'],
    ['cursor', 'Cursor', '#d8ecec', '用代码库上下文快速做原型、改实现。'],
    ['figma', 'Figma', '#ffe1dc', '画交互原型，和团队协作评审。'],
  ];
  const arena = document.getElementById('toolArena');
  const hint = document.getElementById('toolHint');
  const note = document.getElementById('toolNote');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  function showTool(index) {
    const [, name, , description] = tools[index];
    note.textContent = `${name} · ${description}`;
    hint.setAttribute('aria-expanded', 'true');
  }

  const chips = tools.map(([id, name, color, , iconFile = `${id}.svg`], index) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = index % 3 === 1 ? 'pill alt' : 'pill';
    chip.dataset.tool = id;
    chip.style.setProperty('--icon-bg', color);
    const icon = document.createElement('span');
    icon.className = 'pill-icon';
    const image = document.createElement('img');
    image.src = `/home/tool-icons/${iconFile}`;
    image.alt = '';
    image.draggable = false;
    icon.append(image);
    chip.append(icon, name);
    chip.addEventListener('click', () => showTool(index));
    return chip;
  });
  arena.append(...chips);

  const dragHint = '按住任意标签，把它拖到别处。松手后它会落下。';
  const clickHint = '点任意标签，看看它用来做什么。';
  hint.addEventListener('click', () => {
    const instructions = arena.classList.contains('physics') ? dragHint : clickHint;
    const expanded = note.textContent !== instructions;
    note.textContent = expanded ? instructions : '';
    hint.setAttribute('aria-expanded', String(expanded));
  });

  if (!window.Matter || !('IntersectionObserver' in window)) return;

  const { Bodies, Body, Composite, Constraint, Engine, Events, Runner, Sleeping } = window.Matter;
  const engine = Engine.create({ enableSleeping: true });
  engine.gravity.y = 1.45;
  const runner = Runner.create();
  let width = 0;
  let height = 0;
  let sides = [];
  let pieces = [];
  let pointer = null;
  let visible = false;
  let running = false;
  let hasEntered = false;

  function render() {
    pieces.forEach(({ chip, body, w, h }) => {
      const { x, y } = body.position;
      chip.style.transform = `translate(${x - w / 2}px, ${y - h / 2}px) rotate(${body.angle}rad)`;
    });
  }

  function updateRunner() {
    const shouldRun = visible && pieces.some(({ body }) => !body.isSleeping);
    if (running === shouldRun) return;
    running = shouldRun;
    if (running) Runner.run(runner, engine);
    else Runner.stop(runner);
  }

  function layout() {
    if (!arena.classList.contains('physics')) return;
    const oldWidth = width;
    const oldHeight = height;
    width = arena.clientWidth;
    height = arena.clientHeight;
    if (width === oldWidth && height === oldHeight && pieces.length) return;

    sides.forEach(side => Composite.remove(engine.world, side));
    const wall = { isStatic: true, restitution: .24 };
    sides = [
      Bodies.rectangle(width / 2, height + 22, width + 80, 60, wall),
      Bodies.rectangle(-24, height / 2, 48, height * 4, wall),
      Bodies.rectangle(width + 24, height / 2, 48, height * 4, wall),
    ];
    Composite.add(engine.world, sides);

    if (pieces.length) {
      pieces.forEach(piece => {
        const w = piece.chip.offsetWidth;
        const h = piece.chip.offsetHeight;
        const x = Math.max(w / 2, Math.min(width - w / 2, piece.body.position.x * width / oldWidth));
        const y = Math.min(height - h / 2 - 8, piece.body.position.y * height / oldHeight);
        Body.scale(piece.body, w / piece.w, h / piece.h);
        Body.setPosition(piece.body, { x, y });
        Sleeping.set(piece.body, false);
        Object.assign(piece, { w, h });
      });
    } else {
      const lanes = [.13, .43, .25, .68, .54, .86, .31, .77, .51];
      pieces = chips.map((chip, index) => {
        const w = chip.offsetWidth;
        const h = chip.offsetHeight;
        const x = w / 2 + (width - w) * lanes[index % lanes.length];
        const y = -h / 2 - 20 - index * 42;
        const body = Bodies.rectangle(x, y, w, h, {
          chamfer: { radius: h * .46 },
          angle: (index % 3 - 1) * .16,
          restitution: .38,
          friction: .45,
          frictionAir: .023,
        });
        return { chip, body, w, h };
      });
      Composite.add(engine.world, pieces.map(({ body }) => body));
    }
    render();
    arena.classList.add('is-active');
    updateRunner();
  }

  function endDrag(event) {
    if (!pointer || (event && event.pointerId !== pointer.id)) return;
    if (pointer.constraint) Composite.remove(engine.world, pointer.constraint);
    pointer.piece.chip.classList.remove('is-dragged');
    pointer = null;
  }

  arena.addEventListener('pointerdown', event => {
    if (event.button !== 0 || pointer) return;
    const piece = pieces.find(({ chip }) => chip === event.target.closest('.pill'));
    if (!piece) return;
    pointer = { id: event.pointerId, piece, x: event.clientX, y: event.clientY, constraint: null };
    piece.chip.setPointerCapture(event.pointerId);
  });

  arena.addEventListener('pointermove', event => {
    if (!pointer || event.pointerId !== pointer.id) return;
    if (!pointer.constraint && Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) < 6) return;
    const rect = arena.getBoundingClientRect();
    const point = {
      x: Math.min(width - 8, Math.max(8, event.clientX - rect.left)),
      y: Math.min(height - 8, Math.max(8, event.clientY - rect.top)),
    };
    if (!pointer.constraint) {
      const { body, chip } = pointer.piece;
      pointer.constraint = Constraint.create({ pointA: point, bodyB: body, length: 0, stiffness: .19, damping: .1 });
      Composite.add(engine.world, pointer.constraint);
      chip.classList.add('is-dragged');
      showTool(chips.indexOf(chip));
      Sleeping.set(body, false);
      updateRunner();
    } else {
      pointer.constraint.pointA = point;
    }
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => arena.addEventListener(type, endDrag));
  Events.on(engine, 'afterUpdate', () => {
    render();
    if (!pointer) updateRunner();
  });

  function syncMotion() {
    if (reduce.matches) {
      endDrag();
      Composite.clear(engine.world, false);
      Engine.clear(engine);
      sides = [];
      pieces = [];
      chips.forEach(chip => chip.style.removeProperty('transform'));
      arena.classList.remove('physics', 'is-active');
      updateRunner();
    } else if (hasEntered) {
      arena.classList.add('physics');
      layout();
      updateRunner();
    }
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (entry.intersectionRatio >= .35) hasEntered = true;
    syncMotion();
    updateRunner();
  }, { threshold: [0, .35] });
  observer.observe(arena);
  // Size the arena before observing it, so the drop starts when there is room to see it.
  if (!reduce.matches) arena.classList.add('physics');
  if ('ResizeObserver' in window) new ResizeObserver(() => { if (pieces.length) layout(); }).observe(arena);
  reduce.addEventListener('change', syncMotion);
})();
