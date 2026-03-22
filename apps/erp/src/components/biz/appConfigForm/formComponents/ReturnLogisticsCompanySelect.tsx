import { useEffect, useRef, useState } from 'react';
import {
  Select,
  Button,
  Input,
  Flex,
  Tooltip,
  msgSuccess,
  msgWarn,
  PlusOutlined,
  InfoCircleOutlined,
  type BaseSelectRef,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  omsAfterSaleReturnRegistrationLogisticsList,
  omsAfterSaleReturnRegistrationLogisticsAdd,
} from '@slt/services';
import type { SelectProps } from '@slt/base-ui';
import { net } from '@slt/net';

type FieldNames = { label: string; value: string };
type OptionType = {
  [key: string]: any;
  label?: string;
  value?: any;
};
type Props = {
  value?: any;
  onChange?: (val: any) => void;
  fieldNames?: FieldNames;
  labelInValue?: boolean;
  showAdd?: boolean;
} & SelectProps;

const ReturnLogisticsCompanySelect = ({
  value,
  onChange,
  fieldNames = { label: 'label', value: 'value' },
  labelInValue = false,
  showAdd = true,
  ...selectProps
}: Props) => {
  const [options, setOptions] = useState<OptionType[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [searchVal, setSearchVal] = useState('');
  const inputRef = useRef<any>(null);
  const returnLogisticsCompanySelectRef = useRef<BaseSelectRef>(null);
  const { mutate: mutateAsync } = useMutation(
    omsAfterSaleReturnRegistrationLogisticsAdd,
  );

  useEffect(() => {
    void net
      .fetch(omsAfterSaleReturnRegistrationLogisticsList({}))
      .then(({ data }) => {
        setOptions(data || []);
      });
  }, []);

  const selectOptions = options.map((opt) => ({
    label: opt[fieldNames?.label ?? 'label'] as string,
    value: opt[fieldNames?.value ?? 'value'] as string | number,
  }));

  const filteredOptions = selectOptions.filter((opt) =>
    String(opt.label).toLowerCase().includes(searchVal.toLowerCase()),
  );

  const handleChange = (val: any) => {
    if (onChange) {
      setSearchVal('');
      onChange(val);
    }
  };

  const handleAdd = async () => {
    const name = inputValue.trim();
    if (!name) {
      msgWarn('请输入快递名称');
      return;
    }

    const res = await mutateAsync({ logisticsName: name });
    if (res.success) {
      msgSuccess('添加成功');
      setInputValue('');
      setOptions((prev) => [
        ...prev,
        { [fieldNames.label]: name, [fieldNames.value]: res.data?.id || name },
      ]);
      if (labelInValue) {
        onChange?.({
          label: name,
          value: name,
          key: name,
        });
      } else {
        onChange?.(name);
      }

      returnLogisticsCompanySelectRef.current?.focus?.();
      returnLogisticsCompanySelectRef.current?.blur?.();
    }
  };

  return (
    <Select
      showSearch
      allowClear
      {...selectProps}
      value={value}
      ref={returnLogisticsCompanySelectRef}
      onChange={handleChange}
      labelInValue={labelInValue}
      placeholder="请选择退货物流公司"
      onSearch={setSearchVal}
      options={filteredOptions}
      dropdownRender={(menu) => (
        <>
          {menu}
          {showAdd ? (
            <Flex className="gap-2 p-2 w-full items-center">
              <Input
                ref={inputRef}
                className="basis-[70%]"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="请输入快递名称"
                onKeyDown={(e) => e.stopPropagation()}
              />
              <Button
                type="text"
                icon={<PlusOutlined />}
                className="basis-[30%]"
                onClick={(e) => {
                  e.stopPropagation();
                  handleAdd();
                }}
              >
                新增
                <Tooltip title="请在左侧录入新增物流公司名称，然后点击新增按钮。此处物流公司与退件登记功能使用同一套资料。">
                  <InfoCircleOutlined />
                </Tooltip>
              </Button>
            </Flex>
          ) : null}
        </>
      )}
    />
  );
};

export default ReturnLogisticsCompanySelect;
