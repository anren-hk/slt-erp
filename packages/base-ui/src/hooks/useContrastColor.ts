import { useMemo } from 'react';
import { useDesignToken } from './useDesignToken/useDesignToken';

/** 根据背景色，计算文字使用黑色还是白色 */
export const useContrastColor = (backgroundColor: string): string => {
  const { colorText, colorWhite } = useDesignToken();

  const calculatedColor = useMemo((): string => {
    // 移除可能的#号
    const hex = backgroundColor.replace('#', '');

    // 转换为RGB
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    //亮度计算公式
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;

    // 根据亮度判断
    return brightness > 125 ? colorText : colorWhite;
  }, [backgroundColor, colorText, colorWhite]);

  return calculatedColor;
};
