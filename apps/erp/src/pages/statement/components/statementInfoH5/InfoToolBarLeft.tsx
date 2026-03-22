import {
  DeleteOutlined,
  ExclamationCircleFilled,
  Modal,
  msgInfo,
  Space,
  Typography,
} from '@slt/base-ui';
import {
  statementAddDetail,
  statementRemoveDetail,
  type ResponseDetailData,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import type { InfoToolBarLeftProps } from '../../types';
import type { CommonRecord } from '@slt/base-utils';
import { defaultEmptySelectMessage } from '@slt/utils';
import { SelectStatementModal } from '@/components/biz/commonBillSelectModal/selectStatementModal/SelectStatementModal';
import { useStatementDetailContextContext } from '../../utils/PageContext';

const { Link } = Typography;

export const InfoToolBarLeft = <T extends CommonRecord, P extends CommonRecord>(
  props: InfoToolBarLeftProps<T, P>,
) => {
  const { type, tableRef, billTypes } = props;
  const { billId, reload } = useStatementDetailContextContext();
  const { mutate: mutateStatementRemoveDetail } = useMutation(
    statementRemoveDetail,
  );
  const { mutate: mutateStatementAddDetail } = useMutation(statementAddDetail);

  // 删除单据{
  const handleDeleteBill = () => {
    const selectedRowKeys =
      tableRef.current?.getSelectedRows().selectedRowKeys || [];
    if (selectedRowKeys.length === 0) {
      msgInfo(defaultEmptySelectMessage);
      return;
    }

    Modal.confirm({
      title: '提示',
      icon: <ExclamationCircleFilled />,
      content: '是否确认将所勾选单据移除对账单',
      onOk() {
        void mutateStatementRemoveDetail({
          financeStatementId: billId,
          contrastBillIds: selectedRowKeys,
        }).then((res) => {
          if (res.success) {
            msgInfo('删除单据成功');
            tableRef.current?.reload();
            void reload?.();
          }
        });
      },
    });
  };

  const handleAddBill = (selectedRows: ResponseDetailData[]) => {
    const selectedRowKeys = selectedRows.map((item) => item.id);

    void mutateStatementAddDetail({
      financeStatementId: billId,
      contrastBillIds: selectedRowKeys,
    }).then((res) => {
      if (res.success) {
        msgInfo('添加成功');
        tableRef.current?.reload();
        void reload?.();
      }
    });
  };

  return (
    <Space>
      <SelectStatementModal
        type={type}
        afterOk={handleAddBill}
        billTypes={billTypes}
      />
      <Link onClick={handleDeleteBill}>
        <DeleteOutlined />
        移除单据
      </Link>
    </Space>
  );
};
