import type { FormItemConfigDTO } from '@slt/base-ui';
import { AddressCascader } from '@slt/biz-ui';
import {
  basicSupplierMerchantSelectInput,
  publisherMerchantSelect,
} from '@slt/services';
import {
  BillBusinessType,
  MAX_INPUT_COUNT,
  MIN_POSITIVE_INT,
  TenantQueryNamePrintingType,
  zeroNumber,
} from '@slt/utils';

/** 基本信息 */
export const getBaseInfoConfigs = (): FormItemConfigDTO[] => {
  return [
    {
      key: 'businessType',
      type: 'select',
      fieldProps: {
        options: [
          { label: '印刷协同', value: BillBusinessType.印刷申请单 },
          { label: '印刷通知业务', value: BillBusinessType.印刷通知单 },
        ],
      },
      formItemProps: {
        label: '业务类型',
        name: 'businessType',
      },
    },
    {
      key: 'billNo',
      type: 'input',
      formItemProps: {
        label: '单据编号',
        name: 'billNo',
      },
    },
    {
      key: 'billDateTime',
      type: 'datePicker',
      fieldProps: {
        showTime: true,
      },
      formItemProps: {
        label: '单据日期',
        name: 'billDateTime',
      },
    },
    {
      key: 'customerId',
      type: 'supplierSelect',
      fieldProps: {
        labelInValue: true,
        request: basicSupplierMerchantSelectInput,
        params: {
          merchantSupplierTypeList: [TenantQueryNamePrintingType.印刷厂],
          cooperationStatus: 4,
        },
      },
      formItemProps: {
        label: '出版商',
        name: 'customerId',
      },
    },
    {
      key: 'entrustPublishHouseId',
      type: 'apiSelect',
      fieldProps: {
        labelInValue: true,
        placeholder: '请选择委托出版社',
        request: publisherMerchantSelect,
        params: {
          enable: true,
        },
        fieldNames: {
          label: 'key',
          value: 'value',
        },
      },
      formItemProps: {
        label: '委托出版社',
        name: 'entrustPublishHouseId',
      },
    },
    {
      key: 'expectDeliveryTime',
      type: 'datePicker',
      formItemProps: {
        label: '期望交货日期',
        name: 'expectDeliveryTime',
      },
    },
    {
      key: 'billRemark',
      type: 'input',
      fieldProps: {
        maxLength: 200,
      },
      formItemProps: {
        label: '单据备注',
        name: 'billRemark',
      },
    },
  ];
};

/** 印刷要求——基本信息 */
export const getPrintingDemandBaseConfigs = (
  hasBook: boolean,
): FormItemConfigDTO[] => {
  const baseFormItem = [
    {
      key: 'qty',
      type: 'inputNumber',
      formItemProps: {
        label: '印刷数量',
        name: 'qty',
      },
      fieldProps: {
        suffix: '本',
      },
    },
    {
      key: 'sheet',
      type: 'input',
      formItemProps: {
        label: '印张',
        name: 'sheet',
      },
    },
    {
      key: 'format',
      type: 'input',
      formItemProps: {
        label: '开本',
        name: 'format',
      },
    },
    {
      key: 'finishedSize',
      type: 'input',
      formItemProps: {
        label: '成品尺寸',
        name: 'finishedSize',
      },
    },
    {
      key: 'flapSize',
      type: 'input',
      formItemProps: {
        label: '勒口尺寸',
        name: 'flapSize',
      },
    },
    {
      key: 'singleBoxQty',
      type: 'inputNumber',
      formItemProps: {
        label: '单箱包装数量',
        name: 'singleBoxQty',
      },
      fieldProps: {
        min: MIN_POSITIVE_INT,
        max: MAX_INPUT_COUNT,
        precision: zeroNumber,
      },
    },
    {
      key: 'offerSample',
      type: 'radio',
      fieldProps: {
        options: [
          { label: '是', value: true },
          { label: '否', value: false },
        ],
      },
      formItemProps: {
        label: '是否提供样书',
        name: 'offerSample',
      },
    },
  ];
  if (hasBook) {
    return [
      ...baseFormItem,
      {
        key: 'sampleQty',
        type: 'inputNumber',
        formItemProps: {
          label: '样书数量',
          name: 'sampleQty',
        },
        fieldProps: {
          suffix: '本',
        },
      },
    ];
  }
  return baseFormItem;
};

/** 印刷要求——样书信息 */
export const getPrintingDemandBookConfigs = (): FormItemConfigDTO[] => {
  return [
    {
      key: 'receiverName',
      type: 'input',
      formItemProps: {
        label: '样书收货人',
        name: 'receiverName',
      },
    },
    {
      key: 'mobile',
      type: 'input',
      formItemProps: {
        label: '手机号',
        name: 'mobile',
      },
    },
    {
      key: 'phone',
      type: 'input',
      formItemProps: {
        label: '电话',
        name: 'phone',
      },
    },
    {
      key: 'sampleBookAddress',
      colProps: { span: 12 },
      formItemProps: {
        label: '样书收货地址',
        name: 'sampleBookAddress',
      },
      renderFormItem: () => <AddressCascader />,
    },
    {
      key: 'detailAddress',
      type: 'input',
      colProps: { span: 12 },
      formItemProps: {
        wrapperCol: { span: 24 },
        name: 'detailAddress',
      },
    },
  ];
};
