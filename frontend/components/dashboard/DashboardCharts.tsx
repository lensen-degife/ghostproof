'use client';

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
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
          <linearGradient id="gpLineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#B6F23A" />
            <stop offset="50%" stopColor="#4ADE80" />
            <stop offset="100%" stopColor="#2DE0B0" />
          </linearGradient>
          <linearGradient id="gpAreaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#4ADE80" stopOpacity={0.28} />
            <stop offset="95%" stopColor="#4ADE80" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fill: '#6B6B6B', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: '#6B6B6B', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={36}
        />
        <RechartsTooltip
          contentStyle={{
            background: '#181818',
            border: '1px solid rgba(123,234,90,0.45)',
            borderRadius: '999px',
            padding: '6px 14px',
            fontSize: '12px',
            color: '#FFFFFF',
          }}
        />
        <Area
          type="monotone"
          dataKey="locked"
          stroke="#323232"
          strokeWidth={2}
          fill="transparent"
          animationDuration={700}
        />
        <Area
          type="monotone"
          dataKey="released"
          stroke="url(#gpLineGrad)"
          strokeWidth={2.8}
          fill="url(#gpAreaFill)"
          animationDuration={850}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function DashboardBarChart({ data }: { data: DistributionPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} barGap={6}>
        <defs>
          <linearGradient id="gpBarGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B6F23A" />
            <stop offset="100%" stopColor="#2DE0B0" />
          </linearGradient>
          <pattern
            id="gpHatched"
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line x1="0" y1="0" x2="0" y2="6" stroke="#3A3A3A" strokeWidth="3" />
          </pattern>
        </defs>
        <XAxis
          dataKey="name"
          tick={{ fill: '#6B6B6B', fontSize: 10 }}
          axisLine={false}
          tickLine={false}
        />
        <RechartsTooltip
          cursor={{ fill: 'rgba(255,255,255,0.03)' }}
          contentStyle={{
            background: '#181818',
            border: '1px solid rgba(123,234,90,0.4)',
            borderRadius: '999px',
            padding: '4px 12px',
            fontSize: '11px',
          }}
        />
        <Bar
          dataKey="verified"
          fill="url(#gpBarGrad)"
          radius={[8, 8, 8, 8]}
          barSize={12}
          animationDuration={700}
        />
        <Bar
          dataKey="locked"
          fill="url(#gpHatched)"
          radius={[8, 8, 8, 8]}
          barSize={12}
          animationDuration={800}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
