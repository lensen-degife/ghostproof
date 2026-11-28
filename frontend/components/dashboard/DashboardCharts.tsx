'use client';

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';

export interface VolumePoint {
  label: string;
  released: number;
  locked: number;
}

export interface DistributionPoint {
  name: string;
  verified: number;
  locked: number;
}

export function DashboardAreaChart({ data }: { data: VolumePoint[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data}>
        <defs>
          <linearGradient id="gpAreaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#07C927" stopOpacity={0.22} />
            <stop offset="95%" stopColor="#07C927" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fill: '#636366', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: '#636366', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={36}
        />
        <RechartsTooltip
          contentStyle={{
            background: '#F5F5F5',
            border: 'none',
            borderRadius: '10px',
            padding: '5px 12px',
            fontSize: '12px',
            fontWeight: 700,
            color: '#141414',
          }}
        />
        <Area
          type="monotone"
          dataKey="locked"
          stroke="#3A3A3D"
          strokeWidth={2}
          fill="transparent"
          animationDuration={700}
        />
        <Area
          type="monotone"
          dataKey="released"
          stroke="#07C927"
          strokeWidth={2.5}
          fill="url(#gpAreaFill)"
          animationDuration={850}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function DashboardBarChart({ data }: { data: DistributionPoint[] }) {
  const maxVal = Math.max(...data.map((d) => d.verified), 0);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} barGap={6}>
        <XAxis
          dataKey="name"
          tick={{ fill: '#636366', fontSize: 10 }}
          axisLine={false}
          tickLine={false}
        />
        <RechartsTooltip
          cursor={{ fill: 'rgba(255,255,255,0.03)' }}
          contentStyle={{
            background: '#F5F5F5',
            border: 'none',
            borderRadius: '10px',
            padding: '4px 10px',
            fontSize: '11px',
            fontWeight: 700,
            color: '#141414',
          }}
        />
        <Bar dataKey="verified" radius={[10, 10, 10, 10]} barSize={16} animationDuration={700}>
          {data.map((entry, idx) => (
            <Cell
              key={`bar-${idx}`}
              fill={entry.verified === maxVal && maxVal > 0 ? '#07C927' : '#323234'}
            />
          ))}
        </Bar>
        <Bar
          dataKey="locked"
          fill="#262628"
          radius={[10, 10, 10, 10]}
          barSize={16}
          animationDuration={800}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
