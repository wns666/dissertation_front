import { formatDecimal, toPercentNumber } from '../utils/format';

export class CourseReportLayout {
  constructor(el) {
    this.el = el;
  }

  render(data = {}, context = {}) {
    const meta = data['报告元信息'] || {};
    const section1 = data['一、班级整体状态描述'] || {};
    const section2 = data['二、关键问题识别与归因分析']?.['归因分析报告'] || {};
    const section3 = data['三、教学改进建议'] || {};
    const section4 = data['四、专业知识溯源'] || {};
    const focus = section1['需要关注的重点'] || {};
    const metrics = (context.metrics && context.metrics.length)
      ? context.metrics
      : buildCourseMetrics(section1['关键数据指标'] || {});
    const strongTags = context.strongTags?.length
      ? context.strongTags
      : buildTopTags(section1['关键数据指标']?.['知识点掌握度'], 4, true);
    const weakTags = context.weakTags?.length
      ? context.weakTags
      : buildWeakTags(focus['薄弱知识点']);
    const riskStudents = Array.isArray(focus['风险学生']) ? focus['风险学生'] : (context.highRiskStudents || []);
    const issueRows = Array.isArray(section2['问题归因分析']) ? section2['问题归因分析'] : [];
    const adviceRows = Array.isArray(section2['教学建议']) ? section2['教学建议'] : [];
    const classAdvice = Array.isArray(section3['班级层面建议']) ? section3['班级层面建议'] : [];
    const individualAdvice = Array.isArray(section3['个体层面建议']) ? section3['个体层面建议'] : [];
    const traceGroups = [
      { title: '归因分析溯源', data: section4['归因分析溯源'] },
      { title: '建议生成溯源', data: section4['建议生成溯源'] },
      { title: '话术润色溯源', data: section4['话术润色溯源'] },
      { title: '一致性评估', data: section4['一致性评估结论'] }
    ];

    this.el.innerHTML = `
      <div class="te-report-page">
        ${renderReportHeader('课程教学评价报告', meta['生成时间'])}

        <section class="te-hero-card te-hero-card--course">
          <div class="te-hero-main">
            <div class="te-chip-row">
              <span class="te-chip">课程整体画像</span>
              <span class="te-chip">${sanitizeText(context.trendText || extractRiskText(section1['班级整体状态描述']))}</span>
              ${riskStudents.length ? `<span class="te-chip">重点关注 ${riskStudents.length} 人</span>` : ''}
            </div>
            <div class="te-hero-quote">${sanitizeText(section1['班级整体状态描述']) || '暂无课程整体状态描述。'}</div>
            ${riskStudents.length ? `<div class="te-risk-row"><span>高风险学生</span>${riskStudents.map((item) => `<span class="te-risk-tag">${sanitizeText(item)}</span>`).join('')}</div>` : ''}
          </div>
          <div class="te-hero-side">
            <div>风险学生比例 <strong>${sanitizeText(context.riskRatioText || '-')}</strong></div>
            ${context.predictionText ? `<div>未来参与预测 <strong>${sanitizeText(context.predictionText)}</strong></div>` : ''}
          </div>
        </section>

        <section class="te-section-block">
          <div class="te-section-title">📉 班级关键数据指标</div>
          <div class="te-metric-grid">${metrics.map(renderMetricCard).join('')}</div>
        </section>

        <section class="te-section-block">
          <div class="te-section-title">📚 知识点掌握度分析</div>
          <div class="te-two-col-grid">
            <div class="te-soft-panel">
              <div class="te-soft-panel__title is-good">↳ 优势领域（掌握率 ≥75%）</div>
              <div class="te-tag-list">${strongTags.length ? strongTags.map(renderGoodTag).join('') : '<span class="te-empty">暂无明显优势项</span>'}</div>
            </div>
            <div class="te-soft-panel">
              <div class="te-soft-panel__title is-risk">⚠ 薄弱环节（需要重点干预）</div>
              <div class="te-tag-list">${weakTags.length ? weakTags.map(renderRiskTag).join('') : '<span class="te-empty">暂无薄弱项</span>'}</div>
              ${weakTags.length ? `<div class="te-note-box">💡 建议优先围绕 ${sanitizeText(weakTags[0])} 相关知识单元组织阶段讲练与复盘。</div>` : ''}
            </div>
          </div>
        </section>

        <section class="te-section-block">
          <div class="te-section-title">🔎 关键问题识别与归因分析</div>
          <div class="te-issue-list">
            ${issueRows.length ? issueRows.map((row, index) => renderCourseIssueCard(index + 1, row)).join('') : renderEmptyIssue('暂无课程关键问题文本。')}
          </div>
          ${Array.isArray(section2['识别出的关键问题']) && section2['识别出的关键问题'].length ? `
            <div class="te-summary-box">
              <div class="te-summary-title">📌 班级整体预警</div>
              <ul>${section2['识别出的关键问题'].map((item) => `<li>${sanitizeText(item)}</li>`).join('')}</ul>
            </div>
          ` : ''}
        </section>

        <section class="te-section-block">
          <div class="te-section-title">🎯 教学改进建议</div>
          <div class="te-advice-grid">
            <div class="te-advice-panel">
              <div class="te-advice-panel__title">📌 班级层面建议</div>
              ${classAdvice.length ? classAdvice.map(renderAdviceCard).join('') : '<div class="te-empty">暂无班级层面建议</div>'}
            </div>
            <div class="te-advice-panel">
              <div class="te-advice-panel__title">👥 个体层面建议（针对不同学生群体）</div>
              ${individualAdvice.length ? individualAdvice.map(renderAdviceCard).join('') : '<div class="te-empty">暂无个体层面建议</div>'}
            </div>
          </div>
          ${adviceRows.length ? `
            <div class="te-summary-box">
              <div class="te-summary-title">💡 综合教学建议</div>
              <ul>${adviceRows.map((item) => `<li>${sanitizeText(item['建议模板'])}${item['具体说明'] ? `：${sanitizeText(item['具体说明'])}` : ''}</li>`).join('')}</ul>
            </div>
          ` : ''}
        </section>

        <section class="te-section-block">
          <div class="te-section-title">📖 专业知识溯源 & 一致性评估</div>
          ${renderTraceGroups(traceGroups, '暂无专业知识溯源内容')}
        </section>
      </div>
    `;
  }
}

