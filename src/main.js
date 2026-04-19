import './styles.css';
import { createEvaluationApi } from './api/evaluation';
import { CourseJoinTrend } from './components/CourseJoinTrend';
import { StudentJoinHeatmap } from './components/StudentJoinHeatmap';
import { RadarProfileChart } from './components/RadarProfileChart';
import { WordCloudPanel } from './components/WordCloudPanel';
import { VerticalKwaTreeChart } from './components/VerticalKwaTreeChart';
import { KnowledgeUnitTreeChart } from './components/KnowledgeUnitTreeChart';
import { CourseReportLayout, StudentReportLayout } from './components/ReportLayouts';
import {
  avg,
  averageOfMap,
  buildWeekLabel,
  extractTextItems,
  formatDecimal,
  getNonEmptyWeekCount,
  getOrderedWeekEntries,
  getTrendText,
  latestNonEmptyEntry,
  sum,
  toDecimal,
  toPercentNumber,
  uniqueBy
} from './utils/format';

const ROUTES = [
  { path: '/evaluation/stuUintEva', label: '学生评价', needStudent: true },
  { path: '/evaluation/overallEvaluation', label: '总体评价' },
  { path: '/evaluation/classroomPortrait', label: '课程画像' },
  { path: '/evaluation/homeworkPortrait', label: '作业画像', needStudent: true },
  { path: '/evaluation/studentPortrait', label: '学生课程画像', needStudent: true },
  { path: '/evaluation/studentAdvice', label: '学生总结优化建议', needStudent: true }
];

const STORAGE_KEY = 'teaching-evaluation-dashboard-state-v2';
const app = document.getElementById('app');
const api = createEvaluationApi({ useMock: false, baseURL: '' });
const activeViews = [];

bootstrap();

function bootstrap() {
  renderShell();
  bindGlobalEvents();
  hydrateToolbar();
  navigate(location.pathname === '/' ? '/evaluation/stuUintEva' : location.pathname, false);
}

function renderShell() {
  app.innerHTML = `
    <div class="te-app">
      <aside class="te-sidebar">
        <div class="te-brand">课程教学评价系统</div>
        <div class="te-brand-note">默认走真实后端接口</div>
        <nav class="te-nav">
          ${ROUTES.map((route) => `<button class="te-nav__item" data-route="${route.path}">${route.label}</button>`).join('')}
        </nav>
      </aside>
      <main class="te-main">
        <header class="te-header">
          <div>
            <h1 class="te-page-title" data-role="page-title"></h1>
            <div class="te-page-subtitle">开发环境通过 Vite 代理转发到 localhost:8000，接口均按 POST + query 参数发送。</div>
          </div>
          <div class="te-toolbar">
            <label class="te-input-wrap"><span>课程ID</span><input class="te-input" id="courseId" placeholder="请输入课程ID" /></label>
            <label class="te-input-wrap"><span>学生ID</span><input class="te-input" id="studentId" placeholder="请输入学生ID" /></label>
            <button class="te-button" id="reloadButton">加载当前页面</button>
          </div>
        </header>
        <div class="te-alert te-alert--info">当前为真实接口模式。若后端未启动或未允许跨域，请先确认 <code>localhost:8000</code> 可访问。</div>
        <div class="te-alert te-alert--error" id="pageError" style="display:none;"></div>
        <section id="pageRoot"></section>
      </main>
    </div>
  `;
}

function bindGlobalEvents() {
  app.querySelector('.te-nav').addEventListener('click', (event) => {
    const button = event.target.closest('[data-route]');
    if (!button) return;
    navigate(button.dataset.route);
  });
  document.getElementById('reloadButton').addEventListener('click', () => navigate(location.pathname || '/evaluation/stuUintEva', false));
  ['courseId', 'studentId'].forEach((id) => {
    document.getElementById(id).addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        persistToolbar();
        navigate(location.pathname || '/evaluation/stuUintEva', false);
      }
    });
    document.getElementById(id).addEventListener('change', persistToolbar);
  });
  window.addEventListener('popstate', () => navigate(location.pathname, false));
  window.addEventListener('resize', () => activeViews.forEach((view) => view.resize?.()));
}

