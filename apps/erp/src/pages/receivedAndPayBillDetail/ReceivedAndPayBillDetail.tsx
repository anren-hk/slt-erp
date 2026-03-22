import {
  BillSynergyTipsModal,
  SaveFailedReasonModal,
  type BillSynergyTipsModalRef,
  type MerchantSelectWithSynergyRef,
} from '@/components/biz';
import type { SaveFailedReasonModalRef } from '@/components/biz/receipt/saveFailedReasonModal/types';
import {
  useBillOperate,
  type BillActionType,
} from '@/hooks/bizHooks/useBillOperate';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  useActions,
  useTabSearch,
  useTabSearchParams,
  useUserInfo,
} from '@/store/system';
import {
  Alert,
  AttachmentUpload,
  Button,
  CloseCircleFilled,
  Condition,
  ConfigForm,
  Flex,
  Form,
  msgError,
  msgInfo,
  msgSuccess,
  QuestionCircleOutlined,
  Radio,
  Space,
  Tooltip,
  Typography,
  type EditableTableRef,
} from '@slt/base-ui';
import {
  defaultDateFormat,
  toNumber,
  type CommonRecord,
} from '@slt/base-utils';
import { net, type YTRequest } from '@slt/net';
import {
  basicBillNoGeneratorGen,
  financeReceiveAndPaymentBillBillNoRepeated,
  financeReceiveAndPaymentBillCheckCreateOrUpdateOrder,
  financeReceiveAndPaymentBillCheckReview,
  financeReceiveAndPaymentBillCheckUpdateOrDelete,
  financeReceiveAndPaymentBillCreateOrderV2,
  financeReceiveAndPaymentBillQuerySynergyDiff,
  financeReceiveAndPaymentBillUpdateOrderV2,
  type CheckResultParams,
  type FinanceBillReviewParams,
} from '@slt/services';
import {
  BillBusinessType,
  BillSourceType,
  FinanceBillStatusType,
  MerchantType,
  ReceiveAndPaymentBillCheckType,
  TaskManagementType,
  type CommonSelectEnum,
} from '@slt/utils';
import { useMount } from 'ahooks';
import { createStyles } from 'antd-style';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DetailListEditableTable } from './components/detailListEditableTable/DetailListEditableTable';
import { SettlementDetailsEditableTable } from './components/settlementDetailsEditableTable/SettlementDetailsEditableTable';
import { useEditData } from './hooks/useEditData';
import { ReceivedAndPayBill } from './receivedAndPayBill/ReceivedAndPayBill';
import { useMutation } from '@slt/net-query';
import { v4 as uuidv4 } from 'uuid';
import { useEditableTableValidatorRules } from '@slt/biz-ui';
import {
  useQueryDepartmentBySalesManId,
  useTopScrollMessage,
} from '@/hooks/bizHooks';
import { UploadStatus, type UploadFile } from '@slt/upload-core';
import { getFileTypeNumber } from '@/utils/fileTypeAbout';
import { useUpdateDetailAttachment } from '@/hooks/bizHooks/useUpdateDetailAttachment';
import {
  SettlementDetailTypeEnum,
  SettlementTypeByClientEnum,
  type FinanceAdvanceFinanceBillFrom,
} from './types';
import { getSettlementDetailConfig } from './formConfig';
import { useAsyncPolling } from '@/hooks/useCreatePolling';
import { FormLayout } from '@/layout/formLayout/FormLayout';
import type { FormItemOptions } from '@/layout/formLayout/types';
import { SettlementStatusEnum } from '../billReceiptPaymentStatistics/constants';

const { Text, Link } = Typography;

type Props = {
  type: BillActionType;
  isPay?: boolean;
};

const modalTitleName = '差异单据';

