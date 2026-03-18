// 主题配置
const themes = {
  bright: {
    name: '明亮模式',
    colors: ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe', '#43e97b', '#38f9d7', '#fa709a', '#fee140'],
    bg: '#f5f5f5',
    text: '#333'
  },
  dark: {
    name: '暗黑模式',
    colors: ['#2d3748', '#4a5568', '#718096', '#1a202c', '#171923', '#0d1117', '#161b22', '#21262d', '#30363d', '#484f58'],
    bg: '#1a1a2e',
    text: '#e0e0e0'
  },
  macaron: {
    name: '马卡龙',
    colors: ['#ffecd2', '#fcb69f', '#a1c4fd', '#c2e9fb', '#fbc2eb', '#a6c1ee', '#fad0c4', '#ffd1ff', '#ff9a9e', '#fecfef'],
    bg: '#fff5f5',
    text: '#444'
  },
  ocean: {
    name: '海洋',
    colors: ['#2193b0', '#6dd5ed', '#00c6ff', '#0072ff', '#30cfd0', '#330867', '#30cfd0', '#a8edea', '#fed6e3', '#d299c2'],
    bg: '#e0f7fa',
    text: '#006064'
  }
};

// 状态
let state = {
  title: '今晚吃什么',
  options: [
    { name: '火锅', weight: 1 },
    { name: '烧烤', weight: 1 },
    { name: '日料', weight: 1 },
    { name: '川菜', weight: 1 }
  ],
  theme: 'bright',
  isSpinning: false
};

// DOM 元素
const wheelTitleInput = document.getElementById('wheelTitle');
const optionsList = document.getElementById('optionsList');
const addOptionBtn = document.getElementById('addOptionBtn');
const themeBtns = document.querySelectorAll('.theme-btn');
const exportBtn = document.getElementById('exportBtn');
const wheelCanvas = document.getElementById('wheelCanvas');
const previewSpinBtn = document.getElementById('previewSpinBtn');
const previewResult = document.getElementById('previewResult');
const ctx = wheelCanvas.getContext('2d');

// 初始化
function init() {
  renderOptions();
  drawWheel();
  bindEvents();
}

// 绑定事件
function bindEvents() {
  wheelTitleInput.addEventListener('input', (e) => {
    state.title = e.target.value;
  });

  addOptionBtn.addEventListener('click', addOption);
  exportBtn.addEventListener('click', exportToHtml);
  previewSpinBtn.addEventListener('click', spinWheel);

  themeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      themeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.theme = btn.dataset.theme;
      drawWheel();
    });
  });
}

// 渲染选项列表
function renderOptions() {
  optionsList.innerHTML = '';

  state.options.forEach((option, index) => {
    const item = document.createElement('div');
    item.className = 'option-item';
    item.innerHTML = `
      <input type="text" value="${option.name}" placeholder="选项名称" data-index="${index}" data-field="name">
      <input type="number" value="${option.weight}" min="1" max="100" data-index="${index}" data-field="weight">
      <button class="delete-btn" data-index="${index}">&times;</button>
    `;
    optionsList.appendChild(item);
  });

  // 绑定选项输入事件
  optionsList.querySelectorAll('input').forEach(input => {
    input.addEventListener('input', handleOptionChange);
  });

  // 绑定删除按钮事件
  optionsList.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', deleteOption);
  });

  updateAddButton();
}

// 处理选项变化
function handleOptionChange(e) {
  const index = parseInt(e.target.dataset.index);
  const field = e.target.dataset.field;
  state.options[index][field] = field === 'weight' ? parseInt(e.target.value) || 1 : e.target.value;
  drawWheel();
}

// 添加选项
function addOption() {
  if (state.options.length >= 10) return;
  state.options.push({ name: `选项${state.options.length + 1}`, weight: 1 });
  renderOptions();
  drawWheel();
}

// 删除选项
function deleteOption(e) {
  if (state.options.length <= 2) return;
  const index = parseInt(e.target.dataset.index);
  state.options.splice(index, 1);
  renderOptions();
  drawWheel();
}

// 更新添加按钮状态
function updateAddButton() {
  addOptionBtn.disabled = state.options.length >= 10;
  addOptionBtn.textContent = state.options.length >= 10 ? '已达上限' : '+ 添加选项';
}

