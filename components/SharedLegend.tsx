
import React from 'react';
import { COLORS } from '../constants';

const LEGEND_DATA = [
    { name: 'Stocks', color: COLORS.stock },
    { name: 'Crypto', color: COLORS.crypto },
    { name: 'Retirement', color: COLORS.retirement },
];

export const SharedLegend: React.FC = () => {
    return (
        <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '1.5rem', marginTop: '1rem' }}>
            {LEGEND_DATA.map(({ name, color }) => (
                <div key={name} style={{ display: 'flex', alignItems: 'center' }}>
                    <div style={{ width: 12, height: 12, backgroundColor: color, borderRadius: '50%', marginRight: 8 }}></div>
                    <span>{name}</span>
                </div>
            ))}
        </div>
    );
};
