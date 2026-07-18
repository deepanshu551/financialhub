import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const COLORS = {
  'Mutual Funds': '#FBBF24',
  'Stocks': '#10B981',
  'Fixed Deposits': '#3B82F6',
  'PPF': '#F59E0B',
  'Gold': '#F43F5E',
  'Real Estate': '#8B5CF6',
};

const AssetAllocationChart = ({ data }) => {
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#0C1310]/90 backdrop-blur-xl border border-white/10 rounded-lg p-3 shadow-xl">
          <p className="text-white font-medium">{payload[0].name}</p>
          <p className="text-[#9CA3AF] text-sm tabular-nums">
            ₹{payload[0].value.toLocaleString('en-IN')}
          </p>
          <p className="text-[#6B7280] text-xs mt-1">
            {payload[0].payload.percentage}%
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          outerRadius={100}
          fill="#8884d8"
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[entry.name] || '#9CA3AF'} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          wrapperStyle={{ fontSize: '12px', color: '#9CA3AF' }}
          iconType="circle"
        />
      </PieChart>
    </ResponsiveContainer>
  );
};

export default AssetAllocationChart;
