import './styles.css';
import { createEvaluationApi } from './api/evaluation';
import { CourseJoinTrend } from './components/CourseJoinTrend';
import { StudentJoinHeatmap } from './components/StudentJoinHeatmap';
import { RadarProfileChart } from './components/RadarProfileChart';
import { WordCloudPanel } from './components/WordCloudPanel';
import { VerticalKwaTreeChart } from './components/VerticalKwaTreeChart';
import { KnowledgeUnitTreeChart } from './components/KnowledgeUnitTreeChart';
import { CourseReportLayout, StudentReportLayout } from './components/ReportLayouts';
import { APP_CONFIG } from './config';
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
  toDecimal,
  toPercentNumber,
  uniqueBy
} from './utils/format';

const ROUTES = [
  { path: '/evaluation/stuUintEva', label: '学生评价', group: 'student' },
  { path: '/evaluation/overallEvaluation', label: '总体评价', needCourse: true, group: 'course' },
  { path: '/evaluation/classroomPortrait', label: '课程画像', needCourse: true, group: 'course' },
  { path: '/evaluation/homeworkPortrait', label: '作业画像', needCourse: true, group: 'student' },
  { path: '/evaluation/studentPortrait', label: '学生课程画像', needCourse: true, group: 'student' },
  { path: '/evaluation/studentAdvice', label: '学生总结优化建议', needCourse: true, needStudent: true, group: 'student' }
];

const ROUTE_GROUPS = [
  {
    label: '课程视角',
    key: 'course',
    items: ROUTES.filter((item) => item.group === 'course')
  },
  {
    label: '学生视角',
    key: 'student',
    items: ROUTES.filter((item) => item.group === 'student')
  }
];

const PAGE_TITLES = {
  '/evaluation/stuUintEva': {
    title: '学生评价',
    subtitle: '学生列表、潜力画像与适应能力画像'
  },
  '/evaluation/overallEvaluation': {
    title: '总体评价',
    subtitle: '学生参与度、课程参与度与课程总结优化建议'
  },
  '/evaluation/classroomPortrait': {
    title: '课程画像',
    subtitle: '能力、关键字、KWA 与知识单元画像'
  },
  '/evaluation/homeworkPortrait': {
    title: '作业画像',
    subtitle: '先选择学生，再查看作业 KWA、能力与关键字画像'
  },
  '/evaluation/studentPortrait': {
    title: '学生课程画像',
    subtitle: '先选择学生，再查看课程 KWA、能力、关键字与知识单元画像'
  },
  '/evaluation/studentAdvice': {
    title: '学生总结优化建议',
    subtitle: '学生个性化学习评估报告'
  }
};

const app = document.getElementById('app');
const api = createEvaluationApi({ useMock: false, baseURL: '' });
const activeViews = [];

bootstrap();

function bootstrap() {
  renderShell();
  bindGlobalEvents();
  const fallback = '/evaluation/stuUintEva';
  const initialPath = ROUTES.some((item) => item.path === location.pathname) ? location.pathname : fallback;
  navigate(initialPath, false);
}

function renderShell() {
  app.innerHTML = `
    <div class="te-app">
      <aside class="te-sidebar">
        <div class="te-brand">教学评估</div>
        <div class="te-brand-note">课程与学生画像展示</div>
        <nav class="te-nav te-nav--grouped" id="routeNav"></nav>
        <div class="te-sidebar-foot">
          <div class="te-sidebar-foot__label">导航说明</div>
          <div class="te-sidebar-foot__value">课程名称与学生姓名显示在页面顶部。</div>
        </div>
      </aside>
      <main class="te-main">
        <header class="te-header">
          <div>
            <h1 class="te-page-title" id="pageTitle"></h1>
            <div class="te-page-subtitle" id="pageSubtitle"></div>
            <div class="te-context-row" id="pageContext"></div>
          </div>
        </header>
        <div class="te-alert te-alert--error" id="pageError" style="display:none;"></div>
        <section id="pageRoot"></section>
      </main>
    </div>
  `;
  renderNav();
}

