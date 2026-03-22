import type { SaveFailedReasonModalRef } from '@/components/biz/receipt/saveFailedReasonModal/types';
import { useOpenTab } from '@/hooks/useOpenTab';
import type { AdjustBillBusinessType } from '@/pages/adjustmentBill/AdjustmentBillList.type';
import { useCheckBeforeOperateBill } from '@/pages/adjustmentBill/hooks/useCheckBeforeOperateBill';
import { routerMap } from '@/router/routerMap';
import { useActions, useTabSearch } from '@/store/system';
import { Form, msgSuccess, type EditableTableRef } from '@slt/base-ui';
import { formatDateAndTime, type CommonRecord } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import {
  basicBillNoGeneratorGen,
  financeAdjustAccountCheckCreateOrUpdateOrder,
  financeAdjustAccountCreateOrder,
  financeAdjustAccountQueryOrder,
  financeAdjustAccountUpdateOrder,
  financeReceiveAndPaymentBillGetArrearsAmount,
  type FinanceAdjustOrderCreateOrUpdateParams,
} from '@slt/services';
import {
  BillBusinessType,
  BillTypeEnum,
  CommonBillStatusType,
  formatBillAmount,
} from '@slt/utils';
import dayjs from 'dayjs';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type {
  AdjustmentBillFormProps,
  AdjustmentBillFormValues,
} from './AdjustmentBillForm.type';
import { useQueryDepartmentBySalesManId } from '@/hooks/bizHooks';
import { UploadStatus, type UploadFile } from '@slt/upload-core';
import { getFileTypeByNumber, getFileTypeNumber } from '@/utils/fileTypeAbout';
import { useUpdateDetailAttachment } from '@/hooks/bizHooks/useUpdateDetailAttachment';

const defaultData = [{ key: uuidv4() }];

