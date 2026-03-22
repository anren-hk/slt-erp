import { UpdateLineOfCreditModal } from '@/components/biz';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  Button,
  Flex,
  SysTooltip,
  TableOperationGroup,
  Typography,
  type IOption,
  type TableColumnType,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { BizTable, type QueryFormListItem } from '@slt/biz-ui';
import {
  financeAccountChangeReportDistributionDetail,
  financeAccountChangeReportSupplierDetail,
  type FinanceAccountChangeReportDetailDTO,
} from '@slt/services';
import { UserType } from '@slt/utils';
import { createStyles } from 'antd-style';
import { useCallback, useMemo, useState } from 'react';

type Props = {
  isDistributor: boolean;
  onCheckDetail: (info: IOption, role: UserType) => void;
};

export const AvailableCreditOverview = (props: Props) => {
  const { isDistributor, onCheckDetail } = props;
  const merchantText = useMemo(
    () => (isDistributor ? '分销商' : '供应商'),
    [isDistributor],
  );

  const { openTab } = useOpenTab();
  const { styles } = useStyles();

  const [open, setOpen] = useState(false);

  const handleToAdvanceBillAddPage = useCallback(
    (isReceived: boolean, record?: FinanceAccountChangeReportDetailDTO) => {
      const search = record
        ? { customerId: record?.merchantId, customerName: record?.merchantName }
        : {};

      openTab?.(
        isReceived
          ? routerMap.advanceReceivedBillAdd.route
          : routerMap.advancePaymentBillAdd.route,
        { tabSearch: search },
      );
    },
    [openTab],
  );

  /** 查看可用额度变动明细 */
  const handleCheckDetail = useCallback(
    (record: FinanceAccountChangeReportDetailDTO) => {
      const { merchantId = '', merchantName = '' } = record;

      onCheckDetail(
        { label: merchantName, value: merchantId },
        isDistributor ? UserType['客户'] : UserType['供应商'],
      );
    },
    [isDistributor, onCheckDetail],
  );

  const handleCancel = useCallback(() => {
    setOpen(false);
  }, []);

  const handleOk = useCallback(() => {
    handleCancel();
  }, [handleCancel]);

  const searchColumns: QueryFormListItem[] = useMemo(
    () => [
      {
        type: 'input',
        formItemProps: { label: '快捷查询', name: 'name' },
        fieldProps: {
          placeholder: `${merchantText}编号/${merchantText}名称`,
        },
      },
      {
        type: 'select',
        formItemProps: { label: '合作状态' },
        fieldProps: {
          placeholder: '',
          value: '1',
          allowClear: false,
          options: [{ label: '合作中', value: '1' }],
        },
      },
      {
        type: 'select',
        formItemProps: { label: '财务协同' },
        fieldProps: {
          placeholder: '',
          value: '1',
          allowClear: false,
          options: [{ label: '已开启', value: '1' }],
        },
      },
    ],
    [merchantText],
  );

  const columns: TableColumnType<CommonRecord>[] = useMemo(
    () => [
      { title: `${merchantText}编号`, key: 'merchantNo' },
      { title: `${merchantText}名称`, key: 'merchantName' },
      { title: '关联线上账号', key: 'referAccountName' },
      { title: '分销合作状态', key: 'status', render: () => '合作中' },
      {
        key: 'totalAmount',
        title: '可用总额',
        titleRender: () => (
          <SysTooltip
            title={`可用总额=可用预${isDistributor ? '收' : '付'}额度+可用信用额度`}
          >
            可用总额
          </SysTooltip>
        ),
      },
      { title: '可用充值额度', key: 'advanceAmount' },
      { title: '可用信用额度', key: 'creditAmount' },
      {
        title: '操作',
        key: 'action',
        fixed: 'right',
        render: (_, record) => {
          return (
            <TableOperationGroup
              operationList={[
                {
                  label: (
                    <Typography.Link
                      onClick={() =>
                        handleToAdvanceBillAddPage(isDistributor, record)
                      }
                    >
                      充值
                    </Typography.Link>
                  ),
                  key: 'recharge',
                  show: true,
                  authId: isDistributor ? '2043' : '2042',
                },
                {
                  label: (
                    <Typography.Link onClick={() => handleCheckDetail(record)}>
                      查看明细
                    </Typography.Link>
                  ),
                  key: 'detail',
                  show: true,
                },
              ]}
            />
          );
        },
      },
    ],
    [
      isDistributor,
      merchantText,
      handleToAdvanceBillAddPage,
      handleCheckDetail,
    ],
  );

  const leftToolbar = useMemo(() => {
    return (
      <Flex gap={12} className="px-sm">
        {isDistributor ? (
          <>
            <Button
              color="primary"
              variant="solid"
              authId="2043"
              onClick={() => handleToAdvanceBillAddPage(true)}
            >
              登记预收款
            </Button>
            <Button authId="2044" onClick={() => setOpen(true)}>
              充值/削减信用额度
            </Button>
            <UpdateLineOfCreditModal
              open={open}
              onCancel={handleCancel}
              onOk={handleOk}
            />
          </>
        ) : (
          <Button
            color="primary"
            variant="solid"
            authId="2042"
            onClick={() => handleToAdvanceBillAddPage(false)}
          >
            充值预付款
          </Button>
        )}
      </Flex>
    );
  }, [isDistributor, open, handleOk, handleCancel, handleToAdvanceBillAddPage]);

  return (
    <BizTable
      isTableFullScreen={false}
      tableWrapperClassName="mx-sm"
      className={styles.overview_table}
      search={{
        searchColumns,
      }}
      table={{
        id: 'availableCreditOverview',
        rowKey: 'merchantId',
        rowSelection: false,
        columns,
        extraScrollY: 30,
      }}
      toolbar={{ left: leftToolbar }}
      requestConfig={{
        api: isDistributor
          ? financeAccountChangeReportDistributionDetail
          : financeAccountChangeReportSupplierDetail,
      }}
    />
  );
};

const useStyles = createStyles(({ prefixCls, css }) => {
  return {
    overview_table: css`
      .${prefixCls}-form {
        padding-bottom: 0 !important;
        margin-bottom: 0 !important;
      }
    `,
  };
});
