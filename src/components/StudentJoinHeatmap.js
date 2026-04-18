import * as echarts from 'echarts';
import { buildWeekLabel, toPercentNumber } from '../utils/format';

export class StudentJoinHeatmap {
  constructor(el) {
    this.chart = echarts.init(el);
  }

  render(studentJoinMap, studentNameMap = {}, courseName = '高等数学') {
    const ids = Object.keys(studentJoinMap || {});
    const rows = ids.map((id) => studentJoinMap[id] || []);
    const maxLength = rows.reduce((max, row) => Math.max(max, row.length), 0);
    const historyLength = maxLength > 0 ? maxLength - 1 : 0;

    const xLabels = Array.from({ length: historyLength }, (_, index) => buildWeekLabel(index));
    if (maxLength > 0) xLabels.push('预测');

    const studentNames = ids.map((id) => studentNameMap[id] || id);
    const actualHeatData = [];
    const forecastHeatData = [];

    rows.forEach((row, rowIndex) => {
      row.forEach((value, colIndex) => {
        const percent = toPercentNumber(value);
        if (colIndex === row.length - 1) {
          forecastHeatData.push([colIndex, rowIndex, percent]);
        } else {
          actualHeatData.push([colIndex, rowIndex, percent]);
        }
      });
    });

    this.chart.setOption({
      animation: true,
      grid: { top: 90, left: 140, right: 140, bottom: 90 },
      tooltip: {
        position: 'top',
        backgroundColor: 'rgba(50,50,50,0.88)',
        borderWidth: 0,
        textStyle: { color: '#fff', fontSize: 16 },
        formatter(params) {
          const [x, y, value] = params.data;
          return `${studentNames[y]}<br/>${xLabels[x]}：${value}%`;
        }
      },
      xAxis: {
        type: 'category',
        data: xLabels,
        splitArea: { show: false },
        axisLine: { lineStyle: { color: '#d7dee8' } },
        axisTick: { show: false },
        axisLabel: { color: '#4e5663', fontSize: 16, fontWeight: 700, margin: 16 }
      },
      yAxis: {
        type: 'category',
        data: studentNames,
        inverse: true,
        splitArea: { show: false },
        axisLine: { lineStyle: { color: '#d7dee8' } },
        axisTick: { show: false },
        axisLabel: { color: '#4e5663', fontSize: 16, fontWeight: 700, margin: 14 }
      },
      visualMap: {
        min: 0,
        max: 100,
        calculable: false,
        orient: 'vertical',
        right: 24,
        top: 'center',
        itemHeight: 230,
        itemWidth: 22,
        text: ['高', '低'],
        textGap: 14,
        textStyle: { color: '#555', fontSize: 16, fontWeight: 700 },
        inRange: { color: ['#d9d9d9', '#eaa7a1', '#f4eb00', '#4e78f0', '#7fd8a3'] }
      },
      series: [
        {
          name: '参与度',
          type: 'heatmap',
          data: actualHeatData,
          label: {
            show: true,
            formatter: ({ value }) => `${value[2]}%`,
            color: '#7aa0c8',
            fontSize: 12,
            fontWeight: 700
          },
          itemStyle: { borderColor: 'rgba(255,255,255,0.35)', borderWidth: 1 },
          emphasis: { itemStyle: { shadowBlur: 12, shadowColor: 'rgba(0,0,0,0.18)' } }
        },
        {
          name: '预测',
          type: 'heatmap',
          data: forecastHeatData,
          label: {
            show: true,
            formatter: ({ value }) => `预测\n${value[2]}%`,
            color: '#587da6',
            fontSize: 12,
            fontWeight: 700
          },
          itemStyle: { borderColor: '#8aaeff', borderWidth: 2, borderType: 'dashed' },
          emphasis: { itemStyle: { shadowBlur: 12, shadowColor: 'rgba(77,163,255,0.3)' } }
        }
      ],
      graphic: [
        {
          type: 'text',
          right: 18,
          top: 42,
          style: { text: '预测列', fill: '#7b8aa0', font: '700 15px sans-serif' }
        },
        {
          type: 'text',
          left: 'center',
          top: 8,
          style: { text: `课程总体画像：${courseName}`, fill: '#9ba5b3', font: '700 16px sans-serif' }
        }
      ]
    });
  }

  resize() {
    this.chart.resize();
  }

  destroy() {
    this.chart.dispose();
  }
}
