import type {
  BillSynergyTipsModalRef,
  MerchantSelectWithSynergyRef,
} from '@/components/biz';
import { authIdsMap } from '@/constants/authIds';
import { useQueryDepartmentBySalesManId } from '@/hooks/bizHooks';
import {
  useBillOperate,
  type BillSynergyInfoDTO,
} from '@/hooks/bizHooks/useBillOperate';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useActions, useTabSearch } from '@/store/system';
import {
  Flex,
  Form,
  Modal,
  msgError,
  msgSuccess,
  unsavedChangesDiscardConfirm,
  usePageContext,
  type EditableTableRef,
} from '@slt/base-ui';
import {
  cleanValues,
  defaultDateFormat,
  type CommonRecord,
} from '@slt/base-utils';
import { useDepartments, useEditableTableValidatorRules } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicBillNoGeneratorGen,
  financeAdvanceFinanceBillGet,
  financeAdvanceFinanceBillSave,
  financeAdvanceFinanceBillSaveAdvanceCheck,
  financeAdvanceFinanceBillUpdate,
  financeSettleAccountGetAccountSettleType,
  type BillDetailListDTO,
  type BillDetailListParams,
  type FinanceAdvanceFinanceBillSaveParams,
  type FinanceBillSaveCheckErrorDTO,
} from '@slt/services';
import {
  BillBusinessType,
  FinanceBillStatusType,
  formatBillAmount,
} from '@slt/utils';
import dayjs from 'dayjs';
import { isEmpty, isNil, sum } from 'lodash-es';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type {
  AdvancePaymentBillFormProps,
  AdvancePaymentBillFormValues,
} from './AdvancePaymentBillForm.types';
import { UploadStatus, type UploadFile } from '@slt/upload-core';
import { getFileTypeByNumber, getFileTypeNumber } from '@/utils/fileTypeAbout';
import { useUpdateDetailAttachment } from '@/hooks/bizHooks/useUpdateDetailAttachment';

const defaultData = [{ key: uuidv4() }];

enum LimitedResultErrorType {
  '单号重复' = 100,
}

