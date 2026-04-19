export function createDashboard(container, options = {}) {
  if (!container) throw new Error('挂载节点不能为空');
  const {
    appUrl = '/',
    route = '/evaluation/stuUintEva',
    courseId = '',
    studentId = '',
    width = '100%',
    height = '100vh'
  } = options;

  const iframe = document.createElement('iframe');
  iframe.style.width = width;
  iframe.style.height = height;
  iframe.style.border = '0';
  iframe.style.borderRadius = '16px';
  iframe.style.background = '#fff';
  iframe.src = buildUrl(appUrl, route, courseId, studentId);
  container.innerHTML = '';
  container.appendChild(iframe);

  return {
    reload(next = {}) {
      iframe.src = buildUrl(
        next.appUrl || appUrl,
        next.route || route,
        next.courseId ?? courseId,
        next.studentId ?? studentId
      );
    },
    destroy() {
      iframe.remove();
      container.innerHTML = '';
    }
  };
}

function buildUrl(appUrl, route, courseId, studentId) {
  const url = new URL(route, typeof window !== 'undefined' ? window.location.origin : 'http://localhost');
  if (courseId) url.searchParams.set('courseid', courseId);
  if (studentId) url.searchParams.set('stuid', studentId);
  const base = String(appUrl || '/').replace(/\/$/, '');
  return `${base}${url.pathname}${url.search}`;
}
