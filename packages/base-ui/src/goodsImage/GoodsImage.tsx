import React, { useMemo } from 'react';
import { isNil, isNumber } from 'lodash-es';
import { clsx } from 'clsx';
import { EyeOutlined } from '@ant-design/icons';
import { defaultGoodsImgUrl } from '@slt/utils';
import { Image } from '../image/Image';
import type { GoodsImageProps } from './types';
import { goodsImageSize, minWidth } from './constants';

/**
 * - 基于 base-ui Image 二次封装，商品图片组件
 * @param src-string-非必传 图片地址；异常显示默认图片defaultGoodsImgUrl
 * @param size-string-非必传 图片尺寸；默认值：middle；可选值：small、middle
 * @param height-number-非必传 图片高度；默认值：64；优先级高于size
 * @param width-number-非必传 图片宽度；默认值：64；优先级高于size
 * @param preview-boolean-非必传 是否可预览；默认值：true；可选值：true、false
 * @param className-string-非必传 样式类名
 * @param isStopPropagation-boolean-非必传 点击图片是否阻止事件冒泡-（点击预览图片会勾选中整行情况）；默认值：false；
 * @param extProps 其余传参请参考ImageProps
 */
export const GoodsImage = (props: GoodsImageProps) => {
  const {
    src = defaultGoodsImgUrl,
    size = 'middle',
    preview,
    className,
    wrapperClassName,
    isStopPropagation = false,
    style,
    onClick,
    ...extProps
  } = props;

  const width = useMemo(() => {
    if (typeof size === 'number') {
      return size;
    } else if (size === 'fit') {
      return '100%';
    }
    return goodsImageSize[size];
  }, [size]);

  const height = useMemo(() => {
    if (typeof size === 'number') {
      return size;
    } else if (size === 'fit') {
      return 'unset';
    }
    return goodsImageSize[size];
  }, [size]);

  /** 若图片太小则只展示预览图标不展示文字 */
  const previewConfig =
    isNumber(width) && isNil(preview) && width <= minWidth
      ? {
          mask: <EyeOutlined title="预览" />,
        }
      : preview;

  const handleClick = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    onClick?.(e);
    isStopPropagation && e.stopPropagation();
  };

  return (
    <Image
      className={clsx(
        'rounded-sm border border-solid border-border bg-white !object-cover',
        size === 'fit' ? 'aspect-[1/1]' : '',
        className,
      )}
      wrapperClassName={clsx('shrink-0', wrapperClassName)}
      style={style}
      width={width}
      height={height}
      preview={previewConfig}
      src={src}
      fallback={defaultGoodsImgUrl}
      {...extProps}
      onClick={handleClick}
    />
  );
};
