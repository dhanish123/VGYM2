import React from 'react';
import { Ionicons as RawIonicons } from '@expo/vector-icons';

export type IconName = keyof typeof RawIonicons.glyphMap;

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
}

const IoniconsComponent = RawIonicons as unknown as React.ComponentType<{
  name: IconName;
  size?: number;
  color?: string;
}>;

export const Icon: React.FC<IconProps> = ({ name, size = 20, color = '#ffffff' }) => {
  return <IoniconsComponent name={name} size={size} color={color} />;
};
