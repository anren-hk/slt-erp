import { Form, Select } from '@slt/base-ui';
import { useQuery } from '@slt/net-query';
import { ddRolloutInvokeProductUpdateRule } from '@slt/services';
import { useEffect, useMemo } from 'react';

interface Props {
  categoryId: string;
  value?: string;
  onChange?: (value: string) => void;
}

export const AfterSaleService = ({ categoryId, value, onChange }: Props) => {
  const form = Form.useFormInstance();

  const { data, isLoading } = useQuery(
    ddRolloutInvokeProductUpdateRule({ categoryId }),
    {
      queryOptions: {
        enabled: !!categoryId,
      },
    },
  );

  const options = useMemo(() => {
    return (
      data?.afterSaleRule.supplyDayReturnRule.options.map((item) => ({
        value: item.value,
        label: item.name,
      })) ?? []
    );
  }, [data]);

  useEffect(() => {
    if (options.length) {
      // 默认选择【七天无理由退货（一次性包装未破损）】
      const target = options.find((item) => item.value === '7-2');

      if (target) {
        onChange?.(target.value);
      } else {
        onChange?.(options[0].value);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options]);

  return (
    <Select
      loading={isLoading}
      options={options}
      value={value}
      onChange={onChange}
    />
  );
};
