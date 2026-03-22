import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  Button,
  ConfigForm,
  Flex,
  Form,
  Modal,
  Partition,
  Typography,
  msgSuccess,
  msgWarn,
  type FormInstance,
  type FormItemConfigDTO,
  type ModalRef,
} from '@slt/base-ui';
import { formatDateAndTime, type CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  financeSettleAccountGetAccountSettleType,
  financeSettleAccountSelectInput,
  financeSettleTypeConfigSelectInput,
  omsSaleOrderSettleLogisticsCheckSettleConfirm,
  omsSaleOrderSettleLogisticsCheckSettleSum,
  type SaleOrderLogisticsSettleConfirmParams,
  type SaleOrderSettleLogisticsCheckPageParams,
} from '@slt/services';
import { createStyles } from 'antd-style';
import dayjs from 'dayjs';
import { useCallback, useMemo, useRef, useState, type RefObject } from 'react';
import type { LogisticsReconciliationSearchTimeType } from '../../data';
import { formatSearchTimeParams } from '../../columns';

type FormValues = {
  /** 备注 */
  settleRemark?: string;
  /** 单据日期 */
  billDate?: dayjs.Dayjs;
  /** 结算方式 */
  settlementType?: string;
  /** 付款账户 */
  settleAccountId: string;
  /** 付款金额 */
  paymentAmount?: string;
  /** 结算单位 */
  logisticsName?: string;
};

type Props = {
  queryForm: FormInstance<CommonRecord>;
  tableRef: RefObject<BizTableRef<CommonRecord>>;
  timeFormItemName: LogisticsReconciliationSearchTimeType;
  onReload: () => void;
};

/**
 * @name 财务-对账-物流对账-结算
 */
