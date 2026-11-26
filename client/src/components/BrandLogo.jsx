import React from 'react';
import { NAVIGATION } from '../config/navigation';

export default function BrandLogo({ height = 40 }) {
  return (
    <img
      src={NAVIGATION.brand.logo}
      alt={NAVIGATION.brand.name}
      height={height}
      style={{ height: `${height}px`, width: 'auto', display: 'block' }}
    />
  );
}