export const useAdvancePaymentBillForm = (
  props: AdvancePaymentBillFormProps,
) => {
  const { type, echoId, isAdvancePayment = false } = props;

  const isAdd = useMemo(() => type === 'add', [type]);
  const isEdit = useMemo(() => type === 'edit', [type]);
  const isDetail = useMemo(() => type === 'view', [type]);

  const { departmentOptions } = useDepartments();
  const { closeAndRefreshPrevTab, closeActiveTab } = useActions();
  const { openTab } = useOpenTab();
  const { id: pageId } = usePageContext();
  const { handleUpdateAttachment } = useUpdateDetailAttachment({ id: echoId });

  const { tabSearch } = useTabSearch();
  const { customerId: searchCustomerId, customerName: searchCustomerName } =
    tabSearch ?? {};

  const { isMutating: saveLoading, mutate: saveRunAsync } = useMutation(
    isAdd ? financeAdvanceFinanceBillSave : financeAdvanceFinanceBillUpdate,
  );
  const { isMutating: checkLoading, mutate: checkRunAsync } = useMutation(
    financeAdvanceFinanceBillSaveAdvanceCheck,
  );
  const { isMutating: echoLoading, mutate: echoRunAsync } = useMutation(
    financeAdvanceFinanceBillGet,
  );
  const { mutate: queryAccountSettleType } = useMutation(
    financeSettleAccountGetAccountSettleType,
  );
  const { mutate: addInitRunAsync } = useMutation(basicBillNoGeneratorGen);

  const [repeatedBillNo, setRepeatedBillNo] = useState<string>(); // 重复的单据编号
  const [repeatBillNoChange, setRepeatBillNoChange] = useState(false); // 重复的单据编号已修改
  const [totalAmount, setTotalAmount] = useState<number | string>('0.00'); // 合计金额
  const [initInfo, setInitInfo] = useState<CommonRecord>(); // 回显编辑单据信息
  const [synergyInfo, setSynergyInfo] = useState<BillSynergyInfoDTO>(); // 协同单据信息

  /** 单据传参 */
  const billParamsRef = useRef<{
    billType: string;
    businessType: string;
  }>();
  /** 明细数据编辑表格 */
  const editableTableRef = useRef<EditableTableRef>(null);
  /** 协同单据提示弹窗 */
  const synergyBillModalRef = useRef<BillSynergyTipsModalRef>(null);
  /** 商户下拉选择 */
  const merchantSelectRef = useRef<MerchantSelectWithSynergyRef>(null);

  const [form] = Form.useForm<AdvancePaymentBillFormValues>();

  /**业务员改变后查询对应部门信息 */
  const { onSalesManChange } = useQueryDepartmentBySalesManId({
    form,
    salesmanField: 'salesMan',
    departmentField: 'departmentIdList',
  });

  const { rules } = useEditableTableValidatorRules({
    emptyMsg: `请添加${isAdvancePayment ? '预付' : '收款'}明细`,
    editableTableRef,
  });

  const onFormValidate = useCallback(
    async (billStatus?: FinanceBillStatusType) => {
      const detailData = form.getFieldValue('detailData');
      /** 已确认、已提交、暂存时，明细列表必填 */
      if (!detailData?.length && billStatus !== FinanceBillStatusType['草稿']) {
        msgError(`预${isAdvancePayment ? '付' : '收'}明细不能为空`);
      }

      const validateRes = detailData?.length
        ? await editableTableRef.current?.validateFields()
        : false;

      return form
        .validateFields()
        .then(() => !!validateRes)
        .catch(() => false);
    },
    [form, isAdvancePayment],
  );

  /** 修改列表内容-重新计算合计金额 */
  const handleCalcTotalAmount = useCallback((list?: BillDetailListDTO[]) => {
    if (!list?.length) {
      setTotalAmount('0.00');
      return '0.00';
    }

    const totalPrice = sum(list.map((r) => Number(r?.amount) || 0));
    const total = formatBillAmount(totalPrice);
    setTotalAmount(total);
    return total;
  }, []);

  /** 设置初始化数据 */
  const handleSetInitInfo = useCallback(
    (info: CommonRecord) => {
      setInitInfo({
        ...info,
        customer:
          searchCustomerId && searchCustomerName
            ? { label: searchCustomerName, value: searchCustomerId }
            : info?.customer,
      });
      setTimeout(() => {
        form.resetFields();
      }, 100);
    },
    [searchCustomerId, searchCustomerName, form],
  );

  /** 新增单据获取单据编号 */
  const handleGetBillNo = useCallback(
    async (isRepeat?: boolean) => {
      const res = await addInitRunAsync(
        isAdvancePayment
          ? BillBusinessType.预付款单预付款
          : BillBusinessType.预收款单预收款,
      );

      if (res.success && res.data) {
        const { billNo, billType, businessType } = res.data;
        billParamsRef.current = { billType, businessType };

        if (isRepeat) {
          // 保存提示编号重复，点击重新生成编号
          form.setFieldsValue({ billNo });
        } else {
          handleSetInitInfo({ billNo, detailData: defaultData });
        }
      }
    },
    [isAdvancePayment, form, addInitRunAsync, handleSetInitInfo],
  );

  /** 单据明细选择账户-带出账户编码和结算方式 */
  const handleSelectedAccount = useCallback(
    async (accountId: string | number, key: string) => {
      if (!key || !accountId) {
        return;
      }

      const res = await queryAccountSettleType(accountId);
      if (res.success && res.data) {
        const {
          settleConfigName: name = '',
          settleTypeConfigId: id = '',
          settleAccountNo: accountNo,
        } = res.data;

        const { detailData = [] } = form.getFieldsValue();
        const newData = detailData.map((item) => {
          if (item.key === key) {
            return {
              ...item,
              accountNo,
              settleType: name && id ? { label: name, value: id } : undefined,
            };
          } else {
            return item;
          }
        });
        form.setFieldsValue({
          detailData: newData,
        });
      }
    },
    [form, queryAccountSettleType],
  );

  /** 点击取消/关闭 */
  const handleCancel = useCallback(async () => {
    const result = await unsavedChangesDiscardConfirm(pageId || '');
    if (!result) {
      return;
    }

    closeActiveTab();
    const route = isAdvancePayment
      ? routerMap.advancePaymentBill.route
      : routerMap.advanceReceivedBill.route;
    openTab(route, { tabSearch: { refresh: true } });
  }, [pageId, isAdvancePayment, closeActiveTab, openTab]);

  /** 新增编辑保存后跳转详情页 */
  const handleToDetailPage = useCallback(
    (data: string) => {
      closeAndRefreshPrevTab?.();
      const route = isAdvancePayment
        ? routerMap.advancePaymentBillDetail.route
        : routerMap.advanceReceivedBillDetail.route;

      openTab(route, { search: { id: data, ignoreAuth: true } });
    },
    [isAdvancePayment, openTab, closeAndRefreshPrevTab],
  );

  const handleSave = useCallback(
    async (params: FinanceAdvanceFinanceBillSaveParams) => {
      const res = await saveRunAsync(params);
      if (res.success && res.data) {
        msgSuccess(`${isEdit ? '编辑' : '新增'}成功`);
        handleToDetailPage(res.data);
      }
    },
    [isEdit, saveRunAsync, handleToDetailPage],
  );

  const handleCheckNoPass = useCallback(
    (list: FinanceBillSaveCheckErrorDTO[]) => {
      Modal.warn({
        title: '单据保存提示',
        width: 448,
        content: (
          <Flex vertical>
            <span>单据保存失败，原因如下</span>
            <Flex vertical gap={12} className="mt-sm">
              {list.map((item, idx) => {
                return (
                  <span key={idx}>
                    {idx + 1}、{item?.errorData?.errorMsg || ''}
                  </span>
                );
              })}
            </Flex>
          </Flex>
        ),
        okText: '确认',
      });
    },
    [],
  );

  const handleBillNoRepeat = useCallback(() => {
    Modal.confirm({
      title: '单据编号重复',
      width: 448,
      content: (
        <Flex vertical gap={12} className="mt-sm">
          <span>编号重复！已存在相同编号的单据</span>
          <span className="text-description">
            生成新编号：按系统单据编码规则自动生成新编号保存
          </span>
          <span className="text-description">
            手工修改：返回开单页面，手工修改编号
          </span>
        </Flex>
      ),
      okText: '生成新编号',
      cancelText: '手工修改',
      onOk: () => {
        handleGetBillNo(true);
        msgSuccess('生成成功');
      },
      onCancel: () => {
        setRepeatedBillNo(form.getFieldValue('billNo'));
        form.validateFields(['billNo']);
      },
    });
  }, [form, handleGetBillNo]);

  const handleSaveCheck = useCallback(
    async (params: FinanceAdvanceFinanceBillSaveParams) => {
      const res = await checkRunAsync(params);
      const { success, data } = res;
      if (success && data) {
        if (data.continues) {
          // 继续保存
          handleSave(params);
        } else {
          const { limitedResultList: resultList = [] } = data;
          if (
            resultList.length === 1 &&
            resultList[0]?.type === LimitedResultErrorType['单号重复']
          ) {
            // 单据编号重复
            handleBillNoRepeat();
          } else if (resultList.length > 0) {
            // 其他错误
            handleCheckNoPass(resultList);
          } else {
            msgError(`${isEdit ? '编辑' : '新增'}失败`);
          }
        }
      }
    },
    [isEdit, checkRunAsync, handleSave, handleBillNoRepeat, handleCheckNoPass],
  );

  const handleValuesChange = useCallback(
    (changedValues: AdvancePaymentBillFormValues) => {
      const changedKeys = Object.keys(changedValues);
      if (repeatedBillNo && changedKeys.includes('billNo')) {
        // 用户保存提示单据编号重复后，才记录用户修改编号
        setRepeatBillNoChange(true);
      } else if (changedKeys.includes('detailData')) {
        // 明细数据变化
        handleCalcTotalAmount(changedValues.detailData);
      }

      /**业务员改变查询所属部门信息 */
      onSalesManChange(changedValues);
    },
    [repeatedBillNo, onSalesManChange, handleCalcTotalAmount],
  );

  const getFormatValues = useCallback(
    (
      values: AdvancePaymentBillFormValues,
      billStatus: FinanceBillStatusType,
    ) => {
      const {
        billDateTime,
        departmentIdList,
        billNo,
        customer,
        salesMan,
        detailData = [],
        billAttachmentList,
        ...rest
      } = values;

      const params: FinanceAdvanceFinanceBillSaveParams = {
        ...rest,
        ...billParamsRef.current,
        billNo,
        billStatus,
        totalAmount: handleCalcTotalAmount(detailData),
        billDateTime: billDateTime?.format(defaultDateFormat.time),
        customerId: customer?.value,
        salesManId: salesMan?.value,
      };

      if (echoId) {
        // 编辑
        params.id = echoId;
      }
      if (departmentIdList?.length) {
        // 部门
        params.departmentId = departmentIdList[departmentIdList.length - 1];
      }
      if (detailData?.length) {
        // 预付明细
        const detailList = detailData.reduce(
          (
            total: BillDetailListParams[],
            item: BillDetailListDTO,
            idx: number,
          ) => {
            const itemParams = cleanValues({
              amount: item?.amount,
              remark: item?.remark,
              accountId: item?.account?.value,
              settlementType: item?.settleType?.value,
            });
            if (!isEmpty(itemParams)) {
              itemParams.rowNo = idx + 1;
              if (item.id) {
                itemParams.id = item.id;
              }

              total.push(itemParams);
            }
            return total;
          },
          [],
        );

        if (detailList.length) {
          params.detailList = detailList;
        }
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
    [echoId, billParamsRef, handleCalcTotalAmount],
  );

  const handleFinish = useCallback(
    (
      values: AdvancePaymentBillFormValues,
      billStatus: FinanceBillStatusType,
    ) => {
      if (!billParamsRef.current) {
        // 无单据信息
        return;
      }

      const params = getFormatValues(values, billStatus);
      void handleSaveCheck(params);
    },
    [handleSaveCheck, getFormatValues],
  );

  /** 点击暂存/保存 */
  const handleSubmit = useCallback(
    async (billStatus?: FinanceBillStatusType) => {
      // 保存单据
      const res = await onFormValidate(billStatus);
      if (res) {
        const values = form.getFieldsValue();
        const { customer } = values;
        const synergyConf = await merchantSelectRef?.current?.getSynergyConf(
          customer.value + '',
        );
        const isSynergyBill =
          synergyConf?.billSynergy || synergyInfo?.synergyStatus;
        if (isSynergyBill) {
          // 当前选择客户/供应商开启协同 或 未开启协同但编辑的单据是协同单据
          if (billStatus === FinanceBillStatusType['暂存']) {
            // 暂存时不弹对方账户信息弹窗
            handleFinish(values, billStatus);
          } else {
            synergyBillModalRef?.current?.showModal({
              values,
              billStatus: FinanceBillStatusType['已提交'],
              synergyInfo: synergyConf,
            });
          }
        } else {
          handleFinish(values, FinanceBillStatusType['已确认']);
        }
      }
    },
    [form, synergyInfo?.synergyStatus, handleFinish, onFormValidate],
  );

  const handleSaveDraft = useCallback(() => {
    // 保存为草稿，所有字段不做校验
    const values = form.getFieldsValue();
    handleFinish(values, FinanceBillStatusType['草稿']);
  }, [form, handleFinish]);

  /** 详情页点击新增按钮 */
  const handleDetailPageClickAdd = useCallback(() => {
    const route = isAdvancePayment
      ? routerMap.advancePaymentBillAdd.route
      : routerMap.advanceReceivedBillAdd.route;
    openTab(route);
  }, [isAdvancePayment, openTab]);

  /** 详情页点击编辑 */
  const handleDetailPageClickEdit = useCallback(() => {
    closeActiveTab();
    const route = isAdvancePayment
      ? routerMap.advancePaymentBillEdit.route
      : routerMap.advanceReceivedBillEdit.route;

    openTab(route, {
      search: { id: echoId },
    });
  }, [isAdvancePayment, echoId, openTab, closeActiveTab]);

  /** 回显单据内容 */
  const handleEchoBill = useCallback(async () => {
    if (!echoId) {
      return;
    }

    const res = await echoRunAsync({ id: echoId });
    if (res.success && res.data) {
      const {
        detailList = [],
        billDateTime,
        billNo,
        billType,
        businessType,
        departmentCascadeIdList = [],
        billStatus,
        createUserName,
        gmtCreate,
        gmtModified,
        customerId,
        customerName,
        salesManId,
        salesManName,
        synergyStatus,
        rejectReason,
        billAttachmentList,
        ...rest
      } = res.data;

      setSynergyInfo({ synergyStatus, rejectReason });
      if (billType && businessType) {
        billParamsRef.current = { billType, businessType };
      }

      let newDataSource = detailList.length
        ? detailList.map((r) => {
            const {
              settlementType,
              settlementTypeText,
              accountName,
              accountId,
              ...restData
            } = r;
            return {
              ...restData,
              key: uuidv4(),
              account:
                accountName && accountId
                  ? { label: accountName, value: accountId }
                  : undefined,
              settleType:
                settlementType && settlementTypeText
                  ? { label: settlementTypeText, value: settlementType }
                  : undefined,
            };
          })
        : [];
      if (!isNil(synergyStatus) && !detailList.length) {
        // 协同单据，无明细数据时不显示默认一行
        newDataSource = [];
      }

      handleCalcTotalAmount(newDataSource);

      const info: CommonRecord = {
        ...rest,
        billStatus,
        createUserName,
        gmtCreate,
        gmtModified,
        billNo,
        detailData: newDataSource,
        departmentIdList: departmentCascadeIdList.slice(1),
        billDateTime: billDateTime ? dayjs(billDateTime) : undefined,
        customer:
          customerId && customerName
            ? { label: customerName, value: customerId }
            : undefined,
        salesMan:
          salesManId && salesManName
            ? { label: salesManName, value: salesManId }
            : undefined,
      };
      // 处理附件格式
      if (billAttachmentList && Array.isArray(billAttachmentList)) {
        info.billAttachmentList = billAttachmentList.map((item, index) => ({
          uid: index + '',
          name: item.fileName,
          url: item.fileUrl,
          status: UploadStatus.Done,
          type: getFileTypeByNumber(item.fileType) || '',
        }));
      }

      handleSetInitInfo(info);
    }
  }, [echoId, echoRunAsync, handleCalcTotalAmount, handleSetInitInfo]);

  const handleAfterUpload = useCallback(
    (fileList: UploadFile[]) => {
      if (!isDetail) {
        return;
      }

      void handleUpdateAttachment(fileList);
    },
    [isDetail, handleUpdateAttachment],
  );

  useEffect(() => {
    if (isAdd) {
      // 新增需获取单据编号
      void handleGetBillNo();
    } else {
      // 编辑/详情
      void handleEchoBill();
    }
  }, [form, isAdvancePayment, isAdd, handleGetBillNo, handleEchoBill]);

  const authIdConf = useMemo(
    () =>
      isAdvancePayment
        ? authIdsMap.advancePaymentBill
        : authIdsMap.advanceReceivedBill,
    [isAdvancePayment],
  );

  const billOperateInfo = useBillOperate({
    type,
    isAdvanceBill: true,
    billId: echoId || '',
    isPaymentBill: isAdvancePayment,
    synergyStatus: synergyInfo?.synergyStatus,
    initialData: initInfo,
    passText: `通过后会变动你的预${isAdvancePayment ? '付' : '收'}款余额，并同步更新${isAdvancePayment ? '供应商的预收款' : '客户的预付款'}余额。`,
    rejectText: `确认拒绝${isAdvancePayment ? '供应商发起的收款' : '客户发起的付款'}？`,
    authIdConf,
    onReload: handleEchoBill,
  });

  return {
    form,
    editableTableRef,
    departmentOptions,
    isAdd,
    isEdit,
    isDetail,
    echoLoading,
    saveLoading,
    checkLoading,
    isAdvancePayment,
    repeatedBillNo,
    synergyInfo,
    repeatBillNoChange,
    initInfo,
    totalAmount,
    synergyBillModalRef,
    billOperateInfo,
    merchantSelectRef,
    rules,
    handleSelectedAccount,
    handleCancel,
    handleSubmit,
    handleDetailPageClickAdd,
    handleDetailPageClickEdit,
    handleValuesChange,
    handleCalcTotalAmount,
    handleFinish,
    handleSaveDraft,
    handleSave,
    getFormatValues,
    handleAfterUpload,
  };
};
