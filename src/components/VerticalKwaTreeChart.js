import * as echarts from 'echarts';
import { colorByValue } from '../utils/grade';
import { toPercentNumber } from '../utils/format';

export class VerticalKwaTreeChart {
  constructor(el) {
    this.chart = echarts.init(el);
  }

  render(title, subtitle, valueMap = {}) {
    const items = Object.entries(valueMap || {})
      .map(([name, value]) => ({ name, raw: Number(value), value: toPercentNumber(value) }))
      .filter((item) => Number.isFinite(item.raw))
      .sort((a, b) => b.value - a.value)
      .slice(0, 18);

    this.chart.setOption({
      animation: true,
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter(params) {
          const row = params[0];
          return `${row.axisValue}<br/>掌握度：${row.data}%`;
        }
      },
      grid: { top: 86, left: 56, right: 28, bottom: 110 },
      graphic: [
        { type: 'text', left: 0, top: 0, style: { text: title, fill: '#7ea8eb', font: '700 18px sans-serif' } },
        { type: 'text', left: 0, top: 28, style: { text: subtitle, fill: '#39465d', font: '700 14px sans-serif' } },
        { type: 'text', left: 0, top: 56, style: { text: '● 优    ● 良    ● 中    ● 差', fill: '#5a6475', font: '700 13px sans-serif' } },
        { type: 'circle', left: 4, top: 60, shape: { r: 4 }, style: { fill: '#7add85' } },
        { type: 'circle', left: 44, top: 60, shape: { r: 4 }, style: { fill: '#4c79ff' } },
        { type: 'circle', left: 84, top: 60, shape: { r: 4 }, style: { fill: '#f2df00' } },
        { type: 'circle', left: 124, top: 60, shape: { r: 4 }, style: { fill: '#f39e90' } }
      ],
      xAxis: {
        type: 'category',
        data: items.map((item) => item.name),
        axisTick: { show: false },
        axisLabel: {
          interval: 0,
          rotate: 40,
          color: '#7d8fad',
          fontSize: 12,
          formatter(value) {
            return value.length > 10 ? `${value.slice(0, 10)}…` : value;
          }
        },
        axisLine: { lineStyle: { color: '#dbe3ef' } }
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: 100,
        axisLabel: { formatter: '{value}%', color: '#8c97a8' },
        splitLine: { lineStyle: { color: '#edf1f7' } }
      },
      series: [
        {
          type: 'bar',
          data: items.map((item) => ({ value: item.value, itemStyle: { color: colorByValue(item.raw) } })),
          barWidth: 24,
          label: {
            show: true,
            position: 'top',
            color: '#65748c',
            fontWeight: 700,
            formatter: '{c}%'
          },
          itemStyle: {
            borderRadius: [8, 8, 0, 0]
          }
        }
      ]
    }, true);
  }

  resize() { this.chart.resize(); }
  destroy() { this.chart.dispose(); }
}
