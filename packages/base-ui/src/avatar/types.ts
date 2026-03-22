import type { AvatarProps as AntdAvatarProps } from 'antd';

export type AvatarProps = Omit<AntdAvatarProps, 'children'> & {
  defaultImg?: string;
};
