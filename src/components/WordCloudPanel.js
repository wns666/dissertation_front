import { bgByValue, getGradeMeta } from '../utils/grade';
import { toPercentNumber } from '../utils/format';

const ANGLES = [0, 37, 74, 111, 148, 185, 222, 259, 296, 333, 24, 61, 98, 135, 172, 209, 246, 283, 320];

export class WordCloudPanel {
  constructor(el) {
    this.el = el;
  }

  render(title, subtitle, valueMap = {}) {
    const items = Object.entries(valueMap || {})
      .map(([name, value]) => ({ name, value: Number(value) }))
      .filter((item) => Number.isFinite(item.value))
      .sort((a, b) => b.value - a.value);

    const words = items.map((item, index) => {
      const meta = getGradeMeta(item.value);
      const size = Math.max(18, Math.round(14 + (items.length - index) * 1.8));
      const radius = 10 + (index % 6) * 7 + Math.floor(index / 6) * 8;
      const angle = ANGLES[index % ANGLES.length];
      const rotate = (index % 5 === 0 ? -45 : index % 4 === 0 ? 90 : 0);
      const x = 50 + Math.cos(angle * Math.PI / 180) * radius;
      const y = 50 + Math.sin(angle * Math.PI / 180) * radius * 0.7;
      return `
        <span
          class="te-word-cloud__word"
          style="left:${x}%;top:${y}%;font-size:${size}px;color:${meta.color};background:${bgByValue(item.value)};transform:translate(-50%,-50%) rotate(${rotate}deg);"
          title="${item.name}：${toPercentNumber(item.value)}%"
        >${item.name}</span>`;
    }).join('');

    this.el.innerHTML = `
      <div class="te-panel-head">
        <div>
          <div class="te-panel-title">${title}</div>
          <div class="te-panel-subtitle">${subtitle}</div>
        </div>
        <div class="te-panel-actions">📄 ↻ ⇩</div>
      </div>
      <div class="te-grade-legend">
        ${['优', '良', '中', '差'].map((grade) => `<span class="te-grade-chip is-${grade}">${grade}</span>`).join('')}
      </div>
      <div class="te-word-cloud">${words || '<div class="te-empty">当前教学周暂无关键字数据</div>'}</div>
    `;
  }

  resize() {}
  destroy() { this.el.innerHTML = ''; }
}
