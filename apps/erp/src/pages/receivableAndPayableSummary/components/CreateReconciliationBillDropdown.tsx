import { useCallback, useMemo, useState } from 'react';
import { DropdownButton, type BizTableRef } from '@slt/biz-ui';
import {
  Alert,
  Checkbox,
  Condition,
  Form,
  Input,
  Modal,
  SysTooltip,
  msgError,
  msgInfo,
} from '@slt/base-ui';
import {
  financeStatementCustomerCreate,
  financeStatementQueryOverlap,
  financeStatementSupplierCreate,
  type FinanceStatementTenantCreateParams,
  type RequestBasicReconciliationQueryData,
  type ResponseReconciliationData,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { authIdsMap } from '../../../constants/authIds';
import { formatDateAndTime } from '@slt/base-utils';
import { routerMap } from '@/router/routerMap';
import { useOpenTab } from '@/hooks/useOpenTab';
import { TaskManagementType } from '@slt/utils';
import { useAsyncPolling } from '@/hooks/useCreatePolling';

enum CreateType {
  '按勾选条件创建' = 1,
  '按查询条件创建' = 2,
}

type FormValues = {
  timeRange?: string;
  showSaleReturnBill?: boolean;
  showCostBill?: boolean;
  containOpening?: boolean;
};

type Props = {
  type: 'client' | 'provider';
  tableRef: React.RefObject<BizTableRef<ResponseReconciliationData>>;
  tableDataRef: React.MutableRefObject<ResponseReconciliationData[]>;
  searchData?: RequestBasicReconciliationQueryData;
  existInitialOrder: boolean;
};

/** 客户/供应商对账-创建对账单 */
export const CreateReconciliationBillDropdown = (props: Props) => {
  const { tableRef, tableDataRef, searchData, type, existInitialOrder } = props;
  const [form] = Form.useForm<FormValues>();
  const { handleCreatePolling } = useAsyncPolling();
  const { openTab } = useOpenTab();

  const [visible, setVisible] = useState(false);
  const [repeatNoList, setRepeatNoList] = useState<string[]>([]);
  const [createType, setCreateType] = useState<CreateType>();

  const isClient = useMemo(() => type === 'client', [type]);

  const createAuthId = useMemo(() => {
    return isClient
      ? authIdsMap.clientReconciliation.create
      : authIdsMap.providerReconciliation.create;
  }, [isClient]);

  const { mutate: checkRepeatDateRange } = useMutation(
    financeStatementQueryOverlap,
  );
  const { mutate: customerCreate } = useMutation(
    financeStatementCustomerCreate,
  );
  const { mutate: supplierCreate } = useMutation(
    financeStatementSupplierCreate,
  );

  const handleCancel = useCallback(() => {
    setVisible(false);
    setRepeatNoList([]);
    setCreateType(undefined);
    form.resetFields();
  }, [form]);

  // 同步创建对账单
  const handleSyncCreateBill = useCallback(
    (options: { route: string; statementId: string }) => {
      const { route, statementId } = options;
      openTab(route, {
        search: { statementId, ignoreAuth: true },
      });
    },
    [openTab],
  );

  // 异步创建对账单
  const handleAsyncCreateBill = useCallback(
    (options: { route: string; taskId: string }) => {
      const taskCode = isClient
        ? TaskManagementType.创建客户对账单
        : TaskManagementType.创建供应商对账单;
      void handleCreatePolling({
        taskCode,
        isOpenStart: true,
        taskId: options.taskId,
      });
    },
    [handleCreatePolling, isClient],
  );

  /** 创建对账单 */
  const handleCreateBill = useCallback(
    async (params: FinanceStatementTenantCreateParams) => {
      const request = isClient ? customerCreate : supplierCreate;
      handleCancel();
      const res = await request(params);
      if (res.success && res.data) {
        const { statementId, taskId } = res.data;
        const route =
          type === 'client'
            ? routerMap.clientStatementDetail.route
            : routerMap.supplierStatementDetail.route;
        if (taskId) {
          msgInfo('数据量过大，改为异步生成账单，请关注系统右下角提示');
          handleAsyncCreateBill({ route, taskId });
        } else if (statementId) {
          msgInfo('创建成功');
          handleSyncCreateBill({ route, statementId });
        }
      }
    },
    [
      customerCreate,
      handleCancel,
      isClient,
      supplierCreate,
      type,
      handleAsyncCreateBill,
      handleSyncCreateBill,
    ],
  );

  const handleFinish = useCallback(
    (values: FormValues) => {
      if (!createType) {
        return;
      }

      const { showCostBill, showSaleReturnBill, containOpening } = values;
      const selectedRowKeys =
        tableRef?.current?.getSelectedRows().selectedRowKeys || [];
      const params = {
        createType,
        query: {
          ...searchData,
          showCostBill,
          showSaleReturnBill,
          containOpening,
        },
        financeContrastBillIds:
          createType === CreateType['按查询条件创建'] ? [] : selectedRowKeys,
      };

      void handleCreateBill(params);
    },
    [createType, searchData, tableRef, handleCreateBill],
  );

  /** 对账时间范围与历史对账单重叠 */
  const handleCheckBeforeCreate = useCallback(
    async (type: CreateType) => {
      const { customerIds = [], startTime, endTime } = searchData || {};
      if (!customerIds.length || !startTime || !endTime) {
        return;
      }

      const res = await checkRepeatDateRange({
        customerId: customerIds[0],
        startTime,
        endTime,
      });
      const { success, data = [] } = res;
      if (success) {
        setVisible(true);
        setCreateType(type);
        setRepeatNoList(data);
        form.setFieldsValue({
          timeRange: `${formatDateAndTime(startTime, 'YMD')} ~ ${formatDateAndTime(endTime, 'YMD')}`,
        });
      }
    },
    [checkRepeatDateRange, searchData, form],
  );

  /** 点击创建对账单 */
  const handleClick = useCallback(
    (key: string) => {
      if (key === 'createByQueryData') {
        // 点击按当前查询结果创建
        if (!tableDataRef.current.length) {
          msgInfo('请先查询数据后再分享');
          return;
        }

        void handleCheckBeforeCreate(CreateType['按查询条件创建']);
      } else {
        // 点击按勾选结果创建
        const selectedRows =
          tableRef?.current?.getSelectedRows().selectedRows || [];
        if (!selectedRows.length) {
          msgInfo('请先勾选数据');
          return;
        }

        /** 勾选数据均不可创建对账单 */
        const allNonCreatable = selectedRows.every(
          (r) => !!r.settlementStatus || !!r.statementStatus,
        );
        if (allNonCreatable) {
          msgError('无对账状态=未完成且未生成过对账单的单据，请重新选择');
          return;
        }

        void handleCheckBeforeCreate(CreateType['按勾选条件创建']);
      }
    },
    [tableDataRef, tableRef, handleCheckBeforeCreate],
  );

  return (
    <>
      <DropdownButton
        buttonText="创建对账单"
        buttonProps={{
          type: 'primary',
        }}
        menu={{
          onClick: ({ key }) => handleClick(key),
          items: [
            {
              authId: createAuthId,
              key: 'createByQueryData',
              label: (
                <SysTooltip title="创建对账单时，系统会自动过滤已生成过对账单或对账状态=已完成的单据，仅支持对账状态=未完成且是否生成对账单=未生成的单据创建对账单">
                  按当前查询结果创建
                </SysTooltip>
              ),
            },
            {
              authId: createAuthId,
              key: 'createBySelectData',
              label: (
                <SysTooltip title="创建对账单时，系统会自动过滤已生成过对账单或对账状态=已完成的单据，仅支持对账状态=未完成且是否生成对账单=未生成的单据创建对账单">
                  按勾选结果创建
                </SysTooltip>
              ),
            },
          ],
        }}
      />
      <Modal
        type="edit"
        title="创建对账单"
        open={visible}
        onCancel={handleCancel}
        onOk={() => {
          form.submit();
        }}
      >
        <Condition visible={!!repeatNoList.length}>
          <Alert
            type="error"
            className="mb-base"
            message={`当前对账单的对账时间范围跟历史对账单${repeatNoList.join('，')}重叠，请确认是否继续创建`}
          />
        </Condition>
        <Form enableUnsavedWarning={false} form={form} onFinish={handleFinish}>
          <Form.Item
            label="对账时间范围："
            name="timeRange"
            style={{ marginBottom: 16 }}
          >
            <Input
              disabled
              variant="borderless"
              style={{ color: 'rgb(31, 31, 31)' }}
            />
          </Form.Item>
          <div className="mb-base">创建设置：</div>
          <Form.Item
            valuePropName="checked"
            name="showSaleReturnBill"
            style={{ marginBottom: 4 }}
            normalize={(value: boolean) => Number(!!value)}
          >
            <Checkbox>
              <SysTooltip title="勾选后会自动带出当前对账时间内单据关联的所有退货单进入对账单内">
                创建对账单时自动带出关联的退货单
              </SysTooltip>
            </Checkbox>
          </Form.Item>
          <Form.Item
            valuePropName="checked"
            name="showCostBill"
            style={{ marginBottom: 4 }}
            normalize={(value: boolean) => Number(!!value)}
          >
            <Checkbox>
              <SysTooltip
                title={`勾选后会自动带出当前${isClient ? '对账单内仅退款售后单关联的所有费用单及退货售后单关联的所有其他收入单' : '对账时间内针对仅退款售后单上游供应商赔付给我生成的其他收入单'}进入对账单内`}
              >
                {`创建对账单时自动带出关联的${isClient ? '费用单及其他收入单' : '其他收入单'}`}
              </SysTooltip>
            </Checkbox>
          </Form.Item>
          <Condition visible={existInitialOrder}>
            <Form.Item
              valuePropName="checked"
              name="containOpening"
              style={{ marginBottom: 4 }}
              normalize={(value: boolean) => Number(!!value)}
            >
              <Checkbox>创建对账单时自动带出该客户的期初应收单</Checkbox>
            </Form.Item>
          </Condition>
        </Form>
      </Modal>
    </>
  );
};