export const ReceivedAndPayBillDetail = (props: Props) => {
  const { type, isPay } = props;

  const authIdObj: Record<string, string> = useMemo(() => {
    if (isPay) {
      return {
        add: '924',
        edit: '925',
        synergyAudit: '2092',
        settle: '2270',
      };
    } else {
      return {
        add: '798',
        edit: '799',
        synergyAudit: '2089',
        settle: '2269',
      };
    }
  }, [isPay]);

  const billText = isPay ? '付' : '收';

  const { openTab } = useOpenTab();
  const { showName = '' } = useUserInfo() || {};
  const searchParams = useTabSearchParams();
  const id = searchParams.get('id') as string;

  const { tabSearch } = useTabSearch();
  // const { styles } = useStyles();
  const { closeAndRefreshPrevTab, closeActiveTab } = useActions();
  const { refreshScrollMessage } = useTopScrollMessage();
  const { handleUpdateAttachment } = useUpdateDetailAttachment({ id });
  const { handleCreatePolling } = useAsyncPolling();

  const [form] = Form.useForm<FinanceAdvanceFinanceBillFrom>();

  const saveFailedReasonModalRef = useRef<SaveFailedReasonModalRef>(null);
  const billNoRepeatRef = useRef<string | null>(null);
  /** 协同单据提示弹窗 */
  const synergyBillModalRef = useRef<BillSynergyTipsModalRef>(null);
  /** 商户下拉 */
  const merchantSelectRef = useRef<MerchantSelectWithSynergyRef>(null);
  /** 收付款明细列表ref */
  const editableTableRef = useRef<EditableTableRef>(null);
  /** 结算明细列表ref */
  const settleEditableTableRef = useRef<EditableTableRef>(null);

  const [initialPrePayment, setInitialPrePayment] = useState<
    number | undefined
  >(undefined);
  const [businessTypes, setBusinessTypes] = useState<
    CommonSelectEnum<BillBusinessType>[]
  >([]);

  const [saveLoading, setSaveLoading] = useState(false);
  const [financeBillStatus, setFinanceBillStatus] =
    useState<FinanceBillStatusType>();

  const { mutate: billCheckReview } = useMutation(
    financeReceiveAndPaymentBillCheckReview,
  );
  const { mutate: billQuerySynergyDiff } = useMutation(
    financeReceiveAndPaymentBillQuerySynergyDiff,
  );

  /**业务员改变后查询对应部门信息 */
  const { onSalesManChange } = useQueryDepartmentBySalesManId({
    form,
    salesmanField: 'salesMan',
  });

  const {
    loading: formLoading,
    initialData,
    synergyInfo,
    onEchoBill,
  } = useEditData({ id, form, isPay, setBusinessTypes });

  const prePayment = Form.useWatch<number>('prePayment', form);
  const detailList = Form.useWatch<CommonRecord[]>('detailList', form);
  const customer = Form.useWatch('customer', form);
  const businessDetailSource = Form.useWatch('businessDetailSource', form);
  const businessDetailSettlementType = Form.useWatch(
    'businessDetailSettlementType',
    form,
  );
  const businessDetailStatementId = Form.useWatch(
    'businessDetailStatementId',
    form,
  );

  const { rules } = useEditableTableValidatorRules({
    isValidate: !prePayment || !!detailList?.length,
    emptyMsg: `请添加${billText}款明细`,
    editableTableRef,
  });

  const { rules: settleRules } = useEditableTableValidatorRules({
    emptyMsg: '请添加结算明细',
    editableTableRef: settleEditableTableRef,
  });

  const onInitialPrePayment = useCallback(
    (value?: CommonRecord) => {
      if (
        initialData?.customer?.value &&
        value?.value === initialData?.customer?.value
      ) {
        setInitialPrePayment(initialData?.prePayment);
      } else {
        setInitialPrePayment(undefined);
      }
    },
    [initialData],
  );

  useEffect(() => {
    if (initialData?.prePayment) {
      setInitialPrePayment(toNumber(initialData?.prePayment));
    }
  }, [initialData?.prePayment]);

  const initialValues = useMemo(() => {
    if (tabSearch?.customer) {
      const values = {
        ...initialData,
        customer: tabSearch.customer as CommonSelectEnum<string>,
      } as FinanceAdvanceFinanceBillFrom;
      if (tabSearch.arrearsAmount) {
        values.detailList = [
          {
            tempId: uuidv4(),
            amount: tabSearch.arrearsAmount as number,
          },
        ];
      }

      form.setFieldsValue(values);
      return values;
    }
    return initialData as FinanceAdvanceFinanceBillFrom;
  }, [initialData, tabSearch?.customer, tabSearch?.arrearsAmount, form]);

  /** 异步任务taskCode */
  const asyncTaskCode = useMemo(() => {
    switch (type) {
      case 'edit':
        // 编辑收付款单
        return isPay
          ? TaskManagementType.付款单修改
          : TaskManagementType.收款单修改;
      case 'settle':
        // 按单结算收付款单
        return isPay
          ? TaskManagementType.付款单按单结算
          : TaskManagementType.收款单按单结算;
      default:
        // 新增收付款单
        return isPay
          ? TaskManagementType.付款单保存
          : TaskManagementType.收款单保存;
    }
  }, [isPay, type]);

  const { isViewPage, isAddPage, isSettlePage } = useMemo(
    () => ({
      /** view 表示详情页面 */
      isViewPage: type === 'view',
      /** add 表示新增页面 */
      isAddPage: type === 'add',
      /** settle 表示按单结算页面 */
      isSettlePage: type === 'settle',
    }),
    [type],
  );

  /** 单据状态(编辑页、详情页) */
  const initialBillStatus = useMemo(() => {
    return initialData?.billStatus as FinanceBillStatusType;
  }, [initialData]);

  /** 编辑单据checkType */
  const editCheckType = useMemo(() => {
    if (isSettlePage) {
      return ReceiveAndPaymentBillCheckType['按单结算'];
    }
    return ReceiveAndPaymentBillCheckType['编辑'];
  }, [isSettlePage]);

  const settlementDetailFormItem = useMemo(
    () => (
      <Flex>
        <Form.Item
          name="businessDetailSource"
          wrapperCol={{ span: 24 }}
          className="mb-0"
          initialValue={SettlementDetailTypeEnum.手工选择结算}
        >
          <Radio.Group
            disabled={isViewPage || !!initialData?.allowSettlementByOrder}
          >
            <Radio value={SettlementDetailTypeEnum.手工选择结算}>
              手工选择结算单据
            </Radio>
            <Radio value={SettlementDetailTypeEnum.按指定条件结算}>
              按指定条件结算
            </Radio>
          </Radio.Group>
        </Form.Item>
        <Tooltip
          title={`按条件结算时，系统会自动过滤掉条件范围内已${isPay ? '付' : '收'}款完成的单据`}
        >
          <QuestionCircleOutlined />
        </Tooltip>
      </Flex>
    ),
    [isViewPage, initialData?.allowSettlementByOrder],
  );

  const onFormValidate = useCallback(
    async (status?: FinanceBillStatusType) => {
      const { detailList, prePayment, businessDetailSource, businessBillList } =
        form.getFieldsValue();

      let detailValidateRes: boolean | undefined = true;
      let businessValidateRes: boolean | undefined = true;
      if (status !== FinanceBillStatusType['草稿']) {
        if (businessDetailSource === SettlementDetailTypeEnum.手工选择结算) {
          if (businessBillList?.length) {
            businessValidateRes =
              await settleEditableTableRef.current?.validateFields();
            !businessValidateRes && msgError('单据的本次结算金额不能为空');
          } else {
            msgError('请选择结算单据');
            businessValidateRes = false;
          }
        }

        if (!prePayment) {
          // 已确认、已提交、暂存时，没有填预收预付字段，明细列表必填
          if (detailList?.length) {
            detailValidateRes =
              await editableTableRef.current?.validateFields();
          } else {
            msgError(`${billText}款明细不能为空`);
            detailValidateRes = false;
          }
        }
      }

      return form
        .validateFields()
        .then(() => !!detailValidateRes && !!businessValidateRes)
        .catch(() => false);
    },
    [billText, form],
  );

  // 查看单据信息
  const handleToDetailInfo = useCallback(() => {
    if (
      businessDetailSettlementType === SettlementTypeByClientEnum.按条件结算
    ) {
      const formValues = form.getFieldsValue();
      const {
        businessDetailBillTime,
        businessDetailBillTypes,
        businessDetailBusinessTypes,
      } = formValues;
      const tabSearch: CommonRecord = {
        billDateRange: businessDetailBillTime,
        startTime: businessDetailBillTime?.[0].format(
          defaultDateFormat.startTime,
        ),
        endTime: businessDetailBillTime?.[1].format(defaultDateFormat.lastTime),
        billTypes: businessDetailBillTypes,
        businessTypes: businessDetailBusinessTypes,
      };

      if (initialBillStatus !== FinanceBillStatusType.已确认) {
        tabSearch.receiveStatusList = [
          SettlementStatusEnum.Unsettled,
          SettlementStatusEnum.PartialSettled,
        ];
      }

      if (!customer) {
        openTab(routerMap.billReceiptPaymentStatistics.route, {
          tabSearch,
          refresh: true,
        });
        return;
      }

      if (isPay) {
        tabSearch.supplierIdList = [customer?.value];
      } else {
        tabSearch.customerIdList = [customer?.value];
      }

      openTab(routerMap.billReceiptPaymentStatistics.route, {
        tabSearch,
        refresh: true,
      });
    } else {
      if (!businessDetailStatementId) {
        msgInfo('该客户对账单内没有对账明细，不支持查看');
        return;
      }

      // 对账单的详情页（收款单跳转客户）
      const route = isPay
        ? routerMap.supplierStatementDetail.route
        : routerMap.clientStatementDetail.route;
      openTab(route, {
        search: {
          statementId: businessDetailStatementId.value,
        },
      });
    }
  }, [
    isPay,
    businessDetailSettlementType,
    businessDetailStatementId,
    form,
    customer,
    initialBillStatus,
    openTab,
  ]);

  /** 新增单据-获取单据编号 */
  const handleGetBillNo = useCallback(async () => {
    const res = await net.fetch(
      basicBillNoGeneratorGen(
        isPay ? BillBusinessType.付款单付款 : BillBusinessType.收款单收款,
      ),
    );
    if (res.success && res.data) {
      const { billNo, billType } = res.data;
      form.setFieldsValue({
        billNo,
        billType,
      });
    }
  }, [form, isPay]);

  useMount(() => {
    if (isAddPage) {
      void handleGetBillNo();
    }
  });

  const saveRequest = useCallback(
    (
      value: CommonRecord,
    ): YTRequest<{
      billId?: string;
      billNo?: string;
      taskId?: string;
      failReason?: CheckResultParams;
    }> => {
      if (isAddPage) {
        return financeReceiveAndPaymentBillCreateOrderV2(value);
      } else {
        return financeReceiveAndPaymentBillUpdateOrderV2({ id, ...value });
      }
    },
    [id, isAddPage],
  );
  const viewRoute = useMemo(() => {
    return isPay
      ? routerMap.payBillView.route
      : routerMap.receivedBillView.route;
  }, [isPay]);

  const getValues = useCallback(
    (billStatus: FinanceBillStatusType) => {
      const values = form.getFieldsValue();
      const {
        customer,
        salesMan,
        detailList,
        departmentId,
        billDateTime,
        businessBillList,
        billAttachmentList,
        businessDetailBillTime,
        businessDetailStatementId,
        ...rest
      } = values;
      const totalAmount = detailList?.reduce(
        (sum: number, item: CommonRecord) => sum + (toNumber(item.amount) ?? 0),
        0,
      );

      const filteredDetailList = detailList?.filter(
        (item: CommonRecord) =>
          item?.accountName ||
          item?.settlementType ||
          item?.amount ||
          item?.remark,
      );

      const newBusinessBillList =
        rest.businessDetailSource === SettlementDetailTypeEnum.手工选择结算
          ? businessBillList?.map((item, index) => ({
              rowNo: index + 1,
              billId: item.billId,
              businessBillId: item.businessBillId,
              settlementAmount: item?.settlementAmount,
              billType: item.billType,
              businessType: item.businessType,
              businessBillNo: item.businessBillNo,
              businessBillTime: item?.businessBillTime,
              salesManId: item?.salesManId,
              departmentId: item?.departmentId,
              receiveAmount: item?.receiveAmount,
              arrearsAmount: item.arrearsAmount,
            }))
          : undefined;
      const newValue: CommonRecord = {
        ...rest,
        checkType: editCheckType,
        billStatus,
        businessType: isPay ? '27' : '26',
        customerId: customer?.value,
        salesManId: salesMan?.value,
        totalAmount,
        billDateTime: billDateTime
          ? billDateTime.format(defaultDateFormat.time)
          : undefined,
        detailList: filteredDetailList?.length
          ? filteredDetailList?.map((item, index: number) => ({
              ...item,
              settlementType: item?.settlementType?.value,
              rowNo: index + 1,
            }))
          : undefined,
        allocatedAmount: newBusinessBillList?.reduce(
          (sum: number, item: CommonRecord) =>
            sum +
            (toNumber((toNumber(item?.settlementAmount) ?? 0).toFixed(2)) ?? 0),
          0,
        ),
        businessBillList: newBusinessBillList?.length
          ? newBusinessBillList
          : undefined,
        departmentId: Array.isArray(departmentId)
          ? departmentId[departmentId.length - 1]
          : departmentId,
        businessDetailStatementId: businessDetailStatementId
          ? businessDetailStatementId.value
          : undefined,
      };
      if (id) {
        newValue.id = id;
      }
      // 处理附件
      if (billAttachmentList && Array.isArray(billAttachmentList)) {
        newValue.billAttachmentList = billAttachmentList
          .filter((item) => item.url)
          .map((item) => {
            const fileType = getFileTypeNumber(item as UploadFile);
            const { name, url } = item;
            return { fileName: name, fileUrl: url, fileType };
          });
      }
      if (businessDetailBillTime) {
        newValue.businessDetailBillTimeStart = businessDetailBillTime[0].format(
          defaultDateFormat.startTime,
        );
        newValue.businessDetailBillTimeEnd = businessDetailBillTime[1].format(
          defaultDateFormat.lastTime,
        );
      }

      return newValue as FinanceAdvanceFinanceBillFrom;
    },
    [editCheckType, form, id, isPay],
  );

  /**
   * 1、通过getValues获取参数
   * 2、请求保存
   */
  const saveBill = useCallback(
    async (
      newValue: FinanceAdvanceFinanceBillFrom,
      status?: FinanceBillStatusType,
    ) => {
      const billStatus = status ? status : FinanceBillStatusType['已提交'];
      const { businessBillList = [], ...restValues } = getValues(billStatus);
      const { nextBillRemark, businessDetailSource } = newValue;
      const params = {
        ...restValues,
        businessBillList,
        nextBillRemark,
        businessDetailSource,
        isSettlementByOrder: isSettlePage, // 是否为按单结算操作
      };
      if (businessDetailSource === SettlementDetailTypeEnum.按指定条件结算) {
        const response = await net.fetch(saveRequest(params));
        if (!response.success) {
          return;
        }

        if (response.data?.failReason) {
          if (saveFailedReasonModalRef?.current) {
            saveFailedReasonModalRef?.current?.showModal(
              response.data?.failReason,
            );
          }
          return;
        }

        if (response.data?.taskId) {
          void handleCreatePolling({
            taskCode: asyncTaskCode,
            isOpenStart: true,
            taskId: response.data?.taskId,
          });
          closeAndRefreshPrevTab();
          return;
        }

        if (response.data?.billId) {
          closeAndRefreshPrevTab();
          msgSuccess('保存成功');
          openTab(viewRoute, {
            search: {
              id: response.data?.billId,
              ignoreAuth: true,
            },
          });
          refreshScrollMessage({ delay: true });
          return;
        }
      }

      const { success, data: resData } = await net.fetch(saveRequest(params));
      if (success) {
        if (resData?.taskId) {
          // 收付款单保存操作走任务中心
          msgInfo('结算单据较多，正在异步保存，请稍后关注系统右下角提示');
          void handleCreatePolling({
            taskCode: asyncTaskCode,
            taskId: resData.taskId,
            isOpenStart: true,
          });
          closeAndRefreshPrevTab();
        } else {
          if (resData?.billId) {
            msgSuccess('保存成功');
            closeAndRefreshPrevTab();
            openTab(viewRoute, {
              search: { id: resData?.billId, ignoreAuth: true },
            });
            refreshScrollMessage({ delay: true });
          }
        }
      } else if (resData?.failReason) {
        // 收付款单保存失败
        if (saveFailedReasonModalRef?.current) {
          saveFailedReasonModalRef?.current?.showModal(resData?.failReason);
        }
      }
    },
    [
      getValues,
      isSettlePage,
      saveRequest,
      handleCreatePolling,
      asyncTaskCode,
      closeAndRefreshPrevTab,
      openTab,
      viewRoute,
      refreshScrollMessage,
    ],
  );

  /**
   * 是否展示协同窗口逻辑
   */
  const synergyBill = useCallback(
    async (
      newValues: FinanceAdvanceFinanceBillFrom,
      billStatus?: FinanceBillStatusType,
    ) => {
      const values = form.getFieldsValue();
      const { customer } = values;
      const synergyConf = await merchantSelectRef?.current?.getSynergyConf(
        customer?.value + '',
      );
      const isSynergyBill =
        synergyConf?.billSynergy || synergyInfo?.synergyStatus;

      if (isSynergyBill && billStatus !== FinanceBillStatusType['草稿']) {
        if (billStatus !== FinanceBillStatusType['暂存'] && !isSettlePage) {
          setSaveLoading(false);
          synergyBillModalRef?.current?.showModal({
            values,
            billStatus: FinanceBillStatusType['已提交'],
            synergyInfo: synergyConf,
          });
        } else {
          await saveBill(newValues, billStatus);
        }
      } else {
        await saveBill(newValues, billStatus);
      }
    },
    [form, isSettlePage, saveBill, synergyInfo?.synergyStatus],
  );

  const handleSave = useCallback(
    async (
      value: CommonRecord,
      billStatus: FinanceBillStatusType,
      forceSave = false,
    ) => {
      const newValue = getValues(billStatus);
      const { billNo } = newValue;
      if (forceSave) {
        // 强制保存
        setSaveLoading(true);
        const response = await net.fetch(saveRequest(newValue));
        setSaveLoading(false);
        if (response.success) {
          msgSuccess('保存成功');
          closeAndRefreshPrevTab();
          openTab(viewRoute, {
            search: {
              id: response.data?.billId,
              ignoreAuth: true,
            },
          });
        }
      } else {
        setSaveLoading(true);
        // 保存为草稿也需要check
        const cheekResponse = await net.fetch(
          financeReceiveAndPaymentBillCheckCreateOrUpdateOrder(newValue),
        );

        if (cheekResponse.data) {
          const { continues, resultList, continuesResultList } =
            cheekResponse.data;
          if (
            continues &&
            !resultList?.length &&
            !continuesResultList?.length
          ) {
            const repeatedResponse = await net.fetch(
              financeReceiveAndPaymentBillBillNoRepeated({
                billNo: billNo,
                id: id ?? undefined,
                businessType: isPay
                  ? BillBusinessType.付款单付款
                  : BillBusinessType.收款单收款,
              }),
            );

            if (repeatedResponse?.data) {
              const { continues, resultList } = repeatedResponse.data;
              if (continues && !resultList?.length) {
                //校验通过直接保存
                await synergyBill(newValue, billStatus);
              } else {
                //校验不通过
                if (saveFailedReasonModalRef?.current) {
                  saveFailedReasonModalRef?.current?.showModal(
                    repeatedResponse.data,
                  );
                }
              }
            }
          } else {
            //展示校验不通过信息
            if (saveFailedReasonModalRef?.current) {
              saveFailedReasonModalRef?.current?.showModal(cheekResponse.data);
            }
          }
        }

        setSaveLoading(false);
      }
    },
    [
      id,
      isPay,
      viewRoute,
      openTab,
      getValues,
      saveRequest,
      synergyBill,
      closeAndRefreshPrevTab,
    ],
  );

  /**保存校验不通过-生成新的单据编号 */
  const onCreateReceiptNo = useCallback(async () => {
    await handleGetBillNo();
  }, [handleGetBillNo]);

  /**保存校验不通过-手动修改单据编号 */
  const onEditReceiptNo = useCallback(() => {
    const msg = '请重新填写单据编号';
    form.setFields([
      {
        name: 'billNo',
        errors: [msg],
      },
    ]);
    billNoRepeatRef.current = msg;
  }, [form]);

  /** 点击保存按钮，判断是否要走协同逻辑 */
  const onClickSave = useCallback(
    async (billStatus?: FinanceBillStatusType) => {
      const res = await onFormValidate();
      if (res) {
        const values = form.getFieldsValue();
        if (billStatus === FinanceBillStatusType['暂存']) {
          // 暂存时不弹对方账户信息弹窗
          void handleSave(values, billStatus);
        } else if (isSettlePage) {
          // 按单结算不用再次弹协同弹窗
          void handleSave(
            values,
            initialBillStatus ?? FinanceBillStatusType['已提交'],
          );
        } else {
          // 区分协同状态下的保存和非协同状态下的保存
          void handleSave(values, FinanceBillStatusType['已确认']);
        }
      }

      setFinanceBillStatus(billStatus);
    },
    [isSettlePage, form, initialBillStatus, onFormValidate, handleSave],
  );

  /**
   * 判断初始化是不是暂存
   * 1、暂存只有协同客户出现，协同客户点击保存单据状态（billStatus=4）
   * 2、非协同客户没有暂存，点击保存单据状态（billStatus=2）
   */
  const handleSaveContinue = useCallback(() => {
    const formData = form.getFieldsValue();

    if (initialBillStatus === FinanceBillStatusType['暂存']) {
      if (financeBillStatus !== FinanceBillStatusType['暂存']) {
        void synergyBill(formData, FinanceBillStatusType['已提交']);
      } else {
        void handleSave(formData, FinanceBillStatusType['暂存'], true);
      }
    } else {
      void synergyBill(formData, FinanceBillStatusType['已确认']);
    }
  }, [financeBillStatus, form, handleSave, initialBillStatus, synergyBill]);

  /** 保存为草稿 */
  const onClickSaveDraft = useCallback(() => {
    const value = form.getFieldsValue();
    void handleSave(value, FinanceBillStatusType['草稿']);
  }, [form, handleSave]);

  const editRoute = useMemo(() => {
    return isPay
      ? routerMap.payBillEdit.route
      : routerMap.receivedBillEdit.route;
  }, [isPay]);

  const onClickEdit = useCallback(async () => {
    if (id) {
      const cheekResponse = await net.fetch(
        financeReceiveAndPaymentBillCheckUpdateOrDelete({
          id,
          checkType: editCheckType,
        }),
      );
      if (cheekResponse.success) {
        closeAndRefreshPrevTab();
        openTab(editRoute, {
          search: {
            id,
          },
        });
      }
    }
  }, [closeAndRefreshPrevTab, editRoute, id, editCheckType, openTab]);

  const addRoute = useMemo(() => {
    return isPay ? routerMap.payBillAdd.route : routerMap.receivedBillAdd.route;
  }, [isPay]);

  const onClickToAdd = useCallback(() => {
    closeActiveTab();
    openTab(addRoute);
  }, [addRoute, closeActiveTab, openTab]);

  const toSettlePage = useCallback(() => {
    const route = isPay
      ? routerMap.payBillSettle.route
      : routerMap.receivedBillSettle.route;

    openTab(route, {
      search: { id },
    });
  }, [id, isPay, openTab]);

  /** 收付款单审核前校验 */
  const handleCheckBeforeReview = useCallback(
    async (params: FinanceBillReviewParams) => {
      const res = await billCheckReview(params);
      if (res.success && res.data) {
        const { continues } = res.data;
        if (continues) {
          return true;
        } else {
          saveFailedReasonModalRef.current?.showModal(
            res.data,
            '单据审核失败，原因如下',
          );
        }
      }

      return false;
    },
    [billCheckReview],
  );

  const {
    primaryBtn,
    billBtnShowMap,
    isSynergyWaitAudit,
    isSynergyAuditReject,
    roleTextDuringAudit,
    handleSynergyPass,
    handleSynergyReject,
  } = useBillOperate({
    type,
    billId: id || '',
    isPaymentBill: !!isPay,
    synergyStatus: synergyInfo?.synergyStatus,
    initialData,
    passText: `通过后会${isPay ? '更新你的应付金额' : '冲抵你的应收金额'}，并同步更新${isPay ? '供应商的应收金额' : '客户的应付金额'}。`,
    rejectText: `确认拒绝${isPay ? '供应商发起的收款' : '客户发起的付款'}？`,
    reviewInProgressMsg: `正在审核${billText}款单，请稍后`,
    authIdConf: authIdObj,
    onReload: () => {
      void onEchoBill();
    },
    onCheckBeforeReview: handleCheckBeforeReview,
  });

  const errTitle = `以下原因造成您跟${isPay ? '供应商' : '客户'}的${isPay ? '收' : '付'}款单结算单据数有差异，请检查是否需要处理，需要的话可以把单据补充生成后添加到结算明细，点击【自动分配金额】或手工分配金额后，再执行审核操作`;

  const showDifferenceReason = useCallback(async () => {
    if (id) {
      const res = await billQuerySynergyDiff(id);
      if (res.success && res.data) {
        saveFailedReasonModalRef.current?.showModal(
          res?.data,
          errTitle,
          modalTitleName,
        );
      }
    }
  }, [billQuerySynergyDiff, errTitle, id]);

  const showAlert = useCallback(() => {
    // 1 先判断是不是创建来源=协同创建，待审核的单据
    // 2 结算明细的单据数和协同方的单据数
    const {
      settlementBillNum = 0,
      synergySettlementBillNum = 0,
      billStatus,
      createType,
      hasSynergyDifference,
      businessDetailSource,
      /** 创建方的结算明细方式 */
      synergyBusinessDetailSource,
    } = initialData || {};
    if (!(createType === BillSourceType['协同创建'])) {
      return null;
    }
    if (!(billStatus === FinanceBillStatusType['暂存'])) {
      return null;
    }
    if (!hasSynergyDifference) {
      return null;
    }
    // 判断创建方是否是按指定条件结算，如果是，则不显示差异提示
    if (
      synergyBusinessDetailSource === SettlementDetailTypeEnum.按指定条件结算
    ) {
      return null;
    }
    if (businessDetailSource === SettlementDetailTypeEnum.按指定条件结算) {
      return null;
    }

    return (
      <Flex className="w-full bg-white">
        <Alert
          className="m-xs w-full rounded-lg"
          message={
            <Flex align="center">
              <Text className="text-base">
                结算明细的单据数
                <Text className="text-base text-error">
                  ({settlementBillNum}条)
                </Text>
                跟协同方的单据数
                <Text className="text-base text-error">
                  ({synergySettlementBillNum}条)
                </Text>
                有差异，请检查是否需要处理。
              </Text>
              <Link className="ml-lg text-base" onClick={showDifferenceReason}>
                查看差异原因
              </Link>
            </Flex>
          }
          type="error"
          closable
          showIcon
          icon={<CloseCircleFilled className="text-base text-error" />}
        />
      </Flex>
    );
  }, [initialData, showDifferenceReason]);

  const handleAfterUpload = useCallback(
    (fileList: UploadFile[]) => {
      if (type !== 'view') {
        return;
      }

      void handleUpdateAttachment(fileList);
    },
    [type, handleUpdateAttachment],
  );

  const formItemList = useMemo(() => {
    return [
      {
        key: 'baseInfo',
        href: '#baseInfo',
        title: '基本信息',
        partitionProps: {
          extraNode: synergyInfo?.rejectReason ? (
            <Alert
              showIcon
              type="error"
              className="flex-1"
              message={`${roleTextDuringAudit}拒绝当前协同单据，拒绝原因：${synergyInfo?.rejectReason}`}
            />
          ) : null,
        },
        itemElement: (
          <ReceivedAndPayBill
            isPay={isPay}
            type={type}
            initialBillStatus={initialBillStatus}
            billNoRepeatRef={billNoRepeatRef}
            merchantSelectRef={merchantSelectRef}
            isSynergyWaitAudit={isSynergyWaitAudit}
            isSynergyAuditReject={isSynergyAuditReject}
            initialPrePayment={initialPrePayment}
            onInitialPrePayment={onInitialPrePayment}
          />
        ),
      },
      {
        // 收/付款明细
        key: 'detailInfo',
        href: '#detailInfo',
        title: `${billText}款明细`,
        itemElement: (
          <Form.Item name="detailList" rules={rules} wrapperCol={{ span: 24 }}>
            <DetailListEditableTable
              isPay={isPay}
              type={type}
              editableTableRef={editableTableRef}
              isRequired={!prePayment}
            />
          </Form.Item>
        ),
      },
      {
        // 结算明细
        key: 'settlementInfo',
        href: '#settlementInfo',
        title: '结算明细',
        partitionProps: {
          titleJustify: 'flex-start',
          extraNode: settlementDetailFormItem,
        },
        itemElement: (
          <>
            {businessDetailSource === SettlementDetailTypeEnum.手工选择结算 ? (
              <Form.Item
                name="businessBillList"
                rules={settleRules}
                wrapperCol={{ span: 24 }}
              >
                <SettlementDetailsEditableTable
                  type={type}
                  isPay={isPay}
                  settleEditableTableRef={settleEditableTableRef}
                />
              </Form.Item>
            ) : (
              <>
                <ConfigForm
                  list={getSettlementDetailConfig({
                    businessDetailSettlementType,
                    isPay,
                    customer,
                    businessTypes,
                    form,
                    isViewPage,
                    setBusinessTypes,
                  })}
                  proportion={4}
                />
                <Button type="link" onClick={handleToDetailInfo}>
                  {businessDetailSettlementType ===
                  SettlementTypeByClientEnum.按条件结算
                    ? '点击查看结算范围内单据'
                    : '点击查看对账单的结算详情'}
                </Button>
              </>
            )}
          </>
        ),
      },
      {
        key: 'attachment',
        href: '#attachment',
        title: '单据附件',
        itemElement: (
          <Form.Item
            name="billAttachmentList"
            wrapperCol={{ span: 24 }}
            className="mb-0"
            rules={[
              {
                validator: (_, value: UploadFile[]) => {
                  if (!value) {
                    return Promise.resolve();
                  }

                  const hasNoSuccess = value.some((file) => {
                    return file.status !== UploadStatus.Done;
                  });
                  if (hasNoSuccess) {
                    return Promise.reject(new Error('存在附件没有上传成功'));
                  }
                  return Promise.resolve();
                },
              },
            ]}
            validateTrigger={['onChange']}
          >
            <AttachmentUpload
              maxCount={10}
              handleAfterUpload={handleAfterUpload}
            />
          </Form.Item>
        ),
      },
    ] as FormItemOptions[];
  }, [
    onInitialPrePayment,
    prePayment,
    rules,
    settleRules,
    synergyInfo?.rejectReason,
    billText,
    type,
    isPay,
    businessDetailSource,
    businessDetailSettlementType,
    customer,
    businessTypes,
    setBusinessTypes,
    editableTableRef,
    settleEditableTableRef,
    handleToDetailInfo,
    handleAfterUpload,
    initialBillStatus,
    isSynergyWaitAudit,
    isSynergyAuditReject,
    roleTextDuringAudit,
    initialPrePayment,
    settlementDetailFormItem,
    form,
    isViewPage,
  ]);

  return (
    <>
      <FormLayout
        formItemList={formItemList}
        rightTopSlot={showAlert()}
        formProps={{
          enableUnsavedWarning: !isViewPage,
          id: 'receivedBillDetailForm',
          labelWidth: 84,
          form,
          initialValues,
          onValuesChange: onSalesManChange,
        }}
        customFooter={
          <Flex className="h-full w-full" justify="between">
            <Space className="w-full text-text" size="middle">
              <div>制单人：{id ? initialData?.createUserName : showName}</div>
              {initialData?.gmtCreate ? (
                <div>制单时间：{initialData?.gmtCreate}</div>
              ) : null}
              {initialData?.gmtModified ? (
                <div>保存时间：{initialData?.gmtModified}</div>
              ) : null}
            </Space>
            <Flex gap={8}>
              <Button size="large" onClick={closeActiveTab}>
                取消
              </Button>
              <Condition visible={billBtnShowMap.edit}>
                <Button
                  size="large"
                  type={primaryBtn === 'edit' ? 'primary' : 'default'}
                  onClick={onClickEdit}
                >
                  编辑
                </Button>
              </Condition>
              <Condition visible={billBtnShowMap.add}>
                <Button
                  size="large"
                  type={primaryBtn === 'add' ? 'primary' : 'default'}
                  onClick={onClickToAdd}
                >
                  新增
                </Button>
              </Condition>
              <Condition visible={billBtnShowMap.synergyTempSave}>
                <Button
                  loading={saveLoading}
                  size="large"
                  type={
                    primaryBtn === 'synergyTempSave' ? 'primary' : 'default'
                  }
                  onClick={() => onClickSave(FinanceBillStatusType['暂存'])}
                >
                  暂存
                </Button>
              </Condition>
              <Condition visible={billBtnShowMap.synergyAudit}>
                <Button size="large" onClick={handleSynergyReject}>
                  拒绝
                </Button>
                <Button size="large" type="primary" onClick={handleSynergyPass}>
                  通过
                </Button>
              </Condition>
              <Condition visible={billBtnShowMap.saveDraft}>
                <Button
                  loading={saveLoading}
                  size="large"
                  onClick={onClickSaveDraft}
                >
                  保存成草稿
                </Button>
              </Condition>
              <Condition visible={billBtnShowMap.save}>
                <Button
                  loading={saveLoading}
                  size="large"
                  type="primary"
                  onClick={() => onClickSave()}
                >
                  保存
                </Button>
              </Condition>
              <Condition visible={billBtnShowMap.settleByOrder}>
                <Button size="large" type="primary" onClick={toSettlePage}>
                  按单结算
                </Button>
              </Condition>
            </Flex>
          </Flex>
        }
      />
      <SaveFailedReasonModal
        ref={saveFailedReasonModalRef}
        onSaveContinue={handleSaveContinue}
        onCreateReceiptNo={onCreateReceiptNo}
        onEditReceiptNo={onEditReceiptNo}
      />
      <BillSynergyTipsModal
        ref={synergyBillModalRef}
        merchantType={isPay ? MerchantType.SUPPLIER : MerchantType.DISTRIBUTOR}
        onFinish={saveBill}
      />
    </>
  );
};

const useStyles = createStyles(({ token, css }) => ({
  container: css`
    width: 100%;
    height: 100%;
    overflow: hidden;

    .ant-spin-nested-loading {
      width: 100%;
      height: 100%;
      overflow: hidden;

      .ant-spin-container {
        width: 100%;
        height: 100%;
        overflow: hidden;
      }
    }
  `,
}));
