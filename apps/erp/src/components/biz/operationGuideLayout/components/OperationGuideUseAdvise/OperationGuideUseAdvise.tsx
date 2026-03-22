import type { ReactNode } from 'react';
import clsx from 'clsx';
import { useStyles } from './OperationGuideUseAdvise.style';

interface OperationGuideUseAdviseProps {
  /** 容器内容 */
  children: ReactNode;
  /** 自定义样式类名 */
  className?: string;
}

/** 操作指引使用建议容器组件 - 提供统一的 padding 样式 */
export const OperationGuideUseAdvise = (
  props: OperationGuideUseAdviseProps,
) => {
  const { children, className } = props;
  const { styles } = useStyles();

  return (
    <div className={styles.wrapper}>
      <div className={clsx(styles.container, className)}>{children}</div>
    </div>
  );
};
