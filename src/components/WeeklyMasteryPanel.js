import * as echarts from 'echarts';
import { getOrderedWeekEntries, toPercentNumber } from '../utils/format';

export class WeeklyMasteryPanel {
  constructor(el, type = 'bar') {
    this.el = el;
    this.type = type;
    this.chart = echarts.init(el);
  }

  render(title, weekLabel, weekValue) {
    if (title === '知识单元') {
      this.renderTree(title, weekLabel, weekValue);
      return;
    }
    if (title === '能力') {
      this.renderRadar(title, weekLabel, weekValue);
      return;
    }
    this.renderBar(title, weekLabel, weekValue);
  }

  renderRadar(title, weekLabel, valueMap = {}) {
    const items = Object.entries(valueMap || {}).map(([name, value]) => ({ name, value: toPercentNumber(value) }));
    this.chart.setOption({
      tooltip: { trigger: 'item', formatter: ({ name, value }) => `${name}<br/>掌握度：${value}%` },
      radar: {
        center: ['50%', '55%'], radius: '68%', splitNumber: 5,
        axisName: { color: '#aeb7c4', fontSize: 14 },
        splitLine: { lineStyle: { color: '#d8e0ec' } },
        splitArea: { areaStyle: { color: ['#fff', '#fafcff'] } },
        axisLine: { lineStyle: { color: '#d8e0ec' } },
        indicator: items.map((item) => ({ name: item.name, max: 100 }))
      },
      graphic: [{ type: 'text', left: 0, top: 0, style: { text: `${title} · ${weekLabel}`, fill: '#97a1af', font: '700 15px sans-serif' } }],
      series: [{ type: 'radar', symbol: 'circle', symbolSize: 9, data: [{ value: items.map((item) => item.value), areaStyle: { color: 'rgba(123, 211, 113, 0.45)' }, lineStyle: { color: '#41c83c', width: 3 }, itemStyle: { color: '#73c85a' } }] }]
    }, true);
  }

  renderBar(title, weekLabel, valueMap = {}) {
    const items = Object.entries(valueMap || {}).map(([name, value]) => ({ name, value: toPercentNumber(value) })).sort((a, b) => b.value - a.value);
    this.chart.setOption({
      grid: { top: 46, left: 180, right: 40, bottom: 24 },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, formatter: (params) => `${params[0].name}<br/>掌握度：${params[0].value}%` },
      xAxis: { type: 'value', max: 100, axisLabel: { formatter: '{value}%', color: '#8c97a8' }, splitLine: { lineStyle: { color: '#edf1f7' } } },
      yAxis: { type: 'category', data: items.map((item) => item.name), inverse: true, axisTick: { show: false }, axisLine: { show: false }, axisLabel: { color: '#8c97a8', fontSize: 13 } },
      graphic: [{ type: 'text', left: 0, top: 0, style: { text: `${title} · ${weekLabel}`, fill: '#97a1af', font: '700 15px sans-serif' } }],
      series: [{ type: 'bar', data: items.map((item) => item.value), barWidth: 18, itemStyle: { color: colorByValue, borderRadius: [0, 8, 8, 0] }, label: { show: true, position: 'right', formatter: '{c}%', color: '#7d8fad', fontWeight: 700 } }]
    }, true);
  }

  renderTree(title, weekLabel, unitMap = {}) {
    const treeData = [{
      name: title,
      children: Object.entries(unitMap || {}).map(([unitName, children]) => ({
        name: unitName,
        children: Object.entries(children || {}).map(([name, value]) => ({ name, value: toPercentNumber(value) }))
      }))
    }];
    this.chart.setOption({
      tooltip: { trigger: 'item', formatter: (params) => typeof params.value === 'number' ? `${params.name}<br/>掌握度：${params.value}%` : params.name },
      graphic: [{ type: 'text', left: 0, top: 0, style: { text: `${title} · ${weekLabel}`, fill: '#97a1af', font: '700 15px sans-serif' } }],
      series: [{ type: 'tree', data: treeData, top: 48, left: 40, bottom: 20, right: 80, symbolSize: 12, roam: true, orient: 'LR', expandAndCollapse: false, lineStyle: { color: '#c7c7c7', width: 2, curveness: 0.45 }, label: { position: 'left', verticalAlign: 'middle', align: 'right', fontSize: 13, color: '#757575' }, leaves: { label: { position: 'right', align: 'left', formatter: (params) => `${params.name} ${params.value}%` } }, itemStyle: { color: (params) => typeof params.data?.value === 'number' ? colorByValue({ value: params.data.value }) : '#d8d8d8', borderColor: '#fff', borderWidth: 1 } }]
    }, true);
  }

  resize() { this.chart.resize(); }
  destroy() { this.chart.dispose(); }
}

function colorByValue(params) {
  const value = typeof params === 'number' ? params : params.value;
  if (value >= 80) return '#7adf8b';
  if (value >= 60) return '#4f7df1';
  if (value >= 40) return '#efe900';
  return '#f1a098';
}

export function getWeekEntries(map = {}) {
  return getOrderedWeekEntries(map);
}
