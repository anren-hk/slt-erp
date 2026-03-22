import {
  msgInfo,
  Typography,
  Modal,
  Flex,
  IconFont,
  msgError,
} from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import { type BizTableRef } from '@slt/biz-ui';
import { useAsyncPolling } from '@/hooks/useCreatePolling';

import { BillTypeEnum, TaskManagementType } from '@slt/utils';
import { batchPublishCloudWarehouseCheck } from '@slt/services';

import { useMutation } from '@slt/net-query';

type IProps<T extends CommonRecord = CommonRecord> = {
  tableRef: React.RefObject<BizTableRef<T>>;
};

/** 采购订单-批量推送云仓 */
export const PublishCloudWarehouse = <T extends CommonRecord = CommonRecord>(
  props: IProps<T>,
) => {
  const { tableRef } = props;
  const { handleCreatePolling } = useAsyncPolling();
  const { mutate: pushCLoudWarehouseCheck, isMutating } = useMutation(
    batchPublishCloudWarehouseCheck,
  );

  const publishCloudWarehouse = async () => {
    const selectRows = tableRef?.current?.getSelectedRows()?.selectedRows;
    const totalLength = selectRows?.length;
    if (!selectRows?.length) {
      msgInfo('请勾选数据');
      return;
    }

    //前置检查
    const res = await pushCLoudWarehouseCheck({
      billType: BillTypeEnum.采购订单,
      billIdList: tableRef?.current?.getSelectedRows()?.selectedRowKeys,
    });
    if (res.success) {
      const invalidDataSource = res?.data?.effectiveIdList ?? [];
      if (res?.data?.resultType === 1 && invalidDataSource?.length > 0) {
        void handleCreatePolling({
          taskCode: TaskManagementType.采购订单推送云仓,
          isOpenStart: true,
          condition: {
            billType: BillTypeEnum.采购订单,
            billIdList: invalidDataSource,
          },
        });
      }
      if (res?.data?.resultType === 2 && totalLength && res.success) {
        const totalNumber = Number(res?.data?.toastResult?.totalNum ?? 0);
        const failNumber = Number(res?.data?.toastResult?.failureNum ?? 0);
        Modal.confirm({
          content: (
            <Flex gap={8} vertical justify="center p-base">
              <Flex gap={24}>
                <Flex gap={4} className="w-[163px]">
                  <IconFont type="icon-wancheng" className="text-[18px]" />
                  <span>共勾选：{totalNumber}</span>条
                </Flex>
                <Flex gap={4}>
                  <IconFont type="icon-shibai" className="text-[18px]" />
                  <span>无效数据：{failNumber}</span>条
                </Flex>
              </Flex>
              <Flex className="text-base text-description">
                无效数据：单据仓库非云仓或单据状态非草稿
              </Flex>
            </Flex>
          ),
          width: 500,
          okText: '继续推送',
          icon: null,
          okButtonProps: {
            className: totalNumber === failNumber ? 'hidden' : '',
          },
          onOk: () => {
            void handleCreatePolling({
              taskCode: TaskManagementType.采购订单推送云仓,
              isOpenStart: true,
              condition: {
                billType: BillTypeEnum.采购订单,
                billIdList: invalidDataSource,
              },
            });
          },
        });
      }
    }
  };
  return (
    <Typography.Text onClick={publishCloudWarehouse}>推送云仓</Typography.Text>
  );
};
