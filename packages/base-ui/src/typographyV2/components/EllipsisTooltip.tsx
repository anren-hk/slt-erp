import { Tooltip, type TooltipProps } from 'antd';

export const EllipsisTooltip = (props: TooltipProps) => {
  const { children, ...rest } = props;

  if (!props?.title) {
    return children;
  }
  return <Tooltip {...rest}>{children}</Tooltip>;
};