function renderNav() {
  const nav = document.getElementById('routeNav');
  nav.innerHTML = ROUTE_GROUPS.map((group) => `
    <section class="te-nav-group">
      <div class="te-nav-group__title">${group.label}</div>
      <div class="te-nav-group__items">
        ${group.items.map((route) => `
          <button class="te-nav__item te-nav__item--sub${route.path === location.pathname ? ' is-active' : ''}" data-route="${route.path}" type="button">
            ${route.label}
          </button>
        `).join('')}
      </div>
    </section>
  `).join('');
}

function bindGlobalEvents() {
  window.addEventListener('popstate', () => navigate(location.pathname, false));
  window.addEventListener('resize', () => activeViews.forEach((view) => view.resize?.()));
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-route]');
    if (!button) return;
    navigate(button.dataset.route, true);
  });
}


function getCourseName(courseId = '') {
  if (!courseId) return '';
  return APP_CONFIG.courseNameMap?.[courseId] || courseId;
}

function setContextInfo({ courseName = '', studentName = '' } = {}) {
  const el = document.getElementById('pageContext');
  if (!el) return;
  const chips = [];
  if (courseName) {
    chips.push(`<span class="te-context-chip"><span class="te-context-chip__label">课程</span><span class="te-context-chip__value">${escapeHtml(courseName)}</span></span>`);
  }
  if (studentName) {
    chips.push(`<span class="te-context-chip"><span class="te-context-chip__label">学生</span><span class="te-context-chip__value">${escapeHtml(studentName)}</span></span>`);
  }
  el.innerHTML = chips.join('');
  el.style.display = chips.length ? 'flex' : 'none';
}

function buildRouteContext(route, state) {
  const courseName = getCourseName(state.courseId);
  if (route.path === '/evaluation/stuUintEva') {
    return { courseName, studentName: '请选择学生' };
  }
  if (route.path === '/evaluation/homeworkPortrait' || route.path === '/evaluation/studentPortrait' || route.path === '/evaluation/studentAdvice') {
    return { courseName, studentName: state.studentId ? '加载中…' : '请选择学生' };
  }
  if (route.group === 'course') {
    return { courseName };
  }
  return { courseName };
}

function readState() {
  const params = new URLSearchParams(location.search);
  const courseId = APP_CONFIG.useQueryOverride ? (params.get('courseid') || APP_CONFIG.courseId || '').trim() : (APP_CONFIG.courseId || '').trim();
  const studentId = APP_CONFIG.useQueryOverride ? (params.get('stuid') || APP_CONFIG.studentId || '').trim() : (APP_CONFIG.studentId || '').trim();
  return { courseId, studentId };
}

function updateSearchParams(patch = {}) {
  if (!APP_CONFIG.useQueryOverride) return;
  const params = new URLSearchParams(location.search);
  Object.entries(patch || {}).forEach(([key, value]) => {
    if (value == null || value === '') params.delete(key);
    else params.set(key, value);
  });
  const nextUrl = `${location.pathname}${params.toString() ? `?${params.toString()}` : ''}`;
  history.replaceState({}, '', nextUrl);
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
  const nextUrl = `${route.path}${location.search}`;
  if (push && route.path !== location.pathname) {
    history.pushState({}, '', nextUrl);
  } else if (!push && route.path !== location.pathname) {
    history.replaceState({}, '', nextUrl);
  }
  const state = readState();
  setHeader(route.path, buildRouteContext(route, state));
  renderNav();
  setError('');
  clearViews();
  renderRoute(route, state).catch((error) => {
    console.error(error);
    setError(error.message || '页面加载失败');
  });
}

function setHeader(path, context = {}) {
  const info = PAGE_TITLES[path] || PAGE_TITLES['/evaluation/stuUintEva'];
  document.getElementById('pageTitle').textContent = info.title;
  document.getElementById('pageSubtitle').textContent = info.subtitle;
  setContextInfo(context);
}