// 绘制转盘
function drawWheel() {
  const theme = themes[state.theme];
  const totalWeight = state.options.reduce((sum, opt) => sum + opt.weight, 0);
  const centerX = wheelCanvas.width / 2;
  const centerY = wheelCanvas.height / 2;
  const radius = Math.min(centerX, centerY) - 10;

  ctx.clearRect(0, 0, wheelCanvas.width, wheelCanvas.height);

  let startAngle = -Math.PI / 2;

  state.options.forEach((option, index) => {
    const sliceAngle = (option.weight / totalWeight) * 2 * Math.PI;
    const endAngle = startAngle + sliceAngle;

    // 绘制扇形
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius, startAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle = theme.colors[index % theme.colors.length];
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 绘制文字
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(startAngle + sliceAngle / 2);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px -apple-system, sans-serif';
    ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.shadowBlur = 3;
    ctx.fillText(option.name, radius - 20, 6);
    ctx.restore();

    startAngle = endAngle;
  });

  // 绘制中心圆
  ctx.beginPath();
  ctx.arc(centerX, centerY, 30, 0, 2 * Math.PI);
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.strokeStyle = '#ddd';
  ctx.lineWidth = 2;
  ctx.stroke();
}

// 旋转转盘
function spinWheel() {
  if (state.isSpinning) return;
  state.isSpinning = true;
  previewSpinBtn.disabled = true;
  exportBtn.disabled = true;
  previewResult.classList.add('hidden');

  const totalWeight = state.options.reduce((sum, opt) => sum + opt.weight, 0);

  // 随机选择目标扇区（根据权重）
  let random = Math.random() * totalWeight;
  let targetIndex = 0;
  let accumulatedWeight = 0;
  for (let i = 0; i < state.options.length; i++) {
    accumulatedWeight += state.options[i].weight;
    if (random < accumulatedWeight) {
      targetIndex = i;
      break;
    }
  }

  // 计算目标扇区的角度范围（从 -Math.PI/2 开始，即12点方向）
  let targetStartAngle = -Math.PI / 2;
  for (let i = 0; i < targetIndex; i++) {
    targetStartAngle += (state.options[i].weight / totalWeight) * 2 * Math.PI;
  }
  const targetSliceAngle = (state.options[targetIndex].weight / totalWeight) * 2 * Math.PI;

  // 在目标扇区内随机一个角度（扇区中心）
  const randomAngleInSlice = targetStartAngle + targetSliceAngle / 2;

  // 计算旋转角度：要让指针（-Math.PI/2）指向 randomAngleInSlice
  // 旋转后角度关系：randomAngleInSlice + rotation = -Math.PI/2
  // 所以 rotation = -Math.PI/2 - randomAngleInSlice
  const spins = 5;
  const targetAngle = -Math.PI / 2 - randomAngleInSlice;

  const duration = 4000; // 4秒
  const startTime = Date.now();

  function animate() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // 缓动函数：由快到慢
    const easeOut = 1 - Math.pow(1 - progress, 3);

    const currentRotation = (spins * 2 * Math.PI + targetAngle) * easeOut;

    ctx.save();
    ctx.translate(wheelCanvas.width / 2, wheelCanvas.height / 2);
    ctx.rotate(currentRotation);
    ctx.translate(-wheelCanvas.width / 2, -wheelCanvas.height / 2);

    // 重新绘制（需要保存旋转前的状态）
    const theme = themes[state.theme];
    const totalWeight = state.options.reduce((sum, opt) => sum + opt.weight, 0);
    const centerX = wheelCanvas.width / 2;
    const centerY = wheelCanvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    ctx.clearRect(0, 0, wheelCanvas.width, wheelCanvas.height);

    let startAngle = -Math.PI / 2;

    state.options.forEach((option, index) => {
      const sliceAngle = (option.weight / totalWeight) * 2 * Math.PI;
      const endAngle = startAngle + sliceAngle;

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = theme.colors[index % theme.colors.length];
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 绘制文字
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(startAngle + sliceAngle / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 16px -apple-system, sans-serif';
      ctx.shadowColor = 'rgba(0,0,0,0.3)';
      ctx.shadowBlur = 3;
      ctx.fillText(option.name, radius - 20, 6);
      ctx.restore();

      startAngle = endAngle;
    });

    ctx.beginPath();
    ctx.arc(centerX, centerY, 30, 0, 2 * Math.PI);
    ctx.fillStyle = '#fff';
    ctx.fill();

    ctx.restore();

    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      state.isSpinning = false;
      previewSpinBtn.disabled = false;
      exportBtn.disabled = false;

      // 显示结果
      previewResult.innerHTML = `
        <h3>🎉 ${state.options[targetIndex].name}</h3>
        <p>恭喜获得这个结果！</p>
      `;
      previewResult.classList.remove('hidden');
    }
  }

  animate();
}

