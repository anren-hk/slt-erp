import {
  ApiSelect,
  ColumnWidth,
  Form,
  Modal,
  msgError,
  msgSuccess,
  msgWarn,
  RangePicker,
  type MenuProps,
  type ModalRef,
} from '@slt/base-ui';
import { DropdownButton, type BizTableRef } from '@slt/biz-ui';

import { authIdsMap } from '@/constants/authIds';
import { useAsyncPolling } from '@/hooks/useCreatePolling';
import RelationFailGoodsModal, {
  type RelationFailGoodsModalRef,
} from '@/pages/incomeStatementAssociation/components/RelationFailGoodsModal';
import { GlobalPollingTaskEnum } from '@/store/type';
import { type CommonRecord } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import {
  basicQueryShopList,
  stockPlatformBillDeletes,
  type StockPlatformBillDeletesFailDTO,
} from '@slt/services';
import { TaskManagementType } from '@slt/utils';
import { useSetState } from 'ahooks';
import dayjs from 'dayjs';
import { useCallback, useRef } from 'react';
import { twMerge } from 'tailwind-merge';
import { shopPlatformTypes } from '../constants';
import { usePlatformBillContext } from './context/PlatformBillContext';

type Props = {
  tableRef: React.RefObject<BizTableRef<any>>;
  searchParamsRef: React.RefObject<CommonRecord>;
};

enum DeleteType {
  '按时间' = 1,
  '勾选' = 2,
  '查询结果' = 3,
}