async function renderRoute(route, state = readState()) {
  const root = document.getElementById('pageRoot');
  if (route.needCourse && !state.courseId) throw new Error('src/config.js 中缺少 courseId 配置。');
  if (route.needStudent && !state.studentId) throw new Error('src/config.js 中缺少 studentId 配置。');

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
    <div class="te-student-eval">
      <aside class="te-card te-student-list-card">
        <div class="te-student-list-head">
          <div class="te-page-panel-title">学生列表</div>
          <div class="te-page-panel-subtitle">点击学生姓名后查看潜力画像与适应能力画像</div>
        </div>
        <div class="te-student-list" id="studentList"></div>
      </aside>
      <section class="te-student-eval-main">
        <div class="te-alert te-alert--info te-alert--compact" id="studentEvalHint">正在加载学生列表…</div>
        <div class="te-grid te-grid--two">
          <section class="te-card"><div class="te-chart te-chart--mid" id="potentialChart"></div></section>
          <section class="te-card"><div class="te-chart te-chart--mid" id="adaptChart"></div></section>
        </div>
      </section>
    </div>
  `;

  const listResp = await api.getStudentList();
  ensureOk(listResp);
  const students = Array.isArray(listResp.data) ? listResp.data : [];
  if (!students.length) {
    document.getElementById('studentEvalHint').textContent = '当前暂无可展示的学生映射名单。';
    return;
  }

  const potentialChart = new RadarProfileChart(document.getElementById('potentialChart'));
  const adaptChart = new RadarProfileChart(document.getElementById('adaptChart'));
  activeViews.push(potentialChart, adaptChart);

  const studentListEl = document.getElementById('studentList');
  const hintEl = document.getElementById('studentEvalHint');
  let selectedId = students.some((item) => item.stuid === state.studentId) ? state.studentId : students[0].stuid;
  let requestToken = 0;

  const renderStudentList = () => {
    studentListEl.innerHTML = students.map((item) => `
      <button class="te-student-list__item${item.stuid === selectedId ? ' is-active' : ''}" data-student-item="${escapeHtml(item.stuid)}" type="button">
        <span class="te-student-list__name">${escapeHtml(item.stuName || item.stuid)}</span>
      </button>
    `).join('');
  };

  const loadStudent = async (stuid) => {
    selectedId = stuid;
    renderStudentList();
    hintEl.textContent = '正在加载学生画像…';
    updateSearchParams({ stuid });
    const currentToken = ++requestToken;

    const [potentialResp, adaptResp] = await Promise.all([
      api.getStudentPotential(stuid),
      api.getStudentAdapt(stuid)
    ]);
    if (currentToken !== requestToken) return;
    ensureOk(potentialResp);
    ensureOk(adaptResp);

    const potential = stripMeta(potentialResp.data);
    const adapt = stripMeta(adaptResp.data);
    const studentName = potentialResp.data?.stuName || adaptResp.data?.stuName || students.find((item) => item.stuid === stuid)?.stuName || '当前学生';
    potentialChart.render(potential, `潜力画像 · ${studentName}`, { legendName: '潜力值', showExpected: false });
    adaptChart.render(adapt, `适应能力画像 · ${studentName}`, { legendName: '适应值', showExpected: false });
    hintEl.textContent = `当前学生：${studentName}`;
    setContextInfo({ courseName: getCourseName(state.courseId), studentName });
  };

  studentListEl.addEventListener('click', (event) => {
    const button = event.target.closest('[data-student-item]');
    if (!button) return;
    const stuid = button.getAttribute('data-student-item');
    if (!stuid || stuid === selectedId) return;
    loadStudent(stuid).catch((error) => {
      console.error(error);
      setError(error.message || '学生画像加载失败');
    });
  });

  renderStudentList();
  await loadStudent(selectedId);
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
  const courseSummary = courseOptResp.data?.['一、班级整体状态描述'] || {};
  const courseFocus = courseSummary['需要关注的重点'] || {};
  const courseMetricsSource = courseSummary['关键数据指标'] || {};
  const courseOtherMetrics = courseMetricsSource['其他班级指标'] || {};
  const courseValues = Object.entries(courseJoinResp.data || {})
    .filter(([key, value]) => !String(key).includes('预测') && value != null && value !== '')
    .map(([, value]) => toDecimal(value));
  const joinPrediction = extractPredictionValue(courseJoinResp.data || {});
  const reportPrediction = toDecimal(courseOtherMetrics['未来参与度预测']);
  const prediction = reportPrediction > 0 ? reportPrediction : joinPrediction;
  const studentRows = Object.entries(studentJoinResp.data || {});
  const computedRiskStudents = studentRows.filter(([, row]) => toDecimal((row || []).at(-1)) < 0.5).map(([name]) => name);
  const focusRiskStudents = Array.isArray(courseFocus['风险学生']) ? courseFocus['风险学生'] : [];
  const riskStudents = focusRiskStudents.length ? focusRiskStudents : computedRiskStudents;
  const latestKnowledgeFlat = flattenKnowledge(latestKnowledge);
  const strongTags = latestKnowledgeFlat.filter((item) => item.value >= 0.75).slice(0, 4).map((item) => `${item.name} ${toPercentNumber(item.value)}%`);
  const weakTags = latestKnowledgeFlat.filter((item) => item.value <= 0.55).slice(0, 4).map((item) => `${item.name} ${toPercentNumber(item.value)}%`);
  const totalStudents = Math.max(studentRows.length, riskStudents.length, 1);
  const riskRatio = riskStudents.length / totalStudents;
  const metrics = [
    buildMetric('课程掌握指数 (CPI)', formatDecimal(avg(Object.values(latestKeyword || {}))), avg(Object.values(latestKeyword || {})) * 100, `趋势：${formatDecimal(avg(courseValues.slice(-5)))} → ${formatDecimal(avg(courseValues))}`),
    buildMetric('学生参与均值', formatDecimal(avg(courseValues)), avg(courseValues) * 100, `范围：${formatDecimal(Math.min(...courseValues, 1))}~${formatDecimal(Math.max(...courseValues, 0))}`),
    buildMetric('预测参与度', formatDecimal(prediction), prediction * 100, getTrendText(courseValues)),
    buildMetric('高风险比例', `${Math.round(riskRatio * 100)}%`, riskRatio * 100, `${riskStudents.length}/${totalStudents} 人`),
    buildMetric('知识单元均值', formatDecimal(avg(latestKnowledgeFlat.map((item) => item.value))), avg(latestKnowledgeFlat.map((item) => item.value)) * 100, `有效节点：${latestKnowledgeFlat.length}`)
  ];
  setContextInfo({ courseName: getCourseName(state.courseId) });

  const report = new CourseReportLayout(document.getElementById('courseReport'));
  report.render(courseOptResp.data, {
    studentCount: totalStudents,
    trendText: getTrendText(courseValues),
    highRiskStudents: riskStudents.slice(0, 5),
    riskRatioText: `${Math.round(riskRatio * 100)}%（${riskStudents.length}人）`,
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
  if (type === 'course') {
    root.innerHTML = '<div id="portraitContent"></div>';
    setContextInfo({ courseName: getCourseName(state.courseId) });
    await renderWeeklyPortraitContent(document.getElementById('portraitContent'), {
      response: await api.getCourseKwa(state.courseId),
      type,
      selectedName: ''
    });
    return;
  }

  root.innerHTML = `
    <div class="te-student-eval">
      <aside class="te-card te-student-list-card">
        <div class="te-student-list-head">
          <div class="te-page-panel-title">学生列表</div>
          <div class="te-page-panel-subtitle">点击学生姓名后查看${type === 'homework' ? '作业画像' : '学生课程画像'}</div>
        </div>
        <div class="te-student-list" id="portraitStudentList"></div>
      </aside>
      <section class="te-student-eval-main">
        <div class="te-alert te-alert--info te-alert--compact" id="portraitHint">正在加载学生列表…</div>
        <div id="portraitContent"></div>
      </section>
    </div>
  `;

  const listResp = await api.getStudentList();
  ensureOk(listResp);
  const students = Array.isArray(listResp.data) ? listResp.data : [];
  const hintEl = document.getElementById('portraitHint');
  const studentListEl = document.getElementById('portraitStudentList');
  const portraitRoot = document.getElementById('portraitContent');
  if (!students.length) {
    hintEl.textContent = '当前暂无可展示的学生映射名单。';
    portraitRoot.innerHTML = '';
    return;
  }

  let selectedId = students.some((item) => item.stuid === state.studentId) ? state.studentId : students[0].stuid;
  let requestToken = 0;

  const renderStudentList = () => {
    studentListEl.innerHTML = students.map((item) => `
      <button class="te-student-list__item${item.stuid === selectedId ? ' is-active' : ''}" data-student-item="${escapeHtml(item.stuid)}" type="button">
        <span class="te-student-list__name">${escapeHtml(item.stuName || item.stuid)}</span>
      </button>
    `).join('');
  };

  const loadPortrait = async (stuid) => {
    selectedId = stuid;
    renderStudentList();
    updateSearchParams({ stuid });
    hintEl.textContent = '正在加载学生画像…';
    const currentToken = ++requestToken;
    const response = await (type === 'homework'
      ? api.getStudentHomeworkKwa(stuid, state.courseId)
      : api.getStudentKwa(stuid, state.courseId));
    if (currentToken !== requestToken) return;
    ensureOk(response);
    const studentName = response.data?.stuName || students.find((item) => item.stuid === stuid)?.stuName || stuid;
    await renderWeeklyPortraitContent(portraitRoot, {
      response,
      type,
      selectedName: studentName
    });
    hintEl.textContent = `当前学生：${studentName}`;
    setContextInfo({ courseName: getCourseName(state.courseId), studentName });
  };

  studentListEl.addEventListener('click', (event) => {
    const button = event.target.closest('[data-student-item]');
    if (!button) return;
    const stuid = button.getAttribute('data-student-item');
    if (!stuid || stuid === selectedId) return;
    loadPortrait(stuid).catch((error) => {
      console.error(error);
      setError(error.message || '学生画像加载失败');
    });
  });

  renderStudentList();
  await loadPortrait(selectedId);
}

async function renderWeeklyPortraitContent(root, { response, type, selectedName = '' }) {
  const showKnowledgeUnit = type !== 'homework';
  root.innerHTML = `
    <section class="te-card">
      <div class="te-portrait-head">
        <div>
          <div class="te-page-panel-title">${type === 'course' ? '课程画像' : type === 'homework' ? '作业画像' : '学生课程画像'}${selectedName ? ` · ${escapeHtml(selectedName)}` : ''}</div>
          <div class="te-page-panel-subtitle" data-role="weekMeta"></div>
        </div>
      </div>
      <div class="te-portrait-list">
        <section class="te-portrait-card"><div data-role="abilityPanel" class="te-chart te-chart--portrait"></div></section>
        <section class="te-portrait-card"><div data-role="keywordPanel"></div></section>
        <section class="te-portrait-card"><div data-role="kwaPanel" class="te-chart te-chart--portrait"></div></section>
        ${showKnowledgeUnit ? '<section class="te-portrait-card"><div data-role="unitPanel" class="te-chart te-chart--portrait"></div></section>' : ''}
      </div>
      <div class="te-slider-row te-slider-row--bottom">
        <button class="te-slider__arrow" data-role="weekPrev" type="button">‹</button>
        <input class="te-slider__range" data-role="weekRange" type="range" min="0" max="0" step="1" value="0" />
        <button class="te-slider__arrow" data-role="weekNext" type="button">›</button>
      </div>
    </section>
  `;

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

  const cleanup = root._portraitCleanup;
  if (typeof cleanup === 'function') cleanup();

  const range = root.querySelector('[data-role="weekRange"]');
  const prevBtn = root.querySelector('[data-role="weekPrev"]');
  const nextBtn = root.querySelector('[data-role="weekNext"]');
  const weekMeta = root.querySelector('[data-role="weekMeta"]');
  range.max = String(Math.max(finalWeeks.length - 1, 0));
  range.value = String(currentIndex);

  const keywordPanel = new WordCloudPanel(root.querySelector('[data-role="keywordPanel"]'));
  const abilityPanel = new RadarProfileChart(root.querySelector('[data-role="abilityPanel"]'));
  const kwaPanel = new VerticalKwaTreeChart(root.querySelector('[data-role="kwaPanel"]'));
  const unitPanel = showKnowledgeUnit ? new KnowledgeUnitTreeChart(root.querySelector('[data-role="unitPanel"]')) : null;
  const views = [keywordPanel, abilityPanel, kwaPanel, unitPanel].filter(Boolean);
  activeViews.push(...views);
  root._portraitCleanup = () => {
    views.forEach((view) => {
      const index = activeViews.indexOf(view);
      if (index >= 0) activeViews.splice(index, 1);
      view.destroy?.();
    });
  };

  const sync = (index) => {
    currentIndex = Number(index);
    range.value = String(currentIndex);
    prevBtn.disabled = currentIndex <= 0;
    nextBtn.disabled = currentIndex >= finalWeeks.length - 1;
    const weekLabel = finalWeeks[currentIndex] || buildWeekLabel(0);
    weekMeta.textContent = `当前展示${weekLabel}，已评价${evaluatedCount}周`;
    abilityPanel.render(data['能力']?.[weekLabel] || {}, '能力画像', { legendName: '个人能力值', expectedName: '期望值', showExpected: true });
    keywordPanel.render('关键字画像', `当前展示${weekLabel}，已评价${evaluatedCount}周`, data['关键字']?.[weekLabel] || {});
    kwaPanel.render('KWA画像', `当前展示${weekLabel}，已评价${evaluatedCount}周`, data.kwa?.[weekLabel] || {});
    if (unitPanel) unitPanel.render('知识单元画像', `当前展示${weekLabel}，已评价${evaluatedCount}周`, data['知识单元']?.[weekLabel] || {});
  };

  range.addEventListener('input', (event) => sync(event.target.value));
  prevBtn.addEventListener('click', () => sync(Math.max(currentIndex - 1, 0)));
  nextBtn.addEventListener('click', () => sync(Math.min(currentIndex + 1, finalWeeks.length - 1)));
  sync(currentIndex);
}

async function renderStudentAdvice(root, state) {
  root.innerHTML = `<section class="te-card"><div id="studentReport"></div></section>`;

  const [studentOptResp, studentKwaResp, potentialResp, adaptResp, studentJoinResp, courseJoinResp] = await Promise.all([
    api.getStudentOpt(state.studentId, state.courseId),
    api.getStudentKwa(state.studentId, state.courseId),
    api.getStudentPotential(state.studentId),
    api.getStudentAdapt(state.studentId),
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

  setContextInfo({ courseName: getCourseName(state.courseId), studentName: studentName || '当前学生' });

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

function extractPredictionValue(map = {}) {
  const direct = map?.['预测值'];
  if (direct != null && direct !== '') return toDecimal(direct);
  const matched = Object.entries(map || {}).find(([key]) => String(key).includes('预测'));
  return matched ? toDecimal(matched[1]) : 0;
}

function flattenKnowledge(unitMap = {}) {
  return Object.entries(unitMap || {}).flatMap(([unitName, children]) => Object.entries(children || {}).map(([name, value]) => ({ name: `${unitName}/${name}`, value: Number(value) })));
}

function buildMetric(label, value, ratio, hint, color) {
  return { label, value, ratio: Math.max(0, Math.min(100, Number(ratio) || 0)), hint, color };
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

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}
