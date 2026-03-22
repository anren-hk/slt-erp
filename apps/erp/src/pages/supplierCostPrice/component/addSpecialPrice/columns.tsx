import type { EditableTableProps } from '@slt/base-ui';
import {
  BatchModify,
  ColumnWidth,
  FormOutlined,
  GoodsImage,
  inputNumberProps,
  Tag,
  Typography,
} from '@slt/base-ui';
import { isNil } from 'lodash-es';
import { EditPrice } from '../editPrice/EditPrice';
import { CalculatePriceInputBasicPrice } from '@slt/biz-ui';
import type { SupplierPriceBookVO } from '@slt/services';
import { maxInputFourDecimal, PLACEHOLDER } from '@slt/utils';
import { createCostAuthColumn } from '@/utils/globalAuth';

const { Text } = Typography;

const commonFormItemProps = {
  rules: [
    {
      validator: async (_: any, value?: number) => {
        if (!isNil(value)) {
          return Promise.resolve();
        }
      },
    },
  ],
  validateTrigger: ['onChange', 'onBlur'],
};

const getCommonColumns = (props: {
  costVisible?: boolean;
}): EditableTableProps<SupplierPriceBookVO>['columns'] => [
  {
    width: ColumnWidth.Remark,
    title: '基础分销价',
    editable: false,

    dataIndex: 'basicDistributionPrice',
    key: 'basicDistributionPrice',
  },
  {
    width: ColumnWidth.Remark,
    title: '标准售价',
    editable: false,

    dataIndex: 'standardPrice',
    key: 'standardPrice',
  },
  createCostAuthColumn(
    {
      width: ColumnWidth.Remark,
      title: '固定成本价',
      editable: false,
      dataIndex: 'referenceCost',
      key: 'referenceCost',
    },
    !!props.costVisible,
  ),
  {
    width: ColumnWidth.Remark,
    title: '最低售价',
    editable: false,
    dataIndex: 'lowestPrice',
    key: 'lowestPrice',
  },
  {
    width: ColumnWidth.Remark,
    title: '定价',
    editable: false,

    dataIndex: 'pricingPrice',
    key: 'pricingPrice',
  },
];

