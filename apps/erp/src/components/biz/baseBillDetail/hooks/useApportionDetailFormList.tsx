import {
  Typography,
  type FormInstance,
  type FormItemConfigDTO,
  type IOption,
} from '@slt/base-ui';
import {
  ApportionDetailTypeEnum,
  ApportionMethodByBillEnum,
  ApportionMethodByShopEnum,
  ApportionTypeEnum,
  type BaseBillFormValues,
  type BaseBillOperationType,
} from '../BaseBillDetail.types';
import { enumToOptions, type CommonSelectEnumString } from '@slt/utils';
import { getBusinessDataByBillData } from '@/utils/bill';
import { defaultDateFormat } from '@slt/base-utils';
import { billTypeOptions } from '../apportionDetail/constants';

type Options = {
  form: FormInstance<BaseBillFormValues>;
  type: BaseBillOperationType;
  /** 分摊明细类型 */
  shareMode: ApportionDetailTypeEnum;
  /** 分摊类型 */
  shareType: ApportionTypeEnum;
  shopId?: IOption;
  isShop?: boolean;
  businessTypes: CommonSelectEnumString[];
  setBusinessTypes: React.Dispatch<
    React.SetStateAction<CommonSelectEnumString[]>
  >;
  handleAutoApportionByRule?: () => void;
};

const apportionMethodShopOptions = enumToOptions(ApportionMethodByShopEnum);
const apportionMethodBillOptions = enumToOptions(ApportionMethodByBillEnum);

