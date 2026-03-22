import { ColumnWidth, type EditableTableColumnType } from '@slt/base-ui';
import { mobileRegexp, toNumber } from '@slt/base-utils';
import { AddressCascader } from '@slt/biz-ui';
import {
  bossBookPublisherSelectInput,
  distributorMerchantSelectInputMore,
  type BasicGoodsPageSkuDTO,
  type PrintingPackageCraftRequest,
  type PrintingBillReceiveAddressDetailRequest,
  type PrintingPackageInfoRequest,
  type TreeDataDTO,
} from '@slt/services';
import {
  MAX_INPUT_COUNT,
  MAX_REMARK_LENGTH,
  maxInputDecimal,
  MIN_POSITIVE_INT,
  zeroNumber,
} from '@slt/utils';

const commonFormItemProps = {
  style: { width: '100%' },
};

export const anchorItems = [
  {
    key: 'baseInfo',
    href: '#baseInfo',
    title: '基本信息',
  },
  {
    key: 'goodsDetail',
    href: '#goodsDetail',
    title: '商品明细',
  },
  {
    key: 'printingDemand',
    href: '#printingDemand',
    title: '印刷要求',
  },
  {
    key: 'printingPackageInfoList',
    href: '#printingPackageInfoList',
    title: '印装信息',
  },
  {
    key: 'printingPackageCraftList',
    href: '#printingPackageCraftList',
    title: '印刷工艺',
  },
  {
    key: 'printingReceiveAddressDetailList',
    href: '#printingReceiveAddressDetailList',
    title: '收货地址',
  },
  {
    key: 'printingBillAttachmentList',
    href: '#printingBillAttachmentList',
    title: '单据附件',
  },
];

