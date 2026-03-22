import { Button, Flex, Form, IconFont, Modal, Typography } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import { cloudWarehouseDockingSaveCloudWarehouseApplyOwnerConfirm } from '@slt/services';
import { useState } from 'react';
import { AppKeyConfigTypeEnum } from '../../utils';

interface Props {
  trigger: JSX.Element;
  applyData: {
    warehouseName: string;
    appName: string;
    appKey: string;
  } | null;
  onBeforeTrigger: () => Promise<boolean>;
}

export const ApplyOwner = (props: Props) => {
  const { trigger, applyData, onBeforeTrigger } = props;

  const [isSuccess, setIsSuccess] = useState(false);

  const form = Form.useFormInstance();

  const { mutate } = useMutation(
    cloudWarehouseDockingSaveCloudWarehouseApplyOwnerConfirm,
  );

  const handleBeforeTrigger = () => {
    setIsSuccess(false);
    return onBeforeTrigger();
  };

  const handleSubmit = async () => {
    const values = form.getFieldsValue();

    const { warehouse, appKeyConfigId, dockingType } = values ?? {};
    const { value: warehouseId, label: warehouseName } = warehouse ?? {};

    const { success, data } = await mutate({
      warehouseId,
      warehouseName,
      appKeyConfigId,
      appKeyConfigType: AppKeyConfigTypeEnum.WMS,
      dockingType,
    });

    if (success && data) {
      setIsSuccess(true);
    }
  };

  return (
    <Modal
      type="edit"
      title="申请货主"
      trigger={trigger}
      onBeforeTrigger={handleBeforeTrigger}
      onOk={handleSubmit}
      footer={(onCancel, onOk) => (
        <Flex gap={8} justify="end">
          {!isSuccess ? (
            <>
              <Button onClick={onCancel}>取消</Button>
              <Button type="primary" onClick={onOk}>
                提交申请
              </Button>
            </>
          ) : (
            <Button type="primary" onClick={onCancel}>
              我知道了
            </Button>
          )}
        </Flex>
      )}
    >
      <Flex justify="center" className="h-[180px]">
        {!isSuccess ? (
          <Flex vertical justify="center" gap={16} className="max-w-full">
            <Flex>
              <Typography.Text className="w-[60px] flex-none text-end">
                系统仓库：
              </Typography.Text>
              <Typography.Text ellipsis={{ tooltip: true }}>
                {applyData?.warehouseName}
              </Typography.Text>
            </Flex>
            <Flex>
              <Typography.Text className="w-[60px] flex-none text-end">
                云仓系统：
              </Typography.Text>
              <Typography.Text ellipsis={{ tooltip: true }}>
                {applyData?.appName}
              </Typography.Text>
            </Flex>
            <Flex>
              <Typography.Text className="w-[60px] flex-none text-end">
                appKey：
              </Typography.Text>
              <Typography.Text ellipsis={{ tooltip: true }}>
                {applyData?.appKey}
              </Typography.Text>
            </Flex>
          </Flex>
        ) : (
          <Flex vertical align="center">
            <IconFont type="icon-img_chenggong" className="text-[128px]" />
            <Typography.Text className="text-lg font-strong">
              您的申请已提交，请联系书链通客服人员操作
            </Typography.Text>
          </Flex>
        )}
      </Flex>
    </Modal>
  );
};
