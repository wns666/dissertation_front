import * as echarts from 'echarts';
import { getNonEmptyWeekCount, getOrderedWeekEntries, toPercentNumber } from '../utils/format';

const TAB_CONFIG = [
  { key: '能力', label: '能力画像' },
  { key: '关键字', label: '关键字画像' },
  { key: 'kwa', label: 'KWA画像' },
  { key: '知识单元', label: '知识单元画像' }
];

export class WeeklyMasteryExplorer {
  constructor(el) {
    this.root = el;
    this.activeTab = '能力';
    this.weekIndex = 0;
    this.dataset = null;
    this.chart = null;
    this.build();
  }

  build() {
    this.root.innerHTML = `
      <div class="te-mastery">
        <div class="te-mastery__toolbar">
          <div class="te-tabs" data-role="tabs"></div>
          <div class="te-mastery__meta" data-role="meta"></div>
        </div>
        <div class="te-mastery__chart" data-role="chart"></div>
        <div class="te-slider">
          <button class="te-slider__arrow" data-role="prev" type="button">‹</button>
          <input class="te-slider__range" data-role="range" type="range" min="0" max="0" step="1" value="0" />
          <button class="te-slider__arrow" data-role="next" type="button">›</button>
        </div>
      </div>
    `;

    this.tabsEl = this.root.querySelector('[data-role="tabs"]');
    this.metaEl = this.root.querySelector('[data-role="meta"]');
    this.chartEl = this.root.querySelector('[data-role="chart"]');
    this.rangeEl = this.root.querySelector('[data-role="range"]');
    this.prevEl = this.root.querySelector('[data-role="prev"]');
    this.nextEl = this.root.querySelector('[data-role="next"]');
    this.chart = echarts.init(this.chartEl);

    this.tabsEl.innerHTML = TAB_CONFIG.map((item) => `
      <button class="te-tab ${item.key === this.activeTab ? 'is-active' : ''}" data-tab="${item.key}" type="button">${item.label}</button>
    `).join('');

    this.tabsEl.addEventListener('click', (event) => {
      const button = event.target.closest('[data-tab]');
      if (!button) return;
      this.activeTab = button.dataset.tab;
      this.syncTabs();
      this.renderChart();
    });

    this.rangeEl.addEventListener('input', () => {
      this.weekIndex = Number(this.rangeEl.value);
      this.renderChart();
    });

    this.prevEl.addEventListener('click', () => this.moveWeek(-1));
    this.nextEl.addEventListener('click', () => this.moveWeek(1));
  }

  render(dataset, options = {}) {
    this.dataset = dataset || {};
    this.title = options.title || '';
    this.identityText = options.identityText || '';
    const weekEntries = getOrderedWeekEntries(this.dataset[this.activeTab] || {});
    this.weekIndex = Math.max(0, weekEntries.findLastIndex(([, value]) => this.hasData(value)));
    if (this.weekIndex < 0) this.weekIndex = 0;
    this.syncSlider();
    this.syncTabs();
    this.renderChart();
  }

  moveWeek(offset) {
    const nextIndex = Math.max(0, Math.min(Number(this.rangeEl.max), this.weekIndex + offset));
    this.weekIndex = nextIndex;
    this.rangeEl.value = String(nextIndex);
    this.renderChart();
  }

  syncTabs() {
    [...this.tabsEl.querySelectorAll('[data-tab]')].forEach((button) => {
      button.classList.toggle('is-active', button.dataset.tab === this.activeTab);
    });
    this.syncSlider();
  }

  syncSlider() {
    const weekEntries = getOrderedWeekEntries(this.dataset?.[this.activeTab] || {});
    const max = Math.max(weekEntries.length - 1, 0);
    this.weekIndex = Math.min(this.weekIndex, max);
    this.rangeEl.max = String(max);
    this.rangeEl.value = String(this.weekIndex);
    this.prevEl.disabled = this.weekIndex <= 0;
    this.nextEl.disabled = this.weekIndex >= max;
  }

  renderChart() {
    const currentMap = this.dataset?.[this.activeTab] || {};
    const weekEntries = getOrderedWeekEntries(currentMap);
    const safeIndex = Math.min(this.weekIndex, Math.max(weekEntries.length - 1, 0));
    const [currentWeek, currentValue = {}] = weekEntries[safeIndex] || ['第1周', {}];
    this.weekIndex = safeIndex;
    this.rangeEl.value = String(safeIndex);
    this.prevEl.disabled = this.weekIndex <= 0;
    this.nextEl.disabled = this.weekIndex >= Math.max(weekEntries.length - 1, 0);

    const evaluatedCount = Math.max(
      ...TAB_CONFIG.map((item) => getNonEmptyWeekCount(this.dataset?.[item.key] || {})),
      0
    );
    this.metaEl.textContent = `当前展示第${safeIndex + 1}周，已评价${evaluatedCount}周${this.identityText ? ` · ${this.identityText}` : ''}`;

    if (this.activeTab === '知识单元') {
      this.renderKnowledgeTree(currentWeek, currentValue);
      return;
    }

    const items = Object.entries(currentValue || {})
      .map(([name, value]) => ({ name, value: toPercentNumber(value) }))
      .sort((a, b) => b.value - a.value)
      .slice(0, this.activeTab === '能力' ? 10 : 18);

    if (this.activeTab === '能力') {
      this.renderRadar(currentWeek, items);
    } else {
      this.renderBar(currentWeek, items);
    }
  }