export class StudentReportLayout {
  constructor(el) {
    this.el = el;
  }

  render(data = {}, context = {}) {
    const meta = data['报告元信息'] || {};
    const section1 = data['一、学习特质摘要'] || {};
    const section2 = data['二、知识点掌握分析']?.['归因分析报告'] || {};
    const section3 = data['三、行为趋势与预警']?.['干预建议'] || {};
    const section4 = data['四、个性化学习建议']?.['润色后评价'] || {};
    const section5 = data['五、建议依据说明']?.['自评报告'] || {};
    const focus = section1['需要关注的重点（风险学生、薄弱知识点等）'] || {};
    const metrics = (context.metrics && context.metrics.length)
      ? context.metrics
      : buildStudentMetrics(section1['关键数据指标（均值、分布、趋势等）'] || {});
    const strongTags = context.strongTags?.length
      ? context.strongTags
      : buildTopTags(section1['关键数据指标（均值、分布、趋势等）']?.['知识点掌握度'], 4, true);
    const weakTags = context.weakTags?.length
      ? context.weakTags
      : buildWeakTags(focus['薄弱知识点']);
    const issueRows = Array.isArray(section2['分析维度']) ? section2['分析维度'] : [];
    const summaryAdvice = Array.isArray(section2['综合评价与建议']) ? section2['综合评价与建议'] : [];
    const studentAdvice = Array.isArray(section3['个体层面建议']) ? section3['个体层面建议'] : [];
    const classAdvice = Array.isArray(section3['班级层面建议']) ? section3['班级层面建议'] : [];
    const polishedStudentKey = Object.keys(section4).find((key) => key.includes('个体层面评价与建议'));
    const polishedStudent = polishedStudentKey && Array.isArray(section4[polishedStudentKey]) ? section4[polishedStudentKey] : [];
    const polishedClass = Array.isArray(section4['班级层面评价与建议']) ? section4['班级层面评价与建议'] : [];
    const traceGroups = [
      { title: '归因分析溯源', data: section5['归因分析溯源'] },
      { title: '建议生成溯源', data: section5['建议生成溯源'] },
      { title: '话术润色溯源', data: section5['话术润色溯源'] },
      { title: '一致性评估', data: section5['一致性评估结论'] }
    ];

    this.el.innerHTML = `
      <div class="te-report-page">
        ${renderReportHeader('学生个性化学习评估报告', meta['生成时间'])}

        <section class="te-hero-card te-hero-card--student">
          <div class="te-hero-main">
            <div class="te-chip-row">
              ${context.studentName ? `<span class="te-chip">👤 ${sanitizeText(context.studentName)}</span>` : ''}
              ${context.riskLevel ? `<span class="te-chip">📉 风险等级：${sanitizeText(context.riskLevel)}</span>` : ''}
              ${context.potentialLevel ? `<span class="te-chip">🧠 潜力评级：${sanitizeText(context.potentialLevel)}</span>` : ''}
            </div>
            <div class="te-hero-quote">${sanitizeText(section1['班级整体状态描述（或学生个体状态）']) || '暂无学生学习特质摘要。'}</div>
          </div>
          <div class="te-hero-side">
            <div>班级平均掌握 <strong>${sanitizeText(context.classAvgText || formatValue(section1['关键数据指标（均值、分布、趋势等）']?.['班级平均掌握水平']))}</strong></div>
            ${context.rankText ? `<div>排名前 <strong>${sanitizeText(context.rankText)}</strong></div>` : ''}
          </div>
        </section>

        <section class="te-section-block">
          <div class="te-section-title">📈 关键数据指标</div>
          <div class="te-metric-grid te-metric-grid--student">${metrics.map(renderMetricCard).join('')}</div>
        </section>

        <section class="te-section-block">
          <div class="te-section-title">📚 知识点掌握分析</div>
          <div class="te-two-col-grid">
            <div class="te-soft-panel">
              <div class="te-soft-panel__title is-good">↳ 优势领域（掌握率 ≥80%）</div>
              <div class="te-tag-list">${strongTags.length ? strongTags.map(renderGoodTag).join('') : '<span class="te-empty">暂无明显优势项</span>'}</div>
            </div>
            <div class="te-soft-panel">
              <div class="te-soft-panel__title is-risk">⚠ 薄弱环节（掌握率 ≤55% 重点关注）</div>
              <div class="te-tag-list">${weakTags.length ? weakTags.map(renderRiskTag).join('') : '<span class="te-empty">暂无薄弱项</span>'}</div>
              ${focus['近期表现'] ? `<div class="te-note-box">💡 原因：${sanitizeText(focus['近期表现'])}${focus['参与度趋势'] ? `，参与度趋势${sanitizeText(focus['参与度趋势'])}` : ''}。</div>` : ''}
            </div>
          </div>
        </section>

        <section class="te-section-block">
          <div class="te-section-title">🧩 归因分析报告（认知负荷 & 知识建构）</div>
          <div class="te-issue-list">
            ${issueRows.length ? issueRows.map((row, index) => renderStudentIssueCard(index + 1, row)).join('') : renderEmptyIssue('暂无学生归因分析文本。')}
          </div>
          ${summaryAdvice.length ? `
            <div class="te-summary-box">
              <div class="te-summary-title">⚠ 行为趋势与预警</div>
              <ul>${summaryAdvice.map((item) => `<li>${sanitizeText(item['建议模板'])}</li>`).join('')}</ul>
            </div>
          ` : ''}
        </section>

        <section class="te-section-block">
          <div class="te-section-title">🎯 个性化优化建议</div>
          <div class="te-advice-grid">
            <div class="te-advice-panel">
              <div class="te-advice-panel__title">🎓 给学生的建议</div>
              ${renderMergedAdvice(studentAdvice, polishedStudent)}
            </div>
            <div class="te-advice-panel">
              <div class="te-advice-panel__title">🧑‍🏫 给教师 / 班级层面建议</div>
              ${renderMergedAdvice(classAdvice, polishedClass)}
            </div>
          </div>
        </section>

        <section class="te-section-block">
          <div class="te-section-title">💬 建议依据与说明</div>
          ${renderTraceGroups(traceGroups, '暂无建议依据说明')}
        </section>
      </div>
    `;
  }
}

