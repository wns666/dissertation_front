export class ReportView {
  constructor(el) {
    this.el = el;
  }

  render(data = {}, title = '') {
    const entries = Object.entries(data || {});
    this.el.innerHTML = `
      <div class="te-report">
        ${title ? `<div class="te-report__title">${title}</div>` : ''}
        ${entries.map(([section, value]) => `
          <section class="te-report__section">
            <h3>${section}</h3>
            ${renderValue(value)}
          </section>
        `).join('')}
      </div>
    `;
  }
}

function renderValue(value) {
  if (value == null) return '<p class="te-report__text">-</p>';
  if (typeof value !== 'object' || Array.isArray(value)) return `<p class="te-report__text">${value}</p>`;
  const rows = Object.entries(value);
  if (!rows.length) return '<p class="te-report__text">暂无内容</p>';
  return `
    <div class="te-report__list">
      ${rows.map(([k, v]) => `
        <div class="te-report__item">
          <div class="te-report__key">${k}</div>
          <div class="te-report__val">${typeof v === 'object' ? renderNested(v) : v}</div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderNested(obj) {
  const rows = Object.entries(obj || {});
  return rows.map(([k, v]) => `${k}：${typeof v === 'object' ? JSON.stringify(v) : v}`).join('<br/>');
}
