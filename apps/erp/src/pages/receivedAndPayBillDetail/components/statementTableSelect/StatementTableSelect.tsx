import {
  StatementCollectionStatusType,
  StatementPaymentStatusType,
} from '@/pages/statement/types';
import { ApiTableSelect, Tooltip, TypographyV2 } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { YTRequest } from '@slt/net';
import {
  PLACEHOLDER,
  StatementBillStatusType,
  type CommonSelectEnum,
  type CommonSelectValue,
} from '@slt/utils';

type StatementTableSelectProps = {
  request: (params?: CommonRecord) => YTRequest<CommonRecord>;
  customer?: CommonSelectEnum<string>;
  value?: string;
  isPay?: boolean;
  isViewPage: boolean;
  onChange?: (value?: CommonSelectValue) => void;
};

export const StatementTableSelect = (props: StatementTableSelectProps) => {
  const { customer, value, isPay, isViewPage, request, onChange } = props;
  const statementNameText = isPay ? '供应商' : '客户';

  return (
    <Tooltip
      title={
        customer ? undefined : `请先选择基本信息里面的${statementNameText}`
      }
    >
      <ApiTableSelect
        manual
        value={value}
        labelInValue
        placeholder={`请选择${statementNameText}对账单`}
        allowClear
        disabled={!customer || isViewPage}
        request={request}
        params={{
          merchantId: customer?.value,
          receiveStatusList: [
            StatementCollectionStatusType.未收款,
            StatementCollectionStatusType.部分收款,
          ],
          statementStatusList: [StatementBillStatusType.结算中],
        }}
        onChange={onChange}
        selectTableProps={{
          selectField: 'statementNo',
          selectValueField: 'id',
          columns: [
            {
              width: '52%',
              title: '对账单编号',
              key: 'statementNo',
            },
            {
              width: '40%',
              title: isPay ? '付款状态' : '收款状态',
              dataIndex: 'receiveStatusDesc',
              key: 'receiveStatusDesc',
              render: (_, record) => {
                const status = record.receiveStatus as
                  | StatementCollectionStatusType
                  | StatementPaymentStatusType;
                if (!status) {
                  return <TypographyV2.Text>{PLACEHOLDER}</TypographyV2.Text>;
                }
                if (!isPay) {
                  const text = StatementCollectionStatusType[status];
                  if (!text) {
                    return <TypographyV2.Text>{PLACEHOLDER}</TypographyV2.Text>;
                  }
                  return <TypographyV2.Text>{text}</TypographyV2.Text>;
                } else {
                  const text = StatementPaymentStatusType[status];
                  if (!text) {
                    return <TypographyV2.Text>{PLACEHOLDER}</TypographyV2.Text>;
                  }
                  return <TypographyV2.Text>{text}</TypographyV2.Text>;
                }
              },
            },
          ],
        }}
      />
    </Tooltip>
  );
};
