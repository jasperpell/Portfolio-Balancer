import React, { useState, useRef, useMemo, useEffect } from 'react';
import { Allocation } from '../types';
import { COLORS } from '../constants';

interface AllocationChartProps {
    allocation: Allocation;
    title: string;
}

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


export const AllocationChart: React.FC<AllocationChartProps> = ({ allocation, title }) => {
    const [hovered, setHovered] = useState<string | null>(null);
    const [isChanging, setIsChanging] = useState(false);

    useEffect(() => {
        setIsChanging(true);
        const timer = setTimeout(() => {
            setIsChanging(false);
        }, 500);
        return () => clearTimeout(timer);
    }, [hovered, allocation]);

    const data = useMemo(() => [
        { name: 'Stocks', value: allocation.stock, color: COLORS.stock },
        { name: 'Crypto', value: allocation.crypto, color: COLORS.crypto },
        { name: 'Retirement', value: allocation.retirement, color: COLORS.retirement },
    ].filter(entry => entry.value > 0), [allocation]);

    let cumulative = 0;
    const total = data.reduce((acc, { value }) => acc + value, 0);

    const segments = data.map(d => {
        const startAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2;
        cumulative += d.value;
        const endAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2;
        return { ...d, startAngle, endAngle };
    });

    const hoveredData = useMemo(() => hovered ? data.find(d => d.name === hovered) : null, [hovered, data]);
    const lastHoveredData = useRef(hoveredData);
    if (hoveredData) {
        lastHoveredData.current = hoveredData;
    }

    const displayData = hoveredData || lastHoveredData.current;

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
                    <div style={{
                        transition: 'opacity 0.2s ease-in-out, filter 0.2s ease-in-out',
                        opacity: hovered || isChanging ? 0 : 1,
                        filter: `blur(${hovered || isChanging ? 4 : 0}px)`,
                    }}>
                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#d1d5db' }}>{title}</div>
                    </div>
                    <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: 'max-content',
                        transition: 'opacity 0.2s ease-in-out, filter 0.2s ease-in-out',
                        opacity: hovered && !isChanging ? 1 : 0,
                        filter: `blur(${hovered && !isChanging ? 0 : 4}px)`,
                    }}>
                        {displayData && (
                            <>
                                <div
                                    key={displayData.value}
                                    style={{
                                        fontSize: '1.5rem',
                                        fontWeight: 'bold',
                                        transition: 'filter 0.5s ease-in-out',
                                        filter: `blur(${isChanging ? 8 : 0}px)`,
                                    }}
                                >
                                    {displayData.value}%
                                </div>
                                <div style={{ fontSize: '0.875rem', color: displayData.color }}>{displayData.name}</div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
