import {
  ConfigForm,
  Flex,
  Typography,
  type FormItemConfigDTO,
  type FormItemConfigType,
  type SelectProps,
} from '@slt/base-ui';
import type { XiaoHongShuPropertyDTO } from '@slt/services';
import { useMemo } from 'react';

export type AttributeMap = Record<
  string,
  | {
      attributeValueV3s: { valueId: string; valueName: string }[];
    }
  | undefined
>;

interface Props {
  data?: XiaoHongShuPropertyDTO[];
  attributeMap: AttributeMap;
}

export const CategoryAttributes = (props: Props) => {
  const { data, attributeMap } = props;

  const list = useMemo(() => {
    return data?.map((item) => formatFormItem(item, attributeMap)) ?? [];
  }, [data, attributeMap]);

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

const formatFormItem = (
  item: XiaoHongShuPropertyDTO,
  attributeMap: AttributeMap,
): FormItemConfigDTO => {
  const { id, inputType, isRequired, name, isMulti } = item;

  let valueType: FormItemConfigType = 'input';

  if ([1, 2].includes(inputType)) {
    valueType = 'select';
  }

  let options: SelectProps['options'] = [];

  if (valueType === 'select') {
    options = attributeMap[id]?.attributeValueV3s.map((item) => ({
      value: item.valueId,
      label: item.valueName,
    }));
  }

  return {
    type: valueType,
    formItemProps: {
      label: name,
      name: ['attributes', id],
      rules: isRequired
        ? [{ required: true, message: `${name}必填` }]
        : undefined,
    },
    fieldProps: {
      options,
      mode: isMulti ? 'multiple' : undefined,
      labelInValue: valueType === 'select' ? true : undefined,
      showSearch: valueType === 'select' ? true : undefined,
      allowClear: valueType === 'select' ? true : undefined,
      maxTagCount: isMulti ? 'responsive' : undefined,
    },
  };
};
