import { Flex } from '@slt/base-ui';
import { useStyles } from './OperationGuideLeftSidebar.style';
import type { LeftSidebarConfig } from './OperationGuideLeftSidebar.types';

interface OperationGuideLeftSidebarProps {
  config: LeftSidebarConfig;
}

/** 左侧边栏组件 */
export const OperationGuideLeftSidebar = (
  props: OperationGuideLeftSidebarProps,
) => {
  const { config } = props;
  const { styles } = useStyles();

  const { sections } = config;

  if (!sections || !Array.isArray(sections) || sections.length === 0) {
    return null;
  }

  return (
    <Flex vertical className={styles.leftSidebarContainer}>
      {sections.map((section, sectionIndex) => {
        const { title, content, backgroundImage, isTabs = false } = section;

        // 计算区域容器的 className
        // 当 isTabs 为 false 且有背景图时，使用特殊样式让背景图覆盖整个容器（包括标题）
        let sectionClassName = styles.section;
        if (backgroundImage) {
          sectionClassName = !isTabs
            ? styles.sectionWithBgFull
            : styles.sectionWithBg;
        }

        // 计算内容区域的 className
        let contentClassName = styles.sectionContent;
        if (backgroundImage) {
          contentClassName = isTabs
            ? styles.sectionContentWithBgTabs
            : styles.sectionContentWithBg;
        }

        return (
          <div
            key={sectionIndex}
            className={sectionClassName}
            style={
              backgroundImage
                ? ({
                    '--bg-image-url': `url(${backgroundImage})`,
                  } as React.CSSProperties)
                : undefined
            }
          >
            {title ? (
              <div
                className={styles.sectionTitle}
                data-has-bg={backgroundImage ? '' : undefined}
                data-is-tabs={isTabs ? '' : undefined}
              >
                {title}
              </div>
            ) : null}
            <div className={contentClassName}>{content}</div>
          </div>
        );
      })}
    </Flex>
  );
};
