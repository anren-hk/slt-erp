import { BillBusinessType, BillTypeEnum } from '@slt/utils';

export const receiveBillTypeOptions = [
  {
    label: '其他收入单',
    value: BillTypeEnum['其他收入单'],
  },
  {
    label: '销售退货单',
    value: BillTypeEnum['销售退货单'],
  },
  {
    label: '销售出库单',
    value: BillTypeEnum['销售出库单'],
  },
  {
    label: '费用单',
    value: BillTypeEnum['费用单'],
  },
  {
    label: '调账单',
    value: BillTypeEnum['调账单'],
  },
];

export const payBillTypeOptions = [
  {
    label: '采购入库单',
    value: BillTypeEnum['采购入库单'],
  },
  {
    label: '其他收入单',
    value: BillTypeEnum['其他收入单'],
  },
  {
    label: '采购退货单',
    value: BillTypeEnum['采购退货单'],
  },
  {
    label: '费用单',
    value: BillTypeEnum['费用单'],
  },
  {
    label: '销售出库单',
    value: BillTypeEnum['销售出库单'],
  },
  {
    label: '销售退货单',
    value: BillTypeEnum['销售退货单'],
  },
  {
    label: '调账单',
    value: BillTypeEnum['调账单'],
  },
];

export const businessTypeOptions = {
  CG1000: [
    {
      label: '线下采购',
      value: '1',
    },
  ],
  CT2000: [
    {
      label: '线下采购',
      value: '2',
    },
  ],
  XS4000: [
    {
      label: '网店直营业务',
      value: '4',
    },
    {
      label: '网店售后业务',
      value: '5',
    },
    {
      label: '线下业务',
      value: '6',
    },
    {
      label: '供销业务',
      value: '7',
    },
    {
      label: '分销业务',
      value: '8',
    },
    {
      label: '代销业务',
      value: '9',
    },
  ],
  QTSR20000: [
    {
      label: '往来收入',
      value: '24',
    },
    {
      label: '现金收入',
      value: '260',
    },
  ],
  XT5000: [
    {
      label: '直营退货业务',
      value: '1000',
    },
    {
      label: '供销退货业务',
      value: '1100',
    },
    {
      label: '分销退货业务',
      value: '1200',
    },
    {
      label: '代销退货业务',
      value: '1300',
    },
    {
      label: '线下退货业务',
      value: '1400',
    },
  ],
  FY14000: [
    {
      label: '往来费用',
      value: '22',
    },
    {
      label: '现金费用',
      value: '23',
    },
  ],
  QCYINGS22000: [
    {
      label: '期初应收',
      value: '33',
    },
  ],
  QCYINGF24000: [
    {
      label: '期初应付',
      value: '35',
    },
  ],
  TZ31000: [
    {
      label: '应收调账',
      value: BillBusinessType['应收调账'],
    },
    {
      label: '应付调账',
      value: BillBusinessType['应付调账'],
    },
  ],
};

export enum ExpensePurposeType {
  '采购费用' = 1,
  '销售费用' = 2,
  '库存费用' = 3,
  '管理费用' = 4,
}

export const expensePurposeOptions = [
  {
    label: '采购费用',
    value: ExpensePurposeType['采购费用'],
  },
  {
    label: '销售费用',
    value: ExpensePurposeType['销售费用'],
  },
  {
    label: '库存费用',
    value: ExpensePurposeType['库存费用'],
  },
  {
    label: '管理费用',
    value: ExpensePurposeType['管理费用'],
  },
];
