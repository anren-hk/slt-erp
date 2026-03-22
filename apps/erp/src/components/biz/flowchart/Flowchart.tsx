import { FlowchartNode } from './FlowchartNode';
import type { FlowchartProps } from './type';
import { useEffect, useRef, useState } from 'react';

export const Flowchart = (props: FlowchartProps) => {
  const { w, h, baseImage, nodes } = props;

  // 初始 scale 设为 0 或一个极小值，避免初始渲染大图闪烁
  const [scale, setScale] = useState(0);
  // 浏览器视口宽度，用于计算字体大小（确保相同屏幕下不同流程图字体一致）
  const [viewportWidth, setViewportWidth] = useState<number | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!wrapRef.current) {
      return;
    }

    // 初始化视口宽度
    setViewportWidth(window.innerWidth);

    // 监听流程图容器大小变化，用于计算缩放比例和字体大小
    const resizeObj = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) {
        return;
      }

      const entryWidth =
        entry.borderBoxSize?.[0]?.inlineSize ?? entry.contentRect.width;
      const entryHeight =
        entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;

      if (entryWidth === 0 || entryHeight === 0) {
        return;
      }

      const newScale = Math.min(entryWidth / w, entryHeight / h);
      setScale(newScale);
      setViewportWidth(window.innerWidth);
    });

    resizeObj.observe(wrapRef.current);

    return () => {
      resizeObj.disconnect();
    };
  }, [w, h]);

  return (
    <div
      ref={wrapRef}
      className="relative w-full overflow-hidden"
      style={{
        aspectRatio: `${w} / ${h}`,
      }}
    >
      <div
        className="relative bg-contain bg-center bg-no-repeat transition-transform duration-100 ease-linear"
        style={{
          width: w,
          height: h,
          backgroundImage: `url(${baseImage})`,
          opacity: scale === 0 ? 0 : 1,
          transform: `scale(${scale})`,
          transformOrigin: '0 0',
        }}
      >
        {nodes.map((item, index) => (
          <FlowchartNode
            key={index}
            {...item}
            scale={scale}
            viewportWidth={viewportWidth}
          />
        ))}
      </div>
    </div>
  );
};