  renderRadar(weekLabel, items) {
    this.chart.setOption({
      animation: true,
      tooltip: {
        trigger: 'item',
        formatter: ({ name, value }) => `${name}<br/>掌握度：${value}%`
      },
      legend: {
        top: 0,
        itemWidth: 34,
        itemHeight: 18,
        textStyle: { color: '#555', fontSize: 16 },
        data: ['个人能力值']
      },
      radar: {
        center: ['50%', '50%'],
        radius: '70%',
        splitNumber: 5,
        axisName: { color: '#b2b2b2', fontSize: 13 },
        splitLine: { lineStyle: { color: '#d3dae6' } },
        splitArea: { areaStyle: { color: ['#fff', '#fafcff'] } },
        axisLine: { lineStyle: { color: '#d3dae6' } },
        indicator: items.map((item) => ({ name: item.name, max: 100 }))
      },
      graphic: [
        {
          type: 'text',
          left: 0,
          top: 0,
          style: { text: `${weekLabel} · ${this.title}`, fill: '#999', font: '700 15px sans-serif' }
        }
      ],
      series: [
        {
          name: '个人能力值',
          type: 'radar',
          symbol: 'circle',
          symbolSize: 10,
          data: [
            {
              value: items.map((item) => item.value),
              name: '个人能力值',
              areaStyle: { color: 'rgba(123, 211, 113, 0.45)' },
              lineStyle: { color: '#41c83c', width: 3 },
              itemStyle: { color: '#73c85a' }
            }
          ]
        }
      ]
    }, true);
  }

  renderBar(weekLabel, items) {
    this.chart.setOption({
      animation: true,
      grid: { top: 56, left: 160, right: 40, bottom: 30 },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter(params) {
          const row = params[0];
          return `${row.name}<br/>掌握度：${row.value}%`;
        }
      },
      xAxis: {
        type: 'value',
        max: 100,
        axisLabel: { formatter: '{value}%', color: '#8c97a8' },
        splitLine: { lineStyle: { color: '#edf1f7' } }
      },
      yAxis: {
        type: 'category',
        data: items.map((item) => item.name),
        inverse: true,
        axisTick: { show: false },
        axisLine: { show: false },
        axisLabel: { color: '#8c97a8', fontSize: 13 }
      },
      graphic: [
        {
          type: 'text',
          left: 0,
          top: 0,
          style: { text: `${weekLabel} · ${this.title}`, fill: '#999', font: '700 15px sans-serif' }
        }
      ],
      series: [
        {
          type: 'bar',
          data: items.map((item) => item.value),
          barWidth: 18,
          itemStyle: {
            color(params) {
              const value = params.value;
              if (value >= 80) return '#7adf8b';
              if (value >= 60) return '#4f7df1';
              if (value >= 40) return '#efe900';
              return '#f1a098';
            },
            borderRadius: [0, 8, 8, 0]
          },
          label: {
            show: true,
            position: 'right',
            formatter: '{c}%',
            color: '#7d8fad',
            fontWeight: 700
          }
        }
      ]
    }, true);
  }

  renderKnowledgeTree(weekLabel, unitMap) {
    const treeData = [{
      name: '知识单元',
      children: Object.entries(unitMap || {}).map(([unitName, children]) => ({
        name: unitName,
        children: Object.entries(children || {}).map(([name, value]) => ({
          name,
          value: toPercentNumber(value)
        }))
      }))
    }];

    this.chart.setOption({
      animation: true,
      tooltip: {
        trigger: 'item',
        formatter(params) {
          if (typeof params.value === 'number') return `${params.name}<br/>掌握度：${params.value}%`;
          return params.name;
        }
      },
      graphic: [
        {
          type: 'text',
          left: 0,
          top: 0,
          style: { text: `${weekLabel} · ${this.title}`, fill: '#999', font: '700 15px sans-serif' }
        }
      ],
      series: [
        {
          type: 'tree',
          data: treeData,
          top: 50,
          left: 40,
          bottom: 20,
          right: 80,
          symbolSize: 12,
          roam: true,
          orient: 'LR',
          expandAndCollapse: false,
          lineStyle: { color: '#c7c7c7', width: 2, curveness: 0.45 },
          label: {
            position: 'left',
            verticalAlign: 'middle',
            align: 'right',
            fontSize: 13,
            color: '#757575'
          },
          leaves: {
            label: {
              position: 'right',
              align: 'left',
              formatter(params) {
                const value = typeof params.value === 'number' ? ` ${params.value}%` : '';
                return `${params.name}${value}`;
              }
            }
          },
          itemStyle: {
            color(params) {
              if (typeof params.data?.value !== 'number') return '#d8d8d8';
              const value = params.data.value;
              if (value >= 80) return '#7adf8b';
              if (value >= 60) return '#4f7df1';
              if (value >= 40) return '#efe900';
              return '#f1a098';
            },
            borderColor: '#fff',
            borderWidth: 1
          }
        }
      ]
    }, true);
  }

  hasData(value) {
    return value && typeof value === 'object' ? Object.keys(value).length > 0 : Boolean(value);
  }

  resize() {
    this.chart?.resize();
  }

  destroy() {
    this.chart?.dispose();
    this.root.innerHTML = '';
  }
}
