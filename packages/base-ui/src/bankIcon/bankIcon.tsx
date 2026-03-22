import { useMemo } from 'react';
import { IconFont } from '../iconFont/IconFont';
import { bankIconMap, type BankIconProps } from './types';

/** 银行图标 */
export const BankIcon = (props: BankIconProps) => {
  const { type = 'Moren', size = 20, ...restProps } = props;

  const iconType = useMemo(() => bankIconMap[type], [type]);

  return <IconFont {...restProps} type={iconType} style={{ fontSize: size }} />;
};
