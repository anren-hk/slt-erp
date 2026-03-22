import {
  Flex,
  Tag,
  Typography,
  type FormItemConfigDTO,
  type NewFormInstance,
} from '@slt/base-ui';
import { AMOUNT_DECIMALS, PLACEHOLDER, zeroNumber } from '@slt/utils';
import {
  AssessmentDimensionEnumObj,
  AssessmentIndexEnumObj,
  type StockSaleTargetCreateParamsFormValue,
} from '../types';
import { PickerWithTypeSelect } from '../components/PickerWithTypeSelect';
import {
  getNewDetailListByTotalTarget,
  getTargetAmountLabelNames,
  getTargetDistributionTagColor,
} from '.';
import { retainNumberTwoDecimal } from '@slt/base-utils';
import { AssessDimensionRadioConfirm } from '../components/AssessDimensionRadioConfirm';
import { AssessIndexRadioConfirm } from '../components/AssessIndexRadioConfirm';
import { TOTAL_TARGET_MAX } from './constants';

const { Text } = Typography;

/** 销售目标设置的基本信息的公共字段 */
export const getTargetSettingBaseCommonInfo = (options: {
  form: NewFormInstance<StockSaleTargetCreateParamsFormValue>;
  isView: boolean;
  isHasEdit: React.MutableRefObject<boolean>;
  getFormDefaultValues: (options: {
    assessDimension: number;
    isSplitToDepartment: boolean;
    isSplitToStore: boolean;
    isSplitToMonth: boolean;
  }) => void;
}): FormItemConfigDTO[] => {
  const { form, isView, isHasEdit, getFormDefaultValues } = options;
  return [
    {
      key: 'targetName',
      type: 'input',
      formItemProps: {
        label: '销售目标名称',
        name: 'targetName',
        wrapperCol: { span: 8 },
        rules: [{ required: true, message: '请输入销售目标名称' }],
      },
      fieldProps: {
        placeholder: '请输入',
        maxLength: 100,
      },
    },
    {
      formItemProps: {
        label: <Text className="label-required">考核时间方式</Text>,
        style: { marginBottom: 0 },
        wrapperCol: { span: 8 },
        rules: [{ required: true }],
      },
      renderFormItem: () => {
        return <PickerWithTypeSelect />;
      },
    },
    {
      key: 'assessIndex',
      formItemProps: {
        label: '考核指标',
        name: 'assessIndex',
        initialValue: AssessmentIndexEnumObj.销售额,
        labelCol: { style: { marginLeft: '32px' } },
      },
      renderFormItem: () => {
        return (
          <AssessIndexRadioConfirm
            isHasEdit={isHasEdit}
            form={form}
            isView={isView}
            getFormDefaultValues={getFormDefaultValues}
          />
        );
      },
    },
    {
      key: 'assessDimension',
      formItemProps: {
        label: '考核维度',
        name: 'assessDimension',
        initialValue: AssessmentDimensionEnumObj.公司,
        labelCol: { style: { marginLeft: '32px' } },
      },
      renderFormItem: () => {
        return (
          <AssessDimensionRadioConfirm
            isHasEdit={isHasEdit}
            form={form}
            isView={isView}
            getFormDefaultValues={getFormDefaultValues}
          />
        );
      },
    },
  ];
};

/** 销售目标设置的目标设置 */
export const getTargetSettingInfo = (options: {
  totalTarget?: number;
  detailList: StockSaleTargetCreateParamsFormValue['detailList'];
  assessIndex: number;
  assessType: number;
  assessDimension: number;
  decomposeMonth: boolean;
  decomposeShop: boolean;
  form: NewFormInstance<StockSaleTargetCreateParamsFormValue>;
  noShowDetailTable: boolean;
}): FormItemConfigDTO[] => {
  const {
    form,
    noShowDetailTable,
    totalTarget = zeroNumber,
    detailList,
    assessIndex,
    assessType,
    assessDimension,
    decomposeMonth,
    decomposeShop,
  } = options;
  const { typeName, dimensionName } = getTargetAmountLabelNames({
    assessType,
    assessDimension,
  });
  const isCompany = dimensionName === '公司';
  let messageName = `${dimensionName}${typeName}销售总目标`;
  if (!isCompany) {
    messageName = '所有' + messageName;
  }

  const detailTotalTarget = retainNumberTwoDecimal(
    detailList?.reduce((total, item) => {
      if (!item) {
        return total;
      }
      // 季度不参与计算
      if (item.month?.includes('小计')) {
        return total;
      }
      if ('yearTargetValue' in item) {
        return total + Number(item.yearTargetValue ?? zeroNumber);
      }
      return total + Number(item.targetValue ?? zeroNumber);
    }, zeroNumber) ?? zeroNumber,
  );

  const tagColor = getTargetDistributionTagColor(
    Number(totalTarget),
    detailTotalTarget,
  );

  const diff = retainNumberTwoDecimal(Number(totalTarget) - detailTotalTarget);
  let tagText = '一致';
  if (diff > 0) {
    tagText = '余';
  }
  if (diff < 0) {
    tagText = '超';
  }

  const label = (
    <Text>
      {!isCompany ? '所有' : undefined}
      <Text className="text-primary">{dimensionName}</Text>
      <Text className="text-error-text">{typeName}</Text>
      销售总目标
    </Text>
  );

  const isCompanyAndDecomposeMonth =
    assessDimension === AssessmentDimensionEnumObj.公司 && decomposeMonth;
  const isDepartmentAndDecomposeShop =
    assessDimension === AssessmentDimensionEnumObj.部门 && decomposeShop;

  const baseItem: FormItemConfigDTO = {
    key: 'totalTarget',
    type: 'inputNumber',
    colProps: { span: 10 },
    formItemProps: {
      label,
      name: 'totalTarget',
      rules: [{ required: true, message: `请输入${messageName}` }],
      wrapperCol: {
        span: 18,
      },
      labelCol: {
        span: 6.5,
      },
      labelAlign: 'left',
    },
    fieldProps: {
      max: TOTAL_TARGET_MAX,
      min: zeroNumber,
      precision:
        assessIndex === AssessmentIndexEnumObj.销售额
          ? AMOUNT_DECIMALS
          : zeroNumber,
      placeholder: `请输入${messageName}`,
      onChange: (value: number) => {
        const newDetailList = getNewDetailListByTotalTarget({
          detailList,
          totalTarget: value,
          isCompanyAndDecomposeMonth,
          isDepartmentAndDecomposeShop,
        });
        form.setFieldValue('detailList', newDetailList);
      },
    },
  };

  if (noShowDetailTable) {
    return [baseItem];
  }

  return [
    baseItem,
    {
      type: 'plainText',
      formItemProps: {
        label: '目标分配情况',
        labelCol: {
          span: 4,
        },
      },
      fieldProps: {
        value: PLACEHOLDER,
        render: () => {
          return (
            <Flex align="center">
              <Tag color={tagColor}>{tagText}</Tag>
              <Text>{diff}</Text>
            </Flex>
          );
        },
      },
    },
  ];
};
