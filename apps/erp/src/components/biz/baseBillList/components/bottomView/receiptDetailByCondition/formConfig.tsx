import { Typography, type FormItemConfigDTO } from '@slt/base-ui';
import type { FinanceBillQueryOrderDTO } from '@slt/services';

export const receiptDetailFormList: FormItemConfigDTO[] = [
  {
    key: 'businessDetailBillTime',
    type: 'plainText',
    formItemProps: {
      label: '时间范围',
      name: 'businessDetailBillTime',
    },
  },
  {
    key: 'businessDetailBillTypeStr',
    type: 'plainText',
    formItemProps: {
      label: '单据类型',
      name: 'businessDetailBillTypeStr',
    },
  },
  {
    key: 'businessDetailBusinessTypeStr',
    type: 'plainText',
    formItemProps: {
      label: '业务类型',
      name: 'businessDetailBusinessTypeStr',
    },
  },
];

export const getReceiptDetailByStatementFormList = (options: {
  isPay: boolean;
  handleToStatementDetail: () => void;
  record: FinanceBillQueryOrderDTO;
}): FormItemConfigDTO[] => {
  const { isPay, handleToStatementDetail, record } = options;
  const text = isPay ? '供应商' : '客户';
  return [
    {
      key: 'businessDetailStatementNo',
      type: 'plainText',
      formItemProps: {
        label: `${text}对账单`,
        name: 'businessDetailStatementNo',
      },
      renderFormItem: () => {
        return (
          <Typography.Link onClick={handleToStatementDetail}>
            {record.businessDetailStatementNo}
          </Typography.Link>
        );
      },
    } as FormItemConfigDTO,
  ];
};
