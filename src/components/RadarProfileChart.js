import * as echarts from 'echarts';
import { toPercentNumber } from '../utils/format';

export class RadarProfileChart {
  constructor(el) {
    this.chart = echarts.init(el);
  }

  render(map = {}, title = '', options = {}) {
    const {
      legendName = '个人能力值',
      expectedName = '期望值',
      showExpected = true
    } = options;
    const items = Object.entries(map || {}).map(([name, value]) => ({ name, value: toPercentNumber(value) }));
    const actualValues = items.map((item) => item.value);
    const expected = items.map(() => 100);

    this.chart.setOption({
      tooltip: {
        trigger: 'item',
        formatter() {
          return items.map((item, index) => `${item.name}：${actualValues[index]}%`).join('<br/>');
        }
      },
      legend: {
        top: 0,
        right: 10,
        itemWidth: 24,
        itemHeight: 14,
        data: showExpected ? [expectedName, legendName] : [legendName],
        textStyle: { color: '#5b6574', fontSize: 14, fontWeight: 700 }
      },
      radar: {
        center: ['52%', '56%'],
        radius: '72%',
        splitNumber: 5,
        axisName: { color: '#b4bac5', fontSize: 14 },
        splitLine: { lineStyle: { color: '#d4dae4' } },
        splitArea: { areaStyle: { color: ['#fff', '#fafcff'] } },
        axisLine: { lineStyle: { color: '#d4dae4' } },
        indicator: items.map((item) => ({ name: item.name, max: 100 }))
      },
      graphic: [
        { type: 'text', left: 0, top: 0, style: { text: title, fill: '#222f45', font: '700 18px sans-serif' } }
      ],
      series: [{
        type: 'radar',
        symbol: 'circle',
        symbolSize: 9,
        data: [
          ...(showExpected ? [{
            value: expected,
            name: expectedName,
            areaStyle: { color: 'rgba(76, 121, 255, 0.08)' },
            lineStyle: { color: '#4c79ff', width: 2 },
            itemStyle: { color: '#4c79ff' }
          }] : []),
          {
            value: items.map((item) => item.value),
            name: legendName,
            areaStyle: { color: 'rgba(122, 221, 133, 0.45)' },
            lineStyle: { color: '#6fcd62', width: 3 },
            itemStyle: { color: '#6fcd62' }
          }
        ]
      }]
    }, true);
  }

  resize() { this.chart.resize(); }
  destroy() { this.chart.dispose(); }
}
