import { Image as AntdImage, type ImageProps } from 'antd';
import { useMemo, type CSSProperties } from 'react';

/**
 * 目前在展示大量图片后，页面滚动会卡顿，所以默认开启了
 * 后续若存在内存问题，可考虑按需开启
 */
const Image = (props: ImageProps & { useGpu?: boolean }) => {
  const { style: propsStyle, useGpu = true, ...restProps } = props;

  const style: CSSProperties | undefined = useMemo(() => {
    if (useGpu) {
      return {
        /* 立即触发 GPU 加速 */
        transform: 'translate3d(0, 0, 0)',
        /* 提示后续 transform 变化优化 */
        willChange: 'transform',
        ...propsStyle,
      };
    }

    return propsStyle;
  }, [useGpu, propsStyle]);

  return <AntdImage {...restProps} style={style} />;
};

Image.PreviewGroup = AntdImage.PreviewGroup;

export { Image };
