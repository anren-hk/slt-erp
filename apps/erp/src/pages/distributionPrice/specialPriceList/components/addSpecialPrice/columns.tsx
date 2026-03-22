import type { GoodsSpecialPriceDTO } from '@/pages/distributionPrice/types';
import type { EditableTableProps } from '@slt/base-ui';
import {
  BatchModify,
  ColumnWidth,
  Flex,
  FormOutlined,
  GoodsImage,
  inputNumberProps,
  msgWarn,
  SysTooltip,
  Typography,
} from '@slt/base-ui';
import { GoodsCodeWithTag } from '@slt/biz-ui';
import { isNil } from 'lodash-es';
import { BatchModifyPrice } from '../batchModifyPrice/BatchModifyPrice';
import { createCostAuthColumn } from '@/utils/globalAuth';

export const getColumns = (props: {
  costVisible: boolean;
  onDelete: (index?: number) => void;
  handleBatchModify: (key: string, value?: number) => void;
  isEdit: boolean;
  dataSource: GoodsSpecialPriceDTO[];
}): EditableTableProps<GoodsSpecialPriceDTO>['columns'] => {
  const { costVisible, onDelete, handleBatchModify, isEdit, dataSource } =
    props;
  return [
    {
      width: 'rowIndex',
      title: '序号',
      dataIndex: 'rowIndex',
      key: 'rowIndex',
      fixed: 'left',
      render: (_, idx) => {
        if (!isNil(idx)) {
          return idx + 1;
        }
      },
    },
    ...(isEdit
      ? [
          {
            width: ColumnWidth.Remark,
            title: '客户',
            dataIndex: 'distributionName',
            key: 'distributionName',
            editable: false,
          },
        ]
      : []),
    {
      width: ColumnWidth.RowIndex,
      title: '图片',
      dataIndex: 'goodsImg',
      key: 'goodsImg',
      editable: false,
      render: (record) => {
        if (isEdit) {
          return record?.picUrl ? (
            <GoodsImage size="small" src={record?.picUrl} />
          ) : (
            '-'
          );
        }

        const firstItem = record?.specPicUrlList?.[0] || {};
        const imgUrl = firstItem?.url || record?.firstMainPicUrl;
        return imgUrl ? <GoodsImage size="small" src={imgUrl} /> : '-';
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '规格编码',
      dataIndex: 'goodsSkuNo',
      key: 'goodsSkuNo',
      ellipsis: true,
      editable: false,
      render: (record) => {
        if (isEdit) {
          return record?.skuNo;
        }
        return record?.goodsSkuNo;
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '规格名称',
      dataIndex: 'goodsSkuName',
      key: 'goodsSkuName',
      ellipsis: true,
      editable: false,
      render: (record) => {
        if (isEdit) {
          return record?.skuName;
        }
        return record?.goodsSkuName;
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '商品编码',
      dataIndex: 'goodsNo',
      key: 'goodsNo',
      ellipsis: false,
      editable: false,
      render: (record) => {
        const { goodsNo, distributionType, type } = record;
        return (
          <GoodsCodeWithTag
            text={goodsNo}
            distributionType={distributionType}
            combineType={type}
          />
        );
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '商品名称',
      dataIndex: 'goodsName',
      key: 'goodsName',
      ellipsis: true,
      editable: false,
    },

    {
      width: ColumnWidth.Remark,
      title: '特殊价',
      titleRender: (text) => (
        <BatchModifyPrice
          sceneType="colBatch"
          onOk={(val) =>
            handleBatchModify('specialPrice', val as unknown as number)
          }
          renderTrigger={(show) => (
            <Flex justify="space-between">
              <Flex>
                <Typography.Text strong className="required_col" />
                {text}
              </Flex>
              <FormOutlined
                className="cursor-pointer"
                onClick={() => {
                  if (!dataSource?.length) {
                    msgWarn('请先选择商品');
                    return;
                  }

                  show();
                }}
              />
            </Flex>
          )}
        />
      ),
      dataIndex: 'specialPrice',
      key: 'specialPrice',
      valueType: 'inputNumberWithAuth',
      fieldProps: {
        ...inputNumberProps.price,
        min: 0,
        max: 99999999.99,
      },
      formItemProps: {
        rules: [
          {
            required: true,
            message: '请输入特殊价',
          },
          {
            validator: (_, value: string) => {
              if (Number(value) < 0) {
                return Promise.reject(new Error('特殊价不能为负数'));
              }

              return Promise.resolve();
            },
          },
        ],
        validateTrigger: ['onChange', 'onBlur'],
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '特殊折扣',
      titleRender: (text) => (
        <>
          <BatchModify
            fieldProps={{
              ...inputNumberProps.discount,
              min: 0,
              max: 1,
              precision: 2,
            }}
            tooltip="输入范围0.01-1，0.9折为9折"
            handleSubmit={(val) => handleBatchModify('specialDiscount', val)}
          >
            {text}
          </BatchModify>
        </>
      ),
      dataIndex: 'specialDiscount',
      key: 'specialDiscount',
      valueType: 'inputNumber',
      fieldProps: {
        ...inputNumberProps.price,
        min: 0.01,
        max: 1,
      },
    },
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
        title: '成本价',
        editable: false,
        titleRender: (text) => (
          <>
            <Flex gap={4} align="center">
              <Typography.Text>{text}</Typography.Text>
              <SysTooltip
                title={
                  <>
                    <div>1.自有商品：取对应规格在「库存查询」中的成本均价</div>
                    <div>
                      2.分销商品：取对应规格在「分销商品管理」中的分销价
                    </div>
                    <div>
                      3.自有组合商品：按「组合明细数量 ×
                      对应规格库存成本均价」求和
                    </div>
                    <div>
                      4.分销组合商品：按「组合明细数量 × 对应规格分销价」求和
                    </div>
                  </>
                }
              />
            </Flex>
          </>
        ),
        dataIndex: 'referenceCost',
        key: 'referenceCost',
      },
      costVisible,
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
    {
      width: ColumnWidth.RowIndex,
      title: '操作',
      key: 'actions',
      fixed: 'right',
      render: (_, index?: number) => {
        return (
          <a
            onClick={() => {
              !isNil(index) && onDelete(index);
            }}
          >
            {isEdit ? '移除' : '删除'}
          </a>
        );
      },
    },
  ];
};
