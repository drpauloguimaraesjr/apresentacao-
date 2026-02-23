'use client';

import React from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Legend,
} from 'recharts';
import { COLORS } from '../../remotion/constants';
import { SlideLayout } from './SlideLayout';
import { FadeIn } from '../animations';
import { ChartDataPoint } from '../../presentations/example/data';

const DEFAULT_CHART_COLORS = [
  '#61DAFB', '#42B883', '#DD0031', '#FF3E00', '#00DC82',
  '#F7DF1E', '#8B5CF6', '#EC4899', '#F97316', '#06B6D4',
];

interface ChartSlideProps {
  title: string;
  chartType: 'bar' | 'line' | 'pie';
  chartData: ChartDataPoint[];
  variant?: 'default' | 'gradient' | 'dark' | 'accent' | 'video';
  accentColor?: string;
}

export const ChartSlide: React.FC<ChartSlideProps> = ({
  title,
  chartType = 'bar',
  chartData = [],
  variant = 'default',
  accentColor = COLORS.accent,
}) => {
  // Prepare data with colors
  const data = chartData.map((d, i) => ({
    ...d,
    fill: d.color || DEFAULT_CHART_COLORS[i % DEFAULT_CHART_COLORS.length],
  }));

  const axisStyle = {
    fontSize: 18,
    fill: COLORS.textMuted,
    fontFamily: 'inherit',
  };

  const renderChart = () => {
    switch (chartType) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={500}>
            <BarChart data={data} margin={{ top: 20, right: 40, left: 20, bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="label" tick={axisStyle} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} />
              <YAxis tick={axisStyle} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} />
              <Tooltip
                contentStyle={{
                  background: 'rgba(0,0,0,0.85)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 8,
                  color: COLORS.text,
                  fontSize: 16,
                }}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} animationDuration={800}>
                {data.map((entry, idx) => (
                  <Cell key={idx} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        );

      case 'line':
        return (
          <ResponsiveContainer width="100%" height={500}>
            <LineChart data={data} margin={{ top: 20, right: 40, left: 20, bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="label" tick={axisStyle} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} />
              <YAxis tick={axisStyle} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} />
              <Tooltip
                contentStyle={{
                  background: 'rgba(0,0,0,0.85)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 8,
                  color: COLORS.text,
                  fontSize: 16,
                }}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke={accentColor}
                strokeWidth={3}
                dot={{ fill: accentColor, r: 6, strokeWidth: 2, stroke: COLORS.bgDark }}
                activeDot={{ r: 8 }}
                animationDuration={800}
              />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={500}>
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="label"
                cx="50%"
                cy="50%"
                outerRadius={200}
                innerRadius={80}
                paddingAngle={3}
                animationDuration={800}
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                label={({ name, percent }: any) =>
                  `${name} ${((percent || 0) * 100).toFixed(0)}%`
                }
                labelLine={{ stroke: 'rgba(255,255,255,0.3)' }}
              >
                {data.map((entry, idx) => (
                  <Cell key={idx} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: 'rgba(0,0,0,0.85)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 8,
                  color: COLORS.text,
                  fontSize: 16,
                }}
              />
              <Legend
                wrapperStyle={{ color: COLORS.textMuted, fontSize: 16 }}
              />
            </PieChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  return (
    <SlideLayout variant={variant}>
      {/* Title */}
      <FadeIn delay={0} direction="left" distance={40}>
        <h2
          style={{
            fontSize: 48,
            fontWeight: 700,
            color: COLORS.text,
            margin: 0,
            marginBottom: 8,
            letterSpacing: '-0.02em',
          }}
        >
          {title}
        </h2>
      </FadeIn>

      {/* Accent line */}
      <FadeIn delay={5}>
        <div
          style={{
            width: 60,
            height: 3,
            borderRadius: 2,
            background: accentColor,
            marginBottom: 24,
          }}
        />
      </FadeIn>

      {/* Chart */}
      <FadeIn delay={10} direction="up" distance={30}>
        <div style={{ width: '100%' }}>
          {renderChart()}
        </div>
      </FadeIn>
    </SlideLayout>
  );
};
