import {
  Flex,
  QuestionCircleOutlined,
  Tooltip,
  Typography,
  type FormInstance,
  type FormItemConfigDTO,
  type NewFormInstance,
} from '@slt/base-ui';
import {
  AMOUNT_DECIMALS,
  MAX_INPUT_COUNT,
  maxInputPrice,
  MIN_AMOUNT,
  MIN_POSITIVE_INT,
  zeroNumber,
  type CommonSelectEnumString,
} from '@slt/utils';
import { isNil } from 'lodash-es';
import {
  ACTUAL_PURCHASE_COST_TEXT,
  ACTUAL_SALE_AMOUNT_TEXT,
  RECEIPT_QUANTITY_TEXT,
} from './constants';
import type { PrintingBillAddressDetailVO } from '@slt/services';
import type { CommonRecord } from '@slt/base-utils';
import dayjs from 'dayjs';

/** 报价弹窗 */
export const getQuotationInfoConfigs = (options: {
  form: FormInstance;
  setOrderOfferPriceValue: React.Dispatch<
    React.SetStateAction<number | undefined>
  >;
}): FormItemConfigDTO[] => {
  const { form, setOrderOfferPriceValue } = options;
  return [
    {
      key: 'orderOfferPrice',
      type: 'inputNumber',
      fieldProps: {
        min: MIN_AMOUNT,
        max: maxInputPrice,
        precision: AMOUNT_DECIMALS,
        step: MIN_AMOUNT,
        addonAfter: '元',
        onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
          const value = Number(e.target.value);
          if (value && value > 0) {
            setOrderOfferPriceValue(value);
          }
        },
      },
      formItemProps: {
        label: '订单报价',
        name: 'orderOfferPrice',
        rules: [
          {
            required: true,
            validator: async (_, value: number) => {
              if (!value) {
                return Promise.reject('请输入订单报价');
              }
              if (value < 0) {
                return Promise.reject('金额必须＞0');
              }
              return Promise.resolve();
            },
          },
        ],
      },
    },
    {
      key: 'actualSalePrice',
      type: 'inputNumber',
      fieldProps: {
        min: MIN_AMOUNT,
        max: maxInputPrice,
        precision: AMOUNT_DECIMALS,
        step: MIN_AMOUNT,
        addonAfter: '元',
        placeholder: '请输入实际销售金额',
      },
      formItemProps: {
        label: (
          <Flex align="center">
            <Typography.Text>实际销售金额</Typography.Text>
            <Tooltip title={ACTUAL_SALE_AMOUNT_TEXT}>
              <QuestionCircleOutlined className="ml-xxs cursor-pointer text-text-quaternary" />
            </Tooltip>
          </Flex>
        ),
        name: 'actualSalePrice',
        rules: [
          {
            required: true,
            validator: async (_, value: number) => {
              if (!value) {
                return Promise.reject('请输入实际销售金额');
              }

              const orderOfferPrice = Number(
                form.getFieldValue('orderOfferPrice'),
              );
              if (value < 0) {
                return Promise.reject('金额必须＞0');
              }
              if (!isNil(orderOfferPrice) && value > orderOfferPrice) {
                return Promise.reject('实际销售金额不允许＞订单报价');
              }
              return Promise.resolve();
            },
          },
        ],
      },
    },
    {
      key: 'predictDeliveryTime',
      type: 'datePicker',
      formItemProps: {
        label: '预计交货日期',
        name: 'predictDeliveryTime',
        rules: [{ required: true, message: '请选择预计交货日期' }],
      },
    },
    {
      key: 'explain',
      type: 'textarea',
      colProps: { span: 16 },
      formItemProps: {
        className: 'pl-[10px]',
        label: '报价说明',
        name: 'explain',
      },
      fieldProps: {
        maxLength: 200,
      },
    },
  ];
};

