import {
  FormOutlined,
  InputNumber,
  Typography,
  inputNumberProps,
  msgSuccess,
  msgWarn,
  useAuthProps,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  omsSaleOrderSettleLogisticsCheckUpdate,
  type SaleOrderSettleLogisticsDTO,
} from '@slt/services';
import { PLACEHOLDER, formatBillAmount } from '@slt/utils';
import { useCallback, useState } from 'react';

type Props = {
  record: SaleOrderSettleLogisticsDTO;
  onReload: () => void;
};

const MAX_WEIGHT = 99999.9999;

export const EditableSettlementWeight = (props: Props) => {
  const { record, onReload } = props;
  const { id = '', settleStatus, settleWeight } = record;

  const [showInput, setShowInput] = useState(false);
  const { hasAuth } = useAuthProps({ authId: '2136' });

  const { mutate: updateAsync } = useMutation(
    omsSaleOrderSettleLogisticsCheckUpdate,
  );

  const handleUpdateWeight = useCallback(
    async (value?: string) => {
      const val = Number(value);
      if (!value || val === Number(settleWeight)) {
        setShowInput(false);
        return;
      }

      if (isNaN(val) || val < 0 || val > MAX_WEIGHT) {
        msgWarn(`请输入0~${MAX_WEIGHT}范围内的数字`);
        return;
      }

      const res = await updateAsync({
        id,
        settleWeight: formatBillAmount(val),
      });
      if (res.success && res.data) {
        msgSuccess('操作成功');
        onReload();
      }

      setShowInput(false);
    },
    [id, onReload, settleWeight, updateAsync],
  );

  const handleShowInput = useCallback(() => {
    if (!settleStatus) {
      setShowInput(true);
    }
  }, [settleStatus]);

  const renderShowContent = useCallback(() => {
    if (settleStatus || !hasAuth) {
      return <Typography.Text>{settleWeight || PLACEHOLDER}</Typography.Text>;
    } else {
      return (
        <Typography.Link onClick={handleShowInput}>
          {settleWeight || <FormOutlined />}
        </Typography.Link>
      );
    }
  }, [settleStatus, hasAuth, settleWeight, handleShowInput]);

  return (
    <>
      {showInput ? (
        <InputNumber
          {...inputNumberProps.fourDecimalsWeight}
          autoFocus
          placeholder="请输入"
          defaultValue={settleWeight}
          onBlur={(e) => {
            handleUpdateWeight(e.target.value);
          }}
        />
      ) : (
        renderShowContent()
      )}
    </>
  );
};
