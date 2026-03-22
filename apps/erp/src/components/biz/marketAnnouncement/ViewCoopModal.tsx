import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  Condition,
  Flex,
  message,
  Modal,
  Partition,
  Space,
  Tag,
  Typography,
  type ModalProps,
} from '@slt/base-ui';
import { copyToClipboard, getValidatedValue } from '@slt/base-utils';
import type { DistributionMallVO } from '@slt/services';
import React, { Fragment, useCallback, useMemo, useState } from 'react';

type Props = {
  trigger?: (showModal: () => void) => React.ReactNode;
  mallInfo: DistributionMallVO | undefined;
  modalProps?: Omit<ModalProps, 'type'>;
};

/**
 * @description 合作说明详情
 * @author anye
 * @date 2024-12-25
 */
export const ViewCoopModal = (props: Props) => {
  const { mallInfo, trigger, modalProps } = props;

  const [modalOpen, setModalOpen] = useState(false);

  const afterSaleAddress = useMemo((): string | undefined => {
    const name = mallInfo?.afterSaleReceiverName;
    const mobile = mallInfo?.afterSaleReceiverMobile;
    const address = mallInfo?.afterSaleReceiverFullAddress;

    if (!address) {
      return undefined;
    }

    return `${getValidatedValue(name)} / ${getValidatedValue(mobile)} / ${getValidatedValue(address)}`;
  }, [
    mallInfo?.afterSaleReceiverFullAddress,
    mallInfo?.afterSaleReceiverMobile,
    mallInfo?.afterSaleReceiverName,
  ]);

  const showModal = useCallback(() => {
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  return (
    <Fragment>
      {trigger ? (
        trigger(showModal)
      ) : (
        <Typography.Link className="ml-xs shrink-0" onClick={showModal}>
          详情
        </Typography.Link>
      )}

      <Modal
        type="view"
        title="供应商合作说明"
        open={modalOpen}
        size="l"
        destroyOnClose
        okButtonProps={{ style: { display: 'none' } }}
        cancelButtonProps={{ style: { display: 'none' } }}
        onCancel={closeModal}
        {...modalProps}
      >
        <Flex className="max-h-[500px]" vertical>
          <Partition title="合作前须知">
            <Typography.Text type="secondary">
              {getValidatedValue(mallInfo?.precautionsBeforeCooperation)}
            </Typography.Text>
          </Partition>

          <Partition title="截单时间">
            <Flex vertical gap={4}>
              {mallInfo?.orderCutoffTime ? (
                <Space size={0}>
                  <Typography.Text>截单时间：</Typography.Text>

                  <Tag color="red">
                    <ClockCircleOutlined />
                    &nbsp;每天&nbsp;{mallInfo.orderCutoffTime}
                  </Tag>
                </Space>
              ) : null}

              <Typography.Text>
                截单说明：
                <Typography.Text type="secondary">
                  {getValidatedValue(mallInfo?.orderCutoffExplanation)}
                </Typography.Text>
              </Typography.Text>
            </Flex>
          </Partition>

          <Condition visible={!!mallInfo?.afterSaleSupport}>
            <Partition title="售后说明">
              <Flex vertical gap={4}>
                <Space size={0}>
                  <Typography.Text>售后支持：</Typography.Text>

                  <Tag color="green">
                    <CheckCircleOutlined />
                    &nbsp;提供售后服务
                  </Tag>
                </Space>

                <Typography.Text>
                  退货地址：
                  <Typography.Text type="secondary">
                    {getValidatedValue(afterSaleAddress)}
                  </Typography.Text>
                  <Typography.Link
                    className="ml-xs"
                    onClick={async () => {
                      await copyToClipboard(afterSaleAddress || null);
                      message.success('复制成功');
                    }}
                  >
                    复制
                  </Typography.Link>
                </Typography.Text>

                <Typography.Text>
                  售后责任说明：
                  <Typography.Text type="secondary">
                    {getValidatedValue(mallInfo?.afterSaleLiabilityExplanation)}
                  </Typography.Text>
                </Typography.Text>
              </Flex>
            </Partition>
          </Condition>
        </Flex>
      </Modal>
    </Fragment>
  );
};
