
import React from 'react';

interface MaterialIconProps {
  iconName: string;
  className?: string;
}

export const MaterialIcon: React.FC<MaterialIconProps> = ({ iconName, className }) => (
  <i className={`material-icons ${className}`}>{iconName}</i>
);