function renderReportHeader(title, generatedTime) {
  const dateText = generatedTime ? sanitizeText(String(generatedTime).slice(0, 10)) : new Date().toISOString().slice(0, 10);
  return `
    <div class="te-report-header">
      <div class="te-report-header__title">📘 ${sanitizeText(title)}</div>
      <div class="te-date-badge">📅 ${dateText}</div>
    </div>
  `;
}

function buildCourseMetrics(metrics = {}) {
  const cpi = metrics['课程掌握指数'] || {};
  const participation = metrics['班级活动参与度分布'] || {};
  const other = metrics['其他班级指标'] || {};
  return [
    metric('课程掌握指数 (CPI)', cpi['当前值'], cpi['当前值'], Array.isArray(cpi['趋势']) && cpi['趋势'].length ? `趋势：${cpi['趋势'].slice(-5).map((item) => formatValue(item)).join(' → ')}` : ''),
    metric('未来参与度预测', other['未来参与度预测'], other['未来参与度预测'], '课程层面预测值'),
    metric('活动参与均值', participation['均值'], participation['均值'], `中位数：${formatValue(participation['中位数'])}`),
    metric('参与度波动', participation['标准差'], participation['标准差'], `范围：${formatValue(participation['最小值'])}~${formatValue(participation['最大值'])}`),
    metric('知识点均值', averageObject(metrics['知识点掌握度']), averageObject(metrics['知识点掌握度']), `有效知识点：${Object.keys(metrics['知识点掌握度'] || {}).length}`)
  ].filter(Boolean);
}

