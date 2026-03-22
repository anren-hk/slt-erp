import { useTopScrollMessage } from '@/hooks/bizHooks';
import { Modal, msgInfo, msgSuccess, Typography } from '@slt/base-ui';
import type { BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  distributorMerchantUpdateCreditStatus,
  type DistributorMerchantListDTO,
} from '@slt/services';
import { useCallback } from 'react';

interface Props {
  freeze?: boolean;
  tableRef: React.RefObject<BizTableRef<DistributorMerchantListDTO>>;
}

/**
 * @Desc: 冻结/解冻授信
 * @return {*}
 * @param {IProps} props 参数对象
 * @param {boolean} props.freeze 是否冻结
 * @param {React.RefObject<CommonRecord>} props.tableRef 表格引用
 */
function CreditStatusEdit(props: Props) {
  const { freeze, tableRef } = props;

  const { refreshScrollMessage } = useTopScrollMessage();

  const { mutate: mutateUpdateCreditStatus } = useMutation(
    distributorMerchantUpdateCreditStatus,
  );

  const handleFreezeEdit = useCallback(
    (selectedRowKeys: string[]) => {
      Modal.confirm({
        title: '提示',
        content: '确定冻结客户的授信额度？无法使用额度可能影响订单履约',
        onOk: () => {
          return new Promise((resolve, reject) => {
            void mutateUpdateCreditStatus({
              idList: selectedRowKeys,
              creditEnable: false,
            }).then((res) => {
              if (res.success) {
                msgSuccess('修改成功');
                tableRef.current?.reload();
                resolve(true);
              } else {
                reject(new Error('操作失败'));
              }
            });
          });
        },
      });
    },
    [mutateUpdateCreditStatus, tableRef],
  );

  const handleUnfreezeEdit = useCallback(
    async (selectedRowKeys: string[]) => {
      const res = await mutateUpdateCreditStatus({
        idList: selectedRowKeys,
        creditEnable: true,
      });

      if (res.success) {
        msgSuccess('修改成功');
        tableRef?.current?.reload();
        void refreshScrollMessage({ delay: true });
      }
    },
    [refreshScrollMessage, mutateUpdateCreditStatus, tableRef],
  );

  const handleEdit = useCallback(() => {
    const selectedRows: DistributorMerchantListDTO[] =
      tableRef?.current?.getSelectedRows().selectedRows || [];
    if (!selectedRows?.length) {
      msgInfo('请先勾选数据');
      return;
    }

    const currentStatus = freeze ? false : true;
    const selectedRowKeys = selectedRows
      .filter((item) => {
        return item.merchantBaseInfo.creditEnable !== currentStatus;
      })
      .map((item) => item.id);
    if (selectedRowKeys.length === 0) {
      tableRef.current?.reload();
      return;
    }

    if (freeze) {
      void handleFreezeEdit(selectedRowKeys);
    } else {
      void handleUnfreezeEdit(selectedRowKeys);
    }
  }, [freeze, handleFreezeEdit, handleUnfreezeEdit, tableRef]);

  return (
    <Typography.Text onClick={handleEdit}>
      {freeze ? '冻结授信' : '解除冻结'}
    </Typography.Text>
  );
}

export default CreditStatusEdit;
