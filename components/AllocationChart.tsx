
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Allocation } from '../types';

interface AllocationChartProps {
    allocation: Allocation;
}

const COLORS = {
    stock: '#22c55e', // green-500
    crypto: '#3b82f6', // blue-500
    retirement: '#8b5cf6' // purple-500
};

const RADIAN = Math.PI / 180;
const renderCustomizedLabel = <T extends { cx: number, cy: number, midAngle: number, innerRadius: number, outerRadius: number, percent: number }>({ cx, cy, midAngle, innerRadius, outerRadius, percent }: T) => {
    if (percent === 0) return null;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
        <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
            {`${(percent * 100).toFixed(0)}%`}
        </text>
    );
};


export const AllocationChart: React.FC<AllocationChartProps> = ({ allocation }) => {
    const data = [
        { name: 'Stocks', value: allocation.stock },
        { name: 'Crypto', value: allocation.crypto },
        { name: 'Retirement', value: allocation.retirement },
    ].filter(entry => entry.value > 0);

    return (
        <div style={{ width: '100%', height: 250 }}>
            <ResponsiveContainer>
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={renderCustomizedLabel}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                        stroke="none"
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[entry.name.toLowerCase() as keyof typeof COLORS]} />
                        ))}
                    </Pie>
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'rgba(31, 41, 55, 0.8)', // bg-gray-800 with opacity
                            borderColor: '#4b5563', // border-gray-600
                            borderRadius: '0.5rem'
                        }}
                        itemStyle={{ color: '#d1d5db' }} // text-gray-300
                    />
                    <Legend iconType="circle" />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
};
