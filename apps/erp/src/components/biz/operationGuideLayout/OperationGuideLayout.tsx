import { useStyles } from './OperationGuideLayout.style';
import { OperationGuideRightSidebar } from './components/operationGuideRightSidebar';
import { OperationGuideLeftSidebar } from './components/operationGuideLeftSidebar';
import type { OperationGuideLayoutProps } from './OperationGuideLayout.types';
import clsx from 'clsx';

/**
 * 操作指引布局组件
 * 用于划分左右布局区域，左侧可包含多个区域（每个区域有 title 和 content），右侧为内容区（可包含文档列表等）
 */
export const OperationGuideLayout = (props: OperationGuideLayoutProps) => {
  const { leftSidebar, rightSidebar, className } = props;
  const { styles } = useStyles();

  return (
    <div className={clsx(styles.layout, className)}>
      <div className={styles.contentWrapper}>
        {/* 左侧内容区域（占据剩余屏幕） */}
        {leftSidebar ? (
          <div className={styles.leftSidebar}>
            <OperationGuideLeftSidebar config={leftSidebar} />
          </div>
        ) : null}

        {/* 右侧内容区域 */}
        {rightSidebar ? (
          <div className={styles.rightContent}>
            <OperationGuideRightSidebar config={rightSidebar} />
          </div>
        ) : null}
      </div>
    </div>
  );
};
