import { Badge, ExportSvg, Flex, Popover, Tabs } from '@slt/base-ui';
import { useStyles } from './UploadDropDown.style';
import { UploadList } from './UploadList/UploadList';
import { useUploadDropDown } from './useUploadDropDown';
import { TaskCenterType } from './UploadList/type';

export const UploadDropDown = () => {
  const {
    dot,
    taskType,
    dataSource,
    taskOpen,
    openTaskModal,
    handleTabChange,
  } = useUploadDropDown();

  const { styles } = useStyles();

  const item = [
    {
      key: String(TaskCenterType['任务中心导入tab页']),
      label: '导入',
      children: <UploadList list={dataSource} status="import" />,
    },
    {
      key: String(TaskCenterType['任务中心导出tab页']),
      label: '导出',
      children: <UploadList list={dataSource} status="export" />,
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
            className={styles.tab_header}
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
          <Badge dot={dot} size="small" key={dot ? 'active' : 'inactive'}>
            <ExportSvg />
          </Badge>
        </Flex>
      </Popover>
    </>
  );
};
