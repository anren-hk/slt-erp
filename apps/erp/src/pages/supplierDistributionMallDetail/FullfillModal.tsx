import { EditCoopModal } from '@/components/biz';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { Alert, Button, Empty, Flex, Modal, Typography } from '@slt/base-ui';
import type { NetQueryDataType } from '@slt/net-query';
import type {
  BmsDistributionMallUpdateParams,
  DistributionMallVO,
} from '@slt/services';
import {
  useCallback,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Fragment } from 'react/jsx-runtime';
import { FreightFareModal } from './FreightFareModal';
import { renderFullfillAlertMsg } from './utils';

type Props = {
  mallInfo: DistributionMallVO | undefined;
  problems: Array<keyof DistributionMallVO> | undefined;
  mutateDistributionMallUpdate: (
    params: BmsDistributionMallUpdateParams,
  ) => Promise<NetQueryDataType<boolean>>;
  reloadDistributionMallInfo: () => Promise<
    NetQueryDataType<DistributionMallVO>
  >;
};

/**
 * @description 商城信息完善
 * @author anye
 * @date 2024-12-05
 */
export const FullfillModal = (props: Props) => {
  const {
    mallInfo,
    problems = [],
    mutateDistributionMallUpdate,
    reloadDistributionMallInfo,
  } = props;

  const [modalOpen, setModalOpen] = useState(false);

  const { openTab } = useOpenTab();

  const showModal = useCallback(() => {
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);

    reloadDistributionMallInfo();
  }, [reloadDistributionMallInfo]);

  const problemListContent = useMemo((): ReactElement => {
    return (
      <Flex vertical gap={12}>
        {problems.map((key) => {
          let title: string | undefined;
          let content: string | undefined;
          let buttonNode: ReactNode;

          switch (key) {
            case 'defaultFareTemplateId': {
              title = '未设置【默认运费收入模板】';
              content =
                '检测到您未设置【默认模板】，分销商推单时运费可能为 0，将会给您造成资损';
              buttonNode = (
                <FreightFareModal
                  mallInfo={mallInfo}
                  mutateDistributionMallUpdate={mutateDistributionMallUpdate}
                  reloadDistributionMallInfo={reloadDistributionMallInfo}
                >
                  {(onClick) => {
                    return (
                      <Button
                        type="primary"
                        size="small"
                        authId="716"
                        onClick={onClick}
                      >
                        立即设置
                      </Button>
                    );
                  }}
                </FreightFareModal>
              );
              break;
            }
            case 'orderCutoffTime': {
              title = '未填写【截单时间】';
              content = '分销商推单晚，错过截单时间容易超时';
              buttonNode = (
                <EditCoopModal
                  mallInfo={mallInfo}
                  mutateDistributionMallUpdate={mutateDistributionMallUpdate}
                  reload={reloadDistributionMallInfo}
                  trigger={(showModal) => {
                    return (
                      <Button
                        type="primary"
                        size="small"
                        authId="719"
                        onClick={showModal}
                      >
                        立即设置
                      </Button>
                    );
                  }}
                />
              );
              break;
            }
            case 'contactPersonInfo': {
              title = '未填写【联系人】';
              content = '没有联系人信息，分销商可能无法联系到您';
              buttonNode = (
                <Button
                  type="primary"
                  size="small"
                  authId="715"
                  onClick={() => {
                    openTab(routerMap.contactSetting.route);
                  }}
                >
                  立即设置
                </Button>
              );
              break;
            }
          }

          return title ? (
            <Flex
              className="bg-fill-tertiary p-xs"
              key={key}
              vertical={false}
              align="center"
              justify="space-between"
            >
              <Flex vertical>
                <Typography.Text>{title}</Typography.Text>
                <Typography.Text className="text-description">
                  {content}
                </Typography.Text>
              </Flex>

              {buttonNode}
            </Flex>
          ) : null;
        })}
      </Flex>
    );
  }, [
    mallInfo,
    mutateDistributionMallUpdate,
    openTab,
    problems,
    reloadDistributionMallInfo,
  ]);

  return (
    <Fragment>
      <Button size="small" onClick={showModal}>
        立即完善
      </Button>

      <Modal
        title="商城信息完善"
        type="view"
        size="m"
        open={modalOpen}
        destroyOnClose
        footer={false}
        onCancel={closeModal}
      >
        {problems.length ? (
          <Fragment>
            <Alert
              className="mb-sm"
              message={renderFullfillAlertMsg(problems.length)}
              type="warning"
              showIcon
            />

            {problemListContent}
          </Fragment>
        ) : (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
        )}
      </Modal>
    </Fragment>
  );
};
