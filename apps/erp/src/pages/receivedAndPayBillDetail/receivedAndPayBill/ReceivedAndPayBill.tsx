import {
  MerchantSelectWithSynergy,
  ReceiptWatermark,
  StaffSelect,
  type MerchantSelectWithSynergyRef,
} from '@/components/biz';
import {
  Cascader,
  Col,
  Condition,
  DatePicker,
  Flex,
  Form,
  Input,
  InputNumber,
  Row,
  SysTooltip,
  Typography,
} from '@slt/base-ui';
import { toNumber, type CommonRecord } from '@slt/base-utils';
import { useDepartments } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicSupplierMerchantSelectInput,
  distributorMerchantSelectInputMore,
  financeReceiveAndPaymentBillGetAdvanceAmount,
  financeReceiveAndPaymentBillGetArrearsAmount,
  iacUserSelectInputMore,
} from '@slt/services';
import {
  BillTypeEnum,
  FinanceBillStatusType,
  MerchantSourceTypeEnum,
  MerchantType,
  maxInputPrice,
} from '@slt/utils';
import dayjs from 'dayjs';
import { add } from 'lodash-es';
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type MutableRefObject,
  type RefObject,
} from 'react';
import { gutter } from '../constants/gutter';
import type { BillActionType } from '@/hooks/bizHooks/useBillOperate';
import type { FinanceAdvanceFinanceBillFrom } from '../types';

type Props = {
  type: BillActionType;
  isPay?: boolean;
  initialBillStatus: FinanceBillStatusType;
  billNoRepeatRef: MutableRefObject<string | null>;
  /** 协同单据审核不通过原因 */
  rejectReason?: string;
  /** 是否协同单据待审核 */
  isSynergyWaitAudit: boolean;
  /** 是否协同单据审核拒绝 */
  isSynergyAuditReject: boolean;
  /** 选择客户/供应商下拉组件ref */
  merchantSelectRef?: RefObject<MerchantSelectWithSynergyRef>;
  /** 审核当前协同单据的账号的角色 */
  roleTextDuringAudit?: string;

  initialPrePayment?: number;
  onInitialPrePayment?: (value?: CommonRecord) => void;
};

