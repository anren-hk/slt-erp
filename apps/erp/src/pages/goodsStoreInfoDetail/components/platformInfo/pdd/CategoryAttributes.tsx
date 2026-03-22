import {
  ConfigForm,
  DownOutlined,
  Flex,
  Typography,
  UpOutlined,
  type FormItemConfigDTO,
  type FormItemConfigType,
  type FormRule,
  type ItemUpdateConfig,
} from '@slt/base-ui';
import type { PddProperty } from '@slt/services';
import { useMemo, useState } from 'react';
import { importantPropertyIds } from './utils';
import { AfterUnitItem } from './AfterUnitItem';
import dayjs from 'dayjs';

interface Props {
  data?: PddProperty[];
}

export const CategoryAttributes = (props: Props) => {
  const { data } = props;

  const [isCollapsed, setIsCollapsed] = useState(true);

  const { major, other } = useMemo(() => {
    return {
      major: data?.filter(
        (item) => item.refPid && importantPropertyIds.includes(item.refPid),
      ),
      other: data?.filter(
        (item) => item.refPid && !importantPropertyIds.includes(item.refPid),
      ),
    };
  }, [data]);

  return (
    <Flex vertical gap={12}>
      <Flex gap={4}>
        <Typography.Text className="w-[100px] text-right">
          类目属性
        </Typography.Text>
        <Typography.Text className="text-description">
          错误填写类目、属性，可能会引起商品下架，影响您的正常销售，请认真填写
        </Typography.Text>
      </Flex>
      {data?.length ? (
        <Flex
          vertical
          className="my-sm ml-[84px] mr-[28px] bg-fill-quaternary p-sm"
        >
          <Flex vertical gap={16}>
            <Flex gap={8} align="center" className="w-full">
              <Flex gap={20}>
                <Typography.Text className="text-base font-strong">
                  重要属性
                </Typography.Text>
              </Flex>
            </Flex>
            <Flex vertical>
              <ConfigForm
                proportion={2}
                list={major?.map((item) => formatFormItem(item, true)) || []}
              />
            </Flex>
          </Flex>
          <Flex vertical gap={16}>
            <Flex>
              <Typography.Text className="text-base font-strong">
                其他属性
              </Typography.Text>
            </Flex>
            <ConfigForm
              proportion={2}
              list={
                other?.map((item, index) => {
                  if (!isCollapsed) {
                    return formatFormItem(item, true);
                  }

                  return formatFormItem(item, index < 2 ? true : false);
                }) || []
              }
            />
          </Flex>
          <Flex justify="center">
            <Typography.Link
              className="flex gap-xxs"
              onClick={() => setIsCollapsed(!isCollapsed)}
            >
              {isCollapsed ? '展开全部' : '收起'}
              {isCollapsed ? <DownOutlined /> : <UpOutlined />}
            </Typography.Link>
          </Flex>
        </Flex>
      ) : null}
    </Flex>
  );
};

const formatFormItem = (
  item: PddProperty,
  isShow: boolean,
): FormItemConfigDTO => {
  const {
    name,
    refPid,
    values,
    chooseMaxNum,
    required: propsRequired,
    requiredRuleType,
    propertyValueType,
    valueUnit,
    valuePrecision,
    maxValue,
    minValue,
    showCondition,
  } = item;

  let valueType: FormItemConfigType = 'input';

  const options = values?.map((item) => ({
    label: item.value,
    value: item.vid,
  }));

  // https://zentao.shuliantong.cn/bug-view-10019.html
  if (name === '适用年级') {
    options.sort((a, b) => {
      if (a.label === '幼儿园') {
        return -1;
      }
      if (b.label === '幼儿园') {
        return 1;
      }
      return 0;
    });
  }

  // 部分 propertyValueType 暂时不处理，后续遇到了再看情况
  if (values?.length) {
    valueType = 'select';
  } else if (propertyValueType === 1) {
    // 数值输入-可能存在单位 valueUnit
    valueType = 'inputNumber';
  } else if ([5, 7].includes(propertyValueType)) {
    valueType = 'datePicker';
  } else if ([6, 8].includes(propertyValueType)) {
    valueType = 'rangePicker';
  }

  let mode: string | undefined = undefined;

  if (chooseMaxNum && chooseMaxNum > 1) {
    mode = 'multiple';
  }

  const formItemName = ['property', refPid, 'value'];
  const showSearch = valueType === 'select' ? true : undefined;
  const labelInValue = valueType === 'select' ? true : undefined;
  const allowClear = valueType === 'select' ? true : undefined;
  const maxTagCount = mode === 'multiple' ? 'responsive' : undefined;
  const maxCount = mode === 'multiple' ? chooseMaxNum : undefined;

  // 返回数据会默认有个空字符串
  const addonAfter = valueUnit?.filter((item) => item).length ? (
    <AfterUnitItem name={['property', refPid, 'valueUnit']} data={valueUnit} />
  ) : undefined;

  let precision = undefined;
  let max = undefined;
  let min = undefined;
  let maxLength = undefined;
  let showCount = undefined;
  let showRanges = undefined;
  let picker = undefined;
  let minDate = undefined;
  let maxDate = undefined;

  if (valueType === 'input') {
    maxLength = maxValue ? Number(maxValue) : undefined;
    showCount = maxLength ? true : false;
  }

  if (valueType === 'inputNumber') {
    // valuePrecision 可能为 255，看实际意义是整数
    precision = valuePrecision === 255 ? 0 : valuePrecision;
    max = maxValue ? Number(maxValue) : undefined;
    min = minValue ? Number(minValue) : undefined;
  }

  if (['datePicker', 'rangePicker'].includes(valueType)) {
    if ([7, 8].includes(propertyValueType)) {
      picker = 'month';
    }

    if (valueType === 'rangePicker') {
      showRanges = false;
    }

    const now = dayjs();

    minDate = minValue
      ? now.subtract(Number(minValue), picker === 'month' ? 'month' : 'day')
      : undefined;
    maxDate = maxValue
      ? now.add(Number(maxValue), picker === 'month' ? 'month' : 'day')
      : undefined;
  }

  let itemUpdateConfig: ItemUpdateConfig | undefined = undefined;

  if (showCondition?.length) {
    itemUpdateConfig = {
      showCondition: showCondition.map((item) => ({
        fieldKey: ['property', item.parentRefPid, 'value', 'value'],
        fieldValue: item.parentVids,
      })),
    } as ItemUpdateConfig;
  }

  const rules: FormRule[] = [];

  if (propsRequired && requiredRuleType === 0) {
    rules.push({
      required: true,
      message: `${name}必填`,
    });
  }

  return {
    type: valueType,
    formItemProps: {
      label: name,
      name: formItemName,
      rules,
    },
    itemUpdateConfig,
    colProps: {
      style: { display: isShow ? '' : 'none' },
    },
    fieldProps: {
      options,
      showSearch,
      allowClear,
      labelInValue,
      mode,
      maxTagCount,
      maxCount,
      addonAfter,
      precision,
      max,
      min,
      maxLength,
      showCount,
      showRanges,
      picker,
      minDate,
      maxDate,
    },
  };
};