function hydrateToolbar() {
  const params = new URLSearchParams(location.search);
  const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  document.getElementById('courseId').value = params.get('courseid') || stored.courseId || '';
  document.getElementById('studentId').value = params.get('stuid') || stored.studentId || '';
}

function persistToolbar() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(readState()));
}

function readState() {
  return {
    courseId: document.getElementById('courseId').value.trim(),
    studentId: document.getElementById('studentId').value.trim()
  };
}

function setError(message = '') {
  const el = document.getElementById('pageError');
  el.textContent = message;
  el.style.display = message ? 'block' : 'none';
}

function clearViews() {
  while (activeViews.length) {
    activeViews.pop().destroy?.();
  }
}

function navigate(path, push = true) {
  const route = ROUTES.find((item) => item.path === path) || ROUTES[0];
  if (push && route.path !== location.pathname) {
    history.pushState({}, '', `${route.path}${buildSearch(readState())}`);
  } else if (!push) {
    history.replaceState({}, '', `${route.path}${buildSearch(readState())}`);
  }
  document.querySelector('[data-role="page-title"]').textContent = route.label;
  document.querySelectorAll('.te-nav__item').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.route === route.path);
  });
  setError('');
  persistToolbar();
  clearViews();
  renderRoute(route).catch((error) => {
    console.error(error);
    setError(error.message || '页面加载失败');
  });
}

function buildSearch(state) {
  const params = new URLSearchParams();
  if (state.courseId) params.set('courseid', state.courseId);
  if (state.studentId) params.set('stuid', state.studentId);
  const query = params.toString();
  return query ? `?${query}` : '';
}

async function renderRoute(route) {
  const root = document.getElementById('pageRoot');
  const state = readState();
  if (!state.courseId) throw new Error('请先输入课程ID。');
  if (route.needStudent && !state.studentId) throw new Error('当前页面需要输入学生ID。');

  switch (route.path) {
    case '/evaluation/stuUintEva':
      await renderStudentEvaluation(root, state);
      break;
    case '/evaluation/overallEvaluation':
      await renderOverallEvaluation(root, state);
      break;
    case '/evaluation/classroomPortrait':
      await renderPortraitPage(root, state, 'course');
      break;
    case '/evaluation/homeworkPortrait':
      await renderPortraitPage(root, state, 'homework');
      break;
    case '/evaluation/studentPortrait':
      await renderPortraitPage(root, state, 'student');
      break;
    case '/evaluation/studentAdvice':
      await renderStudentAdvice(root, state);
      break;
    default:
      throw new Error('未知路由');
  }
}

async function renderStudentEvaluation(root, state) {
  root.innerHTML = `
    <div class="te-grid te-grid--two">
      <section class="te-card"><div class="te-chart te-chart--mid" id="potentialChart"></div></section>
      <section class="te-card"><div class="te-chart te-chart--mid" id="adaptChart"></div></section>
    </div>
  `;

  const [potentialResp, adaptResp] = await Promise.all([
    api.getStudentPotential(state.studentId, state.courseId),
    api.getStudentAdapt(state.studentId, state.courseId)
  ]);
  ensureOk(potentialResp);
  ensureOk(adaptResp);

  const potential = stripMeta(potentialResp.data);
  const adapt = stripMeta(adaptResp.data);
  const potentialChart = new RadarProfileChart(document.getElementById('potentialChart'));
  const adaptChart = new RadarProfileChart(document.getElementById('adaptChart'));
  potentialChart.render(potential, `潜力画像 · ${potentialResp.data.stuName || '当前学生'}`, { legendName: '潜力值', showExpected: false });
  adaptChart.render(adapt, `适应能力画像 · ${adaptResp.data.stuName || '当前学生'}`, { legendName: '适应值', showExpected: false });
  activeViews.push(potentialChart, adaptChart);
}

