import ReactECharts from 'echarts-for-react';
import { CapabilityRadar } from '@shared/types';

interface Props {
  data: { name: string; capabilities: CapabilityRadar }[];
  height?: number;
  darkMode?: boolean;
}

export default function RadarChart({ data, height = 350, darkMode = false }: Props) {
  const indicators = [
    { name: '易用性', max: 10 },
    { name: '功能性', max: 10 },
    { name: '安全性', max: 10 },
    { name: '性价比', max: 10 },
    { name: '界面设计', max: 10 },
  ];

  const colors = ['#3b82f6', '#d946ef', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  const option = {
    backgroundColor: darkMode ? 'transparent' : 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: darkMode ? 'rgba(31,41,55,0.95)' : 'rgba(255,255,255,0.95)',
      borderColor: darkMode ? '#4b5563' : '#e2e8f0',
      textStyle: { color: darkMode ? '#e5e7eb' : '#334155' },
    },
    legend: {
      bottom: 0,
      data: data.map((d) => d.name),
      textStyle: { fontSize: 12, color: darkMode ? '#9ca3af' : '#64748b' },
    },
    radar: {
      center: ['50%', '45%'],
      radius: '65%',
      indicator: indicators,
      axisName: {
        color: darkMode ? '#9ca3af' : '#64748b',
        fontSize: 11,
        borderRadius: 3,
        padding: [3, 5],
      },
      splitArea: {
        areaStyle: {
          color: darkMode 
            ? ['rgba(59,130,246,0.05)', 'rgba(59,130,246,0.05)']
            : ['rgba(59,130,246,0.02)', 'rgba(59,130,246,0.02)'],
        },
      },
      splitLine: {
        lineStyle: {
          color: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
        },
      },
      axisLine: {
        lineStyle: {
          color: darkMode ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)',
        },
      },
    },
    series: [
      {
        type: 'radar',
        data: data.map((d, i) => ({
          value: [
            d.capabilities.usability,
            d.capabilities.functionality,
            d.capabilities.security,
            d.capabilities.valueForMoney,
            d.capabilities.designQuality,
          ],
          name: d.name,
          areaStyle: {
            color: colors[i % colors.length],
            opacity: 0.1,
          },
          lineStyle: {
            color: colors[i % colors.length],
            width: 2,
          },
          itemStyle: {
            color: colors[i % colors.length],
          },
        })),
      },
    ],
  };

  return <ReactECharts option={option} style={{ height }} />;
}