/** 确认报价弹窗--印刷厂报价信息 */
export const getConfirmQuotationInfoConfigs = (): FormItemConfigDTO[] => {
  return [
    {
      key: 'orderOfferPrice',
      type: 'inputNumber',
      fieldProps: {
        min: MIN_AMOUNT,
        max: maxInputPrice,
        precision: AMOUNT_DECIMALS,
        step: MIN_AMOUNT,
        addonAfter: '元',
        disabled: true,
      },
      formItemProps: {
        label: '订单报价',
        name: 'orderOfferPrice',
        // rules: [{ required: true, message: '请输入订单报价' }],
      },
    },
    {
      key: 'predictDeliveryTime',
      type: 'datePicker',
      fieldProps: {
        disabled: true,
      },
      formItemProps: {
        label: '预计交货日期',
        name: 'predictDeliveryTime',
        // rules: [{ required: true, message: '请选择预计交货日期' }],
      },
    },
    {
      key: 'explain',
      type: 'textarea',
      colProps: { span: 24 },
      formItemProps: {
        // className: 'pl-[10px]',
        label: '报价说明',
        name: 'explain',
      },
      fieldProps: {
        maxLength: 200,
        disabled: true,
      },
    },
    {
      key: 'attachmentList',
      type: 'attachmentUpload',
      colProps: { span: 24 },
      formItemProps: {
        label: '报价附件',
        name: 'attachmentList',
      },
      fieldProps: {
        isView: true,
        maxCount: 10,
      },
    },
  ];
};
/** 确认报价弹窗--确认报价结果 */
export const getConfirmQuotationResultConfigs = (options: {
  confirmResult: number;
}): FormItemConfigDTO[] => {
  const { confirmResult } = options;
  if (confirmResult === 1) {
    return [
      {
        key: 'confirmResult',
        type: 'radio',
        fieldProps: {
          options: [
            { label: '接受报价', value: 1 },
            { label: '拒绝报价', value: 2 },
          ],
        },
        formItemProps: {
          className: 'pl-xxl',
          label: '确认结果',
          name: 'confirmResult',
        },
      },
      {
        key: 'actualSalePrice',
        type: 'inputNumber',
        colProps: { span: 12 },
        fieldProps: {
          min: MIN_AMOUNT,
          max: maxInputPrice,
          precision: AMOUNT_DECIMALS,
          step: MIN_AMOUNT,
          addonAfter: '元',
          placeholder: '请输入实际采购成本',
        },
        formItemProps: {
          label: (
            <Flex align="center">
              <Typography.Text>实际采购成本</Typography.Text>
              <Tooltip title={ACTUAL_PURCHASE_COST_TEXT}>
                <QuestionCircleOutlined className="ml-xxs cursor-pointer text-text-quaternary" />
              </Tooltip>
            </Flex>
          ),
          name: 'actualSalePrice',
          rules: [
            {
              required: true,
              validator: async (_, value: number) => {
                if (!value) {
                  return Promise.reject('请输入实际采购成本');
                }
                if (value < 0) {
                  return Promise.reject('金额必须＞0');
                }
                return Promise.resolve();
              },
            },
          ],
        },
      },
    ];
  }
  return [
    {
      key: 'confirmResult',
      type: 'radio',
      fieldProps: {
        options: [
          { label: '接受报价', value: 1 },
          { label: '拒绝报价', value: 2 },
        ],
      },
      formItemProps: {
        className: 'pl-xl',
        label: '确认结果',
        name: 'confirmResult',
      },
    },
    {
      key: 'rejectReason',
      type: 'textarea',
      colProps: { span: 24 },
      formItemProps: {
        className: 'pl-[10px]',
        label: '拒绝报价原因',
        name: 'rejectReason',
        rules: [{ required: true, message: '请输入拒绝报价原因' }],
      },
      fieldProps: {
        maxLength: 200,
      },
    },
  ];
};

/** 确认收货弹窗--收货信息 */
export const getConfirmReceiptInfoConfigs = (): FormItemConfigDTO[] => {
  return [
    {
      key: 'receiveTime',
      type: 'datePicker',
      formItemProps: {
        label: '收货日期',
        name: 'receiveTime',
        rules: [{ required: true, message: '请选择收货日期' }],
      },
    },
    {
      key: 'warehouseId',
      type: 'warehouseSelect',
      fieldProps: {
        fieldNames: { label: 'label', value: 'value' },
        params: {
          enable: true,
          filterCloudWarehouse: true,
        },
      },
      formItemProps: {
        label: '收货仓库',
        name: 'warehouseId',
        rules: [{ required: true, message: '请选择收货仓库' }],
      },
    },
    {
      key: 'qty',
      type: 'inputNumber',
      fieldProps: {
        precision: zeroNumber,
        disabled: true,
      },
      formItemProps: {
        label: (
          <Flex align="center">
            <Typography.Text>本次收货总数</Typography.Text>
            <Tooltip title={RECEIPT_QUANTITY_TEXT}>
              <QuestionCircleOutlined className="ml-xxs cursor-pointer text-text-quaternary" />
            </Tooltip>
          </Flex>
        ),
        name: 'qty',
        initialValue: 0,
        rules: [
          {
            required: true,
            validator: async (_, value: number) => {
              if (!value || value <= 0) {
                return Promise.reject(
                  '请至少根据一条发货记录进行收货，并且收货数量必须＞0',
                );
              }
              return Promise.resolve();
            },
          },
        ],
      },
    },
    {
      key: 'remark',
      type: 'textarea',
      colProps: { span: 16 },
      formItemProps: {
        className: 'pl-[10px]',
        label: '收货备注',
        name: 'remark',
      },
      fieldProps: {
        maxLength: 200,
      },
    },
  ];
};