function buildStudentMetrics(metrics = {}) {
  return [
    metric('SPI分数', metrics['SPI分数'], metrics['SPI分数'], Array.isArray(metrics['SPI趋势']) && metrics['SPI趋势'].length ? `趋势：${metrics['SPI趋势'].map((item) => formatValue(item)).join(' → ')}` : '趋势数据不足'),
    metric('PEIR（参与投入）', metrics['PEIR'], metrics['PEIR'], '错误后提升率'),
    metric('知识迁移率', metrics['知识迁移率'], metrics['知识迁移率'], `挑战偏好：${formatValue(metrics['挑战偏好'])}`),
    metric('答题稳定性', metrics['答题稳定性'], metrics['答题稳定性'], `适应指数：${formatValue(metrics['适应指数'])}`),
    metric('课堂参与频率', metrics['课堂参与频率'], metrics['课堂参与频率'], metrics['课堂参与频率'] <= 0.45 ? '⚠ 持续下降' : '保持关注'),
    metric('作业平均分', metrics['作业平均分'], metrics['作业平均分'], `班级平均掌握：${formatValue(metrics['班级平均掌握水平'])}`)
  ].filter(Boolean);
}

function metric(label, value, ratio, hint, color) {
  if (value == null || value === '') return null;
  const decimal = Number(value);
  const percent = Number.isFinite(decimal) ? Math.max(0, Math.min(100, Math.round((decimal <= 1 ? decimal * 100 : decimal)))) : 0;
  return {
    label: sanitizeText(label),
    value: formatValue(value),
    ratio: Number.isFinite(Number(ratio)) ? Math.max(0, Math.min(100, Math.round((Number(ratio) <= 1 ? Number(ratio) * 100 : Number(ratio))))) : percent,
    hint: sanitizeText(hint || ''),
    color
  };
}

function formatValue(value) {
  if (value == null || value === '') return '-';
  const num = Number(value);
  if (!Number.isFinite(num)) return sanitizeText(String(value));
  return formatDecimal(num);
}

function averageObject(map = {}) {
  const values = Object.values(map || {}).map(Number).filter((item) => Number.isFinite(item));
  if (!values.length) return 0;
  return values.reduce((sum, item) => sum + item, 0) / values.length;
}

