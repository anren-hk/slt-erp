import { Button, Flex, Form, Input, message } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import { cloudWarehouseDockingSaveCloudWarehouseApplyOwner } from '@slt/services';
import { ApplyOwner } from './ApplyOwner';
import { useState } from 'react';
import { AppKeyConfigTypeEnum } from '../../utils';

interface Props {
  value?: string;
  onChange?: (value: string) => void;
}

export const OwnerNoInput = (props: Props) => {
  const { value, onChange } = props;

  const [applyData, setApplyData] = useState<{
    warehouseName: string;
    appName: string;
    appKey: string;
  } | null>(null);

  const form = Form.useFormInstance();
  const enable = Form.useWatch('enable', form);

  const { mutate, isMutating } = useMutation(
    cloudWarehouseDockingSaveCloudWarehouseApplyOwner,
  );

  const handleBeforeTrigger = async () => {
    setApplyData(null);

    const values = form.getFieldsValue();

    const { warehouse, appKeyConfigId, dockingType } = values ?? {};
    const { value: warehouseId, label: warehouseName } = warehouse ?? {};

    if (!warehouseId || !appKeyConfigId || !dockingType) {
      message.error('请先选择系统仓库、对接类型和云仓系统');
      return false;
    }

    const { success, data } = await mutate({
      warehouseId,
      warehouseName,
      appKeyConfigId,
      appKeyConfigType: AppKeyConfigTypeEnum.WMS,
      dockingType,
    });

    if (success && data) {
      setApplyData(data);
      return true;
    }

    return false;
  };

  return (
    <Flex align="center">
      <Input
        placeholder="请输入货主编码"
        value={value}
        maxLength={50}
        showCount
        onChange={(e) => onChange?.(e.target.value)}
      />
      {!enable ? (
        <ApplyOwner
          trigger={
            <Button
              type="link"
              className="flex-none px-xxs"
              loading={isMutating}
            >
              申请货主
            </Button>
          }
          applyData={applyData}
          onBeforeTrigger={handleBeforeTrigger}
        />
      ) : null}
    </Flex>
  );
};