// 导出为 HTML
function exportToHtml() {
  const config = {
    title: state.title,
    options: state.options,
    theme: state.theme
  };

  const html = generatePlayerHtml(config);

  // 触发下载
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${state.title || 'wheel'}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// 生成玩家 HTML
function generatePlayerHtml(config) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${config.title}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: ${themes[config.theme].bg};
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 20px;
      color: ${themes[config.theme].text};
    }
    h1 { font-size: 28px; margin-bottom: 20px; text-align: center; }
    .wheel-container { position: relative; margin-bottom: 20px; }
    canvas { border-radius: 50%; box-shadow: 0 10px 40px rgba(0,0,0,0.15); }
    .wheel-pointer {
      position: absolute; top: -10px; left: 50%; transform: translateX(-50%);
      width: 0; height: 0;
      border-left: 15px solid transparent; border-right: 15px solid transparent;
      border-top: 30px solid #333; z-index: 10;
    }
    .btn-group { display: flex; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; justify-content: center; }
    .btn {
      padding: 12px 24px; border: none; border-radius: 6px; font-size: 14px;
      font-weight: 600; cursor: pointer; transition: all 0.2s;
    }
    .btn-primary { background: #667eea; color: white; }
    .btn-primary:hover { background: #5a6fd6; }
    .btn-secondary { background: #e8e8e8; color: #333; }
    .btn-secondary:hover { background: #dcdcdc; }
    .btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .result-display {
      padding: 20px; background: white; border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1); text-align: center; margin-bottom: 20px;
    }
    .result-display h3 { color: #667eea; font-size: 24px; }
    .history {
      width: 100%; max-width: 400px; background: white; border-radius: 12px;
      padding: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.08);
    }
    .history h3 { font-size: 16px; margin-bottom: 12px; color: #666; }
    .history-list { list-style: none; }
    .history-item {
      padding: 10px; border-bottom: 1px solid #eee;
      display: flex; justify-content: space-between; align-items: center;
    }
    .history-item:last-child { border-bottom: none; }
    .history-item .name { font-weight: 600; }
    .history-item .time { font-size: 12px; color: #999; }
    .empty { text-align: center; color: #999; padding: 20px; }
    .hidden { display: none; }
    .mode-toggle { position: fixed; top: 20px; right: 20px; }
    .edit-panel {
      width: 100%; max-width: 500px; background: white; border-radius: 12px;
      padding: 24px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); margin-bottom: 20px;
    }
    .edit-panel h2 { margin-bottom: 20px; }
    .form-group { margin-bottom: 16px; }
    .form-group label { display: block; font-weight: 600; margin-bottom: 8px; }
    .form-group input { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 6px; }
    .options-list { display: flex; flex-direction: column; gap: 10px; margin-bottom: 12px; }
    .option-item { display: flex; gap: 8px; align-items: center; }
    .option-item input[type="text"] { flex: 1; }
    .option-item input[type="number"] { width: 80px; }
    .option-item button { width: 28px; height: 28px; border: none; background: #ff4757; color: white; border-radius: 4px; cursor: pointer; }
    .theme-selector { display: flex; gap: 12px; }
    .theme-btn { width: 40px; height: 40px; border: 3px solid transparent; border-radius: 50%; cursor: pointer; }
    .theme-btn.active { border-color: #333; }
    @media (max-width: 500px) { .btn-group { flex-direction: column; } .btn { width: 100%; } }
  </style>
</head>
<body>
  <button class="btn btn-secondary mode-toggle" id="modeBtn">编辑</button>

  <div id="playMode">
    <h1>${config.title}</h1>
    <div class="wheel-container">
      <canvas id="wheelCanvas" width="350" height="350"></canvas>
      <div class="wheel-pointer"></div>
    </div>
    <div class="btn-group">
      <button class="btn btn-primary" id="spinBtn">开始</button>
      <button class="btn btn-secondary" id="saveBtn">保存为新文件</button>
    </div>
    <div id="result" class="result-display hidden"></div>
    <div class="history">
      <h3>历史记录</h3>
      <ul class="history-list" id="historyList">
        <li class="empty">暂无记录</li>
      </ul>
    </div>
  </div>

  <div id="editMode" class="hidden">
    <div class="edit-panel">
      <h2>编辑转盘</h2>
      <div class="form-group">
        <label>转盘标题</label>
        <input type="text" id="wheelTitle" value="${config.title}">
      </div>
      <div class="form-group">
        <label>选项列表</label>
        <div class="options-list" id="optionsList"></div>
        <button class="btn btn-secondary" id="addOptionBtn">+ 添加选项</button>
      </div>
      <div class="form-group">
        <label>主题</label>
        <div class="theme-selector" id="themeSelector"></div>
      </div>
      <div class="btn-group">
        <button class="btn btn-primary" id="applyBtn">应用</button>
        <button class="btn btn-secondary" id="cancelBtn">取消</button>
      </div>
    </div>
  </div>

  <script>
    const themes = ${JSON.stringify(themes)};
    const config = ${JSON.stringify(config)};
    const history = [];

    const canvas = document.getElementById('wheelCanvas');
    const ctx = canvas.getContext('2d');
    let isSpinning = false;

    // 渲染选项列表（编辑模式）
    function renderOptions() {
      const list = document.getElementById('optionsList');
      list.innerHTML = '';
      config.options.forEach((opt, i) => {
        const item = document.createElement('div');
        item.className = 'option-item';
        item.innerHTML = '<input type="text" value="' + opt.name + '" data-index="' + i + '"><input type="number" value="' + opt.weight + '" min="1" data-index="' + i + '"><button data-index="' + i + '">&times;</button>';
        list.appendChild(item);
      });
      list.querySelectorAll('input').forEach(inp => {
        inp.addEventListener('input', e => {
          const idx = parseInt(e.target.dataset.index);
          if (e.target.type === 'number') config.options[idx].weight = parseInt(e.target.value) || 1;
          else config.options[idx].name = e.target.value;
        });
      });
      list.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', e => {
          if (config.options.length <= 2) return;
          config.options.splice(parseInt(e.target.dataset.index), 1);
          renderOptions();
        });
      });
    }

    // 渲染主题选择器（编辑模式）
    function renderThemes() {
      const container = document.getElementById('themeSelector');
      container.innerHTML = '';
      Object.keys(themes).forEach(key => {
        const btn = document.createElement('button');
        btn.className = 'theme-btn' + (key === config.theme ? ' active' : '');
        btn.style.background = themes[key].colors[0];
        btn.onclick = () => {
          document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          config.theme = key;
        };
        container.appendChild(btn);
      });
    }

    function drawWheel() {
      const theme = themes[config.theme];
      const totalWeight = config.options.reduce((s, o) => s + o.weight, 0);
      const cx = canvas.width / 2, cy = canvas.height / 2, r = Math.min(cx, cy) - 10;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let angle = -Math.PI / 2;
      config.options.forEach((opt, i) => {
        const slice = (opt.weight / totalWeight) * 2 * Math.PI;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r, angle, angle + slice);
        ctx.fillStyle = theme.colors[i % theme.colors.length];
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle + slice / 2);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px sans-serif';
        ctx.shadowColor = 'rgba(0,0,0,0.3)';
        ctx.shadowBlur = 3;
        ctx.fillText(opt.name, r - 15, 5);
        ctx.restore();
        angle += slice;
      });
      ctx.beginPath();
      ctx.arc(cx, cy, 25, 0, 2 * Math.PI);
      ctx.fillStyle = '#fff';
      ctx.fill();
    }

    function spin() {
      if (isSpinning) return;
      isSpinning = true;
      document.getElementById('spinBtn').disabled = true;
      document.getElementById('saveBtn').disabled = true;
      document.getElementById('result').classList.add('hidden');

      const totalWeight = config.options.reduce((s, o) => s + o.weight, 0);

      // 随机选择目标扇区（根据权重）
      let random = Math.random() * totalWeight;
      let targetIndex = 0;
      let accumulatedWeight = 0;
      for (let i = 0; i < config.options.length; i++) {
        accumulatedWeight += config.options[i].weight;
        if (random < accumulatedWeight) {
          targetIndex = i;
          break;
        }
      }

      // 计算目标扇区的角度范围（从 -Math.PI/2 开始）
      let targetStartAngle = -Math.PI / 2;
      for (let i = 0; i < targetIndex; i++) {
        targetStartAngle += (config.options[i].weight / totalWeight) * 2 * Math.PI;
      }
      const targetSliceAngle = (config.options[targetIndex].weight / totalWeight) * 2 * Math.PI;

      // 在目标扇区内随机一个角度（扇区中心）
      const randomAngleInSlice = targetStartAngle + targetSliceAngle / 2;

      // 计算旋转角度
      const spins = 5;
      const targetAngle = -Math.PI / 2 - randomAngleInSlice;

      const duration = 4000, start = Date.now();
      function animate() {
        const p = Math.min((Date.now() - start) / duration, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        const rotation = (spins * 2 * Math.PI + targetAngle) * ease;
        ctx.save();
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(rotation);
        ctx.translate(-canvas.width / 2, -canvas.height / 2);
        const theme = themes[config.theme], total = config.options.reduce((s, o) => s + o.weight, 0);
        const cx = canvas.width / 2, cy = canvas.height / 2, r = Math.min(cx, cy) - 10;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let a = -Math.PI / 2;
        config.options.forEach((opt, i) => {
          const slice = (opt.weight / total) * 2 * Math.PI;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a, a + slice);
          ctx.fillStyle = theme.colors[i % theme.colors.length]; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
          // 绘制文字
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(a + slice / 2);
          ctx.textAlign = 'right';
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 14px sans-serif';
          ctx.shadowColor = 'rgba(0,0,0,0.3)';
          ctx.shadowBlur = 3;
          ctx.fillText(opt.name, r - 15, 5);
          ctx.restore();
          a += slice;
        });
        ctx.beginPath(); ctx.arc(cx, cy, 25, 0, 2 * Math.PI); ctx.fillStyle = '#fff'; ctx.fill();
        ctx.restore();
        if (p < 1) requestAnimationFrame(animate);
        else {
          isSpinning = false;
          document.getElementById('spinBtn').disabled = false;
          document.getElementById('saveBtn').disabled = false;
          const result = config.options[targetIndex];
          document.getElementById('result').innerHTML = '<h3>🎉 ' + result.name + '</h3>';
          document.getElementById('result').classList.remove('hidden');
          history.unshift({ name: result.name, time: new Date().toLocaleTimeString() });
          renderHistory();
        }
      }
      animate();
    }

    function renderHistory() {
      const list = document.getElementById('historyList');
      if (history.length === 0) { list.innerHTML = '<li class="empty">暂无记录</li>'; return; }
      list.innerHTML = history.map(h => '<li class="history-item"><span class="name">' + h.name + '</span><span class="time">' + h.time + '</span></li>').join('');
    }

    function saveAs() {
      const html = document.documentElement.outerHTML.replace(/const config = \\{[^}]+\\};/, 'const config = ' + JSON.stringify(config)).replace('const history = [];', 'const history = [];');
      const blob = new Blob([html], { type: 'text/html' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = (config.title || 'wheel') + '.html'; a.click();
    }

    // 模式切换
    document.getElementById('modeBtn').onclick = () => {
      const play = document.getElementById('playMode'), edit = document.getElementById('editMode');
      if (play.classList.contains('hidden')) { play.classList.remove('hidden'); edit.classList.add('hidden'); document.getElementById('modeBtn').textContent = '编辑'; }
      else { play.classList.add('hidden'); edit.classList.remove('hidden'); document.getElementById('modeBtn').textContent = '返回'; renderOptions(); renderThemes(); }
    };

    document.getElementById('spinBtn').onclick = spin;
    document.getElementById('saveBtn').onclick = saveAs;
    document.getElementById('addOptionBtn').onclick = () => { if (config.options.length < 10) { config.options.push({ name: '选项' + (config.options.length + 1), weight: 1 }); renderOptions(); } };
    document.getElementById('applyBtn').onclick = () => {
      history.length = 0; renderHistory(); drawWheel();
      document.getElementById('playMode').classList.remove('hidden');
      document.getElementById('editMode').classList.add('hidden');
      document.getElementById('modeBtn').textContent = '编辑';
    };
    document.getElementById('cancelBtn').onclick = () => {
      document.getElementById('playMode').classList.remove('hidden');
      document.getElementById('editMode').classList.add('hidden');
      document.getElementById('modeBtn').textContent = '编辑';
    };

    drawWheel();
  </script>
</body>
</html>`;
}

// 启动
init();