function buildTopTags(map = {}, limit = 4, onlyStrong = false) {
  const rows = Object.entries(map || {})
    .map(([name, value]) => ({ name, value: Number(value) }))
    .filter((item) => Number.isFinite(item.value))
    .sort((a, b) => b.value - a.value)
    .filter((item) => !onlyStrong || item.value >= 0.75)
    .slice(0, limit);
  return rows.map((item) => `${sanitizeText(item.name)} ${toPercentNumber(item.value)}%`);
}

function buildWeakTags(list = []) {
  if (Array.isArray(list)) return list.map((item) => sanitizeText(item));
  if (!list) return [];
  return [sanitizeText(String(list))];
}

function renderMetricCard(metricItem = {}) {
  return `
    <div class="te-metric-card">
      <div class="te-metric-card__label">${sanitizeText(metricItem.label)}</div>
      <div class="te-metric-card__value">${sanitizeText(metricItem.value)}</div>
      <div class="te-metric-card__bar"><span style="width:${metricItem.ratio || 0}%;background:${metricItem.color || '#2f78c8'}"></span></div>
      <div class="te-metric-card__hint">${sanitizeText(metricItem.hint || '')}</div>
    </div>
  `;
}

function renderGoodTag(text) {
  return `<span class="te-pill is-good">${sanitizeText(text)}</span>`;
}

function renderRiskTag(text) {
  return `<span class="te-pill is-risk">${sanitizeText(text)}</span>`;
}

function renderCourseIssueCard(index, row = {}) {
  return `
    <div class="te-issue-card">
      <div class="te-issue-card__title">❶ 问题${index}：${sanitizeText(row['问题'] || '关键问题')}</div>
      <div class="te-issue-card__chips">
        ${row['归因原因'] ? `<span class="te-mini-chip">归因：${sanitizeText(row['归因原因'])}</span>` : ''}
        ${row['理论依据'] ? `<span class="te-mini-chip">理论：${sanitizeText(row['理论依据'])}</span>` : ''}
      </div>
      ${row['典型表现'] ? `<div class="te-issue-card__text">📌 ${sanitizeText(row['典型表现'])}</div>` : ''}
      ${row['引用知识库条目'] ? `<div class="te-issue-card__subtext">知识溯源：${sanitizeText(row['引用知识库条目'])}</div>` : ''}
    </div>
  `;
}

function renderStudentIssueCard(index, row = {}) {
  const reasons = Array.isArray(row['归因分析']) ? row['归因分析'] : [];
  return `
    <div class="te-issue-card">
      <div class="te-issue-card__title">❶ 关键问题${index}：${sanitizeText(row['识别出的关键问题'] || '学习问题')}</div>
      ${reasons.map((item) => `
        <div class="te-issue-subcard">
          <div class="te-issue-card__chips">
            ${item['归因原因'] ? `<span class="te-mini-chip">归因：${sanitizeText(item['归因原因'])}</span>` : ''}
            ${item['理论依据'] ? `<span class="te-mini-chip">理论：${sanitizeText(item['理论依据'])}</span>` : ''}
          </div>
          ${item['典型表现'] ? `<div class="te-issue-card__text">📌 ${sanitizeText(item['典型表现'])}</div>` : ''}
          ${item['引用知识库条目'] ? `<div class="te-issue-card__subtext">理论说明：${sanitizeText(item['引用知识库条目'])}</div>` : ''}
        </div>
      `).join('')}
    </div>
  `;
}

function renderEmptyIssue(text) {
  return `<div class="te-issue-card"><div class="te-issue-card__text">${sanitizeText(text)}</div></div>`;
}

function renderAdviceCard(item = {}) {
  const title = item['建议标题'] || item['建议内容'] || item['评价'] || '建议';
  const main = item['具体措施'] || item['实施要点'] || item['建议'] || '';
  const reason = item['对应归因'] || item['策略来源'] || '';
  return `
    <div class="te-advice-item">
      <div class="te-advice-item__title">${sanitizeText(title)}</div>
      ${main ? `<div class="te-advice-item__text">${sanitizeText(main)}</div>` : ''}
      ${reason ? `<div class="te-advice-item__hint">${sanitizeText(reason)}</div>` : ''}
    </div>
  `;
}

