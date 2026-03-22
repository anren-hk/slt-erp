import { Flex, Switch, Typography } from '@slt/base-ui';
import { BusinessPurposeType } from '@slt/utils';
import type { BusinessPurposeProps } from './types';

const { Text } = Typography;

export const BusinessPurpose = (props: BusinessPurposeProps) => {
  const {
    id,
    type,
    mode,
    value = [],
    onChange,
    showOnlineDistribution,
    showOfflinePurchase,
  } = props;

  const triggerChange = (
    changedValue: BusinessPurposeType,
    checked: boolean,
  ) => {
    if (checked) {
      const findItem = value.find((v) => v.businessPurpose === changedValue);
      onChange?.([...value, { ...findItem, businessPurpose: changedValue }]);
    } else {
      onChange?.([...value.filter((v) => v.businessPurpose !== changedValue)]);
    }
  };

  const handleOnlineDistributionChange = (checked: boolean) => {
    triggerChange(BusinessPurposeType.OnlineDistribution, checked);
  };

  // 编辑时线上分销仅在当前用户已开启时展示，未开启时，不展示此用途
  // 新增时，展示此用途
  const showOnlineDistributionSwitch =
    mode === 'edit' && showOnlineDistribution;

  return (
    <Flex id={id} gap={12}>
      {type === 'supplier' && !showOnlineDistributionSwitch ? (
        <>
          <Flex gap={4}>
            <Switch
              checked={value.some(
                (v) =>
                  v.businessPurpose === BusinessPurposeType.OfflinePurchase,
              )}
              onChange={(checked) =>
                triggerChange(BusinessPurposeType.OfflinePurchase, checked)
              }
            />
            <Text>线下采购</Text>
          </Flex>
        </>
      ) : null}
      {showOnlineDistributionSwitch ? (
        <Flex gap={4}>
          <Switch
            checked={value.some(
              (v) =>
                v.businessPurpose === BusinessPurposeType.OnlineDistribution,
            )}
            onChange={handleOnlineDistributionChange}
          />
          <Text>线上分销</Text>
        </Flex>
      ) : null}
      {type === 'supplier' &&
      mode === 'edit' &&
      showOnlineDistributionSwitch ? (
        <Flex gap={4}>
          <Switch
            checked={value.some(
              (v) => v.businessPurpose === BusinessPurposeType.OfflinePurchase,
            )}
            onChange={(checked) =>
              triggerChange(BusinessPurposeType.OfflinePurchase, checked)
            }
          />
          <Text>线下采购</Text>
        </Flex>
      ) : null}
    </Flex>
  );
};