async function renderOverallEvaluation(root, state) {
  root.innerHTML = `
    <div class="te-stack">
      <section class="te-card"><div class="te-chart te-chart--heatmap" id="heatmapChart"></div></section>
      <section class="te-card"><div class="te-chart te-chart--trend" id="trendChart"></div></section>
      <section class="te-card"><div id="courseReport"></div></section>
    </div>
  `;

  const [studentJoinResp, courseJoinResp, courseOptResp, courseKwaResp] = await Promise.all([
    api.getStudentJoin(state.courseId),
    api.getCourseJoin(state.courseId),
    api.getCourseOpt(state.courseId),
    api.getCourseKwa(state.courseId)
  ]);
  [studentJoinResp, courseJoinResp, courseOptResp, courseKwaResp].forEach(ensureOk);

  const heatmap = new StudentJoinHeatmap(document.getElementById('heatmapChart'));
  const trend = new CourseJoinTrend(document.getElementById('trendChart'));
  heatmap.render(studentJoinResp.data, {}, '课程总体画像');
  trend.render(courseJoinResp.data);
  activeViews.push(heatmap, trend);

  const latestKnowledge = latestNonEmptyEntry(courseKwaResp.data['知识单元'] || {})[1];
  const latestKeyword = latestNonEmptyEntry(courseKwaResp.data['关键字'] || {})[1];
  const courseValues = Object.entries(courseJoinResp.data || {}).filter(([key]) => key !== '预测值').map(([, value]) => toDecimal(value));
  const prediction = toDecimal(courseJoinResp.data?.['预测值']);
  const studentRows = Object.entries(studentJoinResp.data || {});
  const riskStudents = studentRows.filter(([, row]) => toDecimal((row || []).at(-1)) < 0.5).map(([name]) => name);
  const latestKnowledgeFlat = flattenKnowledge(latestKnowledge);
  const strongTags = latestKnowledgeFlat.filter((item) => item.value >= 0.75).slice(0, 4).map((item) => `${item.name} ${toPercentNumber(item.value)}%`);
  const weakTags = latestKnowledgeFlat.filter((item) => item.value <= 0.55).slice(0, 4).map((item) => `${item.name} ${toPercentNumber(item.value)}%`);
  const metrics = [
    buildMetric('课程掌握指数 (CPI)', formatDecimal(avg(Object.values(latestKeyword || {}))), avg(Object.values(latestKeyword || {})) * 100, `趋势：${formatDecimal(avg(courseValues.slice(-5)))} → ${formatDecimal(avg(courseValues))}`),
    buildMetric('学生参与均值', formatDecimal(avg(courseValues)), avg(courseValues) * 100, `范围：${formatDecimal(Math.min(...courseValues, 1))}~${formatDecimal(Math.max(...courseValues, 0))}`),
    buildMetric('预测参与度', formatDecimal(prediction), prediction * 100, getTrendText(courseValues)),
    buildMetric('高风险比例', `${Math.round((riskStudents.length / Math.max(studentRows.length, 1)) * 100)}%`, (riskStudents.length / Math.max(studentRows.length, 1)) * 100, `${riskStudents.length}/${studentRows.length} 人`),
    buildMetric('知识单元均值', formatDecimal(avg(latestKnowledgeFlat.map((item) => item.value))), avg(latestKnowledgeFlat.map((item) => item.value)) * 100, `有效节点：${latestKnowledgeFlat.length}`)
  ];
  const report = new CourseReportLayout(document.getElementById('courseReport'));
  report.render(courseOptResp.data, {
    studentCount: studentRows.length,
    trendText: getTrendText(courseValues),
    highRiskStudents: riskStudents.slice(0, 5),
    riskRatioText: `${Math.round((riskStudents.length / Math.max(studentRows.length, 1)) * 100)}%（${riskStudents.length}人）`,
    predictionText: formatDecimal(prediction),
    metrics,
    strongTags,
    weakTags,
    weakNote: weakTags[0] ? `建议优先围绕 ${weakTags[0]} 相关教学周安排针对性讲解与复盘。` : '',
    reportSummary: [
      `课程参与均值为 ${formatDecimal(avg(courseValues))}，预测值为 ${formatDecimal(prediction)}。`,
      riskStudents.length ? `当前识别到 ${riskStudents.length} 名高风险学生。` : '当前未识别到明显高风险学生。',
      weakTags.length ? `薄弱知识单元集中在：${weakTags.join('、')}。` : '知识单元整体相对均衡。'
    ],
    bottomAdvice: uniqueBy(extractTextItems(courseOptResp.data['三、教学改进建议'] || {}), (item) => item.text).slice(0, 4).map((item) => item.text)
  });
}

