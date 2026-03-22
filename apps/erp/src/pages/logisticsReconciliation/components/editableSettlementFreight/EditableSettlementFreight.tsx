import {
  FormOutlined,
  InputNumber,
  Typography,
  inputNumberProps,
  msgSuccess,
  msgWarn,
  useAuthProps,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import { omsSaleOrderSettleLogisticsCheckUpdate } from '@slt/services';
import { PLACEHOLDER, formatBillAmount } from '@slt/utils';
import { useCallback, useState } from 'react';

type Props = {
  record: CommonRecord;
  onReload: () => void;
};

const MAX_FREIGHT = 99999;

export const EditableSettlementFreight = (props: Props) => {
  const { record, onReload } = props;
  const { id, settleStatus, settlePostAmount } = record;

  const [showInput, setShowInput] = useState(false);
  const { hasAuth } = useAuthProps({ authId: '2136' });

  const { mutate: updateAsync } = useMutation(
    omsSaleOrderSettleLogisticsCheckUpdate,
  );

  const handleUpdateFreight = useCallback(
    async (value?: string) => {
      const val = Number(value);
      if (!value || String(value) === String(settlePostAmount)) {
        setShowInput(false);
        return;
      }

      if (isNaN(val) || val < 0 || val > MAX_FREIGHT) {
        msgWarn(`请输入0~${MAX_FREIGHT}范围内的数字`);
        return;
      }

      const res = await updateAsync({
        id,
        settlePostAmount: formatBillAmount(val),
      });
      if (res.success && res.data) {
        msgSuccess('操作成功');
        onReload();
      }

      setShowInput(false);
    },
    [id, settlePostAmount, onReload, updateAsync],
  );

  const handleShowInput = useCallback(() => {
    if (!settleStatus) {
      setShowInput(true);
    }
  }, [settleStatus]);

  const renderShowContent = useCallback(() => {
    if (settleStatus || !hasAuth) {
      return (
        <Typography.Text>{settlePostAmount || PLACEHOLDER}</Typography.Text>
      );
    } else {
      return (
        <Typography.Link onClick={handleShowInput}>
          {settlePostAmount || <FormOutlined />}
        </Typography.Link>
      );
    }
  }, [handleShowInput, hasAuth, settlePostAmount, settleStatus]);

  return (
    <>
      {showInput ? (
        <InputNumber
          {...inputNumberProps.price}
          autoFocus
          placeholder="请输入"
          defaultValue={settlePostAmount}
          onBlur={(e) => {
            handleUpdateFreight(e.target.value);
          }}
        />
      ) : (
        renderShowContent()
      )}
    </>
  );
};
