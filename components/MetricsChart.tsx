import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { MetricPoint } from '../types';

interface MetricsChartProps {
  data: MetricPoint[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 border border-slate-700 p-3 rounded-lg shadow-xl text-xs">
        <p className="text-slate-300 font-mono mb-2">Step: {label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} style={{ color: entry.color }} className="font-semibold">
            {entry.name}: {entry.value.toFixed(4)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const MetricsChart: React.FC<MetricsChartProps> = ({ data }) => {
  return (
    <div className="w-full h-[350px] bg-slate-900/50 rounded-xl border border-slate-800 p-4">
      <h3 className="text-slate-200 font-semibold mb-4 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-violet-500"></span>
        Training Metrics
      </h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis 
            dataKey="step" 
            stroke="#64748b" 
            fontSize={12} 
            tickLine={false}
          />
          <YAxis 
            stroke="#64748b" 
            fontSize={12} 
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ paddingTop: '10px' }}/>
          <Line 
            type="monotone" 
            dataKey="reward" 
            name="Avg Reward" 
            stroke="#8b5cf6" 
            strokeWidth={2} 
            dot={false}
            activeDot={{ r: 6 }} 
          />
          <Line 
            type="monotone" 
            dataKey="success_rate" 
            name="Success Rate" 
            stroke="#10b981" 
            strokeWidth={2} 
            dot={false} 
          />
           <Line 
            type="monotone" 
            dataKey="loss" 
            name="Loss" 
            stroke="#f43f5e" 
            strokeWidth={2} 
            strokeDasharray="5 5"
            dot={false} 
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default MetricsChart;