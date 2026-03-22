import { Avatar as AntdAvatar } from 'antd';
import type { AvatarProps } from './types';

/**
 * 头像组件
 * - 添加认头像
 * @author anye
 * @date 2024-12-25
 */
const DefaultAvatar =
  'https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/default/41/1554251_102_102_04afe0a0f4c7-45b1-b5da-b53f59892282.png';

export const Avatar = (props: AvatarProps) => {
  const { defaultImg = DefaultAvatar, src, ...restProps } = props;

  return <AntdAvatar {...restProps} src={src || defaultImg} />;
};
