import { FieldCustomItem } from './FieldCustomItem';
import type { FieldCustomBusinessType } from '@slt/utils';
import { useFetchFieldCustomData } from './useFetchFieldCustomData';

/**
 * 新增编辑使用
 */
export const FieldCustom = ({
  disabled,
  businessType,
}: {
  disabled: boolean;
  businessType: FieldCustomBusinessType;
}) => {
  const { data } = useFetchFieldCustomData(businessType);

  if (!data.length) {
    return null;
  }

  return data.map((item) => (
    <FieldCustomItem
      key={item.fieldCode}
      setting={item}
      disabled={disabled}
      businessType={businessType}
    />
  ));
};