export const useAdjustmentBillForm = (props: AdjustmentBillFormProps) => {
  const { type, echoId } = props;
  const { openTab } = useOpenTab();
  const { closeAndRefreshPrevTab, closeActiveTab } = useActions();
  const { tabSearch } = useTabSearch<{
    statementId?: string;
    customer?: { label: string; value: string };
    businessType?: BillBusinessType;
  }>();

  const editableTableRef = useRef<EditableTableRef>(null);
  const billNoRepeatRef = useRef<string>();
  const saveFailedReasonModalRef = useRef<SaveFailedReasonModalRef>(null);

  const [form] = Form.useForm<AdjustmentBillFormValues>();
  const businessType = Form.useWatch('businessType', form);

  const [initInfo, setInitInfo] = useState<CommonRecord>();

  const { mutate: getCustomerAmount } = useMutation(
    financeReceiveAndPaymentBillGetArrearsAmount,
  );
  const { mutate: getInitBillNo, isMutating: getBillNoLoading } = useMutation(
    basicBillNoGeneratorGen,
  );
  const { mutate: echoBillDetailInfo, isMutating: echoBillLoading } =
    useMutation(financeAdjustAccountQueryOrder);
  const { mutate: saveAdjustmentBill, isMutating: saveBillLoading } =
    useMutation(financeAdjustAccountCreateOrder);
  const { mutate: updateAdjustmentBill, isMutating: updateLoading } =
    useMutation(financeAdjustAccountUpdateOrder);
  const { mutate: saveCheck, isMutating: checkLoading } = useMutation(
    financeAdjustAccountCheckCreateOrUpdateOrder,
  );
  const { handleUpdateAttachment } = useUpdateDetailAttachment({ id: echoId });

  /**业务员改变后查询对应部门信息 */
  const { onSalesManChange } = useQueryDepartmentBySalesManId({
    form,
    salesmanField: 'salesMan',
    departmentField: 'departmentIdList',
  });

  const {
    visible: uneditableTipsModalOpen,
    resultList: uneditableReasonList,
    handleReset,
    handleLinkToListPage,
    handleCheckBeforeEdit,
  } = useCheckBeforeOperateBill({ id: echoId || '' });

  const btnLoading = useMemo(
    () => saveBillLoading || updateLoading || checkLoading,
    [checkLoading, saveBillLoading, updateLoading],
  );
  const formLoading = useMemo(
    () => getBillNoLoading || echoBillLoading,
    [echoBillLoading, getBillNoLoading],
  );

  /** 业务类型是否为应付调账 */
  const isPayment = useMemo(
    () => businessType === BillBusinessType['应付调账'],
    [businessType],
  );
  const receiptTypeText = useMemo(() => (isPayment ? '付' : '收'), [isPayment]);
  const { isAdd, isEdit, isView } = useMemo(
    () => ({
      isAdd: type === 'add',
      isEdit: type === 'edit',
      isView: type === 'detail',
    }),
    [type],
  );

  const onCancelTabPage = useCallback(() => {
    closeActiveTab();
  }, [closeActiveTab]);

  const toAddBillPage = useCallback(() => {
    closeActiveTab();
    openTab(routerMap.adjustmentBillAdd.route);
  }, [closeActiveTab, openTab]);

  const toEditBillPage = useCallback(async () => {
    const result = await handleCheckBeforeEdit();
    if (result) {
      closeActiveTab();
      openTab(routerMap.adjustmentBillEdit.route, {
        search: { id: echoId || '' },
      });
    }
  }, [closeActiveTab, echoId, handleCheckBeforeEdit, openTab]);

  const toBillDetailPage = useCallback(
    (id: string) => {
      closeAndRefreshPrevTab();
      openTab(routerMap.adjustmentBillDetail.route, {
        search: { id, ignoreAuth: true },
      });
    },
    [closeAndRefreshPrevTab, openTab],
  );

  /** 设置初始化数据 */
  const handleSetInitInfo = useCallback(
    (info: CommonRecord) => {
      setInitInfo(info);
      // setTimeout(() => {
      //   form.resetFields();
      // }, 0);
      form.setFieldsValue(info);
    },
    [form],
  );

  /** 根据业务类型获取单据编号 */
  const handleGetBillNoByBusinessType = useCallback(
    async (businessType: BillBusinessType) => {
      const res = await getInitBillNo(businessType);

      if (res.success && res.data) {
        const { billNo } = res.data;
        return billNo;
      }
    },
    [getInitBillNo],
  );

  /** 根据调账对象id获取调账前金额 */
  const handleGetBeforeAmountById = useCallback(
    async (id: string) => {
      const res = await getCustomerAmount(id);
      return res;
    },
    [getCustomerAmount],
  );

  /** 获取调账对象调账前金额 */
  const handleGetBeforeAdjustAmount = useCallback(
    async (item: { value: string }) => {
      const res = await handleGetBeforeAmountById(item?.value ?? '');
      if (res.success) {
        const { detailData = [] } = form.getFieldsValue();
        // 根据调账前金额重新计算调账金额和调账后余额
        const amount = Number(detailData[0]?.amount) || 0;
        const beforeAmount = Number(res?.data) || 0;
        const afterAmount = formatBillAmount(beforeAmount + amount);
        const newDetailData = [
          { ...detailData[0], beforeAmount: res?.data, amount, afterAmount },
        ];
        form.setFieldsValue({ detailData: newDetailData });
      }
    },
    [form, handleGetBeforeAmountById],
  );

  /** 获取单据编号 */
  const handleGetBillNo = useCallback(
    async (businessType: BillBusinessType, isRepeat?: boolean) => {
      const billNo = await handleGetBillNoByBusinessType(businessType);

      if (billNo) {
        if (isRepeat) {
          // 保存提示编号重复，点击重新生成编号
          form.setFieldsValue({ billNo });
        } else {
          if (tabSearch?.customer) {
            handleSetInitInfo({
              billNo,
              ...tabSearch,
            });
            void handleGetBeforeAdjustAmount({
              value: tabSearch.customer?.value,
            });
            return;
          }

          handleSetInitInfo({
            billNo,
            businessType,
            detailData: defaultData,
          });
        }
      }
    },
    [
      form,
      tabSearch,
      handleGetBillNoByBusinessType,
      handleSetInitInfo,
      handleGetBeforeAdjustAmount,
    ],
  );

  /** 重新生成单据编号 */
  const handleRegenerateBillNo = useCallback(async () => {
    await handleGetBillNo(
      isPayment ? BillBusinessType['应付调账'] : BillBusinessType['应收调账'],
      true,
    );
  }, [handleGetBillNo, isPayment]);

  /** 手动修改单据编号 */
  const handleManualEditBillNo = useCallback(() => {
    const msg = '请重新填写单据编号';
    billNoRepeatRef.current = msg;
    form.setFields([{ name: 'billNo', errors: [msg] }]);
  }, [form]);

  const handleFormatFormValues = useCallback(
    (values: AdjustmentBillFormValues, saveDraft?: boolean) => {
      const {
        billDateTime,
        customer,
        salesMan,
        detailData = [],
        departmentIdList = [],
        billAttachmentList,
        ...restValues
      } = values;

      const params: FinanceAdjustOrderCreateOrUpdateParams = {
        ...restValues,
        detail: detailData?.[0],
        billType: BillTypeEnum['调账单'],
        billStatus: saveDraft
          ? CommonBillStatusType['草稿']
          : CommonBillStatusType['已确认'],
        billDateTime: billDateTime ? formatDateAndTime(billDateTime) : '',
        customerId: customer?.value ?? '',
        salesManId: salesMan?.value ?? '',
        departmentId: departmentIdList.length
          ? departmentIdList[departmentIdList.length - 1]
          : '',
      };
      if (echoId) {
        params.id = echoId;
      }
      // 处理附件
      if (billAttachmentList && Array.isArray(billAttachmentList)) {
        params.billAttachmentList = billAttachmentList
          .filter((item) => item.url)
          .map((item) => {
            const fileType = getFileTypeNumber(item);
            const { name, url } = item;
            return { fileName: name, fileUrl: url, fileType };
          });
      }

      return params;
    },
    [echoId],
  );

  /** 保存调账单 */
  const handleSaveBill = useCallback(
    async (params: FinanceAdjustOrderCreateOrUpdateParams) => {
      const request = isAdd ? saveAdjustmentBill : updateAdjustmentBill;
      const tabSearchParams = tabSearch?.statementId
        ? { statementId: tabSearch.statementId }
        : {};
      const res = await request({ ...params, ...tabSearchParams });
      if (res.success && res.data) {
        msgSuccess(`${isAdd ? '新增' : '编辑'}成功`);
        toBillDetailPage(res.data);
      }
    },
    [
      isAdd,
      saveAdjustmentBill,
      toBillDetailPage,
      updateAdjustmentBill,
      tabSearch,
    ],
  );

  /** 检查调账单是否可保存 */
  const handleSaveCheck = useCallback(
    async (values: AdjustmentBillFormValues) => {
      const params = handleFormatFormValues(values);
      const res = await saveCheck(params);
      if (res.success && res.data) {
        if (res.data.continues) {
          handleSaveBill(params);
        } else {
          saveFailedReasonModalRef.current?.showModal(res.data);
        }
      }
    },
    [handleFormatFormValues, handleSaveBill, saveCheck],
  );

  const handleSaveDraft = useCallback(() => {
    const values = form.getFieldsValue();
    const params = handleFormatFormValues(values, true);
    void handleSaveBill(params);
  }, [form, handleFormatFormValues, handleSaveBill]);

  /** 保存/保存成草稿 */
  const handleSave = useCallback(
    async (saveDraft?: boolean) => {
      if (saveDraft) {
        // 保存成草稿
        handleSaveDraft();
      } else {
        // 保存
        const validateRes = await editableTableRef.current?.validateFields();
        void form.validateFields().then((values) => {
          if (validateRes) {
            void handleSaveCheck(values);
          }
        });
      }
    },
    [form, handleSaveCheck, handleSaveDraft],
  );

  /** 保存单据提示后继续保存 */
  const handleSaveContinue = useCallback(() => {
    const values = form.getFieldsValue();
    const params = handleFormatFormValues(values);
    handleSaveBill(params);
  }, [form, handleSaveBill, handleFormatFormValues]);

  /** 切换业务类型, 重新获取单据编号 */
  const handleBusinessTypeChange = useCallback(
    async (value: AdjustBillBusinessType) => {
      const billNo = await handleGetBillNoByBusinessType(value);
      if (billNo) {
        const { detailData = [] } = form.getFieldsValue();
        const amount = Number(detailData[0]?.amount) || 0;
        // 清空已选的调账对象和调账明细调账前金额
        form.setFieldsValue({
          billNo,
          customer: undefined,
          detailData: [
            {
              ...detailData[0],
              amount,
              afterAmount: amount,
              beforeAmount: undefined,
            },
          ],
        });
      }
    },
    [form, handleGetBillNoByBusinessType],
  );

  const handleEchoBillInfo = useCallback(async () => {
    if (!echoId) {
      return;
    }

    const res = await echoBillDetailInfo({ id: echoId });
    if (res.success && res.data) {
      const {
        billNo = '',
        billDateTime,
        businessType = BillBusinessType['应收调账'],
        detail,
        customerId,
        customerName,
        departmentCascadeIdList = [],
        salesManId,
        salesManName,
        remark,
        billAttachmentList,
        ...restData
      } = res.data;

      const formValues: Partial<AdjustmentBillFormValues> = {
        ...restData,
        billNo,
        remark,
        billDateTime: dayjs(billDateTime),
        departmentIdList: departmentCascadeIdList,
        businessType: businessType as AdjustBillBusinessType,
        customer:
          customerId && customerName
            ? { label: customerName, value: customerId }
            : undefined,
        salesMan:
          salesManId && salesManName
            ? { label: salesManName, value: salesManId }
            : undefined,
        detailData: [{ ...defaultData[0], ...detail }],
      };
      // 处理附件格式
      if (billAttachmentList && Array.isArray(billAttachmentList)) {
        formValues.billAttachmentList = billAttachmentList.map(
          (item, index) => ({
            uid: index + '',
            name: item.fileName,
            url: item.fileUrl,
            status: UploadStatus.Done,
            type: getFileTypeByNumber(item.fileType) || '',
          }),
        );
      }

      handleSetInitInfo(formValues);
    }
  }, [echoId, echoBillDetailInfo, handleSetInitInfo]);

  const handleAfterUpload = useCallback(
    (fileList: UploadFile[]) => {
      if (!isView) {
        return;
      }

      void handleUpdateAttachment(fileList);
    },
    [handleUpdateAttachment, isView],
  );

  useEffect(() => {
    if (echoId) {
      // 编辑/详情
      handleEchoBillInfo();
    } else {
      // 新增
      handleGetBillNo(tabSearch?.businessType ?? BillBusinessType['应收调账']);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [echoId, handleGetBillNo, handleEchoBillInfo]);

  return {
    ...props,
    isAdd,
    isEdit,
    isView,
    form,
    isPayment,
    receiptTypeText,
    initInfo,
    editableTableRef,
    billNoRepeatRef,
    saveFailedReasonModalRef,
    btnLoading,
    formLoading,
    uneditableTipsModalOpen,
    uneditableReasonList,
    tabSearch,
    handleReset,
    handleLinkToListPage,
    handleGetBeforeAdjustAmount,
    toAddBillPage,
    toEditBillPage,
    handleSave,
    handleSaveDraft,
    handleFormatFormValues,
    handleSaveBill,
    onCancelTabPage,
    handleBusinessTypeChange,
    handleSaveContinue,
    handleRegenerateBillNo,
    handleManualEditBillNo,
    onSalesManChange,
    handleAfterUpload,
  };
};
