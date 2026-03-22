import {
  Button,
  Flex,
  InputNumber,
  Modal,
  msgInfo,
  Typography,
} from '@slt/base-ui';
import { useState } from 'react';
import type { TTableType } from '../types';
import { net } from '@slt/net';
import {
  basicMallDeductionUpdate,
  type RequestUpdatePlatformDeductionData,
} from '@slt/services';

function BulkEditBtn({ tableRef }: { tableRef: TTableType }) {
  const [chargeRate, setChargeRate] = useState<string>('');
  const [isShowModal, setIsShowModal] = useState<boolean>(false);

  const isCheckSelection = () => {
    const selectedRowKeys =
      tableRef?.current?.getSelectedRows().selectedRowKeys;
    if (!selectedRowKeys?.length) {
      msgInfo('请先勾选数据');
      return false;
    }
    return true;
  };

  const getRequestParams = (
    chargeRate: string,
    selectedRowKeys: string[],
  ): RequestUpdatePlatformDeductionData => {
    const params: RequestUpdatePlatformDeductionData = {
      chargeRate,
    };
    if (selectedRowKeys.length > 1) {
      params.ids = selectedRowKeys;
    } else {
      params.id = selectedRowKeys[0];
    }
    return params;
  };

  const handleClickOk = async () => {
    if (!chargeRate) {
      msgInfo('请输入平台扣点');
      return;
    }
    if (!tableRef?.current) {
      return;
    }

    const params = getRequestParams(
      chargeRate,
      tableRef.current.getSelectedRows().selectedRowKeys,
    );
    const res = await net.fetch(basicMallDeductionUpdate(params));

    if (res.code === 200) {
      msgInfo('修改成功');
      tableRef?.current?.reload();
      setChargeRate('');
      setIsShowModal(false);
    }
  };

  const handleClickCancel = () => {
    setChargeRate('');
    setIsShowModal(false);
  };

  return (
    <Modal
      type="edit"
      open={isShowModal}
      size="s"
      title="批量修改平台扣点"
      trigger={
        <Button onClick={() => isCheckSelection() && setIsShowModal(true)}>
          批量修改
        </Button>
      }
      onOk={handleClickOk}
      okText="保存"
      onCancel={handleClickCancel}
    >
      <Flex align="center">
        <Typography.Text>平台扣点</Typography.Text>
        <InputNumber
          style={{ width: '100px', margin: '0 8px' }}
          min={0}
          max={99}
          precision={1}
          step={0.1}
          value={chargeRate}
          onChange={(value) => setChargeRate((value ?? '') + '')}
        />
        <Typography.Text>%</Typography.Text>
      </Flex>
    </Modal>
  );
}

export default BulkEditBtn;
