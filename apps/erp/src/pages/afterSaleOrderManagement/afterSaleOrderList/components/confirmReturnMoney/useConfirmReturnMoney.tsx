import { useCallback, useState } from 'react';

import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  Flex,
  Form,
  Modal,
  Typography,
  msgSuccess,
  msgWarn,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { hasOverlap } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { batchOperationConfirm } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  financeSettleAccountGetAccountSettleType,
  financeSettleAccountSelectInput,
  omsAfterSalesConfirmRefund,
} from '@slt/services';
import { AfterSalesBusinessType } from '@slt/utils';
import { isEqual, uniq } from 'lodash-es';
import {
  OrderStatus,
  RefundStatus,
  ReturnedStatus,
} from '../../../afterSaleOrderDetail/type';
export type Props = {
  tableRef: React.RefObject<BizTableRef<CommonRecord>>;
  handleQuery: () => void;
};
export const useConfirmReturnMoney = (props: Props) => {
  const [form] = Form.useForm();
  const { openTab } = useOpenTab();
  const [settleTypeConfigId, setSettleTypeConfigId] = useState<string>('');
  const { mutate: confirmRefund, isMutating: submitLoading } = useMutation(
    omsAfterSalesConfirmRefund,
  );
  const { mutate: queryAccountSettleType } = useMutation(
    financeSettleAccountGetAccountSettleType,
  );
  const { tableRef, handleQuery } = props;
  /**获取当前勾选数据 */
  const getCheckedRows = useCallback(
    (isSingle = false) => {
      const obj = tableRef.current?.getSelectedRows();
      if (obj?.selectedRowKeys?.length) {
        if (isSingle && obj?.selectedRowKeys?.length > 1) {
          msgWarn('请勾选一个订单');
          return;
        }
        return obj;
      } else {
        msgWarn(`请勾选${isSingle ? '一个' : ''}订单`);
      }
    },
    [tableRef],
  );

  /**打单发货 */
  const goView = useCallback(
    (route: string) => {
      openTab(route, {
        tabSearch: {},
        search: {
          newTab: true,
        },
      });
    },
    [openTab],
  );

  const submit = async (
    v: {
      refundPayAccountId: string;
      refundRemark?: string;
      refundSettlementType?: string;
    },
    cb?: (v: boolean) => void,
  ) => {
    const { refundPayAccountId, refundRemark } = v;
    const selected = getCheckedRows()?.selectedRowKeys || [];
    if (selected.length) {
      const params = {
        afterSaleOrderIdList: selected || [],
        refundPayAccountId,
        refundRemark: refundRemark ?? '',
        refundSettlementType: settleTypeConfigId ?? '',
      };
      const response = await confirmRefund(params);
      const { allSuccess } = response?.data ?? {};
      if (response?.success && allSuccess === true) {
        //查看所选单据是否有仅退款、退货退款的
        const selectedRows = getCheckedRows()?.selectedRows;
        let hasRefund = false;
        let hasReturn = false;

        selectedRows?.forEach((item) => {
          if (item?.afterSaleType === AfterSalesBusinessType.退款) {
            hasRefund = true;
          } else if (
            item?.afterSaleType === AfterSalesBusinessType.退货 ||
            item?.afterSaleType === AfterSalesBusinessType.拒收退货
          ) {
            hasReturn = true;
          }
        });
        msgSuccess(
          <Flex vertical>
            {hasRefund ? (
              <Typography.Paragraph>
                退款成功,已生成费用单，
                <Typography.Link
                  onClick={() => goView(routerMap.expenseSheetList.route)}
                >
                  去查看
                </Typography.Link>
              </Typography.Paragraph>
            ) : null}
            {hasReturn ? (
              <Typography.Paragraph>
                已生成负数收款单，
                <Typography.Link
                  onClick={() => goView(routerMap.receivedBill.route)}
                >
                  去查看
                </Typography.Link>
              </Typography.Paragraph>
            ) : null}
          </Flex>,
        );

        handleQuery();
        cb?.(false);
        return;
      }

      batchOperationConfirm({
        response: response,
        tableId: 'originalOrder',
        copyKey: 'key',
        reload: handleQuery,
        getTableColumns: () => [
          {
            title: '订单号',
            key: 'key',
            dataIndex: 'key',
            width: '40%',
          },
          {
            title: '失败原因',
            key: 'failReason',
            dataIndex: 'failReason',
            width: '50%',
          },
        ],
      });

      if (response.success && response.data?.allSuccess) {
        cb?.(false);
      }
    } else {
      msgWarn('请选择订单');
    }
  };

  const arraysAreEqualAfterUniq = (
    array1: string[],
    array2: string[],
  ): boolean => {
    const uniqArr1 = uniq(array1);
    const uniqArr2 = uniq(array2);
    return isEqual(uniqArr1, uniqArr2);
  };

  /**确认收款状态校验 */
  const confirmReceiveMoneyCheck = useCallback(
    (cb: (v: boolean) => void) => {
      //是否勾选数据
      const selected = getCheckedRows();
      if (!selected) {
        cb(false);
        return;
      }

      //订单状态
      const selectedRowStatus = selected?.selectedRows?.map(
        (item) => `${item.afterSaleStatus || ''}`,
      );
      //售后类型
      const afterSaleTypeArr = selected?.selectedRows?.map(
        (item) => item.afterSaleType,
      );
      if (
        arraysAreEqualAfterUniq(selectedRowStatus || [], [
          `${OrderStatus.HasAudited}`,
        ]) &&
        hasOverlap(afterSaleTypeArr || [], [
          AfterSalesBusinessType.退款,
          AfterSalesBusinessType.退货,
          AfterSalesBusinessType.拒收退货,
        ])
      ) {
        //退款状态
        const selectedRowRefundStatus = selected?.selectedRows?.find(
          (item) => item.refundStatus === RefundStatus.Refunded,
        );
        //检查是否有存在已退款的
        if (selectedRowRefundStatus) {
          msgWarn('您选中的订单含有【已退款】状态，请重新选择');
          return;
        }

        //检查是否存在未收货的
        const selectedRowReturnedStatus = selected?.selectedRows?.find(
          (item) => item.returnStatus === ReturnedStatus.SellerNotGoods,
        );
        if (selectedRowReturnedStatus) {
          Modal.confirm({
            title: '提示',
            content: '存在卖家未收货的退货退款售后单，是否继续退款？',
            onOk: () => {
              cb(true);
            },
            onCancel: () => {
              cb(false);
            },
          });
        } else {
          cb(true);
        }
      } else {
        msgWarn(
          '您选中的订单含有非【已审核】或订单类型不为【退货退款】、【仅退款】状态，请重新选择',
        );
        cb(false);
      }
    },
    [getCheckedRows],
  );
  const getOrderAddOthersConfigs = useCallback(() => {
    return [
      {
        key: 'refundPayAccountId',
        type: 'bankAccountSelect',
        fieldProps: {
          placeholder: '请选择付款账户',
          allowClear: true,
          request: financeSettleAccountSelectInput,
        },
        formItemProps: {
          label: '付款账户',
          name: 'refundPayAccountId',
          rules: [{ required: true, message: '请选择付款账户' }],
        },
      },
      {
        key: 'refundRemark',
        type: 'input',
        fieldProps: {
          placeholder: '请输入备注',
          allowClear: true,
          max: 200,
        },
        formItemProps: {
          label: '备注',
          name: 'refundRemark',
        },
      },
    ];
  }, []);
  //付款账户改变-设置默认结算方式
  const getAccountSettleType = useCallback(
    async (accountId?: string) => {
      if (accountId) {
        const res = await queryAccountSettleType(accountId);
        if (res.success && res.data) {
          const { settleTypeConfigId } = res.data;
          if (settleTypeConfigId) {
            setSettleTypeConfigId(`${settleTypeConfigId || ''}`);
          } else {
            setSettleTypeConfigId('');
          }
        }
      }
    },
    [queryAccountSettleType, setSettleTypeConfigId],
  );
  /**表单值变化 */
  const onValuesChange = useCallback(
    (values: any) => {
      //付款账户改变
      if ('refundPayAccountId' in values) {
        getAccountSettleType(values['refundPayAccountId']);
      }
    },
    [getAccountSettleType],
  );
  return {
    getOrderAddOthersConfigs,
    form,
    submit,
    getCheckedRows,
    confirmReceiveMoneyCheck,
    onValuesChange,
    submitLoading,
  };
};