async function renderPortraitPage(root, state, type) {
  const showKnowledgeUnit = type !== 'homework';
  root.innerHTML = `
    <section class="te-card">
      <div class="te-portrait-head">
        <div>
          <div class="te-page-panel-title">${type === 'course' ? '课程画像' : type === 'homework' ? '作业画像' : '学生课程画像'}</div>
          <div class="te-page-panel-subtitle" id="weekMeta"></div>
        </div>
      </div>
      <div class="te-portrait-list">
        <section class="te-portrait-card"><div id="abilityPanel" class="te-chart te-chart--portrait"></div></section>
        <section class="te-portrait-card"><div id="keywordPanel"></div></section>
        <section class="te-portrait-card"><div id="kwaPanel" class="te-chart te-chart--portrait"></div></section>
        ${showKnowledgeUnit ? '<section class="te-portrait-card"><div id="unitPanel" class="te-chart te-chart--portrait"></div></section>' : ''}
      </div>
      <div class="te-slider-row te-slider-row--bottom">
        <button class="te-slider__arrow" id="weekPrev" type="button">‹</button>
        <input class="te-slider__range" id="weekRange" type="range" min="0" max="0" step="1" value="0" />
        <button class="te-slider__arrow" id="weekNext" type="button">›</button>
      </div>
    </section>
  `;

  const response = await (type === 'course'
    ? api.getCourseKwa(state.courseId)
    : type === 'homework'
      ? api.getStudentHomeworkKwa(state.studentId, state.courseId)
      : api.getStudentKwa(state.studentId, state.courseId));

  ensureOk(response);
  const data = response.data || {};
  const weekKeys = [data['能力'], data['关键字'], data.kwa, showKnowledgeUnit ? data['知识单元'] : null]
    .filter(Boolean)
    .map((map) => getOrderedWeekEntries(map).map(([week]) => week));
  const weeks = uniqueBy(weekKeys.flat()).sort((a, b) => Number(a.match(/(\d+)/)?.[1] || 0) - Number(b.match(/(\d+)/)?.[1] || 0));
  const finalWeeks = weeks.length ? weeks : Array.from({ length: 16 }, (_, index) => buildWeekLabel(index));
  const evaluatedCount = Math.max(
    getNonEmptyWeekCount(data['能力'] || {}),
    getNonEmptyWeekCount(data['关键字'] || {}),
    getNonEmptyWeekCount(data.kwa || {}),
    showKnowledgeUnit ? getNonEmptyWeekCount(data['知识单元'] || {}) : 0
  );
  let currentIndex = Math.max(0, finalWeeks.findLastIndex((week) => isWeekHasData(data, week)));
  if (currentIndex < 0) currentIndex = 0;

  const range = document.getElementById('weekRange');
  range.max = String(Math.max(finalWeeks.length - 1, 0));
  range.value = String(currentIndex);

  const keywordPanel = new WordCloudPanel(document.getElementById('keywordPanel'));
  const abilityPanel = new RadarProfileChart(document.getElementById('abilityPanel'));
  const kwaPanel = new VerticalKwaTreeChart(document.getElementById('kwaPanel'));
  const unitPanel = showKnowledgeUnit ? new KnowledgeUnitTreeChart(document.getElementById('unitPanel')) : null;
  activeViews.push(keywordPanel, abilityPanel, kwaPanel);
  if (unitPanel) activeViews.push(unitPanel);

  const sync = (index) => {
    currentIndex = Number(index);
    range.value = String(currentIndex);
    document.getElementById('weekPrev').disabled = currentIndex <= 0;
    document.getElementById('weekNext').disabled = currentIndex >= finalWeeks.length - 1;
    const weekLabel = finalWeeks[currentIndex] || buildWeekLabel(0);
    document.getElementById('weekMeta').textContent = `当前展示${weekLabel}，已评价${evaluatedCount}周`;
    abilityPanel.render(data['能力']?.[weekLabel] || {}, '能力画像', { legendName: '个人能力值', expectedName: '期望值', showExpected: true });
    keywordPanel.render('关键字画像', `当前展示${weekLabel}，已评价${evaluatedCount}周`, data['关键字']?.[weekLabel] || {});
    kwaPanel.render('KWA画像', `当前展示${weekLabel}，已评价${evaluatedCount}周`, data.kwa?.[weekLabel] || {});
    if (unitPanel) unitPanel.render('知识单元画像', `当前展示${weekLabel}，已评价${evaluatedCount}周`, data['知识单元']?.[weekLabel] || {});
  };

  range.addEventListener('input', (event) => sync(event.target.value));
  document.getElementById('weekPrev').addEventListener('click', () => sync(Math.max(currentIndex - 1, 0)));
  document.getElementById('weekNext').addEventListener('click', () => sync(Math.min(currentIndex + 1, finalWeeks.length - 1)));
  sync(currentIndex);
}