function renderMergedAdvice(primary = [], secondary = []) {
  const rows = [...(primary || []), ...(secondary || [])];
  if (!rows.length) return '<div class="te-empty">暂无建议内容</div>';
  return rows.map(renderAdviceCard).join('');
}

function normalizeTraceRows(input, groupTitle, subgroup = '') {
  if (!input) return [];
  if (Array.isArray(input)) {
    return input.flatMap((item) => {
      if (item && typeof item === 'object' && !Array.isArray(item)) return [{ groupTitle, subgroup, ...item }];
      return [{ groupTitle, subgroup, text: item }];
    });
  }
  if (typeof input === 'object') {
    return Object.entries(input).flatMap(([key, value]) => normalizeTraceRows(value, groupTitle, key));
  }
  return [{ groupTitle, subgroup, text: input }];
}

function renderTraceGroups(groups = [], emptyText = '暂无内容') {
  const validGroups = groups.filter((item) => item && item.data);
  if (!validGroups.length) {
    return `<div class="te-trace-grid"><div class="te-trace-panel"><div class="te-empty">${sanitizeText(emptyText)}</div></div></div>`;
  }
  return `
    <div class="te-trace-grid">
      ${validGroups.map((group) => renderTraceGroup(group.title, group.data)).join('')}
    </div>
  `;
}

function renderTraceGroup(title, data) {
  const rows = normalizeTraceRows(data, title);
  if (!rows.length) {
    return `
      <div class="te-trace-panel">
        <div class="te-trace-panel__title">${sanitizeText(title)}</div>
        <div class="te-empty">暂无内容</div>
      </div>
    `;
  }
  const subgroupMap = new Map();
  rows.forEach((row) => {
    const key = row.subgroup || '__root__';
    if (!subgroupMap.has(key)) subgroupMap.set(key, []);
    subgroupMap.get(key).push(row);
  });
  const body = [...subgroupMap.entries()].map(([subgroup, items]) => `
    <div class="te-trace-subgroup">
      ${subgroup !== '__root__' ? `<div class="te-trace-subgroup__title">${sanitizeText(subgroup)}</div>` : ''}
      <div class="te-trace-entry-list">${items.map(renderTraceEntry).join('')}</div>
    </div>
  `).join('');
  return `
    <div class="te-trace-panel">
      <div class="te-trace-panel__title">${sanitizeText(title)}</div>
      <div class="te-trace-panel__body">${body}</div>
    </div>
  `;
}

function renderTraceEntry(item = {}) {
  if (item.text) {
    return `<div class="te-trace-entry"><div class="te-trace-entry__text">${sanitizeText(item.text)}</div></div>`;
  }
  const lead = item['生成内容中的归因']
    || item['生成内容中的建议']
    || item['建议标题']
    || item['归因原文']
    || item['所用话术模板']
    || item['结论']
    || item['评价话术模板']
    || item['建议内容']
    || '说明';
  const detailParts = [
    item['对应的知识库条目'],
    item['对应策略库条目'],
    item['策略来源原文'],
    item['模板结构解析'],
    item['详细评估'],
    item['溯源说明'],
    item['模板来源'],
    item['建议话术模板'],
    item['衔接与语气'],
    item['对应知识库条目']
  ].filter(Boolean).map((part) => sanitizeText(part));
  return `
    <div class="te-trace-entry">
      <div class="te-trace-entry__lead">${sanitizeText(lead)}</div>
      ${detailParts.length ? `<div class="te-trace-entry__text">${detailParts.join('；')}</div>` : ''}
    </div>
  `;
}

function extractRiskText(text = '') {
  const safe = sanitizeText(text);
  if (!safe) return '状态概览';
  if (safe.includes('高风险')) return '高风险预警';
  if (safe.includes('中风险')) return '中风险关注';
  if (safe.includes('低风险')) return '低风险稳定';
  return '状态概览';
}

function sanitizeText(value) {
  return String(value ?? '')
    .replace(/\b(?:courseid|courseId|课程ID|stuid|stuId|学生ID)\s*[:：]?\s*[A-Za-z0-9_\-]+/gi, '')
    .replace(/\b[CU]_[A-Za-z0-9_\-]+\b/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
