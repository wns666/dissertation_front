import './styles.css';
import { createEvaluationApi } from './api/evaluation';
import { CourseJoinTrend } from './components/CourseJoinTrend';
import { StudentJoinHeatmap } from './components/StudentJoinHeatmap';
import { WeeklyMasteryExplorer } from './components/WeeklyMasteryExplorer';

function createLayout(container, initialCourseId, initialStuId) {
  container.innerHTML = `
    <div class="te-dashboard">
      <div class="te-dashboard__inner">
        <div class="te-toolbar">
          <input class="te-input" data-role="course-input" placeholder="请输入 courseid" value="${initialCourseId || ''}" />
          <input class="te-input" data-role="stu-input" placeholder="可选：请输入 stuid（填了则 KWA 走学生接口）" value="${initialStuId || ''}" />
          <button class="te-button" data-role="load-button">加载数据</button>
        </div>
        <div class="te-meta" data-role="meta"></div>
        <div class="te-alert te-alert--error" data-role="error" style="display:none;"></div>

        <div class="te-card">
          <div class="te-card__header">
            <div class="te-card__title">↔️ 📈 课程参与度变化趋势</div>
          </div>
          <div class="te-card__divider"></div>
          <div class="te-chart te-chart--trend" data-role="trend"></div>
        </div>

        <div class="te-card">
          <div class="te-card__header">
            <div class="te-card__title">↔️ 🔥 学生参与热力图</div>
            <div class="te-card__subtitle" data-role="subtitle">课程总体画像：高等数学</div>
          </div>
          <div class="te-card__divider"></div>
          <div class="te-chart te-chart--heatmap" data-role="heatmap"></div>
        </div>

        <div class="te-card">
          <div class="te-card__header">
            <div class="te-card__title">↔️ 🧠 KWA / 关键字 / 能力 / 知识单元周视图</div>
            <div class="te-card__subtitle">底部滑块可切换教学周，悬停可查看掌握度</div>
          </div>
          <div class="te-card__divider"></div>
          <div class="te-chart te-chart--mastery" data-role="mastery"></div>
        </div>
      </div>
    </div>
  `;

  return {
    input: container.querySelector('[data-role="course-input"]'),
    stuInput: container.querySelector('[data-role="stu-input"]'),
    button: container.querySelector('[data-role="load-button"]'),
    error: container.querySelector('[data-role="error"]'),
    meta: container.querySelector('[data-role="meta"]'),
    subtitle: container.querySelector('[data-role="subtitle"]'),
    trendEl: container.querySelector('[data-role="trend"]'),
    heatmapEl: container.querySelector('[data-role="heatmap"]'),
    masteryEl: container.querySelector('[data-role="mastery"]')
  };
}

export function createDashboard(container, options = {}) {
  if (!container) {
    throw new Error('挂载节点不能为空');
  }

  const {
    courseId = 'C_770738',
    studentId = '',
    courseName = '高等数学',
    baseURL = '',
    request,
    endpoints,
    useMock = false,
    autoLoad = true,
    onLoaded,
    onError
  } = options;

  const refs = createLayout(container, courseId, studentId);
  const api = createEvaluationApi({ baseURL, request, endpoints, useMock });
  const trend = new CourseJoinTrend(refs.trendEl);
  const heatmap = new StudentJoinHeatmap(refs.heatmapEl);
  const mastery = new WeeklyMasteryExplorer(refs.masteryEl);

  async function loadData(targetCourseId, targetStudentId) {
    refs.error.style.display = 'none';
    refs.button.disabled = true;
    refs.button.textContent = '加载中...';

    try {
      const [courseJoinResp, studentJoinResp, kwaResp, studentNameMap] = await Promise.all([
        api.getCourseJoin(targetCourseId),
        api.getStudentJoin(targetCourseId),
        api.getKwa(targetCourseId, targetStudentId),
        api.getStudentNameMap()
      ]);

      if (courseJoinResp.code !== 200) throw new Error(courseJoinResp.msg || '课程参与度接口返回异常');
      if (studentJoinResp.code !== 200) throw new Error(studentJoinResp.msg || '学生热力图接口返回异常');
      if (kwaResp.code !== 200) throw new Error(kwaResp.msg || 'KWA 接口返回异常');

      trend.render(courseJoinResp.data);
      heatmap.render(studentJoinResp.data, studentNameMap, courseName);
      mastery.render(kwaResp.data, {
        title: targetStudentId ? '学生画像' : '课程画像',
        identityText: targetStudentId ? `stuid：${targetStudentId}` : `courseid：${targetCourseId}`
      });
      refs.subtitle.textContent = `课程总体画像：${courseName}`;
      refs.meta.innerHTML = `
        <span class="te-chip">courseid：${targetCourseId}</span>
        ${targetStudentId ? `<span class="te-chip">stuid：${targetStudentId}</span>` : '<span class="te-chip">KWA 当前走课程接口</span>'}
        <span class="te-chip">统一前缀：/evaluation/dissertation</span>
        <span class="te-chip">周视图已支持滑块切换</span>
      `;

      onLoaded?.({
        courseJoin: courseJoinResp.data,
        studentJoin: studentJoinResp.data,
        kwa: kwaResp.data
      });
    } catch (error) {
      refs.error.textContent = error.message || '加载失败';
      refs.error.style.display = 'block';
      onError?.(error);
    } finally {
      refs.button.disabled = false;
      refs.button.textContent = '加载数据';
    }
  }

  refs.button.addEventListener('click', () => {
    loadData(refs.input.value.trim(), refs.stuInput.value.trim());
  });

  const resizeHandler = () => {
    trend.resize();
    heatmap.resize();
    mastery.resize();
  };

  window.addEventListener('resize', resizeHandler);

  if (autoLoad) {
    loadData(courseId, studentId);
  }

  return {
    reload(nextCourseId, nextStudentId = refs.stuInput.value.trim()) {
      if (nextCourseId) refs.input.value = nextCourseId;
      refs.stuInput.value = nextStudentId || '';
      return loadData(refs.input.value.trim(), refs.stuInput.value.trim());
    },
    destroy() {
      window.removeEventListener('resize', resizeHandler);
      trend.destroy();
      heatmap.destroy();
      mastery.destroy();
      container.innerHTML = '';
    }
  };
}