export const getColumns = (props: {
  tableRef: any;
  dataSource: SupplierPriceBookVO[];
  costVisible?: boolean;
  onDelete: (index: number) => void;
  handleBatchModify: (key: string, value: number | undefined) => void;
  handleChangePrice: (data: SupplierPriceBookVO[]) => void;
}): EditableTableProps<SupplierPriceBookVO>['columns'] => {
  const {
    dataSource,
    costVisible,
    onDelete,
    handleBatchModify,
    handleChangePrice,
  } = props;
  return [
    {
      width: ColumnWidth.RowIndex,
      title: '图片',
      dataIndex: 'goodsImg',
      key: 'goodsImg',
      editable: false,
      render: (record) => {
        const { type } = record || {};
        if (type === 1) {
          const firstItem = record?.specPicUrlList?.[0] || {};
          return firstItem?.url ? (
            <GoodsImage size="small" src={firstItem?.url} />
          ) : null;
        } else {
          const { firstMainPicUrl } = record || {};
          return firstMainPicUrl ? (
            <GoodsImage size="small" src={firstMainPicUrl} />
          ) : null;
        }
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '商品编码',
      dataIndex: 'goodsNo',
      key: 'goodsNo',
      editable: false,
      ellipsis: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '商品名称',
      dataIndex: 'goodsName',
      key: 'goodsName',
      editable: false,
      ellipsis: true,
      render: (record) => {
        const { type, goodsName } = record;
        // TODO: yifeng 2025 08 14 临时使用，后面替换
        if (type === 2) {
          return (
            <Text>
              <Tag color="blue">组合</Tag>
              <Text>{goodsName || PLACEHOLDER}</Text>
            </Text>
          );
        } else {
          return <Text>{goodsName || PLACEHOLDER}</Text>;
        }
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '规格编码',
      dataIndex: 'goodsSkuNo',
      key: 'goodsSkuNo',
      editable: false,
      ellipsis: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '规格名称',
      dataIndex: 'goodsSkuName',
      key: 'goodsSkuName',
      editable: false,
      ellipsis: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '指定单价',
      titleRender: (text) => (
        <div className="flex justify-between">
          <span> {text}</span>
          <EditPrice
            type="add"
            authId="-1"
            title="批量设置价格"
            triggerName={<FormOutlined className="cursor-pointer" />}
            basePrice={CalculatePriceInputBasicPrice.基础分销价}
            dataSource={dataSource}
            handleChangePrice={handleChangePrice}
          />
        </div>
      ),
      dataIndex: 'prePrice',
      key: 'prePrice',
      valueType: 'inputNumberWithAuth',
      fieldProps: {
        ...inputNumberProps.fourDecimalsWeight,
        min: 0,
        max: maxInputFourDecimal,
      },
      formItemProps: commonFormItemProps,
    },
    {
      width: ColumnWidth.Remark,
      title: '指定折扣',
      titleRender: (text) => {
        return (
          <BatchModify
            fieldProps={{
              ...inputNumberProps.discount,
              min: 0,
              max: 10,
              precision: 2,
            }}
            handleSubmit={(val) => handleBatchModify('discount', val)}
            tooltip="输入范围0-10"
          >
            {text}
          </BatchModify>
        );
      },
      dataIndex: 'discount',
      key: 'discount',
      valueType: 'inputNumber',
      fieldProps: {
        ...inputNumberProps.price,
        min: 0,
        max: 10,
      },
    },
    ...getCommonColumns({ costVisible }),
    {
      width: 80,
      title: '操作',
      key: 'actions',
      fixed: 'right',
      render: (_, index: number | undefined) => {
        return (
          <a
            onClick={() => {
              onDelete(index as number);
            }}
          >
            删除
          </a>
        );
      },
    },
  ];
};

export const getEditColumns = (props: {
  tableRef: any;
  dataSource: SupplierPriceBookVO[];
  costVisible?: boolean;
  onDelete: (index: number) => void;
  handleBatchModify: (key: string, value: number | undefined) => void;
  handleChangePrice: (data: SupplierPriceBookVO[]) => void;
}): EditableTableProps<SupplierPriceBookVO>['columns'] => {
  const {
    dataSource,
    costVisible,
    onDelete,
    handleBatchModify,
    handleChangePrice,
  } = props;
  return [
    {
      width: ColumnWidth.RowIndex,
      title: '图片',
      dataIndex: 'skuPic',
      key: 'skuPic',
      editable: false,
      render: (record) => {
        return record?.skuPic ? (
          <GoodsImage size="small" src={record?.skuPic} />
        ) : (
          '-'
        );
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '商品编码',
      dataIndex: 'spuNo',
      key: 'spuNo',
      editable: false,
      ellipsis: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '商品名称',
      dataIndex: 'spuName',
      key: 'spuName',
      editable: false,
      ellipsis: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '规格编码',
      dataIndex: 'skuNo',
      key: 'skuNo',
      editable: false,
      ellipsis: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '规格名称',
      dataIndex: 'skuName',
      key: 'skuName',
      editable: false,
      ellipsis: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '指定单价',
      titleRender: (text) => (
        <div className="flex justify-between">
          <span> {text}</span>
          <EditPrice
            type="add"
            authId="-1"
            title="批量设置价格"
            triggerName={<FormOutlined className="cursor-pointer" />}
            basePrice={CalculatePriceInputBasicPrice.基础分销价}
            dataSource={dataSource}
            handleChangePrice={handleChangePrice}
          />
        </div>
      ),
      dataIndex: 'prePrice',
      key: 'prePrice',
      valueType: 'inputNumberWithAuth',
      fieldProps: {
        ...inputNumberProps.fourDecimalsWeight,
        min: 0,
        max: maxInputFourDecimal,
      },
      formItemProps: commonFormItemProps,
    },
    {
      width: ColumnWidth.Remark,
      title: '指定折扣',
      titleRender: (text) => {
        return (
          <BatchModify
            fieldProps={{
              ...inputNumberProps.discount,
              min: 0,
              max: 10,
              precision: 2,
            }}
            handleSubmit={(val) => handleBatchModify('discount', val)}
            tooltip="输入范围0-10"
          >
            {text}
          </BatchModify>
        );
      },
      dataIndex: 'discount',
      key: 'discount',
      valueType: 'inputNumber',
      fieldProps: {
        ...inputNumberProps.price,
        min: 0,
        max: 10,
      },
    },
    ...getCommonColumns({ costVisible }),
    {
      width: 80,
      title: '操作',
      key: 'actions',
      fixed: 'right',
      render: (_, index: number | undefined) => {
        return (
          <a
            onClick={() => {
              onDelete(index as number);
            }}
          >
            移除
          </a>
        );
      },
    },
  ];
};
