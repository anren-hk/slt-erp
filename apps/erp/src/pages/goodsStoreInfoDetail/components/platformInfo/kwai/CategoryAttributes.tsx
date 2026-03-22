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
import {
  getPlatformCategoryAttVal,
  type KwaiCategoryPropConfig,
} from '@slt/services';
import { useMemo, useState } from 'react';
import { importantPropertyIds, PropInputTypeEnum } from './utils';
import type { CommonRecord } from '@slt/base-utils';
import { PlatformTypeEnum } from '@slt/utils';
import { AfterUnitItem } from './AfterUnitItem';

interface Props {
  categoryId?: string;
  data?: KwaiCategoryPropConfig[];
}

export const CategoryAttributes = (props: Props) => {
  const { data, categoryId } = props;

  const [isCollapsed, setIsCollapsed] = useState(true);

  const { major, other } = useMemo(() => {
    return {
      major: data?.filter((item) => importantPropertyIds.includes(item.propId)),
      other: data?.filter(
        (item) => !importantPropertyIds.includes(item.propId),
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
              {categoryId ? (
                <ConfigForm
                  proportion={2}
                  list={
                    major?.map((item) =>
                      formatFormItem(item, categoryId, true),
                    ) || []
                  }
                />
              ) : null}
            </Flex>
          </Flex>
          <Flex vertical gap={16}>
            <Flex>
              <Typography.Text className="text-base font-strong">
                其他属性
              </Typography.Text>
            </Flex>
            {categoryId ? (
              <ConfigForm
                proportion={2}
                list={
                  other?.map((item, index) => {
                    if (!isCollapsed) {
                      return formatFormItem(item, categoryId, true);
                    }

                    return formatFormItem(
                      item,
                      categoryId,
                      index < 2 ? true : false,
                    );
                  }) || []
                }
              />
            ) : null}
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
  item: KwaiCategoryPropConfig,
  categoryId: string,
  isShow: boolean,
): FormItemConfigDTO => {
  const {
    propInputType,
    propId,
    propName,
    required,
    customInput,
    unitProp,
    propInputConfig = {},
    preConstraint,
    prePropValues,
    propValueMaximum,
  } = item;

  const rules: FormRule[] = [];

  if (required) {
    rules.push({
      required: true,
      message: `${propName}必填`,
    });
  }

  let itemUpdateConfig: ItemUpdateConfig | undefined = undefined;

  // 条件判断
  if (preConstraint) {
    itemUpdateConfig = {
      showCondition: [
        {
          fieldKey: [
            'properties',
            String(prePropValues.propId),
            'value',
            'value',
          ],
          fieldValue: prePropValues?.propValues.map((item) => item.propValueId),
        },
      ],
    } as ItemUpdateConfig;
  }

  let valueType: FormItemConfigType = 'input';

  const fieldProps: CommonRecord = {};

  if (
    [PropInputTypeEnum.单选, PropInputTypeEnum.多选].includes(
      propInputType as PropInputTypeEnum,
    )
  ) {
    valueType = 'apiSelect';

    fieldProps.labelInValue = true;
    fieldProps.allowClear = true;
    fieldProps.request = getPlatformCategoryAttVal;
    fieldProps.params = {
      platformType: PlatformTypeEnum.快手,
      platformCategoryId: categoryId,
      attributeId: propId,
    };
    fieldProps.fieldNames = {
      label: 'propValue',
      value: 'propValueId',
    };
    fieldProps.searchKey = 'attributeVal';
    fieldProps.responsePath = 'propValues';

    if (propInputType === PropInputTypeEnum.多选) {
      fieldProps.mode = 'multiple';
      fieldProps.maxTagCount = 'responsive';
      fieldProps.maxCount = Number(propValueMaximum)
        ? Number(propValueMaximum)
        : undefined;
    }
  }

  if (
    [PropInputTypeEnum.时间, PropInputTypeEnum.时间段].includes(
      propInputType as PropInputTypeEnum,
    )
  ) {
    valueType =
      propInputType === PropInputTypeEnum.时间 ? 'datePicker' : 'rangePicker';

    const { dateInputConfig } = propInputConfig;

    if (dateInputConfig?.type === 'monthrange') {
      fieldProps.picker = 'month';
    }

    if (dateInputConfig?.type === 'yearrange') {
      fieldProps.picker = 'year';
    }
  }

  if (propInputType === PropInputTypeEnum.数字) {
    valueType = 'inputNumber';

    const { inputFormatConfig } = propInputConfig;
    const { useLimit, min, max } = inputFormatConfig ?? {};

    if (useLimit) {
      fieldProps.min = min;
      fieldProps.max = max;
    }
  }

  if (
    [
      PropInputTypeEnum.文本,
      PropInputTypeEnum.链接,
      PropInputTypeEnum.邮箱,
    ].includes(propInputType as PropInputTypeEnum)
  ) {
    const { inputFormatConfig } = propInputConfig;
    const { useLimit, max } = inputFormatConfig ?? {};

    if (useLimit && max) {
      fieldProps.maxLength = max;
      fieldProps.showCount = true;
    }
  }

  const { inputFormatConfig } = propInputConfig;
  const { useLimit, min, message, patternList } = inputFormatConfig ?? {};

  if (patternList?.length) {
    rules.push({
      validator: (_, value) => {
        if (!value) {
          return Promise.resolve();
        }

        if (useLimit && min) {
          if (value.length < min) {
            return Promise.reject(`内容长度应大于${min}`);
          }
        }

        if (patternList.length) {
          let reg = new RegExp('');

          if (patternList.length === 1) {
            reg = new RegExp('^' + patternList.join('') + '$');
          } else {
            reg = new RegExp('^[' + patternList.join('') + ']*$');
          }

          if (customInput && value.value === '0') {
            // 当单选且能够自定义时，只校验自定义的数据（value 是 0）
            if (typeof value.label === 'string' && !reg.test(value.label)) {
              return Promise.reject(message);
            }
          }

          if (typeof value === 'string' && !reg.test(value)) {
            return Promise.reject(message);
          }
        }

        return Promise.resolve();
      },
    });
  }

  const addonAfter = unitProp?.length ? (
    <AfterUnitItem
      name={['properties', String(propId), 'valueUnit']}
      data={unitProp}
    />
  ) : undefined;

  return {
    type: valueType,
    formItemProps: {
      label: propName,
      name: ['properties', String(propId), 'value'],
      rules,
    },
    itemUpdateConfig,
    colProps: {
      style: { display: isShow ? '' : 'none' },
    },
    fieldProps: {
      ...fieldProps,
      addonAfter,
    },
  };
};
