
import React from 'react';

interface MaterialIconProps {
  iconName: string;
  className?: string;
  color?: string; // CSS color value to apply to the icon text
}

export const MaterialIcon: React.FC<MaterialIconProps> = ({ iconName, className, color }) => (
  <i className={`material-icons ${className ?? ''}`} style={color ? { color } : undefined}>{iconName}</i>
);
