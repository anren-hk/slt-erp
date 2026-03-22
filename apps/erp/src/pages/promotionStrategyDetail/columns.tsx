import type {
  EditableTableColumnType,
  FormItemConfigDTO,
  TableColumnType,
} from '@slt/base-ui';
import { GoodsImage, Typography } from '@slt/base-ui';
import { enumTransformMap, type CommonRecord } from '@slt/base-utils';
import { PromotionStrategyType } from '@slt/services';
import {
  maxInputInt,
  maxInputPrice,
  minInputPrice,
  PLACEHOLDER,
} from '@slt/utils';
import type { PackageRule, ParticipatingGoodsVO } from './types';

export const baseInfoFormConfigs: Array<FormItemConfigDTO> = [
  {
    type: 'input',
    formItemProps: {
      label: '规则类型',
      name: 'type',
      labelCol: { span: 4 },
      tooltip: {
        overlayInnerStyle: { width: '350px' },
        title: (
          <Typography.List
            className="text-white"
            listType="ordered"
            dataSource={[
              '应用场景：订单分销结算价取值、销售类单据取值等',
              '匹配规则：根据订单或销售类单据上的时间段+分销商+商品规格去检索促销规则',
              '计算公式：单张订单或销售类单据上的商品累加数量满足规则时，带出单价到对应商品的价格上',
              [
                '比如 A B C 3个商品 促销规则是任选3件 单价10元',
                '001订单 有 A 商品2个 B商品2个 没有C商品 A+B=4>3 命中上述打包促销规则 则A、B商品的价格均=10元',
                '002订单 有 A 商品2个 B商品1个 C商品1个 A+B+C=4>3 命中上述打包促销规则 则A、B、C商品的价格均=10元',
              ],
            ]}
          />
        ),
      },
      initialValue: enumTransformMap(PromotionStrategyType)[
        PromotionStrategyType['指定商品打包促销价']
      ],
    },
    fieldProps: {
      disabled: true,
      placeholder: PLACEHOLDER,
    },
  },
  {
    type: 'input',
    formItemProps: {
      label: '规则名称',
      name: 'name',
      rules: [{ required: true }],
      labelCol: { span: 4 },
    },
    fieldProps: {
      maxLength: 50,
      showCount: true,
    },
  },
  {
    type: 'rangePicker',
    formItemProps: {
      label: '时间',
      name: 'gmtRange',
      rules: [{ required: true }],
      labelCol: { span: 4 },
    },
    fieldProps: {
      needMinDate: true,
      showTime: true,
    },
  },
  {
    type: 'textarea',
    formItemProps: {
      label: '备注',
      name: 'description',
      labelCol: { span: 4 },
    },
    fieldProps: {
      maxLength: 200,
      showCount: true,
    },
  },
];

export const goodsContentTableColumns: Array<
  TableColumnType<ParticipatingGoodsVO>
> = [
  {
    title: '序号',
    key: 'index',
    width: 60,
    fixed: true,
    render: (_, _row, idx?: number) => (idx ?? 0) + 1,
  },
  {
    title: '图片',
    key: 'pic',
    render: (pic) => (pic ? <GoodsImage src={pic} size="small" /> : null),
  },
  { title: '商品编码', key: 'goodsSpuNo' },
  { title: '商品名称', key: 'goodsSpuName' },
  { title: '规格编码', key: 'goodsSkuNo' },
  { title: '规格名称', key: 'goodsSkuName' },
  { title: '定价', key: 'price' },
  { title: '基础分销价', key: 'basicDistributionPrice' },
  { title: '标准售价', key: 'standardPrice' },
];

export const getPackageRulesContentTableColumns = (p: {
  packageType: number;
  onClickDelete: (ids: Array<string>) => void;
}): Array<EditableTableColumnType<PackageRule>> => {
  const { packageType, onClickDelete } = p;
  const priceTitle = `商品${packageType === 1 ? '单价' : '总价'}`;

  return [
    {
      title: '任选数量',
      key: 'count',
      width: 'action',
      valueType: 'inputNumberInt',
      formItemProps: {
        rules: [{ required: true, message: '请输入任选数量' }],
        validateTrigger: ['onChange', 'onBlur'],
        style: { width: '100%' },
      },
      fieldProps: {
        min: 1,
        max: maxInputInt,
      },
    },
    {
      title: priceTitle,
      key: 'price',
      width: 'action',
      valueType: 'inputNumberPrice',
      formItemProps: {
        rules: [{ required: true, message: `请输入${priceTitle}` }],
        validateTrigger: ['onChange', 'onBlur'],
        style: { width: '100%' },
      },
      fieldProps: {
        min: minInputPrice,
        max: maxInputPrice,
      },
    },
    {
      title: '操作',
      key: 'opts',
      editable: false,
      render: (record) => {
        return (
          <Typography.Link
            onClick={() => {
              onClickDelete([record.frontKey]);
            }}
          >
            删除
          </Typography.Link>
        );
      },
    },
  ];
};

export const targetUsersContentTableColumns: Array<
  TableColumnType<CommonRecord>
> = [
  {
    title: '序号',
    key: 'index',
    width: 60,
    fixed: true,
    render: (_, _row, idx?: number) => (idx ?? 0) + 1,
  },
  {
    title: '客户编码',
    key: 'no',
    width: 'middleTime',
  },
  {
    title: '客户名称',
    key: 'name',
    width: 'middleTime',
  },
  {
    title: '客户等级',
    key: 'level',
    width: 'common',
    render: (level) => {
      return level ? `${level}级客户` : null;
    },
  },
];
