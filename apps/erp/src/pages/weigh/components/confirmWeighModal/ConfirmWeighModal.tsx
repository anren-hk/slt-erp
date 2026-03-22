import { Alert, Flex, Modal } from '@slt/base-ui';
import { formatShowWeightV2 } from '@slt/base-utils';
import type { OmsSaleOrderSettleWeighPassDTO } from '@slt/services';

type Props = {
  visible: boolean;
  confirmLoading?: boolean;
  weighDifferentInfo?: OmsSaleOrderSettleWeighPassDTO;
  onCancel: () => void;
  onOk: () => void;
};

export const ConfirmWeighModal = (props: Props) => {
  const { visible, confirmLoading, weighDifferentInfo, onCancel, onOk } = props;

  const {
    totalWeight = 0,
    weight = 0,
    subWeight = 0,
    subPercent = 0,
  } = weighDifferentInfo || {};

  return (
    <Modal
      type="edit"
      size="m"
      title="提示"
      open={visible}
      confirmLoading={confirmLoading}
      destroyOnClose
      onCancel={onCancel}
      onOk={onOk}
      okText="确认称重"
      cancelText="取消称重"
    >
      <Alert
        type="warning"
        showIcon
        className="mb-sm"
        message="重量误差超出允许范围"
      />
      <div className="text-lg">
        <Flex className="mb-base">
          <Flex>
            预估重量：
            <span className="pr-[2px] font-[600]">
              {formatShowWeightV2(totalWeight)}
            </span>
            kg
          </Flex>
          <Flex className="ml-[60px]">
            称重重量：
            <span className="pr-[2px] font-[600]">
              {formatShowWeightV2(weight)}
            </span>
            kg
          </Flex>
        </Flex>
        <Flex className="mb-base">
          重量误差：
          <span className="pr-[2px] font-[600] text-error">
            {formatShowWeightV2(subWeight)}
          </span>
          kg
        </Flex>
        <Flex className="mb-base">
          重量误差百分比：
          <span className="pr-[2px] font-[600] text-error">{subPercent}</span>%
        </Flex>
      </div>
    </Modal>
  );
};
