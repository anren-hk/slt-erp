import type { ImageProps } from 'antd';
import type { goodsImageSize } from './constants';

export type GoodsImageProps = ImageProps & {
  /**图片展示尺寸 - 默认middle */
  size?: GoodsImageSize;
  /**点击图片是否阻止事件冒泡-（点击预览图片会勾选中整行情况）-默认为true */
  isStopPropagation?: boolean;
};

export type GoodsImageSize =
  | keyof typeof goodsImageSize
  /* 宽度100% + 图片比例1:1 */
  | 'fit'
  /* 自定义宽高 */
  | number;
