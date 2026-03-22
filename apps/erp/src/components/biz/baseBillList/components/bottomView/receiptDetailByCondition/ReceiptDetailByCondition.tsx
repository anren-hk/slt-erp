import { SettlementTypeByClientEnum } from '@/pages/receivedAndPayBillDetail/types';
import { ConfigForm, Flex, Form, Typography } from '@slt/base-ui';
import { financeReceiveAndPaymentBillQueryOrder } from '@slt/services';
import { createStyles } from 'antd-style';
import dayjs from 'dayjs';
import { useEffect } from 'react';
import {
  getReceiptDetailByStatementFormList,
  receiptDetailFormList,
} from './formConfig';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { PLACEHOLDER } from '@slt/utils';
import { useQuery } from '@slt/net-query';
import { defaultDateFormat } from '@slt/base-utils';

type ReceiptDetailByConditionProps = {
  billId: string;
  billNo?: string;
  isPay: boolean;
};

export const ReceiptDetailByCondition = (
  props: ReceiptDetailByConditionProps,
) => {
  const { isPay, billId, billNo } = props;
  const { openTab } = useOpenTab();
  const [form] = Form.useForm();
  const { styles } = useStyles();
  const { data: record } = useQuery(
    financeReceiveAndPaymentBillQueryOrder({ id: billId ?? '' }),
  );

  useEffect(() => {
    const {
      businessDetailBillTypeDescList,
      businessDetailBusinessTypeDescList,
      businessDetailStatementNo,
      businessDetailBillTimeStart,
      businessDetailBillTimeEnd,
    } = record || {};

    const businessDetailBillTime =
      dayjs(businessDetailBillTimeStart).format(defaultDateFormat.day) +
      ' ~ ' +
      dayjs(businessDetailBillTimeEnd).format(defaultDateFormat.day);
    const businessDetailBillTypeStr =
      businessDetailBillTypeDescList?.join('，') ?? PLACEHOLDER;
    const businessDetailBusinessTypeStr =
      businessDetailBusinessTypeDescList?.join('，') ?? PLACEHOLDER;

    form.setFieldsValue({
      businessDetailBillTime,
      businessDetailBillTypeStr,
      businessDetailBusinessTypeStr,
      businessDetailStatementNo,
    });
  }, [form, record]);

  const handleToBillReceiptPaymentStatistics = () => {
    if (!billNo) {
      return;
    }

    openTab(routerMap.billReceiptPaymentStatistics.route, {
      tabSearch: {
        isOnlyTabSearch: true,
        financeBillNoList: billNo,
      },
      refresh: true,
    });
  };

  const handleToStatementDetail = () => {
    const route = isPay
      ? routerMap.supplierStatementDetail.route
      : routerMap.clientStatementDetail.route;
    openTab(route, {
      search: {
        statementId: record?.businessDetailStatementId,
      },
    });
  };

  if (!record) {
    return null;
  }

  return (
    <Flex vertical className="px-xs">
      <Typography.Link
        onClick={handleToBillReceiptPaymentStatistics}
        className="w-fit"
      >
        查看结算明细
      </Typography.Link>
      <Form
        className={styles.detail_form}
        enableUnsavedWarning={false}
        form={form}
      >
        <ConfigForm
          list={
            record?.businessDetailSettlementType ===
            SettlementTypeByClientEnum.按条件结算
              ? receiptDetailFormList
              : getReceiptDetailByStatementFormList({
                  isPay,
                  handleToStatementDetail,
                  record,
                })
          }
          proportion={4}
        />
      </Form>
    </Flex>
  );
};

const useStyles = createStyles(({ css, prefixCls }) => {
  return {
    detail_form: css`
      margin-top: 12px;
      overflow-x: clip;
      .${prefixCls}-form-item {
        .${prefixCls}-row {
          align-items: baseline;
        }
      }
    `,
  };
});