async function renderStudentAdvice(root, state) {
  root.innerHTML = `<section class="te-card"><div id="studentReport"></div></section>`;

  const [studentOptResp, studentKwaResp, potentialResp, adaptResp, studentJoinResp, courseJoinResp] = await Promise.all([
    api.getStudentOpt(state.studentId, state.courseId),
    api.getStudentKwa(state.studentId, state.courseId),
    api.getStudentPotential(state.studentId, state.courseId),
    api.getStudentAdapt(state.studentId, state.courseId),
    api.getStudentJoin(state.courseId),
    api.getCourseJoin(state.courseId)
  ]);
  [studentOptResp, studentKwaResp, potentialResp, adaptResp, studentJoinResp, courseJoinResp].forEach(ensureOk);

  const studentName = studentKwaResp.data?.stuName || potentialResp.data?.stuName || '';
  const joinRows = studentJoinResp.data || {};
  const studentRow = joinRows[studentName] || Object.values(joinRows)[0] || [];
  const latestParticipation = toDecimal(studentRow.at(-2));
  const predictedParticipation = toDecimal(studentRow.at(-1));
  const courseAvg = avg(Object.entries(courseJoinResp.data || {}).filter(([key]) => key !== '预测值').map(([, value]) => toDecimal(value)));
  const rankingList = Object.entries(joinRows).map(([name, row]) => ({ name, score: toDecimal((row || []).at(-2)) })).sort((a, b) => b.score - a.score);
  const rank = Math.max(1, rankingList.findIndex((item) => item.name === studentName) + 1 || 1);
  const rankText = `${Math.round((rank / Math.max(rankingList.length, 1)) * 100)}%`;
  const latestKeyword = latestNonEmptyEntry(studentKwaResp.data['关键字'] || {})[1];
  const latestAbility = latestNonEmptyEntry(studentKwaResp.data['能力'] || {})[1];
  const latestKnowledge = latestNonEmptyEntry(studentKwaResp.data['知识单元'] || {})[1];
  const knowledgeFlat = flattenKnowledge(latestKnowledge);
  const strongTags = knowledgeFlat.filter((item) => item.value >= 0.8).slice(0, 4).map((item) => `${item.name} ${toPercentNumber(item.value)}%`);
  const weakTags = knowledgeFlat.filter((item) => item.value <= 0.55).slice(0, 4).map((item) => `${item.name} ${toPercentNumber(item.value)}%`);
  const potentialMap = stripMeta(potentialResp.data);
  const adaptMap = stripMeta(adaptResp.data);
  const metrics = [
    buildMetric('潜力均值', formatDecimal(avg(Object.values(potentialMap))), avg(Object.values(potentialMap)) * 100, `维度数：${Object.keys(potentialMap).length}`),
    buildMetric('适应均值', formatDecimal(avg(Object.values(adaptMap))), avg(Object.values(adaptMap)) * 100, `维度数：${Object.keys(adaptMap).length}`),
    buildMetric('知识迁移率', formatDecimal(averageOfMap(latestKeyword)), averageOfMap(latestKeyword) * 100, `关键字数：${Object.keys(latestKeyword || {}).length}`),
    buildMetric('掌握稳定性', formatDecimal(averageOfMap(latestAbility)), averageOfMap(latestAbility) * 100, `能力项：${Object.keys(latestAbility || {}).length}`),
    buildMetric('课堂参与频率', formatDecimal(latestParticipation), latestParticipation * 100, predictedParticipation < latestParticipation ? '⚠ 持续下降' : '稳定'),
    buildMetric('作业平均分 / 预测', formatDecimal(predictedParticipation), predictedParticipation * 100, `预测参与：${formatDecimal(predictedParticipation)}`)
  ];

  const report = new StudentReportLayout(document.getElementById('studentReport'));
  report.render(studentOptResp.data, {
    studentName,
    riskLevel: predictedParticipation < 0.45 ? '高风险' : predictedParticipation < 0.6 ? '中风险' : '低风险',
    potentialLevel: avg(Object.values(potentialMap)) >= 0.75 ? 'A级' : avg(Object.values(potentialMap)) >= 0.6 ? 'B级' : 'C级',
    classAvgText: formatDecimal(courseAvg),
    rankText,
    metrics,
    strongTags,
    weakTags,
    weakNote: weakTags[0] ? `建议从 ${weakTags[0]} 对应知识点开始进行专项复盘。` : '',
    warningSummary: [
      `课堂参与最新值 ${formatDecimal(latestParticipation)}，预测值 ${formatDecimal(predictedParticipation)}。`,
      weakTags.length ? `薄弱知识点集中在：${weakTags.join('、')}。` : '当前无明显集中薄弱项。',
      `关键字均值 ${formatDecimal(averageOfMap(latestKeyword))}，能力均值 ${formatDecimal(averageOfMap(latestAbility))}。`
    ]
  });
}

