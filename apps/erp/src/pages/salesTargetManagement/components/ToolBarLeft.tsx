import { authIdsMap } from '@/constants/authIds';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  Button,
  Flex,
  Modal,
  msgInfo,
  msgSuccess,
  Space,
  Typography,
} from '@slt/base-ui';
import type { BizTableRef } from '@slt/biz-ui';
import {
  stockSalesTargetUpdateStatus,
  type StockSaleTargetListVO,
} from '@slt/services';
import { defaultEmptySelectMessage } from '@slt/utils';
import type { RefObject } from 'react';
import { ExecuteStatusEnumObj } from '../types';
import {
  NOT_TERMINATE_DATA_MSG,
  NOT_CANCEL_TERMINATE_DATA_MSG,
  NOT_DELETE_DATA_MSG,
} from '../utils/constants';
import { useMutation } from '@slt/net-query';

enum UpdateStatusOperationEnum {
  终止 = 4,
  取消终止 = 5,
  删除 = 6,
}

type ToolBarLeftProps = {
  tableRef: RefObject<BizTableRef<StockSaleTargetListVO>>;
};

const TerminateModalContent = () => {
  return (
    <Flex vertical>
      <Typography.Text>
        确认终止掉当前所选的销售目标吗？
        <br /> 终止后该目标将不再继续执行
      </Typography.Text>
      <Typography.Text type="secondary">
        注：仅支持对【未开始、执行中】的销售目标做操作，其余状态将自动过滤
      </Typography.Text>
    </Flex>
  );
};

const CancelTerminateModalContent = () => {
  return (
    <Flex vertical>
      <Typography.Text>
        确认需要取消终止所选销售目标吗？
        <br />
        取消终止后该目标将继续执行
      </Typography.Text>
      <Typography.Text type="secondary">
        注：仅支持对【已终止】的销售目标做操作，其余状态将自动过滤
      </Typography.Text>
    </Flex>
  );
};

const DeleteModalContent = () => {
  return (
    <Flex vertical>
      <Typography.Text>确认删除所选销售目标吗？</Typography.Text>
      <Typography.Text type="secondary">
        注：仅支持对【未开始、已终止】的销售目标做操作，其余状态将自动过滤
      </Typography.Text>
    </Flex>
  );
};

export const ToolBarLeft = (props: ToolBarLeftProps) => {
  const { tableRef } = props;
  const { openTab } = useOpenTab();
  const { mutate: mutateStockSalesTargetUpdateStatus } = useMutation(
    stockSalesTargetUpdateStatus,
  );

  const handleBeforeOperation = () => {
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows;

    if (!selectedRows || selectedRows?.length === 0) {
      msgInfo(defaultEmptySelectMessage);
      return;
    }
    return selectedRows;
  };

  const handleToSalesTargetSettingAdd = () => {
    openTab(routerMap.salesTargetSettingAdd.route);
  };

  const handleTerminate = () => {
    const selectedRows = handleBeforeOperation();
    if (!selectedRows) {
      return;
    }

    const canOperationSelectedRows = selectedRows.filter(
      (item) =>
        item.targetStatus === ExecuteStatusEnumObj.未开始 ||
        item.targetStatus === ExecuteStatusEnumObj.执行中,
    );

    if (canOperationSelectedRows.length === 0) {
      msgInfo(NOT_TERMINATE_DATA_MSG);
      return;
    }

    Modal.confirm({
      width: 400,
      title: '提示',
      content: <TerminateModalContent />,
      onOk: async () => {
        const ids = canOperationSelectedRows.map((item) => item.id);
        const res = await mutateStockSalesTargetUpdateStatus({
          ids,
          targetStatus: UpdateStatusOperationEnum.终止,
        });
        if (res.success) {
          msgSuccess('操作成功');
          tableRef.current?.reload();
        }
      },
    });
  };

  const handleCancelTerminate = () => {
    const selectedRows = handleBeforeOperation();
    if (!selectedRows) {
      return;
    }

    const canOperationSelectedRows = selectedRows.filter(
      (item) => item.targetStatus === ExecuteStatusEnumObj.已终止,
    );

    if (canOperationSelectedRows.length === 0) {
      msgInfo(NOT_CANCEL_TERMINATE_DATA_MSG);
      return;
    }

    Modal.confirm({
      width: 400,
      title: '提示',
      content: <CancelTerminateModalContent />,
      onOk: async () => {
        const ids = canOperationSelectedRows.map((item) => item.id);
        const res = await mutateStockSalesTargetUpdateStatus({
          ids,
          targetStatus: UpdateStatusOperationEnum.取消终止,
        });
        if (res.success) {
          msgSuccess('操作成功');
          tableRef.current?.reload();
        }
      },
    });
  };

  const handleDelete = () => {
    const selectedRows = handleBeforeOperation();
    if (!selectedRows) {
      return;
    }

    const canOperationSelectedRows = selectedRows.filter(
      (item) =>
        item.targetStatus === ExecuteStatusEnumObj.未开始 ||
        item.targetStatus === ExecuteStatusEnumObj.已终止,
    );

    if (canOperationSelectedRows.length === 0) {
      msgInfo(NOT_DELETE_DATA_MSG);
      return;
    }

    Modal.confirm({
      width: 400,
      title: '提示',
      content: <DeleteModalContent />,
      onOk: async () => {
        const ids = canOperationSelectedRows.map((item) => item.id);
        const res = await mutateStockSalesTargetUpdateStatus({
          ids,
          targetStatus: UpdateStatusOperationEnum.删除,
        });
        if (res.success) {
          msgSuccess('操作成功');
          tableRef.current?.reload();
        }
      },
    });
  };

  return (
    <Space>
      <Button
        type="primary"
        authId={authIdsMap.salesTargetManagement.add}
        onClick={handleToSalesTargetSettingAdd}
      >
        新增
      </Button>
      <Button
        authId={authIdsMap.salesTargetManagement.terminate}
        onClick={handleTerminate}
      >
        终止
      </Button>
      <Button
        authId={authIdsMap.salesTargetManagement.cancelTerminate}
        onClick={handleCancelTerminate}
      >
        取消终止
      </Button>
      <Button
        authId={authIdsMap.salesTargetManagement.delete}
        onClick={handleDelete}
      >
        删除
      </Button>
    </Space>
  );
};