export const useApportionDetailFormList = (options: Options) => {
  const {
    form,
    type,
    shareMode,
    shopId,
    isShop = false,
    shareType,
    businessTypes,
    setBusinessTypes,
    handleAutoApportionByRule,
  } = options;

  const isView = type === 'view';
  const apportionMethodOptions = isShop
    ? apportionMethodShopOptions
    : apportionMethodBillOptions;

  /** 选择单据类型 */
  const handleBillTypesChange = (keys: string[]) => {
    const businessTypes = getBusinessDataByBillData(
      keys,
      billTypeOptions,
      'businessTypes',
    );

    setBusinessTypes(businessTypes);
  };

  const shopDetailFormList: FormItemConfigDTO[] = [
    {
      type: 'rangePicker',
      key: 'billTimeRange',
      formItemProps: {
        label: '时间范围',
        name: ['shareConfigInfo', 'autoCondition', 'billTimeRange'],
        rules: [{ required: true, message: '请选择时间范围' }],
      },
      fieldProps: {
        disabled: isView,
        needMinDate: true,
        allowClear: false,
        placeholder: '请选择时间范围',
        // format: defaultDateFormat.time,
        format: defaultDateFormat.day,
        fieldNames: {
          start: 'billStartTime',
          end: 'billEndTime',
        },
        startFormat: 'YYYY-MM-DD 00:00:00',
        endFormat: 'YYYY-MM-DD 23:59:59',
      },
    },
    {
      type: 'shopSelect',
      fieldProps: {
        disabled: isView || !!shopId,
        mode: 'multiple',
        labelInValue: true,
      },
      formItemProps: {
        label: '店铺',
        name: ['shareConfigInfo', 'autoCondition', 'shopIds'],
      },
    },
  ];

  const billDetailFormList: FormItemConfigDTO[] = [
    ...shopDetailFormList,
    {
      type: 'select',
      key: 'billTypeList',
      formItemProps: {
        label: '单据类型',
        name: ['shareConfigInfo', 'autoCondition', 'billTypeList'],
      },
      fieldProps: {
        disabled: isView,
        allowClear: true,
        maxTagCount: 'responsive',
        mode: 'multiple',
        options: billTypeOptions,
        onChange: handleBillTypesChange,
      },
    },
    {
      type: 'select',
      key: 'businessTypeList',
      formItemProps: {
        label: '业务类型',
        name: ['shareConfigInfo', 'autoCondition', 'businessTypeList'],
      },
      fieldProps: {
        disabled: isView,
        allowClear: true,
        maxTagCount: 'responsive',
        mode: 'multiple',
        options: businessTypes,
        placeholder: '请先选择单据类型',
      },
    },
  ];

  const commonDetailFormList: FormItemConfigDTO[] = [
    {
      key: 'shareType',
      type: 'select',
      formItemProps: {
        label: '分摊类型',
        name: ['shareConfigInfo', 'shareType'],
        initialValue: ApportionTypeEnum.按店铺分摊,
      },
      fieldProps: {
        disabled: isView,
        options: enumToOptions(ApportionTypeEnum),
        onChange: (value: ApportionTypeEnum) => {
          if (
            value === ApportionTypeEnum.按店铺分摊 &&
            shareMode === ApportionDetailTypeEnum.手动分摊
          ) {
            form.setFieldValue(
              ['shareConfigInfo', 'shareWay'],
              ApportionMethodByBillEnum['平均分摊（费用总金额/单据数）'],
            );
          }
        },
      },
    },
    {
      key: 'shareWay',
      type: 'select',
      formItemProps: {
        label: '分摊方式',
        name: ['shareConfigInfo', 'shareWay'],
        initialValue:
          ApportionMethodByBillEnum['平均分摊（费用总金额/单据数）'],
      },
      fieldProps: {
        disabled: isView,
        options:
          isShop && shareMode === ApportionDetailTypeEnum.手动分摊
            ? apportionMethodOptions.filter(
                (item) =>
                  item.value ===
                  ApportionMethodByBillEnum['平均分摊（费用总金额/单据数）'],
              )
            : apportionMethodOptions,
      },
    },
  ];

  const commonDetailFormListByType: FormItemConfigDTO[] =
    shareType === ApportionTypeEnum.按单据分摊
      ? [
          {
            type: 'plainText',
            fieldProps: {
              value: '按规则执行分摊',
              render: () => {
                if (isView) {
                  return (
                    <Typography.Text className="text-base">
                      按规则执行分摊
                    </Typography.Text>
                  );
                }
                return (
                  <Typography.Link
                    className="text-base"
                    onClick={handleAutoApportionByRule}
                  >
                    按规则执行分摊
                  </Typography.Link>
                );
              },
            },
          },
        ]
      : [
          {
            type: 'rangePicker',
            key: 'timeRange',
            formItemProps: {
              label: '分摊时间范围',
              labelCol: { span: 8 },
              name: ['shareConfigInfo', 'manualShareData', 'timeRange'],
              rules: [{ required: true, message: '请选择时间范围' }],
            },
            fieldProps: {
              disabled: isView,
              needMinDate: true,
              allowClear: false,
              placeholder: '请选择时间范围',
              fieldNames: {
                start: 'startTime',
                end: 'endTime',
              },
              startFormat: 'YYYY-MM-DD 00:00:00',
              endFormat: 'YYYY-MM-DD 23:59:59',
            },
          },
          {
            type: 'plainText',
            fieldProps: {
              value: '按规则执行分摊',
              render: () => {
                if (isView) {
                  return (
                    <Typography.Text className="text-base">
                      按规则执行分摊
                    </Typography.Text>
                  );
                }
                return (
                  <Typography.Link
                    className="text-base"
                    onClick={handleAutoApportionByRule}
                  >
                    按规则执行分摊
                  </Typography.Link>
                );
              },
            },
          },
        ];

  const basicDetailFormList =
    shareMode === ApportionDetailTypeEnum.手动分摊
      ? [...commonDetailFormList, ...commonDetailFormListByType]
      : commonDetailFormList;

  const autoDetailFormList =
    shareType === ApportionTypeEnum.按单据分摊
      ? billDetailFormList
      : shopDetailFormList;

  return { basicDetailFormList, autoDetailFormList };
};
