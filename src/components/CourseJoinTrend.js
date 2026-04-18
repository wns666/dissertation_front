import * as echarts from 'echarts';
import { buildWeekLabel, getAverage, getPeak, getTrendText, toPercentNumber } from '../utils/format';

export class CourseJoinTrend {
  constructor(el) {
    this.chart = echarts.init(el);
  }

  render(courseJoinMap) {
    const entries = Object.entries(courseJoinMap || {});
    const actualEntries = entries.filter(([key]) => key !== '预测值');
    const forecastEntry = entries.find(([key]) => key === '预测值');

    const labels = actualEntries.map((_, index) => buildWeekLabel(index));
    const actualValues = actualEntries.map(([, value]) => toPercentNumber(value));
    const prediction = forecastEntry ? toPercentNumber(forecastEntry[1]) : null;

    const xLabels = prediction == null ? labels : [...labels, '未来预测'];
    const actualSeries = prediction == null ? actualValues : [...actualValues, null];
    const forecastSeries = prediction == null ? [] : [...new Array(actualValues.length - 1).fill(null), actualValues.at(-1), prediction];

    const avgValue = getAverage(actualValues);
    const peakValue = getPeak(actualValues);
    const trendText = getTrendText(actualValues);

    this.chart.setOption({
      animation: true,
      grid: { top: 80, left: 80, right: 80, bottom: 140 },
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(50,50,50,0.88)',
        borderWidth: 0,
        textStyle: { color: '#fff', fontSize: 18 },
        formatter(params) {
          const lines = [params[0]?.axisValue || ''];
          params.forEach((item) => {
            if (item.value != null && item.seriesName) {
              lines.push(`${item.seriesName}: ${item.value}%`);
            }
          });
          return lines.join('<br/>');
        }
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: xLabels,
        axisLine: { lineStyle: { color: '#bfc8d6' } },
        axisTick: { show: false },
        axisLabel: { color: '#8c97a8', fontSize: 18, margin: 28 }
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: 100,
        interval: 20,
        name: '参与度',
        nameTextStyle: { color: '#7d8795', fontSize: 20, padding: [0, 0, 10, -10] },
        axisLabel: { formatter: '{value}%', color: '#7d8795', fontSize: 16 },
        splitLine: { lineStyle: { color: '#e9eef5', type: 'dashed' } }
      },
      series: [
        {
          name: '课程参与度',
          type: 'line',
          smooth: 0.35,
          data: actualSeries,
          symbol: 'circle',
          symbolSize: 16,
          lineStyle: { width: 6, color: '#4da3ff' },
          itemStyle: { color: '#4da3ff', borderColor: '#fff', borderWidth: 3 },
          areaStyle: { color: 'rgba(77, 163, 255, 0.18)' },
          label: {
            show: true,
            position: 'top',
            distance: 14,
            formatter: ({ value }) => (value == null ? '' : `{box|${value}%}`),
            rich: {
              box: {
                color: '#4d84c4',
                fontSize: 16,
                fontWeight: 700,
                backgroundColor: '#fff',
                borderColor: '#7db8ff',
                borderWidth: 2,
                borderRadius: 16,
                padding: [8, 14]
              }
            }
          },
          markLine: {
            silent: true,
            symbol: ['circle', 'arrow'],
            symbolSize: [14, 18],
            lineStyle: { color: '#ff7f7f', type: 'dashed', width: 4 },
            label: {
              show: true,
              formatter: '平均值',
              position: 'end',
              color: '#444',
              fontSize: 18,
              fontWeight: 700,
              padding: [0, 0, 0, 10]
            },
            data: [{ yAxis: avgValue }]
          }
        },
        {
          name: '未来预测',
          type: 'line',
          smooth: 0.2,
          data: forecastSeries,
          symbol: 'circle',
          symbolSize: 14,
          connectNulls: false,
          lineStyle: { width: 5, type: 'dashed', color: '#4da3ff' },
          itemStyle: { color: '#fff', borderColor: '#4da3ff', borderWidth: 3 },
          label: {
            show: true,
            position: 'top',
            distance: 14,
            formatter: ({ dataIndex, value }) => {
              if (dataIndex !== xLabels.length - 1 || value == null) return '';
              return `{pred|预测 ${value}%}`;
            },
            rich: {
              pred: {
                color: '#4d84c4',
                fontSize: 16,
                fontWeight: 700,
                backgroundColor: '#f7fbff',
                borderColor: '#7db8ff',
                borderWidth: 2,
                borderRadius: 16,
                padding: [8, 14]
              }
            }
          }
        }
      ],
      graphic: [
        {
          type: 'group',
          left: 'center',
          bottom: 28,
          children: [
            { type: 'rect', left: 0, shape: { x: 0, y: 0, width: 170, height: 52, r: 10 }, style: { fill: '#e9f7df' } },
            { type: 'text', left: 18, top: 14, style: { text: `平均参与度: ${avgValue}%`, fill: '#79b25f', font: '700 18px sans-serif' } },
            { type: 'rect', left: 188, shape: { x: 0, y: 0, width: 170, height: 52, r: 10 }, style: { fill: '#fdeaea' } },
            { type: 'text', left: 214, top: 14, style: { text: trendText, fill: '#ef8d8d', font: '700 18px sans-serif' } },
            { type: 'rect', left: 376, shape: { x: 0, y: 0, width: 140, height: 52, r: 10 }, style: { fill: '#fff3df' } },
            { type: 'text', left: 405, top: 14, style: { text: `峰值: ${peakValue}%`, fill: '#d9a14d', font: '700 18px sans-serif' } }
          ]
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
