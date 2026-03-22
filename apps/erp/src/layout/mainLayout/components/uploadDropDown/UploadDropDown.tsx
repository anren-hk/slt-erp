import { Badge, Flex, IconFont, Popover, Tabs } from '@slt/base-ui';
import { useCallback } from 'react';
import { OthersTaskList } from './OthersTaskList';
import { useStyles } from './UploadDropDown.style';
import { TaskCenterType } from './UploadList/type';
import { UploadList } from './UploadList/UploadList';
import { useUploadDropDown } from './useUploadDropDown';

export const UploadDropDown = () => {
  const {
    dot,
    count,
    taskType,
    dataSource,
    taskOpen,
    openTaskModal,
    handleTabChange,
    importTaskNum,
    exportTaskNum,
    otherTaskNum,
  } = useUploadDropDown();

  const { styles } = useStyles(taskType);

  const getTaskCount = useCallback((text: string, num: number): string => {
    if (num === 0) {
      return text;
    }
    return `${text}（${num || 0}）`;
  }, []);

  const item = [
    {
      key: String(TaskCenterType['任务中心导入tab页']),
      label: getTaskCount('导入', importTaskNum),
      children: <UploadList list={dataSource} status="import" />,
    },
    {
      key: String(TaskCenterType['任务中心导出tab页']),
      label: getTaskCount('导出', exportTaskNum),
      children: <UploadList list={dataSource} status="export" />,
    },
    {
      key: String(TaskCenterType['任务中心其他任务']),
      label: getTaskCount('其他任务', otherTaskNum),
      children: <OthersTaskList />,
    },
  ];

  return (
    <>
      <Popover
        content={
          <Tabs
            style={{ width: '450px' }}
            activeKey={String(taskType)}
            items={item}
            onChange={handleTabChange}
          />
        }
        trigger="click"
        overlayClassName={styles.popover_content}
        open={taskOpen}
        onOpenChange={(visible) => {
          openTaskModal(visible);
        }}
      >
        <Flex align="center">
          <Badge
            count={count}
            overflowCount={99}
            className={styles.custom_badge}
            key={dot ? 'active' : 'inactive'}
          >
            <IconFont
              type="icon-CarryOutTwoTone"
              style={{
                fontSize: 20,
              }}
            />
          </Badge>
        </Flex>
      </Popover>
    </>
  );
};
