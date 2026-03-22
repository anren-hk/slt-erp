import React from 'react';
import { Empty as AntdEmpty, type EmptyProps } from 'antd';

const EmptyComponent = (props: EmptyProps) => {
  return <AntdEmpty image={AntdEmpty.PRESENTED_IMAGE_SIMPLE} {...props} />;
};

type CompoundedComponent = typeof EmptyComponent & {
  PRESENTED_IMAGE_DEFAULT: typeof AntdEmpty.PRESENTED_IMAGE_DEFAULT;
  PRESENTED_IMAGE_SIMPLE: typeof AntdEmpty.PRESENTED_IMAGE_SIMPLE;
};

/**
 * antd Empty空态组件, 图片默认使用PRESENTED_IMAGE_SIMPLE
 */
export const Empty = EmptyComponent as CompoundedComponent;

Empty.PRESENTED_IMAGE_DEFAULT = AntdEmpty.PRESENTED_IMAGE_DEFAULT;
Empty.PRESENTED_IMAGE_SIMPLE = AntdEmpty.PRESENTED_IMAGE_SIMPLE;
