import { useWindowDimensions } from 'react-native';

export interface ResponsiveMetrics {
  width: number;
  height: number;
  isCompact: boolean; // < 375px (small phones)
  isPhone: boolean; // < 768px
  isTablet: boolean; // >= 768px
  isWideTablet: boolean; // >= 1024px
  horizontalPadding: number;
  contentMaxWidth: number;
  kpiColumns: number;
  cardColumns: number;
}

export function useResponsive(): ResponsiveMetrics {
  const { width, height } = useWindowDimensions();

  const isCompact = width < 375;
  const isTablet = width >= 768;
  const isWideTablet = width >= 1024;
  const isPhone = !isTablet;

  return {
    width,
    height,
    isCompact,
    isPhone,
    isTablet,
    isWideTablet,
    horizontalPadding: isCompact ? 12 : isTablet ? 24 : 16,
    contentMaxWidth: isWideTablet ? 1120 : isTablet ? 900 : width,
    kpiColumns: isTablet ? 4 : 2,
    cardColumns: isWideTablet ? 3 : isTablet ? 2 : 1,
  };
}
