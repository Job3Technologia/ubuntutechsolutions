document.addEventListener('DOMContentLoaded', function() {
  initNavigation();
  initCharts();
  initGantt();
  initInteractions();
});

function initNavigation() {
  document.querySelectorAll('[data-screen]').forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const target = this.getAttribute('data-screen');
      showScreen(target);
    });
  });

  document.querySelectorAll('.sidebar-link[data-screen]').forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const target = this.getAttribute('data-screen');
      showScreen(target);
      
      document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
      this.classList.add('active');
    });
  });
}

function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const target = document.getElementById(screenId);
  if (target) {
    target.classList.add('active');
    window.scrollTo(0, 0);
  }
}

function initCharts() {
  renderProgressBars();
  renderDonutCharts();
  renderBarCharts();
  renderRiskMatrix();
  renderGanttChart();
}

function renderProgressBars() {
  document.querySelectorAll('.progress-bar-fill[data-value]').forEach(el => {
    const value = parseFloat(el.getAttribute('data-value'));
    el.style.width = value + '%';
  });
  
  document.querySelectorAll('.progress-cell-fill[data-value]').forEach(el => {
    const value = parseFloat(el.getAttribute('data-value'));
    el.style.width = value + '%';
  });
}

function renderDonutCharts() {
  document.querySelectorAll('svg[data-donut]').forEach(svg => {
    const segments = JSON.parse(svg.getAttribute('data-donut'));
    const size = 160;
    const strokeWidth = 22;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    let total = segments.reduce((sum, s) => sum + s.value, 0);
    let offset = 0;

    svg.setAttribute('width', size);
    svg.setAttribute('height', size);
    svg.setAttribute('viewBox', `0 0 ${size} ${size}`);

    segments.forEach(seg => {
      const percent = seg.value / total;
      const length = circumference * percent;
      
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', size / 2);
      circle.setAttribute('cy', size / 2);
      circle.setAttribute('r', radius);
      circle.setAttribute('fill', 'none');
      circle.setAttribute('stroke', seg.color);
      circle.setAttribute('stroke-width', strokeWidth);
      circle.setAttribute('stroke-dasharray', `${length} ${circumference - length}`);
      circle.setAttribute('stroke-dashoffset', -offset);
      circle.setAttribute('stroke-linecap', 'butt');
      circle.style.transform = 'rotate(-90deg)';
      circle.style.transformOrigin = 'center';
      
      svg.appendChild(circle);
      offset += length;
    });
  });
}

function renderBarCharts() {
  document.querySelectorAll('.bar[data-height]').forEach(bar => {
    const height = bar.getAttribute('data-height');
    bar.style.height = height + 'px';
  });
}

function renderRiskMatrix() {
  const colors = [
    ['#d1fae5', '#bbf7d0', '#86efac', '#4ade80', '#22c55e'],
    ['#fef9c3', '#fef08a', '#fde047', '#facc15', '#eab308'],
    ['#ffedd5', '#fed7aa', '#fdba74', '#fb923c', '#f97316'],
    ['#fee2e2', '#fecaca', '#fca5a5', '#f87171', '#ef4444'],
    ['#fee2e2', '#fecaca', '#fca5a5', '#f87171', '#dc2626']
  ];

  const cells = [
    {row: 0, col: 0, count: 1}, {row: 0, col: 1, count: 2}, {row: 0, col: 2, count: 0}, {row: 0, col: 3, count: 0}, {row: 0, col: 4, count: 0},
    {row: 1, col: 0, count: 1}, {row: 1, col: 1, count: 3}, {row: 1, col: 2, count: 2}, {row: 1, col: 3, count: 1}, {row: 1, col: 4, count: 0},
    {row: 2, col: 0, count: 0}, {row: 2, col: 1, count: 2}, {row: 2, col: 2, count: 4}, {row: 2, col: 3, count: 2}, {row: 2, col: 4, count: 1},
    {row: 3, col: 0, count: 0}, {row: 3, col: 1, count: 1}, {row: 3, col: 2, count: 2}, {row: 3, col: 3, count: 3}, {row: 3, col: 4, count: 2},
    {row: 4, col: 0, count: 0}, {row: 4, col: 1, count: 0}, {row: 4, col: 2, count: 1}, {row: 4, col: 3, count: 1}, {row: 4, col: 4, count: 2}
  ];

  const matrix = document.getElementById('riskMatrix');
  if (!matrix) return;

  const labels = ['1', '2', '3', '4', '5'];
  
  const corner = document.createElement('div');
  corner.className = 'matrix-corner';
  corner.innerHTML = '<div style="transform:rotate(-45deg);font-size:0.65rem;">Impact →<br>↓ Prob.</div>';
  matrix.appendChild(corner);

  labels.forEach(l => {
    const col = document.createElement('div');
    col.className = 'matrix-col-header';
    col.textContent = l;
    matrix.appendChild(col);
  });

  const rowLabels = ['5', '4', '3', '2', '1'];
  cells.forEach((cell, idx) => {
    if (idx % 5 === 0) {
      const rowHeader = document.createElement('div');
      rowHeader.className = 'matrix-row-header';
      rowHeader.textContent = rowLabels[Math.floor(idx / 5)];
      matrix.appendChild(rowHeader);
    }

    const cellEl = document.createElement('div');
    cellEl.className = 'matrix-cell';
    cellEl.style.backgroundColor = colors[4 - cell.row][cell.col];
    cellEl.title = `Probability: ${cell.row + 1}, Impact: ${cell.col + 1}`;
    
    if (cell.count > 0) {
      cellEl.innerHTML = `<span class="matrix-cell-label">${cell.count}</span>`;
    }
    
    matrix.appendChild(cellEl);
  });

  const blank = document.createElement('div');
  blank.style.gridColumn = '1 / -1';
  matrix.appendChild(blank);
}

