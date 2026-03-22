import type { ConditionProps } from './types';

export const Condition = (props: ConditionProps) => {
  const { visible, children } = props;
  if (!visible) {
    return null;
  }

  return <>{children}</>;
};