/** 样书发货弹窗 */
export const getSampleDeliveryConfigs = (
  addressList: CommonSelectEnumString[],
): FormItemConfigDTO[] => {
  return [
    {
      key: 'sampleSendAddress',
      type: 'select',
      colProps: { span: 24 },
      fieldProps: {
        disabled: true,
        options: addressList,
      },
      formItemProps: {
        label: '样书发货地址',
        name: 'sampleSendAddress',
        rules: [{ required: true, message: '请输入样书发货地址' }],
      },
    },
    {
      key: 'deliveryTime',
      type: 'datePicker',
      formItemProps: {
        className: 'pl-lg',
        label: '发货日期',
        name: 'deliveryTime',
        rules: [{ required: true, message: '请选择发货日期' }],
      },
    },
    {
      key: 'qty',
      type: 'inputNumber',
      fieldProps: {
        disabled: true,
      },
      formItemProps: {
        label: '本次发货数量',
        name: 'qty',
        // rules: [{ required: true, message: '请输入本次发货数量' }],
      },
    },
    {
      key: 'logisticsName',
      type: 'input',
      fieldProps: {
        maxLength: 50,
      },
      formItemProps: {
        label: '物流公司',
        name: 'logisticsName',
        rules: [{ required: true, message: '请输入物流公司' }],
      },
    },
    {
      key: 'logisticsNo',
      type: 'input',
      fieldProps: {
        maxLength: 50,
      },
      formItemProps: {
        className: 'pl-lg',
        label: '物流单号',
        name: 'logisticsNo',
        rules: [{ required: true, message: '请输入物流单号' }],
      },
    },
    {
      key: 'predictDeliveryTime',
      type: 'datePicker',
      formItemProps: {
        label: '预计到货日期',
        name: 'predictDeliveryTime',
      },
    },
    {
      key: 'remark',
      type: 'textarea',
      colProps: { span: 16 },
      formItemProps: {
        className: 'pl-[10px]',
        label: '样书发货备注',
        name: 'remark',
      },
      fieldProps: {
        maxLength: 200,
      },
    },
  ];
};

/** 发货弹窗 */
export const getDeliveryConfigs = (props: {
  addressOptions: CommonSelectEnumString[];
  form: NewFormInstance<CommonRecord>;
}): FormItemConfigDTO[] => {
  const { addressOptions, form } = props;
  return [
    {
      key: 'printingAddressDetailId',
      type: 'select',
      colProps: { span: 24 },
      formItemProps: {
        className: 'pl-[14px]',
        label: '发货地址',
        name: 'printingAddressDetailId',
        rules: [{ required: true, message: '请选择发货地址' }],
      },
      fieldProps: {
        options: addressOptions,
        onSelect: (
          value: string,
          options: {
            label: string;
            value: string;
            item: PrintingBillAddressDetailVO;
          },
        ) => {
          const {
            qty = 0,
            waitReceivedQty = 0,
            receivedQty = 0,
          } = options.item;
          form.setFieldsValue({
            deliveryQty: qty,
            receivedQty,
            waitReceivedQty,
            qty: waitReceivedQty,
          });
        },
      },
    },
    {
      key: 'deliveryQty',
      type: 'inputNumber',
      fieldProps: {
        disabled: true,
      },
      formItemProps: {
        label: '应发货总数量',
        name: 'deliveryQty',
      },
    },
    {
      key: 'receivedQty',
      type: 'inputNumber',
      fieldProps: {
        disabled: true,
      },
      formItemProps: {
        label: '已发货数量',
        name: 'receivedQty',
      },
    },
    {
      key: 'waitReceivedQty',
      type: 'inputNumber',
      fieldProps: {
        disabled: true,
      },
      formItemProps: {
        label: '未发货数量',
        name: 'waitReceivedQty',
      },
    },
    {
      key: 'deliveryTime',
      type: 'datePicker',
      formItemProps: {
        className: 'pl-[14px]',
        label: '发货日期',
        name: 'deliveryTime',
        rules: [{ required: true, message: '请选择发货日期' }],
        initialValue: dayjs(),
      },
    },
    {
      key: 'qty',
      type: 'inputNumber',
      formItemProps: {
        label: '本次发货数量',
        name: 'qty',
        rules: [{ required: true, message: '请输入本次发货数量' }],
      },
      fieldProps: {
        min: MIN_POSITIVE_INT,
        max: MAX_INPUT_COUNT,
        precision: zeroNumber,
      },
    },
    {
      key: 'logisticsName',
      type: 'input',
      fieldProps: {
        maxLength: 50,
      },
      formItemProps: {
        label: '物流公司',
        name: 'logisticsName',
        rules: [{ required: true, message: '请输入物流公司' }],
      },
    },
    {
      key: 'logisticsNo',
      type: 'input',
      fieldProps: {
        maxLength: 50,
      },
      formItemProps: {
        className: 'pl-[14px]',
        label: '物流单号',
        name: 'logisticsNo',
        rules: [{ required: true, message: '请输入物流单号' }],
      },
    },
    {
      key: 'predictDeliveryTime',
      type: 'datePicker',
      formItemProps: {
        label: '预计到货日期',
        name: 'predictDeliveryTime',
      },
    },
    {
      key: 'remark',
      type: 'textarea',
      colProps: { span: 16 },
      formItemProps: {
        className: 'pl-lg',
        label: '发货备注',
        name: 'remark',
      },
      fieldProps: {
        maxLength: 200,
      },
    },
  ];
};
