import * as echarts from 'echarts';
import { colorByValue } from '../utils/grade';
import { toPercentNumber } from '../utils/format';

export class KnowledgeUnitTreeChart {
  constructor(el) {
    this.chart = echarts.init(el);
  }

  render(title, subtitle, unitMap = {}) {
    const treeData = [{
      name: '知识单元',
      children: Object.entries(unitMap || {}).map(([unitName, keywordMap]) => ({
        name: unitName,
        children: Object.entries(keywordMap || {}).map(([keyword, value]) => ({
          name: keyword,
          value: toPercentNumber(value),
          raw: value
        }))
      }))
    }];

    this.chart.setOption({
      tooltip: {
        trigger: 'item',
        formatter(params) {
          if (typeof params.data?.value === 'number') return `${params.treePathInfo.map((item) => item.name).slice(1).join(' / ')}<br/>掌握度：${params.data.value}%`;
          return params.name;
        }
      },
      graphic: [
        { type: 'text', left: 0, top: 0, style: { text: title, fill: '#7ea8eb', font: '700 18px sans-serif' } },
        { type: 'text', left: 0, top: 28, style: { text: subtitle, fill: '#39465d', font: '700 14px sans-serif' } },
        { type: 'text', left: 0, top: 56, style: { text: '● 优    ● 良    ● 中    ● 差', fill: '#5a6475', font: '700 13px sans-serif' } },
        { type: 'circle', left: 4, top: 60, shape: { r: 4 }, style: { fill: '#7add85' } },
        { type: 'circle', left: 44, top: 60, shape: { r: 4 }, style: { fill: '#4c79ff' } },
        { type: 'circle', left: 84, top: 60, shape: { r: 4 }, style: { fill: '#f2df00' } },
        { type: 'circle', left: 124, top: 60, shape: { r: 4 }, style: { fill: '#f39e90' } }
      ],
      series: [{
        type: 'tree',
        data: treeData,
        top: 88,
        left: '8%',
        right: '10%',
        bottom: 20,
        orient: 'LR',
        expandAndCollapse: false,
        symbol: 'circle',
        symbolSize: 10,
        lineStyle: { color: '#c7c7c7', width: 2, curveness: 0.5 },
        label: {
          position: 'left',
          align: 'right',
          color: '#707986',
          fontSize: 12
        },
        leaves: {
          label: {
            position: 'right',
            align: 'left',
            formatter(params) {
              return `${params.name} ${params.data?.value ?? 0}%`;
            }
          }
        },
        itemStyle: {
          color(params) {
            if (typeof params.data?.raw === 'number') return colorByValue(params.data.raw);
            return '#d7d7d7';
          },
          borderColor: '#fff',
          borderWidth: 1
        }
      }]
    }, true);
  }

  resize() { this.chart.resize(); }
  destroy() { this.chart.dispose(); }
}
