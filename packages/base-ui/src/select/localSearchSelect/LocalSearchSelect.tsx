import { useState, useEffect, useLayoutEffect } from 'react';
import { isArray, isNil, cloneDeep } from 'lodash-es';
import type {
  LocalSearchProps,
  LabeledValue,
  SelectValueType,
} from './LocalSearchSelect.types';
import { defaultFieldNames } from '../apiSelect/constants';
import { Select } from '../Select';

const { Option } = Select;

/**
 * - 基于 Antd Select 封装的支持本地搜索的下拉选择组件
 *   - 1、直接传入下拉选择数据源
 *   - 2、传入请求远程数据接口的函数，一次性请求全部下拉数据源
 *   - 3、支持配置 互斥选项内容
 *   - 4、支持直接放在表单内部使用
 */
export const LocalSearchSelect = <T extends SelectValueType>(
  props: LocalSearchProps<T>,
) => {
  const {
    extraParams = {},
    options,
    fieldNames = defaultFieldNames,
    mutualExclusionOptions = [],
    mode = undefined,
    labelInValue = false,
    request,
    onChange,
    ...restProps
  } = props;
  const [data, setData] = useState<LabeledValue[]>([]);

  useLayoutEffect(() => {
    if (isArray(options)) {
      setData(options);
    }
  }, [options]);

  useEffect(() => {
    if (!isNil(request)) {
      handleGetOptions();
    }
  }, [request]);

  const handleGetOptions = async () => {
    const result = await request?.({ ...extraParams });
    if (result?.data) {
      const arrList = Array.isArray(result?.data)
        ? result?.data
        : result?.data?.list;
      setData(arrList);
    }
  };

  const handleChange = (option: T) => {
    // 判断下拉框是否为多选
    const isMultipleSelect = !isNil(mode) && isArray(option);

    if (isMultipleSelect && mutualExclusionOptions.length) {
      // 处理互斥选项禁用态(下拉多选)
      const newData = cloneDeep(data);
      mutualExclusionOptions.forEach((item) => {
        const { optionVal, exclusionOptionVal } = item;
        const optionIdx = newData.findIndex(
          (item) => String(item.value) === optionVal,
        );
        const exclusionOptionIdx = newData.findIndex(
          (item) => String(item.value) === exclusionOptionVal,
        );

        const value: string[] = option?.map((item) => {
          if (typeof item === 'string') {
            return item;
          } else {
            // labelInValue为true时, option类型为Array<IOption>
            return String(item.value);
          }
        });

        if (newData[optionIdx]) {
          newData[optionIdx].disabled = value.includes(exclusionOptionVal);
        }
        if (newData[exclusionOptionIdx]) {
          newData[exclusionOptionIdx].disabled = value.includes(optionVal);
        }
      });
      setData(newData);
    }

    onChange?.(option);
  };

  const selectOptions = data.map((d) => (
    <Option
      {...d}
      value={d[fieldNames.value]}
      key={d[fieldNames.value]}
      disabled={isNil(d.disabled) ? false : d.disabled}
    >
      {d[fieldNames.label]}
    </Option>
  ));

  return (
    <Select
      allowClear
      showArrow
      placeholder="请选择"
      {...restProps}
      showSearch
      mode={mode}
      labelInValue={labelInValue}
      optionFilterProp="children"
      filterOption={(input, option) =>
        (option?.children as unknown as string)
          .toLowerCase()
          .includes(input.toLowerCase())
      }
      onChange={handleChange}
    >
      {selectOptions}
    </Select>
  );
};
