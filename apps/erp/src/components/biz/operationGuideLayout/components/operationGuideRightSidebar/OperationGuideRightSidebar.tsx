import { Flex, Typography, IconFont } from '@slt/base-ui';
import { useStyles } from './OperationGuideRightSidebar.style';
import type { RightSidebarConfig } from '../../OperationGuideLayout.types';

interface OperationGuideRightSidebarProps {
  config: RightSidebarConfig;
}

/** 右侧边栏组件 */
export const OperationGuideRightSidebar = (
  props: OperationGuideRightSidebarProps,
) => {
  const { config } = props;
  const { styles } = useStyles();

  const { diagramSections, documentSections } = config;

  return (
    <Flex vertical className="w-full" style={{ minHeight: '100%' }}>
      {/* 关系图区域列表 */}
      {diagramSections?.map((section, sectionIndex) => (
        <div key={sectionIndex} className={styles.diagramSection}>
          <div className={styles.diagramSectionContent}>
            <div className={styles.diagramContainer}>{section.content}</div>
          </div>
        </div>
      ))}

      {/* 文档区域列表 */}
      <div className={styles.documentSectionsContainer}>
        {documentSections?.map((section, sectionIndex) => {
          const titleConfig =
            typeof section.title === 'string'
              ? { text: section.title, backgroundImageUrl: undefined }
              : section.title;

          const hasBackgroundImage = !!titleConfig.backgroundImageUrl;
          const hasText = !!titleConfig.text;

          return (
            <div key={sectionIndex} className={styles.documentSection}>
              <div
                className={
                  hasBackgroundImage
                    ? `${styles.documentSectionTitle} ${styles.documentSectionTitleWithImage}`
                    : styles.documentSectionTitle
                }
              >
                {hasBackgroundImage ? (
                  <img
                    src={String(titleConfig.backgroundImageUrl)}
                    className={styles.documentSectionTitleImage}
                  />
                ) : null}
                {hasText ? (
                  <span
                    className={
                      hasBackgroundImage
                        ? styles.documentSectionTitleText
                        : undefined
                    }
                  >
                    {titleConfig.text}
                  </span>
                ) : null}
              </div>
              <div className={styles.documentSectionContent}>
                {section.groups.map((group, groupIndex) => (
                  <div key={groupIndex} className={styles.documentGroup}>
                    <Typography.Text className={styles.documentGroupTitle}>
                      {group.icon ? (
                        <IconFont type={group.icon} className="text-lg" />
                      ) : null}
                      {group.title}
                    </Typography.Text>
                    <div className={styles.documentItemsContainer}>
                      {group.items.map((item, itemIndex) => (
                        <Typography.Text
                          key={itemIndex}
                          className={styles.documentItem}
                          ellipsis={{ tooltip: item.title }}
                        >
                          <Typography.Link
                            href={item.href}
                            onClick={item.onClick}
                            target={
                              !item.onClick && item.href ? '_blank' : undefined
                            }
                          >
                            {item.title}
                          </Typography.Link>
                        </Typography.Text>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </Flex>
  );
};
