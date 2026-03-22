import { routerMap } from '@/router/routerMap';
import {
  Button,
  CheckCircleFilled,
  CloseCircleFilled,
  Condition,
  Flex,
  Image,
  Modal,
  Progress,
  Spin,
  Typography,
} from '@slt/base-ui';
import { getValidatedValue } from '@slt/base-utils';
import { useQuery } from '@slt/net-query';
import type { ShopItemOperationRecord } from '@slt/services';

import { basicUpdateOnlineSkuCodeProcess } from '@slt/services';
import { windowOpen } from '@slt/utils';

import {
  forwardRef,
  Fragment,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
  type ReactElement,
} from 'react';
import MultiResultModal from './MultiResultModal';
import { SingleResultModal } from './SingleResultModal';

type Props = {
  taskId?: string;
  taskProgressAllFinishedHandle?: () => void;
};

export type ProgressModalRef = {
  showModal: () => void;
};

/**
 * @description 铺货任务执行中
 * @author anye
 * @date 2025-01-13
 */
export const ProgressModal = forwardRef<ProgressModalRef, Props>(
  (props, ref) => {
    const { taskId, taskProgressAllFinishedHandle = () => {} } = props;

    const [modalOpen, setModalOpen] = useState(false);
    const [taskIds, setTaskIds] = useState<string>('');
    const [isPolling, setIsPolling] = useState<boolean>();

    useEffect(() => {
      if (taskId) {
        setTaskIds(taskId);
      }
    }, [taskId]);

    const { data: taskProgress } = useQuery(
      basicUpdateOnlineSkuCodeProcess({ taskKey: taskIds }),
      {
        queryOptions: {
          enabled: modalOpen && isPolling !== false && !!taskIds,
          refetchInterval: 2000,
          refetchIntervalInBackground: true,
        },
      },
    );

    const closeModal = useCallback(() => {
      setModalOpen(false);
      setIsPolling(false);
    }, []);

    const renderProgressItem = useCallback(
      (taskInfo: ShopItemOperationRecord): ReactElement => {
        let percent: number;

        if (taskInfo.successNum + taskInfo.failNum === 0) {
          percent = 0;
        } else if (
          taskInfo.successNum + taskInfo.failNum ===
          taskInfo.totalNum
        ) {
          percent = 100;
        } else {
          percent = Math.round(
            ((taskInfo.successNum + taskInfo.failNum) / taskInfo.totalNum) *
              100,
          );
        }

        return (
          <Flex vertical gap={16}>
            <Flex
              vertical={false}
              align="center"
              justify="space-between"
              gap={24}
            >
              <Flex>
                <Typography.Text className="text-sm text-label" ellipsis>
                  店铺：
                </Typography.Text>
                <Flex gap={4} align="center">
                  <Image
                    src={taskInfo?.infoList[0]?.platformLogoUrl}
                    className="flex rounded-full object-cover"
                    width={16}
                    height={16}
                    preview={false}
                  />
                  <Typography.Text className="text-sm text-label" ellipsis>
                    {getValidatedValue(taskInfo.shopName)}
                  </Typography.Text>
                </Flex>
              </Flex>

              <Flex className="shrink-0" vertical={false} gap={24}>
                <Typography.Text className="text-sm text-label">
                  规格数量：
                  <Typography.Text className="text-lg text-text">
                    {getValidatedValue(taskInfo.totalNum)}
                  </Typography.Text>
                </Typography.Text>

                <Flex vertical={false} align="center" gap={4}>
                  <CheckCircleFilled className="text-lg text-success" />
                  <Typography.Text className="text-sm text-label">
                    成功：
                    <Typography.Text className="text-lg text-text">
                      {taskInfo.successNum}
                    </Typography.Text>
                  </Typography.Text>
                </Flex>

                <Flex vertical={false} align="center" gap={4}>
                  <CloseCircleFilled className="text-lg text-error" />
                  <Typography.Text className="text-sm text-label">
                    失败：
                    <Typography.Text className="text-lg text-text">
                      {taskInfo.failNum}
                    </Typography.Text>
                  </Typography.Text>
                </Flex>
              </Flex>
            </Flex>
            <Progress
              percent={percent}
              status={percent < 100 ? 'active' : 'success'}
            />
          </Flex>
        );
      },
      [],
    );

    useEffect(() => {
      const allFinished = taskProgress?.every((r) => {
        return r.successNum + r.failNum >= r.totalNum;
      });

      allFinished && taskProgressAllFinishedHandle();
      setIsPolling(allFinished !== true);
    }, [taskProgress]);

    useImperativeHandle(ref, () => ({
      showModal: () => {
        setModalOpen(true);
      },
    }));

    const footerRender = useMemo(() => {
      let resultElement = null;

      if (taskProgress && taskProgress.length > 1) {
        resultElement = (
          <MultiResultModal>
            {(showModal) => (
              <Button type="primary" onClick={() => showModal(taskProgress)}>
                查看结果
              </Button>
            )}
          </MultiResultModal>
        );
      } else if (taskProgress?.[0]) {
        resultElement = (
          <SingleResultModal
            rowData={taskProgress[0]}
            triggerRender={<Button type="primary">查看结果</Button>}
          />
        );
      }

      return (
        <Flex justify="end" gap={4}>
          <Button onClick={closeModal}>关闭</Button>
          <Condition visible={!isPolling}>{resultElement}</Condition>
        </Flex>
      );
    }, [closeModal, isPolling, taskProgress]);

    return (
      <Modal
        title="修改店铺规格编码"
        type="edit"
        size="m"
        open={modalOpen}
        onCancel={closeModal}
        footer={() => footerRender}
      >
        <Flex className="max-h-[450px] pr-sm" vertical gap={16}>
          <Typography.Text className="text-base">
            铺货完成后即可进入店铺查看商品
          </Typography.Text>

          {taskProgress?.length ? (
            taskProgress.map((r) => {
              return (
                <Fragment key={r.taskKey}>{renderProgressItem(r)}</Fragment>
              );
            })
          ) : (
            <Spin spinning />
          )}

          <Typography.Text type="secondary">
            可以前往
            <Typography.Link
              onClick={() => {
                windowOpen({
                  route: routerMap.productListingMgmt.route,
                  params: { activeTab: 'storeProductListingRecords' },
                });
              }}
            >
              【店铺商品操作日志】
            </Typography.Link>
            查看结果
          </Typography.Text>
        </Flex>
      </Modal>
    );
  },
);