function renderGanttChart() {
  const ganttContainer = document.getElementById('ganttContainer');
  if (!ganttContainer) return;

  const months = ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
  const todayCol = 7;

  const tasks = [
    {name: 'Initiation & Planning', isPhase: true},
    {name: '  Feasibility Study', start: 0, duration: 2, progress: 100, color: 'green'},
    {name: '  Tender Documentation', start: 1, duration: 2, progress: 100, color: 'green'},
    {name: 'Tender Process', isPhase: true},
    {name: '  Advertise Tender', start: 3, duration: 1, progress: 100, color: 'green'},
    {name: '  Evaluation & Award', start: 4, duration: 2, progress: 75, color: 'blue'},
    {name: 'Design Phase', isPhase: true},
    {name: '  Detailed Design', start: 5, duration: 3, progress: 45, color: 'blue', milestone: {name: 'Design Review', col: 7}},
    {name: '  Environmental Approval', start: 6, duration: 2, progress: 30, color: 'amber'},
    {name: 'Construction', isPhase: true},
    {name: '  Site Preparation', start: 8, duration: 2, progress: 0, color: 'grey'},
    {name: '  Civil Works', start: 9, duration: 5, progress: 0, color: 'blue'},
    {name: '  Electrical Install', start: 11, duration: 3, progress: 0, color: 'gold', delayed: true},
    {name: 'Project Closeout', isPhase: true},
    {name: '  Testing & Commissioning', start: 13, duration: 2, progress: 0, color: 'grey', milestone: {name: 'Handover', col: 14}},
    {name: '  Final Documentation', start: 14, duration: 1, progress: 0, color: 'grey'}
  ];

  const ganttHeader = document.createElement('div');
  ganttHeader.className = 'gantt-header';
  
  const headerFirst = document.createElement('div');
  headerFirst.className = 'gantt-header-cell';
  headerFirst.textContent = 'Tasks / Phases';
  ganttHeader.appendChild(headerFirst);
  
  months.forEach(m => {
    const cell = document.createElement('div');
    cell.className = 'gantt-header-cell';
    cell.textContent = m;
    ganttHeader.appendChild(cell);
  });
  ganttContainer.appendChild(ganttHeader);

  tasks.forEach(task => {
    const row = document.createElement('div');
    row.className = 'gantt-body-row' + (task.isPhase ? ' phase' : '');

    const cell = document.createElement('div');
    cell.className = 'gantt-task-cell' + (task.isPhase ? ' phase' : '');
    cell.textContent = task.name;
    row.appendChild(cell);

    for (let i = 0; i < 12; i++) {
      const grid = document.createElement('div');
      grid.className = 'gantt-grid-cell';
      row.appendChild(grid);
    }

    const rowWrap = document.createElement('div');
    rowWrap.style.position = 'relative';
    rowWrap.style.width = '100%';
    rowWrap.style.gridColumn = '1 / -1';
    rowWrap.style.gridRow = '1';
    rowWrap.style.height = '100%';
    rowWrap.style.pointerEvents = 'none';
    
    if (!task.isPhase && task.start !== undefined) {
      const colWidth = 100 / 12;
      const bar = document.createElement('div');
      bar.className = 'gantt-bar ' + (task.delayed ? 'red' : task.color);
      bar.style.left = `calc(220px + (${task.start} * (100% - 220px) / 12) + 4px)`;
      bar.style.width = `calc(${task.duration} * (100% - 220px) / 12 - 8px)`;
      bar.textContent = task.progress + '%';
      bar.title = `${task.name.trim()} - ${task.progress}% complete`;
      rowWrap.appendChild(bar);

      if (task.milestone) {
        const ms = document.createElement('div');
        ms.className = 'gantt-milestone';
        ms.style.left = `calc(220px + (${task.milestone.col} * (100% - 220px) / 12) + (100% - 220px) / 24 - 10px)`;
        ms.title = task.milestone.name;
        rowWrap.appendChild(ms);
      }
    }

    const today = document.createElement('div');
    today.className = 'gantt-today-line';
    today.style.left = `calc(220px + (${todayCol} * (100% - 220px) / 12) + (100% - 220px) / 24)`;
    if (!task.isPhase) {
      rowWrap.appendChild(today);
    }
    
    row.appendChild(rowWrap);
    ganttContainer.appendChild(row);
  });
}

function initGantt() {}

function initInteractions() {
  const sidebarToggle = document.getElementById('sidebarToggle');
  const sidebar = document.querySelector('.sidebar');
  if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener('click', function() {
      sidebar.classList.toggle('open');
    });
  }

  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.querySelector('.nav-links');
  if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener('click', function() {
      navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
    });
  }

  document.querySelectorAll('.report-card, .feature-card, .benefit-tile, .contract-summary-card').forEach(el => {
    el.addEventListener('mouseenter', function() {
      this.style.transform = 'translateY(-4px)';
    });
    el.addEventListener('mouseleave', function() {
      this.style.transform = '';
    });
  });

  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
      e.preventDefault();
      showScreen('executive-dashboard');
      document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
      const overviewLink = document.querySelector('.sidebar-link[data-screen="executive-dashboard"]');
      if (overviewLink) overviewLink.classList.add('active');
    });
  }
}