export const LogisticsSettlementModal = (props: Props) => {
  const { queryForm, tableRef, timeFormItemName, onReload } = props;

  const modalRef = useRef<ModalRef>(null);
  const [form] = Form.useForm<FormValues>();
  const { openTab } = useOpenTab();
  const { styles } = useStyles();

  const [settleData, setSettleData] = useState({
    totalNum: 0,
    totalAmount: '0.00',
  });

  const { mutate: querySettleDataAsync } = useMutation(
    omsSaleOrderSettleLogisticsCheckSettleSum,
  );
  const { mutate: settleAsync, isMutating } = useMutation(
    omsSaleOrderSettleLogisticsCheckSettleConfirm,
  );
  const { mutate: getSettleTypeAsync } = useMutation(
    financeSettleAccountGetAccountSettleType,
  );

  // 查询结算数据
  const handleQuerySettleData = useCallback(
    async (params: SaleOrderSettleLogisticsCheckPageParams) => {
      const res = await querySettleDataAsync(params);
      if (res.success && res.data) {
        const { totalNum, totalAmount, logisticsName } = res.data;
        if (totalNum) {
          setSettleData({ totalNum, totalAmount });
          form.setFieldsValue({
            paymentAmount: totalAmount,
            logisticsName,
            billDate: dayjs(),
          });
          return true;
        } else {
          msgWarn('根据条件未查询到未结算的单号，请重新设置查询条件');
          return false;
        }
      } else {
        return false;
      }
    },
    [form, querySettleDataAsync],
  );

  const handleBeforeTrigger = useCallback(() => {
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows || [];
    if (selectedRows.length) {
      // 判断勾选的数据是否为同一物流公司
      const firstItemLogistics = selectedRows[0].logisticsId;
      const allSameLogistics = selectedRows.every(
        (r) => r.logisticsId === firstItemLogistics,
      );
      if (allSameLogistics) {
        const saleOrderIdList: string[] = selectedRows.map((r) => r.id);
        return handleQuerySettleData({ saleOrderIdList });
      } else {
        msgWarn('只能勾选同一个物流公司的物流单号进行结算');
        return false;
      }
    } else {
      // 不勾选数据点击结算，查询项必须选择一个物流公司
      const { logisticsIdList: list = [] } = queryForm.getFieldsValue();
      if (list.length === 1) {
        const queryParams = queryForm.getFieldsValue();
        const params = formatSearchTimeParams(timeFormItemName, queryParams);

        return handleQuerySettleData(params);
      } else {
        msgWarn(`${list.length ? '只能勾选' : '至少选择'}一个物流公司进行结算`);
        return false;
      }
    }
  }, [tableRef, queryForm, timeFormItemName, handleQuerySettleData]);

  const handleOk = useCallback(() => {
    form.submit();
  }, [form]);

  const toExpenseSheetDetail = useCallback(
    (id: string) => {
      openTab(routerMap.expenseSheetView.route, {
        search: { id },
      });
    },
    [openTab],
  );

  const handleCancel = useCallback(() => {
    form.resetFields();
  }, [form]);

  const handleFinish = useCallback(
    async (values: FormValues) => {
      const saleOrderIdList =
        tableRef.current?.getSelectedRows().selectedRowKeys || [];
      const queryParams = saleOrderIdList.length
        ? {}
        : queryForm.getFieldsValue();

      const params: SaleOrderLogisticsSettleConfirmParams = {
        ...queryParams,
        saleOrderIdList,
        settleAccountId: values.settleAccountId,
        settlementType: values.settlementType,
        settleRemark: values.settleRemark,
      };
      if (values.billDate) {
        params.billDate = formatDateAndTime(values.billDate);
      }

      const { success, data } = await settleAsync(params);
      if (success && data) {
        modalRef.current?.onClose();
        handleCancel();
        onReload();
        msgSuccess(
          <Flex align="center" gap={16}>
            <Typography.Text>结算成功，已生成费用单</Typography.Text>
            <Typography.Link onClick={() => toExpenseSheetDetail(data)}>
              去查看
            </Typography.Link>
          </Flex>,
        );
      }
    },
    [
      tableRef,
      queryForm,
      handleCancel,
      onReload,
      settleAsync,
      toExpenseSheetDetail,
    ],
  );

  const handleValuesChange = useCallback(
    async (values: FormValues) => {
      if ('settleAccountId' in values) {
        // 选择付款账户，带出结算方式
        if (values?.settleAccountId) {
          const res = await getSettleTypeAsync(values.settleAccountId);
          if (res.success && res.data) {
            const { settleTypeConfigId } = res.data;
            if (settleTypeConfigId) {
              form.setFieldsValue({
                settlementType: settleTypeConfigId + '',
              });
            }
          }
        }
      }
    },
    [form, getSettleTypeAsync],
  );

  const configs = useMemo(
    (): FormItemConfigDTO[] => [
      {
        type: 'input',
        formItemProps: {
          label: '结算单位',
          name: 'logisticsName',
        },
        fieldProps: {
          placeholder: '',
          disabled: true,
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '结算费用项',
          name: 'settlementMode',
          initialValue: '运费',
        },
        fieldProps: {
          placeholder: '',
          disabled: true,
        },
      },
      {
        type: 'bankAccountSelect',
        formItemProps: {
          label: '付款账户',
          name: 'settleAccountId',
          rules: [{ required: true, message: '请选择付款账户' }],
        },
        fieldProps: {
          placeholder: '请选择',
          request: financeSettleAccountSelectInput,
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '付款金额',
          name: 'paymentAmount',
        },
        fieldProps: {
          placeholder: '',
          disabled: true,
        },
      },
      {
        type: 'settlementMethodSelect',
        formItemProps: {
          label: '结算方式',
          name: 'settlementType',
        },
        fieldProps: {
          placeholder: '请选择',
          request: financeSettleTypeConfigSelectInput,
        },
      },
      {
        type: 'datePicker',
        formItemProps: {
          label: '单据日期',
          name: 'billDate',
        },
        fieldProps: {
          placeholder: '请选择',
          showTime: true,
          allowClear: true,
          needMinDate: true,
        },
      },
      {
        colProps: { span: 24 },
        type: 'input',
        formItemProps: {
          label: '单据备注',
          name: 'settleRemark',
          labelCol: { span: 2 },
        },
        fieldProps: {
          placeholder: '请输入',
          maxLength: 200,
        },
      },
    ],
    [],
  );

  return (
    <Modal
      ref={modalRef}
      type="edit"
      title="物流结算"
      size="l"
      confirmLoading={isMutating}
      onBeforeTrigger={handleBeforeTrigger}
      onOk={handleOk}
      onCancel={handleCancel}
      trigger={
        <Button type="primary" authId="2136">
          结算
        </Button>
      }
    >
      <Form
        enableUnsavedWarning={false}
        form={form}
        className={styles.logistics_settlement_form}
        labelCol={{ span: 5 }}
        onFinish={handleFinish}
        onValuesChange={handleValuesChange}
      >
        <Partition title="结算信息">
          <Flex gap={24}>
            <Typography.Text>
              结算总条数：
              <span className="text-lg font-strong">{settleData.totalNum}</span>
            </Typography.Text>
            <Typography.Text>
              结算运费：
              <span className="text-lg font-strong">
                {settleData.totalAmount}
              </span>
            </Typography.Text>
          </Flex>
        </Partition>
        <Partition title="结算信息">
          <span className="mb-base inline-block text-text-tertiary">
            结算后会自动生成一张已确认状态的费用单
          </span>
          <ConfigForm proportion={2} list={configs} />
        </Partition>
      </Form>
    </Modal>
  );
};

const useStyles = createStyles(({ token, prefixCls, css }) => {
  return {
    logistics_settlement_form: css`
      .${prefixCls}-form-item {
        margin-bottom: ${token.margin}px;
      }
    `,
  };
});