/** 商品明细 */
export const goodDetailTableColumns: EditableTableColumnType<BasicGoodsPageSkuDTO>[] =
  [
    {
      title: '商品编码',
      dataIndex: 'goodsSpuNo',
      key: 'goodsSpuNo',
      editable: false,
    },
    {
      width: ColumnWidth.Action,
      title: '商品名称',
      dataIndex: 'goodsName',
      key: 'goodsName',
      editable: false,
    },
    {
      title: '规格编码',
      dataIndex: 'goodsSkuNo',
      key: 'goodsSkuNo',
      editable: false,
    },
    {
      width: ColumnWidth.Action,
      title: '规格名称',
      dataIndex: 'goodsSkuName',
      key: 'goodsSkuName',
      editable: false,
    },
    {
      width: ColumnWidth.Action,
      title: '书名',
      dataIndex: 'bookName',
      key: 'bookName',
      fieldProps: {
        maxLength: 50,
      },
      formItemProps: {
        rules: [{ required: true, message: '请输入书名' }],
      },
    },
    {
      width: ColumnWidth.Action,
      title: 'ISBN',
      dataIndex: 'isbn',
      key: 'isbn',
      fieldProps: {
        maxLength: 20,
      },
      formItemProps: {
        rules: [{ required: true, message: '请输入ISBN' }],
      },
    },
    {
      title: '定价',
      dataIndex: 'pricing',
      key: 'pricing',
      valueType: 'inputNumberPrice',
      formItemProps: {
        rules: [
          { required: true, message: '请输入定价' },
          {
            type: 'number',
            max: maxInputDecimal,
            message: '定价超过系统范围',
            transform: (value?: string | number) => toNumber(value),
          },
        ],
      },
    },
    {
      width: ColumnWidth.Time,
      title: '出版时间',
      dataIndex: 'publicationTime',
      key: 'publicationTime',
      valueType: 'datePicker',
      fieldProps: {
        picker: 'month',
      },
      formItemProps: {
        rules: [{ required: true, message: '请选择出版时间' }],
      },
    },
    {
      width: ColumnWidth.Action,
      title: '出版社',
      dataIndex: 'publisherId',
      key: 'publisherId',
      valueType: 'apiSelect',
      fieldProps: {
        placeholder: '请选择出版社',
        request: bossBookPublisherSelectInput,
      },
      formItemProps: {
        rules: [{ required: true, message: '请选择出版社' }],
      },
    },
    {
      title: '作者',
      dataIndex: 'author',
      key: 'author',
      fieldProps: {
        maxLength: 50,
      },
      formItemProps: {
        rules: [{ required: true, message: '请输入作者' }],
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '明细备注',
      dataIndex: 'remark',
      key: 'remark',
      fieldProps: {
        maxLength: MAX_REMARK_LENGTH,
      },
    },
  ];

/** 印装信息 */
export const printingDetailTableColumns: EditableTableColumnType<PrintingPackageInfoRequest>[] =
  [
    {
      title: '印装次数',
      valueType: 'inputNumber',
      dataIndex: 'order',
      key: 'order',
      fieldProps: {
        min: MIN_POSITIVE_INT,
        max: MAX_INPUT_COUNT,
        precision: zeroNumber,
        step: MIN_POSITIVE_INT,
      },
    },
    {
      title: '码数',
      dataIndex: 'pageNum',
      key: 'pageNum',
      fieldProps: {
        maxLength: 10,
      },
    },
    {
      title: '正反用色',
      dataIndex: 'bothSidesColor',
      key: 'bothSidesColor',
      fieldProps: {
        maxLength: 20,
      },
    },
    {
      title: '开数',
      dataIndex: 'openNum',
      key: 'openNum',
      fieldProps: {
        maxLength: 10,
      },
    },
    {
      title: '印法',
      dataIndex: 'printingMethod',
      key: 'printingMethod',
      fieldProps: {
        maxLength: 20,
      },
    },
    {
      title: '用纸类型',
      dataIndex: 'paperType',
      key: 'paperType',
      fieldProps: {
        maxLength: 20,
      },
    },
    {
      width: ColumnWidth.Action,
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
      fieldProps: {
        maxLength: MAX_REMARK_LENGTH,
      },
    },
  ];

/** 印刷工艺 */
export const printingCraftTableColumns: EditableTableColumnType<PrintingPackageCraftRequest>[] =
  [
    {
      title: '工艺要求',
      valueType: 'input',
      dataIndex: 'craftRequire',
      key: 'craftRequire',
      fieldProps: {
        maxLength: 20,
      },
      formItemProps: {
        rules: [{ required: true, message: '请输入工艺要求' }],
      },
    },
    {
      title: '单位',
      dataIndex: 'unit',
      key: 'unit',
      fieldProps: {
        maxLength: 10,
      },
      formItemProps: {
        rules: [{ required: true, message: '请输入单位' }],
      },
    },
    {
      title: '数量',
      dataIndex: 'qyt',
      key: 'qyt',
      valueType: 'inputNumber',
      formItemProps: {
        rules: [{ required: true, message: '请输入数量' }],
      },
      fieldProps: {
        min: MIN_POSITIVE_INT,
        max: MAX_INPUT_COUNT,
        precision: zeroNumber,
      },
    },
    {
      width: ColumnWidth.Action,
      title: '工艺备注',
      dataIndex: 'remark',
      key: 'remark',
      fieldProps: {
        maxLength: MAX_REMARK_LENGTH,
      },
    },
  ];

/** 收货地址 */
export const getAddressTableColumns = (options: {
  addressData: TreeDataDTO[];
}): EditableTableColumnType<PrintingBillReceiveAddressDetailRequest>[] => {
  const { addressData } = options;

  return [
    {
      width: 150,
      title: '收货方式',
      valueType: 'select',
      dataIndex: 'receiveMethod',
      key: 'receiveMethod',
      fieldProps: {
        options: [
          { label: '自有仓收货', value: 1 },
          { label: '客户仓收货', value: 2 },
        ],
      },
      formItemProps: {
        rules: [{ required: true, message: '请选择收货方式' }],
        ...commonFormItemProps,
      },
    },
    {
      width: 150,
      title: '收货仓库',
      valueType: 'warehouseSelect',
      dataIndex: 'warehouseId',
      key: 'warehouseId',
      formItemProps: (record) => ({
        isRequired: true,
        hidden: !(record?.receiveMethod === 1),
        rulesWithRecord: (record: PrintingBillReceiveAddressDetailRequest) => {
          return [
            {
              required: true,
              message: '请选择收货仓库',
              validator: async (_, value: number) => {
                if (record.receiveMethod === 1 && !value) {
                  return Promise.reject(new Error('请选择收货仓库'));
                }
                if (record.receiveMethod === 2) {
                  return Promise.resolve();
                }
                return Promise.resolve();
              },
            },
          ];
        },
        ...commonFormItemProps,
      }),
      fieldProps: {
        labelInValue: true,
        fieldNames: { label: 'label', value: 'value' },
        params: {
          enable: true,
          filterCloudWarehouse: true,
        },
      },
    },
    {
      width: 150,
      title: '关联客户',
      dataIndex: 'referCustomerId',
      key: 'referCustomerId',
      valueType: 'clientSelect',
      fieldProps: {
        placeholder: '请选择客户',
        allowClear: true,
        fieldNames: { label: 'label', value: 'value' },
        request: distributorMerchantSelectInputMore,
        params: {
          enable: true,
        },
      },
      formItemProps: (record) => ({
        hidden: !(record?.receiveMethod === 2),
        rulesWithRecord: (record: PrintingBillReceiveAddressDetailRequest) => {
          return [
            {
              required: true,
              message: '请选择关联客户',
              validator: async (_, value: number) => {
                if (record.receiveMethod === 2 && !value) {
                  return Promise.reject(new Error('请选择关联客户'));
                }
                if (record.receiveMethod === 1) {
                  return Promise.resolve();
                }
                return Promise.resolve();
              },
            },
          ];
        },
        isRequired: true,
        ...commonFormItemProps,
      }),
    },
    {
      width: 150,
      title: '联系人',
      dataIndex: 'contact',
      key: 'contact',
      fieldProps: {
        maxLength: 50,
      },
      formItemProps: {
        rules: [{ required: true, message: '请输入联系人' }],
        ...commonFormItemProps,
      },
    },
    {
      width: ColumnWidth.Phone,
      title: '联系电话',
      valueType: 'input',
      dataIndex: 'mobile',
      key: 'mobile',
      fieldProps: {
        maxLength: 11,
      },
      formItemProps: {
        rules: [
          { required: true, message: '请输入联系电话' },
          {
            pattern: mobileRegexp,
            message: '电话号格式不正确',
          },
        ],
        ...commonFormItemProps,
      },
    },
    {
      width: ColumnWidth.Action,
      title: '省市区街道',
      valueType: 'input',
      dataIndex: 'address',
      key: 'address',
      fieldProps: {
        labelInValue: true,
        maxLength: 20,
      },
      formItemProps: {
        rules: [{ required: true, message: '请选择省市区街道' }],
        ...commonFormItemProps,
      },
      renderFormItem: () => (
        <AddressCascader
          placeholder="请选择省市区街道"
          allowClear
          labelInValue
          options={addressData}
        />
      ),
    },
    {
      width: ColumnWidth.Action,
      title: '详细地址',
      valueType: 'input',
      dataIndex: 'detailAddress',
      key: 'detailAddress',
      fieldProps: {
        maxLength: 200,
      },
      formItemProps: {
        rules: [{ required: true, message: '请输入详细地址' }],
        ...commonFormItemProps,
      },
    },
    {
      width: ColumnWidth.Action,
      title: '收货数量',
      valueType: 'inputNumber',
      dataIndex: 'qty',
      key: 'qty',
      fieldProps: {
        min: MIN_POSITIVE_INT,
        max: MAX_INPUT_COUNT,
        precision: zeroNumber,
      },
      formItemProps: {
        validateTrigger: 'onBlur',
        isRequired: true,
        rules: [{ required: true, message: '请输入收货数量' }],
        ...commonFormItemProps,
      },
    },
    {
      width: ColumnWidth.Action,
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
      fieldProps: {
        maxLength: MAX_REMARK_LENGTH,
      },
      formItemProps: {
        ...commonFormItemProps,
      },
    },
  ];
};
