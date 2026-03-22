import {
  Alert,
  Button,
  DatePicker,
  Flex,
  Form,
  Modal,
  msgInfo,
  msgSuccess,
  Typography,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import { statementResetRepaymentTime } from '@slt/services';
import { useState } from 'react';
import { StatementTypeEnum, type TimeSetModalProps } from '../../types';
import dayjs from 'dayjs';
import { defaultDateFormat } from '@slt/base-utils';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { defaultEmptySelectMessage, StatementBillStatusType } from '@slt/utils';
import { useStatementDetailContextContext } from '../../utils/PageContext';
import { authIdsMap } from '@/constants/authIds';

type FieldType = {
  /** 最后还款时间 */
  lastRepaymentTime: string;
};

const { Text, Link } = Typography;

/** 设置最后还款时间弹窗(客户视角才有) */
export const TimeSetModal = (props: TimeSetModalProps) => {
  const { selectedIds, cb, type, getSelectedRows } = props;

  const { openTab } = useOpenTab();

  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const { setActiveKey, reload, handleCheckRemove } =
    useStatementDetailContextContext();

  const { mutate: mutateStatementResetRepaymentTime, isMutating } = useMutation(
    statementResetRepaymentTime,
  );

  const handleOpenModal = async () => {
    if (handleCheckRemove) {
      const isDelete = await handleCheckRemove();
      if (isDelete) {
        return;
      }
    }
    let ids: string[];
    if (selectedIds) {
      ids = selectedIds;
    } else {
      const rows = getSelectedRows?.();
      const canTimeSetBillList =
        rows?.filter(
          (item) => item.statementStatus !== StatementBillStatusType.已完成,
        ) || [];
      if (canTimeSetBillList.length === 0) {
        msgInfo('仅支持操作待核实/结算中状态的账单，请重新选择');
        return;
      }

      ids = canTimeSetBillList?.map((item) => item.id);
    }
    if (!ids || ids.length === 0) {
      msgInfo(defaultEmptySelectMessage);
    } else {
      setModalVisible(true);
    }
  };

  const handleToOverdueReceivables = () => {
    openTab(routerMap.overdueReceivables.route);
  };

  const handleTimeSet = async (values: FieldType) => {
    let ids, hasFinish;
    if (selectedIds) {
      ids = selectedIds;
    } else {
      const rows = getSelectedRows?.();
      ids = rows?.map((item) => item.id) || [];

      // 判断是否有单据都是账单状态=已完成状态的对账单
      hasFinish = rows?.some(
        (item) => item.statementStatus === StatementBillStatusType.已完成,
      );
    }
    if (!ids || ids.length === 0) {
      return;
    }

    const { lastRepaymentTime } = values;

    const res = await mutateStatementResetRepaymentTime({
      statementIds: ids,
      lastRepaymentTime: dayjs(lastRepaymentTime).format(
        defaultDateFormat.lastTime,
      ),
    });
    if (res.success) {
      if (hasFinish) {
        msgSuccess('设置成功，已过滤不符合条件的对账单（账单状态=已完成）');
      } else {
        msgSuccess('操作成功');
      }

      cb?.();
      setModalVisible(false);
      setActiveKey?.('billInfo');
      reload?.();
      form.resetFields();
    }
  };

  const handleClose = () => {
    setModalVisible(false);
    form.resetFields();
  };

  return (
    <Modal
      title="设置最后还款时间"
      type="edit"
      confirmLoading={isMutating}
      open={modalVisible}
      onOk={() => form.submit()}
      onCancel={handleClose}
      trigger={
        <Button
          onClick={handleOpenModal}
          authId={authIdsMap.clientStatement.setTime}
        >
          设置最后还款时间
        </Button>
      }
    >
      <Flex vertical>
        {type === StatementTypeEnum.客户 ? (
          <Alert
            className="mb-xl"
            message={
              <Text>
                设置最后还款时间后，当客户超期未还款时，超期的单子会进入到
                <Link onClick={handleToOverdueReceivables}>【超期应收款】</Link>
                报表，超期的客户会自动冻结该客户的信用额度，不允许继续推单等
              </Text>
            }
            type="info"
          />
        ) : null}
        <Form
          enableUnsavedWarning={false}
          form={form}
          onFinish={handleTimeSet}
          wrapperCol={{ span: 14 }}
          autoComplete="off"
        >
          <Form.Item
            label="最后还款时间"
            name="lastRepaymentTime"
            rules={[{ required: true, message: '请输入最后还款时间' }]}
          >
            <DatePicker
              className="w-full"
              allowClear={false}
              minDate={dayjs('1990')}
            />
          </Form.Item>
        </Form>
      </Flex>
    </Modal>
  );
};