function flattenKnowledge(unitMap = {}) {
  return Object.entries(unitMap || {}).flatMap(([unitName, children]) => Object.entries(children || {}).map(([name, value]) => ({ name: `${unitName}/${name}`, value: Number(value) })));
}

function buildMetric(label, value, ratio, hint, color) {
  return { label, value, ratio: Math.max(0, Math.min(100, Number(ratio) || 0)), hint, color };
}

function buildWeeksFromPortrait(data) {
  const maps = [data.kwa, data['关键字'], data['能力'], data['知识单元']].filter(Boolean);
  const first = maps.find((item) => Object.keys(item || {}).length) || {};
  const weeks = getOrderedWeekEntries(first).map(([week]) => week);
  return weeks.length ? weeks : Array.from({ length: 16 }, (_, index) => buildWeekLabel(index));
}

function isWeekHasData(data, weekLabel) {
  return ['kwa', '关键字', '能力', '知识单元'].some((key) => {
    const value = data[key]?.[weekLabel];
    if (!value) return false;
    return typeof value === 'object' ? Object.keys(value).length > 0 : true;
  });
}

function stripMeta(data = {}) {
  const cloned = { ...data };
  delete cloned.stuId;
  delete cloned.stuName;
  delete cloned.courseId;
  return cloned;
}

function ensureOk(resp) {
  if (!resp || resp.code !== 200) throw new Error(resp?.msg || '接口返回异常');
}
