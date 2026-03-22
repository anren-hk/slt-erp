import { Typography } from '@slt/base-ui';
import type { FlowchartNodeProps } from './type';
import { useOpenTab } from '@/hooks/useOpenTab';
import type { MouseEvent } from 'react';

// 根据浏览器视口宽度的阈值（px），用于判断屏幕大小
const VIEWPORT_WIDTH_SMALL = 1280; // 小屏幕阈值
const VIEWPORT_WIDTH_THRESHOLD = 1600; // 大屏幕阈值

// 基准字体大小（最终显示的目标大小，单位：px）
const FONT_SIZE_EXTRA_SMALL = 10; // 超小屏幕（< 1280px）
const FONT_SIZE_SMALL = 12; // 小屏幕（1280px - 1600px）
const FONT_SIZE_LARGE = 14; // 大屏幕（≥ 1600px）

export const FlowchartNode = (
  props: FlowchartNodeProps & {
    scale?: number;
    viewportWidth?: number | null;
  },
) => {
  const { x, y, type, zIndex, scale = 1, viewportWidth } = props;

  const { openTab } = useOpenTab();

  const handleClick = (e: MouseEvent) => {
    if (type === 'link') {
      const { navigateConfig, customNavigate } = props;

      if (customNavigate) {
        customNavigate(e);
      } else if (navigateConfig) {
        e.stopPropagation();
        openTab(navigateConfig.to, navigateConfig.options);
      }
    }
  };

  // 基准字体大小（px），这是最终显示的目标字体大小
  // 根据浏览器视口宽度来判断屏幕大小，屏幕越大字体越大
  // 使用视口宽度而不是流程图容器宽度，确保在相同屏幕下，不同流程图的字体大小一致
  const getBaseFontSize = (width: number | null | undefined): number => {
    if (!width) {
      return FONT_SIZE_SMALL; // 默认值
    }
    // 小于1280px使用超小字体，1280px-1600px使用小字体，大于等于1600px使用大字体
    if (width < VIEWPORT_WIDTH_SMALL) {
      return FONT_SIZE_EXTRA_SMALL;
    }
    if (width >= VIEWPORT_WIDTH_THRESHOLD) {
      return FONT_SIZE_LARGE;
    }
    return FONT_SIZE_SMALL;
  };

  const baseFontSize = getBaseFontSize(viewportWidth);
  // 反比例缩放，确保最终显示大小是 baseFontSize
  // 例如：scale=0.5 时，fontSize=14/0.5=28px，经过 scale 后显示为 14px
  //      scale=1.0 时，fontSize=14/1.0=14px，经过 scale 后显示为 14px
  const fontSize = scale > 0 ? baseFontSize / scale : baseFontSize;

  return (
    <div className="absolute" style={{ left: x, top: y, zIndex }}>
      {type === 'link' ? (
        <Typography.Link
          onClick={handleClick}
          className={props.maxWidth ? 'whitespace-normal break-words' : ''}
          style={{
            fontSize: `${fontSize}px`,
            ...(props.maxWidth
              ? {
                  display: 'block',
                  maxWidth: `${props.maxWidth}px`,
                }
              : {}),
          }}
        >
          {props.text}
        </Typography.Link>
      ) : (
        <div style={{ fontSize: `${fontSize}px` }}>{props.render()}</div>
      )}
    </div>
  );
};