export const DelBill = (props: Props) => {
  const { tableRef, searchParamsRef } = props;
  const { platformType, platformSubType } = usePlatformBillContext();
  const relationFailGoodsModalRef = useRef<RelationFailGoodsModalRef>(null);
  const [failInfo, setFailInfo] = useSetState<{
    failProjects: Array<{
      id: number;
      code: string;
      failureReason: string;
    }>;
    successCount: number;
    failCount: number;
  }>({
    failProjects: [],
    successCount: 0,
    failCount: 0,
  });

  const { mutate: billDeletesMutate } = useMutation(stockPlatformBillDeletes);

  const modalRef = useRef<ModalRef>(null);
  const { handleCreatePolling } = useAsyncPolling();

  const [form] = Form.useForm<{
    execTime: string[];
    shopIdList: string[];
  }>();

  const handleCancel = useCallback(() => {
    form.resetFields();
  }, [form]);

  const reloadTable = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  const querySyncProgress = useCallback(
    (taskId: string) => {
      void handleCreatePolling({
        taskType: GlobalPollingTaskEnum.DELETEBILL,
        taskCode: TaskManagementType.账单删除,
        condition: {
          taskId,
        },
        isOpenStart: true,
      });
    },
    [handleCreatePolling],
  );

  const handleDeleteResult = useCallback(
    (
      res: {
        data?: {
          taskId?: string;
          result: StockPlatformBillDeletesFailDTO;
        };
        success: boolean;
      },
      close?: () => void,
    ) => {
      const { data, success } = res;
      if (success) {
        const { taskId, result } = data ?? {};
        const { success = 0, fail = 0, failList } = result || {};
        if (close) {
          close();
          handleCancel();
        }
        // 后端判断，如果删除数量大于2000条，走异步，前端根据taskId分别处理
        // taskId为-1则是同步结果返回
        if (taskId && Number(taskId) > 0) {
          querySyncProgress(taskId);
          return;
        } else if (failList?.length) {
          setFailInfo({
            failProjects: failList,
            successCount: success,
            failCount: fail,
          });
          relationFailGoodsModalRef.current?.showModal();
        }

        reloadTable();
        !failList?.length && msgSuccess('删除成功');
      }
    },
    [handleCancel, querySyncProgress, reloadTable, setFailInfo],
  );

  const handleOk = useCallback(
    async (close: () => void) => {
      const { execTime, shopIdList } = await form.validateFields();

      const res = await billDeletesMutate({
        type: platformType,
        subType: platformSubType,
        startGmtCreate: dayjs(execTime[0]).format('YYYY-MM-DD HH:mm:ss'),
        endGmtCreate: `${dayjs(execTime[1]).format('YYYY-MM-DD')} 23:59:59`,
        deleteType: DeleteType['按时间'],
        ...(shopIdList ? { shopIdList } : {}),
      });
      handleDeleteResult(res, close);
    },
    [
      billDeletesMutate,
      form,
      handleDeleteResult,
      platformSubType,
      platformType,
    ],
  );

  const handleDropdownClick = useCallback<NonNullable<MenuProps['onClick']>>(
    ({ key }) => {
      if (key === 'date') {
        modalRef.current?.onOpen();
      }
      if (key === 'select') {
        const selectedRows =
          tableRef.current?.getSelectedRows()?.selectedRows ?? [];
        if (selectedRows.length === 0) {
          msgWarn('请先勾选数据');
          return;
        }

        Modal.confirm({
          title: '提示',
          content:
            '按勾选删除，将按勾选结果删除数据，如果页面存在余额，将导致账户余额无法按发生额核对。该操作无法撤销，请确认是否确定删除?',
          onOk: async () => {
            const res = await billDeletesMutate({
              type: platformType,
              subType: platformSubType,
              idList: selectedRows.map((item) => item.id),
              deleteType: DeleteType['勾选'],
            });
            const { failList } = res?.data?.result || {};
            if (selectedRows.length === 1 && failList?.length) {
              msgError(`${failList[0]?.failureReason}`);
            } else {
              handleDeleteResult(res);
            }
          },
        });
      }

      if (key === 'query') {
        Modal.confirm({
          title: '提示',
          content:
            '按查询结果删除，将按界面当前的查询结果删除数据，如果页面存在余额，将导致账户余额无法按发生额核对。该操作无法撤销，请确认是否确定删除?',
          onOk: async () => {
            const res = await billDeletesMutate({
              type: platformType,
              subType: platformSubType,
              query: searchParamsRef.current,
              deleteType: DeleteType['查询结果'],
            });
            handleDeleteResult(res);
          },
        });
      }
    },
    [
      tableRef,
      billDeletesMutate,
      platformType,
      platformSubType,
      handleDeleteResult,
      searchParamsRef,
    ],
  );

  return (
    <>
      <DropdownButton
        buttonText="删除账单"
        overlayClassName={twMerge('ant-row-clickRowNotSave')}
        buttonProps={{ authId: authIdsMap.platformOriginalBill.delete }}
        menu={{
          onClick: handleDropdownClick,
          items: [
            {
              authId: authIdsMap.platformOriginalBill.delete,
              label: '按日期删除',
              key: 'date',
            },
            {
              authId: authIdsMap.platformOriginalBill.delete,
              label: '按勾选删除',
              key: 'select',
            },
            {
              authId: authIdsMap.platformOriginalBill.delete,
              label: '按查询结果删除',
              key: 'query',
            },
          ],
        }}
      />
      <Modal
        title="按日期删除账单"
        type="edit"
        size="s"
        onCancel={handleCancel}
        onOk={handleOk}
        ref={modalRef}
      >
        <Form enableUnsavedWarning={false} form={form} labelCol={{ span: 4 }}>
          <Form.Item
            label="执行时间"
            name="execTime"
            rules={[
              {
                required: true,
              },
            ]}
          >
            <RangePicker picker="date" style={{ width: '80%' }} />
          </Form.Item>
          <Form.Item name="shopIdList" label="店铺">
            <ApiSelect
              style={{ width: '80%' }}
              mode="multiple"
              request={basicQueryShopList}
              params={{
                platformTypes: shopPlatformTypes[platformType],
              }}
              fieldNames={{
                label: 'shopName',
                value: 'id',
                searchKey: 'shopName',
              }}
              placeholder="请选择"
            />
          </Form.Item>
        </Form>
      </Modal>

      <RelationFailGoodsModal
        failInfo={failInfo}
        ref={relationFailGoodsModalRef}
        copyFiledNames={['code']}
        columns={[
          {
            title: '序号',
            key: 'index',
            render: (_value: any, _record: any, index: number) => index + 1,
            width: ColumnWidth.RowIndex,
          },
          {
            title: '记录编号',
            key: 'code',
            dataIndex: 'code',
          },
          {
            title: '失败原因',
            key: 'failureReason',
            dataIndex: 'failureReason',
          },
        ]}
      />
    </>
  );
};
