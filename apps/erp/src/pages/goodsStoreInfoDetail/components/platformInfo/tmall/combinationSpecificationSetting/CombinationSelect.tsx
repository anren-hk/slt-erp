import {
  Empty,
  Flex,
  GoodsImage,
  Select,
  Spin,
  Typography,
  type SelectProps,
} from '@slt/base-ui';
import { net } from '@slt/net';
import {
  getTMProductByMerchant,
  type TMProductByMerchantDTO,
} from '@slt/services';
import { useRequest } from 'ahooks';
import { debounce } from 'lodash-es';
import { useMemo, useState } from 'react';

interface Props
  extends Omit<SelectProps, 'options' | 'children' | 'value' | 'onChange'> {
  debounceTimeout?: number;
  categoryId: string;
  disabledValues?: string[];
  value?: { value: string; label: string };
  onChange?: (value?: { value: string; label: string }) => void;
}

export const CombinationSelect = (props: Props) => {
  const {
    debounceTimeout = 300,
    categoryId,
    disabledValues,
    value,
    onChange,
    ...selectProps
  } = props;

  const [options, setOptions] = useState<TMProductByMerchantDTO[]>([]);

  const { loading, cancel, runAsync } = useRequest(
    (keyword: string) =>
      net.fetch(
        getTMProductByMerchant({ platformCategoryId: categoryId, keyword }),
      ),
    {
      manual: true,
    },
  );

  const debounceFetcher = useMemo(() => {
    const loadOptions = async (value: string) => {
      setOptions([]);

      cancel();

      const { data } = await runAsync(value);

      setOptions(data ?? []);
    };

    return debounce(loadOptions, debounceTimeout);
  }, [runAsync, debounceTimeout]);

  return (
    <Select
      className="!w-[400px]"
      showSearch
      labelInValue
      filterOption={false}
      value={value}
      onSearch={debounceFetcher}
      placeholder="请输入关键词"
      notFoundContent={
        loading ? (
          <Spin size="small" />
        ) : (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="没有更多了"
          />
        )
      }
      {...selectProps}
      options={options.map((item) => ({
        label: item.name,
        value: item.id,
        disabled: disabledValues?.includes(item.id),
      }))}
      optionRender={({ data: option }) => {
        const target = options.find((item) => item.id === option.value);

        return (
          <Flex gap={8} className={option.disabled ? 'opacity-40' : ''}>
            <GoodsImage
              src={target?.image}
              width={48}
              height={48}
              className="object-cover"
              preview={false}
            />
            <Flex vertical justify="space-between">
              <Typography.Text>{option.label}</Typography.Text>
              {target?.barcode ? (
                <Typography.Text type="secondary">
                  条形码：{target?.barcode}
                </Typography.Text>
              ) : null}
            </Flex>
          </Flex>
        );
      }}
      onChange={(value) => {
        onChange?.({ value: value.value, label: value.label });
      }}
    />
  );
};
