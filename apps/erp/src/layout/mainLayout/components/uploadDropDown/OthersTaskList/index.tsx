import {
  Empty,
  Flex,
  RightOutlined,
  Tabs,
  IconFont,
  Typography,
} from '@slt/base-ui';
import { useState, useMemo, useEffect } from 'react';
import { createStyles } from 'antd-style';
import { useOpenTab } from '@/hooks/useOpenTab';
import { TaskModuleExecStatus } from '@slt/utils';
import { NoticeLeftBadge } from '../../../components/noticeDrawer/noticeLeftBadge/NoticeLeftBadge';

import { useUploadDropState } from '@/hooks/useUploadDropState';
import { routerMap } from '@/router/routerMap';
import { useQuery } from '@slt/net-query';
import {
  bossTaskOtherAsyncGetModule,
  bossTaskOtherAsyncGetTaskList,
  type BossTaskCenterListDTO,
} from '@slt/services';
import { isNil } from 'lodash-es';

import { useAsyncPolling } from '@/hooks/useCreatePolling';
// 任务分类枚举
export enum TaskCategory {
  ALL = 'all',
  PRODUCT = 'product',
  SALES = 'sales',
  FINANCE = 'finance',
}

// 状态配置
const statusConfig = {
  [TaskModuleExecStatus.执行失败]: {
    text: '执行失败',
    action: '重新执行',
    color: 'error',
  },
  [TaskModuleExecStatus.进行中]: {
    text: '进行中',
    action: '查看进度',
    color: 'warning',
  },
  [TaskModuleExecStatus.已完成]: {
    text: '已完成',
    action: '查看结果',
    color: 'success',
  },
};

export const OthersTaskList = () => {
  const {
    taskState: { taskOpen, taskType },
    openTaskModal,
  } = useUploadDropState();
  const [taskListData, setTaskListData] = useState<
    Record<string, BossTaskCenterListDTO[]>
  >({});
  const [currentCategory, setCurrentCategory] = useState<string>('all');
  useEffect(() => {
    setCurrentCategory('all');
  }, [taskOpen]);
  const { handleReExecPolling, handleGetResultPolling } = useAsyncPolling();
  const { data: menuList } = useQuery(bossTaskOtherAsyncGetModule(), {
    queryOptions: {
      enabled: taskType === 3 && taskOpen,
      refetchInterval: 2000,
      refetchIntervalInBackground: false,
    },
  });
  const { data: dataSource } = useQuery(
    bossTaskOtherAsyncGetTaskList({
      id: currentCategory === 'all' ? undefined : currentCategory,
    }),
    {
      queryOptions: {
        enabled: taskType === 3 && taskOpen && !isNil(currentCategory),
        refetchInterval: 2000,
        refetchIntervalInBackground: false,
      },
    },
  );
  const { openTab } = useOpenTab();

  useEffect(() => {
    if (dataSource) {
      const categoryId = currentCategory;
      setTaskListData((prev) => ({
        ...prev,
        [categoryId]: Array.isArray(dataSource) ? dataSource : [],
      }));
    }
  }, [dataSource, currentCategory]);

  const renderTaskList = useMemo(
    () => (category?: string) => {
      const tasks = taskListData[category ?? 'all'];

      if (!tasks?.length) {
        return (
          <Flex justify="center" align="center" className="h-full">
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
          </Flex>
        );
      }

      return (
        <div className="h-full max-h-[250px] overflow-y-auto">
          <Flex vertical gap={12} className="ml-[-24px] h-full px-sm">
            {tasks.map((task) => {
              const statusInfo = statusConfig[task.taskStatus];
              return (
                <Flex
                  vertical
                  key={task.id}
                  justify="center"
                  className="h-[40px]"
                >
                  <Flex vertical={false} justify="space-between">
                    <Flex gap={8} flex={1} className="max-w-[55%]">
                      <IconFont
                        className="ml-sm mr-xs h-lg text-[36px]"
                        type="icon-icon_qitarenwu"
                      />
                      <Typography.Text
                        className="text-black/65"
                        ellipsis
                        title={task.taskStatusName}
                      >
                        {task.taskTitle}
                      </Typography.Text>
                    </Flex>
                    <Flex gap={8}>
                      <span className={`text-${statusInfo.color} w-[65px]`}>
                        {statusInfo.text}
                      </span>
                      <Typography.Link
                        onClick={() => {
                          if (
                            task?.taskStatus === TaskModuleExecStatus.执行失败
                          ) {
                            void handleReExecPolling(task.id, true);
                          } else {
                            void handleGetResultPolling({
                              id: task.id,
                              taskStatus: task.taskStatus,
                            });
                          }

                          openTaskModal(false);
                        }}
                        className="w-[65px]"
                      >
                        {statusInfo.action}
                      </Typography.Link>
                    </Flex>
                  </Flex>
                </Flex>
              );
            })}
          </Flex>
        </div>
      );
    },
    [taskListData, handleGetResultPolling, handleReExecPolling, openTaskModal],
  );

  const tabItems = useMemo(() => {
    const all: Array<{
      key: string;
      label: React.ReactNode;
      children: React.ReactNode;
    }> = [
      {
        key: 'all',
        label: '全部',
        children: renderTaskList('all'),
      },
    ];

    if (!menuList?.length) {
      return all;
    }

    return [
      ...all,
      ...menuList.map((category) => ({
        key: category?.menuId as string,
        label: category.processingTaskNum ? (
          <NoticeLeftBadge
            num={category.processingTaskNum}
            title={category.menuName ?? '-'}
          />
        ) : (
          category.menuName
        ),
        children: renderTaskList(category.menuId),
      })),
    ];
  }, [menuList, renderTaskList]);
  const useStyles = createStyles(({ css, token, cx, prefixCls }) => {
    const tab_header = cx(css`
      .${prefixCls}-tabs-nav-wrap {
        background: #fff !important;
        padding: 0px; /* Add padding here */
        border-bottom: none;
        border-right: ${tabItems?.length
          ? '1px solid' + token.colorBorderSecondary
          : 'none'};
        .${prefixCls}-tabs-tab-active {
          border-right: none;
          background-color: #e8f3ff;
        }
        .${prefixCls}-tabs-tab:hover {
          background-color: ${token.colorBgTextHover};
        }
      }
    `);

    return {
      tab_header,
    };
  });
  const { styles } = useStyles();
  return (
    <div className="details bg-white">
      <Tabs
        activeKey={currentCategory ?? 'all'}
        items={tabItems}
        size="small"
        tabPosition="left"
        style={{ background: 'none', minHeight: 100 }}
        className={styles.tab_header}
        onChange={(v) => setCurrentCategory(v ?? 'all')}
      />

      {/* 查看更多 - 固定在底部 */}
      <Flex
        justify="center"
        align="center"
        className="border-gray-200 h-[40px]"
      >
        <Typography.Link
          onClick={() => {
            openTaskModal(false);
            openTab(routerMap.taskManagement.route);
          }}
        >
          查看更多
          <RightOutlined />
        </Typography.Link>
      </Flex>
    </div>
  );
};