export const ReceivedAndPayBill = (props: Props) => {
  const {
    type,
    billNoRepeatRef,
    initialBillStatus,
    isPay,
    merchantSelectRef,
    isSynergyAuditReject,
    isSynergyWaitAudit,
    initialPrePayment,
    onInitialPrePayment,
  } = props;

  const billText = useMemo(() => (isPay ? '付' : '收'), [isPay]);
  const isViewMode = useMemo(() => type === 'view', [type]);
  const preTip = '历史欠款指截止到当前时间前该客户的欠款金额';

  /** 详情页或按单结算页，基础信息不可编辑 */
  const basicDisabled = useMemo(
    () => type === 'view' || type === 'settle',
    [type],
  );

  /**
   * 禁用客户/供应商下拉选择
   * 1. 详情页
   * 2. 按单结算
   * 3. 协同单据待审核/审核拒绝
   */
  const disabledMerchant = useMemo(
    () => basicDisabled || isSynergyWaitAudit || isSynergyAuditReject,
    [basicDisabled, isSynergyWaitAudit, isSynergyAuditReject],
  );
  /** 禁用使用预收/预付
   * 1. 详情页
   * 2. 按单结算
   * 3. 协同单据待审核
   */
  const disabledPrePayment = useMemo(
    () => basicDisabled || isSynergyWaitAudit,
    [isSynergyWaitAudit, basicDisabled],
  );

  const [customerAccountAdvanceAmount, setCustomerAccountAdvanceAmount] =
    useState<number | undefined>(undefined);

  const [previousBalanceAmount, setPreviousBalanceAmount] = useState<
    number | undefined
  >(undefined);

  const form = Form.useFormInstance<FinanceAdvanceFinanceBillFrom>();

  const { departmentOptions } = useDepartments();

  const customer = Form.useWatch('customer', form);

  const prePayment = Form.useWatch('prePayment', form);

  const detailList = Form.useWatch('detailList', form);

  const discount = Form.useWatch('discount', form);

  const { mutate: queryCustomerAccountAdvanceAmount } = useMutation(
    financeReceiveAndPaymentBillGetAdvanceAmount,
  );

  const { mutate: queryCustomerAccountArrearsAmount } = useMutation(
    financeReceiveAndPaymentBillGetArrearsAmount,
  );

  const fetchCustomerAccountAdvanceAmount = useCallback(async () => {
    if (customer?.value) {
      const response = await queryCustomerAccountAdvanceAmount(customer.value);
      setCustomerAccountAdvanceAmount(toNumber(response.data ?? 0));
    } else {
      setCustomerAccountAdvanceAmount(undefined);
    }
  }, [customer, queryCustomerAccountAdvanceAmount]);

  const unpaidAmount = useMemo(() => {
    if (customerAccountAdvanceAmount === undefined) {
      return undefined;
    } else {
      if (initialBillStatus === FinanceBillStatusType['已确认']) {
        return parseFloat(
          (
            customerAccountAdvanceAmount -
            (prePayment ?? 0) +
            (toNumber(initialPrePayment) ?? 0)
          ).toFixed(2),
        );
      } else {
        return parseFloat(
          (customerAccountAdvanceAmount - (prePayment ?? 0)).toFixed(2),
        );
      }
    }
  }, [
    customerAccountAdvanceAmount,
    initialBillStatus,
    initialPrePayment,
    prePayment,
  ]);

  const orderCanRechargedAmount = useMemo(() => {
    return parseFloat(
      (
        (detailList?.reduce((sum: number, row: CommonRecord) => {
          return sum + (toNumber(row.amount) ?? 0);
        }, 0) ?? 0) +
        (toNumber(prePayment) ?? 0) +
        (toNumber(discount) ?? 0)
      ).toFixed(2),
    );
  }, [detailList, discount, prePayment]);

  const fetchCustomerAccountArrearsAmount = useCallback(async () => {
    if (customer?.value) {
      const response = await queryCustomerAccountArrearsAmount(customer.value);
      if (initialBillStatus === FinanceBillStatusType['已确认']) {
        setPreviousBalanceAmount(
          add(toNumber(response.data) ?? 0, orderCanRechargedAmount),
        );
      } else {
        setPreviousBalanceAmount(toNumber(response.data ?? 0));
      }
    }
  }, [
    customer,
    initialBillStatus,
    orderCanRechargedAmount,
    queryCustomerAccountArrearsAmount,
  ]);

  useEffect(() => {
    fetchCustomerAccountAdvanceAmount();
    fetchCustomerAccountArrearsAmount();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customer]);

  const onCustomerChange = useCallback(
    (value?: CommonRecord) => {
      form.setFieldValue('businessBillList', []);
      form.setFieldValue('prePayment', undefined);
      form.setFieldValue('businessDetailStatementId', undefined);
      onInitialPrePayment?.(value);
    },
    [form, onInitialPrePayment],
  );

  const remainingReceivable = useMemo(() => {
    return parseFloat(
      (
        (toNumber(previousBalanceAmount) ?? 0) -
        (toNumber(orderCanRechargedAmount) ?? 0)
      ).toFixed(2),
    );
  }, [previousBalanceAmount, orderCanRechargedAmount]);

  const onBillNoChange = useCallback(() => {
    billNoRepeatRef.current = null;
  }, [billNoRepeatRef]);

  const customerParams = useMemo(() => {
    return {
      enable: true,
      supplierType: isPay ? 2 : undefined,
      // TODO: caomu - 补丁需求-平台账单对账及核销的改动1.9不上
      // excludeSourceList: isPay ? undefined : [MerchantSourceTypeEnum.店铺创建], // 客户不展示店铺类型的数据
    };
  }, [isPay]);

  const salesManParams = useMemo(() => {
    return {
      enable: true,
    };
  }, []);

  const customerText = useMemo(() => (isPay ? '供应商' : '客户'), [isPay]);

  const merchantSelectProps = useMemo(() => {
    if (isPay) {
      return {
        billType: BillTypeEnum['付款单'],
        merchantType: MerchantType.SUPPLIER,
        fieldNames: undefined,
        request: basicSupplierMerchantSelectInput,
      };
    } else {
      return {
        billType: BillTypeEnum['收款单'],
        merchantType: MerchantType.DISTRIBUTOR,
        fieldNames: { label: 'label', value: 'value' },
        request: distributorMerchantSelectInputMore,
      };
    }
  }, [isPay]);

  return (
    <>
      <ReceiptWatermark
        showWatermark={!!(isViewMode && initialBillStatus)}
        sceneType="finance"
        billStatus={initialBillStatus}
      />
      <Form.Item name="billType" noStyle />
      <Row gutter={gutter}>
        <Col span={6}>
          <Form.Item
            label="单据编号"
            name="billNo"
            rules={[
              {
                required: true,
                message: '请输入单据编号',
              },
              () => ({
                validator(_, value) {
                  if (!value || !billNoRepeatRef.current) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error(billNoRepeatRef.current));
                },
              }),
            ]}
          >
            <Input
              disabled={basicDisabled}
              onChange={onBillNoChange}
              placeholder="请输入单据编号"
            />
          </Form.Item>
        </Col>
        <Col span={6}>
          <Form.Item
            label="单据日期"
            name="billDateTime"
            initialValue={dayjs()}
            rules={[
              {
                required: true,
                message: '请选择单据时间',
              },
            ]}
          >
            <DatePicker
              disabled={basicDisabled}
              minDate={dayjs('1990')}
              showTime
              className="w-full"
            />
          </Form.Item>
        </Col>
        <Col span={6}>
          <Form.Item
            label={customerText}
            name="customer"
            rules={[{ required: true, message: `请选择${customerText}` }]}
          >
            <MerchantSelectWithSynergy
              ref={merchantSelectRef}
              disabled={disabledMerchant}
              params={customerParams}
              onChange={onCustomerChange}
              {...merchantSelectProps}
            />
          </Form.Item>
        </Col>
        <Col span={6}>
          <Form.Item label="业务员" name="salesMan">
            <StaffSelect
              labelInValue
              params={salesManParams}
              placeholder="请选择业务员"
              disabled={basicDisabled}
              fieldNames={{
                label: 'label',
                value: 'value',
              }}
              request={iacUserSelectInputMore}
            />
          </Form.Item>
        </Col>
        <Col span={6}>
          <Form.Item label="部门" name="departmentId">
            <Cascader
              placeholder="请选择部门"
              disabled={basicDisabled}
              allowClear
              fieldNames={{
                label: 'title',
                value: 'key',
              }}
              changeOnSelect
              options={departmentOptions}
            />
          </Form.Item>
        </Col>
        <Col span={6}>
          <Form.Item
            label="单据备注"
            name="remark"
            rules={[{ max: 200, message: '单据备注最多200个字符' }]}
          >
            <Input
              placeholder="请输入单据备注"
              disabled={basicDisabled}
              maxLength={200}
            />
          </Form.Item>
        </Col>
        <Col span={6}>
          <Form.Item label={isPay ? '使用预付' : '使用预收款'}>
            <Flex gap="small" align="center">
              <Form.Item noStyle name="prePayment">
                <InputNumber
                  placeholder="请输入"
                  precision={2}
                  max={maxInputPrice}
                  disabled={disabledPrePayment}
                />
              </Form.Item>
              <Condition
                visible={unpaidAmount !== undefined ? !basicDisabled : false}
              >
                <Flex className="flex-shrink-0">
                  <Typography.Text ellipsis title={unpaidAmount?.toString()}>
                    {isPay ? '（预付余额：' : '（余额：'}
                    {unpaidAmount}）
                  </Typography.Text>
                </Flex>
              </Condition>
            </Flex>
          </Form.Item>
        </Col>
        <Col span={6}>
          <Form.Item label="优惠金额" name="discount">
            <InputNumber
              disabled={basicDisabled}
              placeholder="请输入"
              max={maxInputPrice}
              precision={2}
              min={0}
            />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Flex justify="end" className="h-full w-full pt-[4px]">
            <Flex gap={16}>
              <Flex>
                <Typography.Text className="text-lg font-[500]">
                  本次{billText}款金额
                  <SysTooltip
                    className="text-base"
                    title={`本次${billText}款金额=${billText}款明细金额合计+使用预${billText}款+优惠金额`}
                  />
                  ：
                </Typography.Text>
                <Typography.Text className="text-lg font-[500] text-red">
                  {orderCanRechargedAmount}
                </Typography.Text>
              </Flex>
              <Condition visible={!basicDisabled}>
                <Flex>
                  <Typography.Text className="text-lg font-[500]">
                    历史欠款
                    <SysTooltip className="text-base" title={preTip} />：
                  </Typography.Text>
                  <Typography.Text className="text-lg font-[500] text-blue">
                    {toNumber(previousBalanceAmount ?? 0) ?? 0}
                  </Typography.Text>
                </Flex>
                <Flex>
                  <Typography.Text className="text-lg font-[500]">
                    剩余欠款
                    <SysTooltip
                      className="text-base"
                      title={`剩余欠款=本次${billText}款金额-历史欠款`}
                    />
                    ：
                  </Typography.Text>
                  <Typography.Text className="text-lg font-[500] text-blue">
                    {remainingReceivable}
                  </Typography.Text>
                </Flex>
              </Condition>
            </Flex>
          </Flex>
        </Col>
      </Row>
    </>
  );
};
