
import React, { useState } from 'react';
import { Allocation } from '../types';

interface AllocationChartProps {
    allocation: Allocation;
}

const COLORS = {
    stock: '#22c55e',
    crypto: '#3b82f6',
    retirement: '#8b5cf6'
};

const SIZES = {
    width: 250,
    height: 250,
    radius: 100,
    innerRadius: 60,
};

const DonutSegment: React.FC<{
    startAngle: number;
    endAngle: number;
    color: string;
    onMouseEnter: () => void;
    onMouseLeave: () => void;
}> = ({ startAngle, endAngle, color, onMouseEnter, onMouseLeave }) => {
    const { radius, width, height } = SIZES;
    const start = {
        x: radius * Math.cos(startAngle) + width / 2,
        y: radius * Math.sin(startAngle) + height / 2
    };
    const end = {
        x: radius * Math.cos(endAngle) + width / 2,
        y: radius * Math.sin(endAngle) + height / 2
    };
    const largeArcFlag = endAngle - startAngle <= Math.PI ? '0' : '1';

    return (
        <path
            d={`M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`}
            fill="none"
            stroke={color}
            strokeWidth={SIZES.radius - SIZES.innerRadius}
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
        />
    );
};


export const AllocationChart: React.FC<AllocationChartProps> = ({ allocation }) => {
    const [hovered, setHovered] = useState<string | null>(null);
    const data = [
        { name: 'Stocks', value: allocation.stock, color: COLORS.stock },
        { name: 'Crypto', value: allocation.crypto, color: COLORS.crypto },
        { name: 'Retirement', value: allocation.retirement, color: COLORS.retirement },
    ].filter(entry => entry.value > 0);

    let cumulative = 0;
    const total = data.reduce((acc, { value }) => acc + value, 0);

    const segments = data.map(d => {
        const startAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2;
        cumulative += d.value;
        const endAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2;
        return { ...d, startAngle, endAngle };
    });

    const hoveredData = hovered ? data.find(d => d.name === hovered) : null;

    return (
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: '100%', maxWidth: '250px', position: 'relative' }}>
                <svg viewBox={`0 0 ${SIZES.width} ${SIZES.height}`} style={{ width: '100%', height: 'auto' }}>
                    {segments.map(({ name, startAngle, endAngle, color }) => (
                        <DonutSegment
                            key={name}
                            startAngle={startAngle}
                            endAngle={endAngle}
                            color={color}
                            onMouseEnter={() => setHovered(name)}
                            onMouseLeave={() => setHovered(null)}
                        />
                    ))}
                </svg>
                <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    textAlign: 'center',
                    pointerEvents: 'none'
                }}>
                    {hoveredData ? (
                        <>
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{hoveredData.value}%</div>
                            <div style={{ fontSize: '0.875rem', color: hoveredData.color }}>{hoveredData.name}</div>
                        </>
                    ) : (
                        <div style={{ fontSize: '1rem', color: '#9ca3af' }}>Hover for details</div>
                    )}
                </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
                 {data.map(({ name, color, value }) => (
                     <div key={name} style={{ display: 'flex', alignItems: 'center' }}>
                         <div style={{ width: 12, height: 12, backgroundColor: color, borderRadius: '50%', marginRight: 8 }}></div>
                         <span>{name} ({value}%)</span>
                     </div>
                 ))}
             </div>
        </div>
    );
};
