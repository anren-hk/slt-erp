import {
  ConfigForm,
  Flex,
  Typography,
  type FormItemConfigDTO,
  type FormItemConfigType,
  type FormRule,
} from '@slt/base-ui';
import type { WeiXinAttrList } from '@slt/services';
import { InputTypeEnum } from './type';
import type { CommonRecord } from '@slt/base-utils';
import { AfterUnitItem } from './AfterUnitItem';
import { useMemo } from 'react';

interface Props {
  data?: WeiXinAttrList[];
}

export const CategoryAttributes = (props: Props) => {
  const { data } = props;

  const list = useMemo(() => {
    return data?.map((item) => formatFormItem(item)) ?? [];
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
      {list.length ? (
        <Flex
          vertical
          className="my-sm ml-[84px] mr-[28px] bg-fill-quaternary p-sm"
        >
          <ConfigForm proportion={2} list={list} />
        </Flex>
      ) : null}
    </Flex>
  );
};

const formatFormItem = (item: WeiXinAttrList): FormItemConfigDTO => {
  const { name, typeV2, value, isRequired } = item;

  const inputType = typeV2 as InputTypeEnum;

  let valueType: FormItemConfigType = 'input';
  const fieldProps: CommonRecord = {};

  if ([InputTypeEnum.SelectOne, InputTypeEnum.SelectMany].includes(inputType)) {
    valueType = 'select';

    const options = value.split(';').map((item) => ({
      label: item,
      value: item,
    }));

    fieldProps.options = options;
    fieldProps.showSearch = true;
    fieldProps.allowClear = true;
    if (inputType === InputTypeEnum.SelectMany) {
      fieldProps.mode = 'multiple';
      fieldProps.maxTagCount = 'responsive';
    }
  }

  if (
    [
      InputTypeEnum.Integer,
      InputTypeEnum.Decimal4,
      InputTypeEnum.IntegerUnit,
      InputTypeEnum.Decimal4Unit,
    ].includes(inputType)
  ) {
    valueType = 'inputNumber';

    if (
      [InputTypeEnum.Integer, InputTypeEnum.IntegerUnit].includes(inputType)
    ) {
      fieldProps.precision = 0;
      fieldProps.step = 1;
    }

    if (
      [InputTypeEnum.Decimal4, InputTypeEnum.Decimal4Unit].includes(inputType)
    ) {
      fieldProps.precision = 4;
      fieldProps.step = 0.0001;
    }

    if (
      [InputTypeEnum.IntegerUnit, InputTypeEnum.Decimal4Unit].includes(
        inputType,
      )
    ) {
      const unitList = value
        .split(';')
        .map((item) => ({ value: item, label: item }));

      if (unitList.length) {
        fieldProps.addonAfter = (
          <AfterUnitItem
            name={['properties', name, 'valueUnit']}
            data={unitList}
          />
        );
      }
    }
  }

  const rules: FormRule[] = [];

  if (isRequired) {
    rules.push({
      required: true,
      message: `${name}必填`,
    });
  }

  return {
    type: valueType,
    formItemProps: {
      label: item.name,
      name: ['properties', name, 'value'],
      rules,
      labelCol: { flex: '150px' },
    },
    fieldProps: fieldProps,
  };
};
