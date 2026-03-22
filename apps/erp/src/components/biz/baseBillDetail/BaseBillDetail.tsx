import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  useActions,
  useTabSearch,
  useTabSearchParams,
  useUserInfo,
} from '@/store/system';
import {
  AttachmentUpload,
  Button,
  Condition,
  ConfigForm,
  CustomAnchor,
  Flex,
  Form,
  msgError,
  msgSuccess,
  Partition,
  Space,
  useAnchor,
  type EditableTableRef,
  type IOption,
} from '@slt/base-ui';
import {
  defaultDateFormat,
  formatDateAndTime,
  toNumber,
} from '@slt/base-utils';
import { net, type YTRequest } from '@slt/net';
import {
  basicBillNoGeneratorGen,
  financeExpenseAndOtherIncomeBillDeleteOrUpdateCheck,
  financeExpenseAndOtherIncomeBillSave,
  financeExpenseAndOtherIncomeBillSaveOrUpdateCheck,
  financeExpenseAndOtherIncomeBillUpdate,
  financeReceiveAndPaymentBillBillNoRepeated,
  // financeReceiveAndPaymentBillCheckUpdateOrDelete,
  type ExpenseAndOtherIncomeBillDetailListParams,
  type FinanceExpenseAndOtherIncomeBillSaveDTO,
  type ManualShareData,
  type ShareConfigBO,
} from '@slt/services';
import {
  MerchantType,
  TaskManagementType,
  type CommonSelectEnumString,
} from '@slt/utils';
import { BillBusinessType, getDateTimeRangesMap } from '@slt/utils';
import { BillTypeEnum, FinanceBillStatusType } from '@slt/utils';
import { createStyles } from 'antd-style';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SaveFailedReasonModal } from '../receipt/saveFailedReasonModal/SaveFailedReasonModal';
import type { SaveFailedReasonModalRef } from '../receipt/saveFailedReasonModal/types';
import { DetailListEditableTable } from './detailListEditableTable/DetailListEditableTable';
import { useBaseInfoFormList } from './hooks/useBaseInfoFormList';
import { useEditData } from './hooks/useEditData';
import { usePayInfoFormList } from './hooks/usePayInfoFormList';
import { ReceiptWatermark } from '../receipt/receiptWatermark/ReceiptWatermark';
import { CheckBeforeEdit } from '../receipt/checkBeforeEdit/CheckBeforeEdit';
import { useMutation } from '@slt/net-query';
import { useQueryDepartmentBySalesManId } from '@/hooks/bizHooks';
import { useEditableTableValidatorRules } from '@slt/biz-ui';
import {
  ApportionDetailTypeEnum,
  ApportionTypeEnum,
  type BaseBillFormValues,
} from './BaseBillDetail.types';
import { ApportionDetail } from './apportionDetail/ApportionDetail';
import { ExpensePurposeType } from '@/constants/billTypeAndBusinessTypeOptions';
import { UploadStatus, type UploadFile } from '@slt/upload-core';
import { getFileTypeNumber } from '@/utils/fileTypeAbout';
import { useUpdateDetailAttachment } from '@/hooks/bizHooks/useUpdateDetailAttachment';
import { isNil } from 'lodash-es';
import { useAsyncPolling } from '@/hooks/useCreatePolling';

type Props = {
  billType: BillTypeEnum.费用单 | BillTypeEnum.其他收入单;
  type: 'add' | 'edit' | 'view';
};

// NOTE：这里的默认值是有条件的，保存的时候需要根据相关条件进行删除默认值
const defaultFormData = {
  shareConfigInfo: {
    autoCondition: {
      billTimeRange: getDateTimeRangesMap().currentDay,
    },
    manualShareData: {
      timeRange: getDateTimeRangesMap().currentDay,
    },
  },
};

export const BaseBillDetail = ({ billType, type }: Props) => {
  const isView = type === 'view';
  const isExpenseBill = billType === BillTypeEnum['费用单'];

  const authIdObj = useMemo(() => {
    switch (billType) {
      case BillTypeEnum['费用单']:
        return { add: '934', edit: '935' };
      case BillTypeEnum['其他收入单']:
        return { add: '929', edit: '930' };
    }
  }, [billType]);

  const containerRef = useRef<HTMLDivElement>(null);
  const [form] = Form.useForm<BaseBillFormValues>();
  const expensePurpose = Form.useWatch('expensePurpose', form);
  const billNo = Form.useWatch('billNo', form);
  const [customerType, setCustomerType] = useState<MerchantType>();
  const customer = Form.useWatch('customer', form);

  const { styles } = useStyles();
  const { tabSearch } = useTabSearch<{ customer?: IOption }>();

  const { openTab } = useOpenTab();
  const { closeAndRefreshPrevTab, closeActiveTab } = useActions();
  const { showName = '' } = useUserInfo() || {};
  const { getCurrentAnchor, onChange } = useAnchor();
  const { handleCreatePolling } = useAsyncPolling();

  /**业务员改变后查询对应部门信息 */
  const { onSalesManChange } = useQueryDepartmentBySalesManId({
    form,
    salesmanField: 'salesMan',
    departmentField: 'departmentIdList',
  });

  const searchParams = useTabSearchParams();
  const id = searchParams.get('id');
  const { handleUpdateAttachment } = useUpdateDetailAttachment({ id });

  const saveFailedReasonModalRef = useRef<SaveFailedReasonModalRef>(null);
  const billNoRepeatRef = useRef<string | null>(null);
  const editableTableRef = useRef<EditableTableRef>(null);

  const [businessTypes, setBusinessTypes] = useState<CommonSelectEnumString[]>(
    [],
  );
  const [showExpireTime, setShowExpireTime] = useState(false); // 展示到期时间
  const { mutate: saveOrUpdateCheck } = useMutation(
    financeExpenseAndOtherIncomeBillSaveOrUpdateCheck,
  );
  const [hasClearApportionDetail, setHasClearApportionDetail] = useState(false);

  const businessType = useMemo(() => {
    if (customer?.value) {
      return billType === BillTypeEnum.费用单
        ? BillBusinessType.费用单往来费用
        : BillBusinessType.其他收入单往来收入;
    }
    return billType === BillTypeEnum.费用单
      ? BillBusinessType.费用单现金费用
      : BillBusinessType.其他收入单现金收入;
  }, [customer, billType]);

  const showApportionDetail = useMemo(() => {
    if (!isExpenseBill) {
      return false;
    }

    if (type === 'add') {
      // 如果是新增页面，则根据hasClearApportionDetail来判断是否展示分摊明细
      return true;
    }

    return !(
      expensePurpose === ExpensePurposeType.库存费用 ||
      expensePurpose === ExpensePurposeType.采购费用 ||
      customerType === MerchantType.SUPPLIER
    );
  }, [isExpenseBill, expensePurpose, customerType, type]);

  const { baseInfoFormList } = useBaseInfoFormList({
    billType,
    type,
    form,
    billNoRepeatRef,
    showExpireTime,
    expensePurpose,
    customer,
    customerType,
    setShowExpireTime,
    setCustomerType,
    setHasClearApportionDetail,
  });

  const { payInfoFormList } = usePayInfoFormList({
    billType,
    type,
    form,
  });

  const { loading: formLoading, initialData } = useEditData({
    id,
    form,
    billType,
    setShowExpireTime,
    setBusinessTypes,
    setCustomerType,
  });

  const { rules } = useEditableTableValidatorRules({
    emptyMsg: '请添加收入项目明细',
    editableTableRef,
  });

  const editableTableTitleText = useMemo(() => {
    switch (billType) {
      case BillTypeEnum['其他收入单']:
        return '收入明细';
      case BillTypeEnum['费用单']:
        return '费用明细';
      default:
        return '项目明细';
    }
  }, [billType]);

  const detailEmptyText = useMemo(() => {
    switch (billType) {
      case BillTypeEnum['其他收入单']:
        return '收入明细';
      case BillTypeEnum['费用单']:
        return '费用明细';
      default:
        return '';
    }
  }, [billType]);

  const payInfoTitleText = useMemo(() => {
    switch (billType) {
      case BillTypeEnum['其他收入单']:
        return '收款信息';
      case BillTypeEnum['费用单']:
        return '付款信息';
      default:
        return '';
    }
  }, [billType]);

  const anchorItems = [
    {
      key: 'baseInfo',
      href: '#baseInfo',
      title: '基本信息',
    },
    {
      key: 'detailInfo',
      href: '#detailInfo',
      title: editableTableTitleText,
    },
    ...(!hasClearApportionDetail && showApportionDetail
      ? [
          {
            key: 'apportionDetail',
            href: '#apportionDetail',
            title: '分摊明细',
          },
        ]
      : []),
    {
      key: 'payInfo',
      href: '#payInfo',
      title: payInfoTitleText,
    },
    {
      key: 'attachment',
      href: '#attachment',
      title: '单据附件',
    },
  ];

  const viewRoute = useMemo(() => {
    switch (billType) {
      case BillTypeEnum['其他收入单']:
        return routerMap.otherIncomeSheetView.route;
      case BillTypeEnum['费用单']:
        return routerMap.expenseSheetView.route;
      default:
        return '';
    }
  }, [billType]);

  const addRoute = useMemo(() => {
    switch (billType) {
      case BillTypeEnum['其他收入单']:
        return routerMap.otherIncomeSheetAdd.route;
      case BillTypeEnum['费用单']:
        return routerMap.expenseSheetAdd.route;
      default:
        return '';
    }
  }, [billType]);

  const initialBillStatus = useMemo(() => {
    return initialData?.billStatus;
  }, [initialData]);

  const handleGetBillNo = useCallback(async () => {
    if (businessType) {
      const res = await net.fetch(basicBillNoGeneratorGen(businessType));
      if (res.success && res.data) {
        const { billNo, billType } = res.data;
        form.setFieldsValue({
          billNo,
          billType,
        });
      }
    }
  }, [form, businessType]);

  useEffect(() => {
    if (type === 'add' && billNo === undefined) {
      void handleGetBillNo();
    }
  }, [billNo, handleGetBillNo, type]);

  const saveRequest = useCallback(
    (
      value: FinanceExpenseAndOtherIncomeBillSaveDTO,
    ): YTRequest<{
      asyncKey?: string;
      billId?: string;
    }> => {
      if (type === 'add') {
        return financeExpenseAndOtherIncomeBillSave(value);
      } else {
        return financeExpenseAndOtherIncomeBillUpdate({ id, ...value });
      }
    },
    [id, type],
  );

  const handleToDetail = useCallback(
    (billId?: string) => {
      msgSuccess('保存成功');
      closeAndRefreshPrevTab();
      openTab(viewRoute, {
        search: {
          id: billId,
          ignoreAuth: true,
        },
      });
    },
    [viewRoute, openTab, closeAndRefreshPrevTab],
  );

  const handleSaveJudge = useCallback(
    (data: { taskId?: string; billId?: string }) => {
      const { billId, taskId } = data;
      if (billId) {
        handleToDetail(billId);
      } else {
        if (taskId) {
          void handleCreatePolling({
            taskId,
            isOpenStart: true,
            taskCode: TaskManagementType.费用单保存, // 只有费用单保存才可能有异步任务;其他收入单没有
          });
        }

        closeAndRefreshPrevTab();
      }
    },
    [handleToDetail, closeAndRefreshPrevTab, handleCreatePolling],
  );

  const getFormatValues = useCallback(
    (value: BaseBillFormValues, draft: boolean) => {
      const {
        customer,
        salesMan,
        detailList,
        shopId,
        // departmentId,
        shareConfigInfo,
        departmentIdList,
        billDateTime,
        settleAccount,
        settlement,
        settlementTime,
        billAttachmentList,
        ...rest
      } = value;

      const filteredDetailList = detailList?.filter(
        (item: ExpenseAndOtherIncomeBillDetailListParams) =>
          item?.account || item?.amount || item?.remark,
      );

      let businessType;
      if (billType === BillTypeEnum['费用单']) {
        businessType = customer?.value
          ? BillBusinessType.费用单往来费用
          : BillBusinessType.费用单现金费用;
      } else {
        businessType = customer?.value
          ? BillBusinessType.其他收入单往来收入
          : BillBusinessType.其他收入单现金收入;
      }

      const newValue: FinanceExpenseAndOtherIncomeBillSaveDTO = {
        ...rest,
        businessType,
        billType,
        customerId: customer?.value,
        salesManId: salesMan?.value,
        settleAccountId: settleAccount?.value,
        settlementType: settlement?.value,
        billStatus: draft
          ? FinanceBillStatusType['草稿']
          : FinanceBillStatusType['已确认'],
        billDateTime: billDateTime?.format(defaultDateFormat.time),
        detailList: filteredDetailList?.length
          ? filteredDetailList?.map((item, index) => ({
              ...item,
              accountId: item?.account?.value,
              accountName: item?.account?.label,
              rowNo: index + 1,
            }))
          : undefined,
        departmentId: Array.isArray(departmentIdList)
          ? departmentIdList[departmentIdList.length - 1]
          : departmentIdList,
        shopId: typeof shopId !== 'object' ? shopId : shopId?.value,
      };

      if (shareConfigInfo) {
        const { autoCondition, manualShareData, ...restShareConfigInfo } =
          shareConfigInfo;
        const { shareMode, shareType } = restShareConfigInfo;
        const { shopIds, billTimeRange, ...restAutoCondition } =
          autoCondition || {};

        const { timeRange, shareBillAmountList, shareShopAmountList } =
          manualShareData || {};

        const newManualShareData: ManualShareData = {
          startTime: timeRange?.[0]?.format(defaultDateFormat.startTime),
          endTime: timeRange?.[1]?.format(defaultDateFormat.lastTime),
        };

        if (
          (shareShopAmountList && shareShopAmountList?.length > 0) ||
          (shareBillAmountList && shareBillAmountList?.length > 0)
        ) {
          newManualShareData.hasShareDetail = 1;
        } else {
          newManualShareData.hasShareDetail = 0;
        }
        if (shareType === ApportionTypeEnum.按店铺分摊) {
          if (detailList?.length === 1) {
            newManualShareData.shareShopAmountList = shareShopAmountList?.map(
              (item) => {
                return {
                  ...item,
                  categoryShareAmountList: detailList
                    ?.map((i) => ({
                      categoryId: (i.account?.value as string) ?? '',
                      shareAmount: (item?.apportionAmount ?? 0) + '',
                    }))
                    .filter(
                      (item) => !isNil(item.shareAmount) && item.categoryId,
                    ),
                };
              },
            );
          } else {
            newManualShareData.shareShopAmountList = shareShopAmountList?.map(
              (item) => {
                const { categoryShareAmountList } = item;
                if (categoryShareAmountList) {
                  return {
                    ...item,
                    categoryShareAmountList: categoryShareAmountList
                      .filter((k) => !isNil(k.shareAmount) && k.categoryId)
                      ?.map((i) => ({
                        ...i,
                        shareAmount: i.shareAmount + '',
                      })),
                  };
                } else {
                  // 当categoryShareAmountList不存在，表面没有执行按规则分摊，并且费用明细只有一条
                  return {
                    ...item,
                    categoryShareAmountList: detailList
                      ?.map((i) => ({
                        categoryId: (i.account?.value as string) ?? '',
                        shareAmount: (item?.apportionAmount ?? 0) + '',
                      }))
                      .filter(
                        (item) => !isNil(item.shareAmount) && item.categoryId,
                      ),
                  };
                }
              },
            );
          }
        } else {
          if (detailList?.length === 1) {
            newManualShareData.shareBillAmountList = shareBillAmountList?.map(
              (item) => {
                return {
                  ...item,
                  categoryShareAmountList: detailList
                    ?.map((i) => ({
                      categoryId: (i.account?.value as string) ?? '',
                      shareAmount: isNil(item?.apportionAmount)
                        ? undefined
                        : (item?.apportionAmount ?? 0) + '',
                    }))
                    .filter(
                      (item) => !isNil(item.shareAmount) && item.categoryId,
                    ),
                };
              },
            );
          } else {
            newManualShareData.shareBillAmountList = shareBillAmountList?.map(
              (item) => {
                const { categoryShareAmountList } = item;
                if (categoryShareAmountList) {
                  return {
                    ...item,
                    categoryShareAmountList: categoryShareAmountList
                      .filter((k) => !isNil(k.shareAmount) && k.categoryId)
                      ?.map((i) => ({
                        ...i,
                        shareAmount: i.shareAmount + '',
                      })),
                  };
                } else {
                  return {
                    ...item,
                    categoryShareAmountList: detailList
                      ?.map((i) => ({
                        categoryId: (i.account?.value as string) ?? '',
                        shareAmount: isNil(item?.apportionAmount)
                          ? undefined
                          : (item?.apportionAmount ?? 0) + '',
                      }))
                      .filter(
                        (item) => !isNil(item.shareAmount) && item.categoryId,
                      ),
                  };
                }
              },
            );
          }
        }

        const newAutoCondition = {
          ...restAutoCondition,
          shopIds: shopIds
            ?.map((item) => item?.value as string)
            .filter(Boolean),
          billStartTime: billTimeRange?.[0]?.format(
            defaultDateFormat.startTime,
          ),
          billEndTime: billTimeRange?.[1]?.format(defaultDateFormat.lastTime),
        };
        if (
          shareMode === ApportionDetailTypeEnum.自动分摊 &&
          shareType === ApportionTypeEnum.按店铺分摊
        ) {
          delete newAutoCondition.billTypeList;
          delete newAutoCondition.businessTypeList;
        }

        const newShareConfigInfo: ShareConfigBO = {
          ...restShareConfigInfo,
        };
        if (shareMode === ApportionDetailTypeEnum.手动分摊) {
          newShareConfigInfo.manualShareData = newManualShareData;
        } else {
          newShareConfigInfo.autoCondition = newAutoCondition;
        }

        newValue.shareConfigInfo = newShareConfigInfo;
      }
      if (id) {
        newValue.id = id;
      }
      if (settlementTime) {
        // 其他收入单-结算单位为客户，到期时间
        newValue.settlementTime = formatDateAndTime(settlementTime, 'YMDEnd');
      }
      // 处理附件
      if (billAttachmentList && Array.isArray(billAttachmentList)) {
        newValue.billAttachmentList = (
          billAttachmentList as unknown as UploadFile[]
        )
          .filter((item) => item.url)
          .map((item) => {
            const fileType = getFileTypeNumber(item);
            const { name, url } = item;
            return { fileName: name, fileUrl: url, fileType };
          });
      }
      return newValue;
    },
    [billType, id],
  );

  const handleSave = useCallback(
    async (value: BaseBillFormValues, draft: boolean, forceSave = false) => {
      const { detailList, prePayment, billNo } = value;

      const detailTotalAmount = detailList?.reduce(
        (sum: number, item: ExpenseAndOtherIncomeBillDetailListParams) =>
          sum + (toNumber(item.amount) ?? 0),
        0,
      );
      const newValue = getFormatValues(value, draft);

      if (draft || forceSave) {
        const response = await net.fetch(saveRequest(newValue));
        if (response.success && response.data) {
          handleSaveJudge(response.data);
        }
      } else {
        if (!detailTotalAmount && !prePayment) {
          msgError(`${detailEmptyText}不能为空`);
          return;
        }

        const checkRes = await saveOrUpdateCheck(newValue);
        if (checkRes.data) {
          const { continues, resultList, continuesResultList } = checkRes.data;
          if (
            continues &&
            !resultList?.length &&
            !continuesResultList?.length
          ) {
            const repeatedResponse = await net.fetch(
              financeReceiveAndPaymentBillBillNoRepeated({
                billNo,
                id: id ?? undefined,
                businessType: newValue.businessType,
              }),
            );

            if (repeatedResponse?.data) {
              const { continues, resultList } = repeatedResponse.data;
              if (continues && !resultList?.length) {
                // 校验通过直接保存
                const { success, data } = await net.fetch(
                  saveRequest(newValue),
                );
                if (success && data) {
                  handleSaveJudge(data);
                }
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
            // 展示校验不通过信息
            if (saveFailedReasonModalRef?.current) {
              saveFailedReasonModalRef?.current?.showModal(checkRes.data);
            }
          }
        }
      }
    },
    [
      id,
      saveRequest,
      detailEmptyText,
      saveOrUpdateCheck,
      getFormatValues,
      handleSaveJudge,
    ],
  );

  const handleSaveContinue = useCallback(() => {
    void handleSave(form.getFieldsValue(), false, true);
  }, [form, handleSave]);

  /**保存校验不通过-生成新的单据编号 */
  const onCreateReceiptNo = useCallback(async () => {
    await handleGetBillNo();
  }, [handleGetBillNo]);

  /**保存校验不通过-手动修改单据编号 */
  const onEditReceiptNo = useCallback(() => {
    const msg = '请重新填写单据编号';
    form.setFields([{ name: 'billNo', errors: [msg] }]);
    billNoRepeatRef.current = msg;
  }, [form]);

  const onFinish = useCallback(
    (values: BaseBillFormValues) => {
      void handleSave(values, false);
    },
    [handleSave],
  );

  const onClickSave = useCallback(() => {
    form.submit();
  }, [form]);

  const onClickSaveDraft = useCallback(() => {
    const value = form.getFieldsValue();
    void handleSave(value, true);
  }, [form, handleSave]);

  // const beforeCheckRequest = useMemo(() => {
  //   switch (billType) {
  //     case BillTypeEnum['付款单']:
  //     case BillTypeEnum['收款单']:
  //       return financeReceiveAndPaymentBillCheckUpdateOrDelete;
  //     case BillTypeEnum['费用单']:
  //     case BillTypeEnum['其他收入单']:
  //       return financeExpenseAndOtherIncomeBillDeleteOrUpdateCheck;
  //     default:
  //       return undefined;
  //   }
  // }, [billType]);

  const onClickToAdd = useCallback(() => {
    closeActiveTab();
    openTab(addRoute);
  }, [closeActiveTab, addRoute, openTab]);

  const { showSaveBtn, showSaveDraftBtn } = useMemo(() => {
    // 新增 || 编辑且有detail数据
    const showSaveBtn = type === 'add' || !!(initialData && type === 'edit');
    return {
      showSaveDraftBtn:
        initialBillStatus !== FinanceBillStatusType['已确认'] && showSaveBtn,
      showSaveBtn,
    };
  }, [initialBillStatus, initialData, type]);

  const handleAfterUpload = useCallback(
    (fileList: UploadFile[]) => {
      if (type !== 'view') {
        return;
      }

      void handleUpdateAttachment(fileList);
    },
    [type, handleUpdateAttachment],
  );

  return (
    <Flex vertical className={styles.rootContainer}>
      <Flex className={styles.container}>
        <CustomAnchor
          showRightBorder={false}
          items={anchorItems}
          getContainer={() => containerRef.current || document.body}
          getCurrentAnchor={getCurrentAnchor}
          onChange={onChange}
        />
        <Form
          autoFocusField={false}
          enableUnsavedWarning={!isView}
          form={form}
          onFinish={onFinish}
          id={`${billType}+${type}+1736928357622`}
          loading={formLoading}
          initialValues={
            tabSearch?.customer
              ? {
                  ...defaultFormData,
                  ...initialData,
                  customer: tabSearch.customer,
                }
              : { ...defaultFormData, ...initialData }
          }
          className="flex h-full flex-col overflow-auto"
          labelWidth={80}
          onValuesChange={onSalesManChange}
        >
          <Partition title="基本信息" id="baseInfo" className="relative mb-xs">
            <ConfigForm proportion={4} list={baseInfoFormList} />
            <ReceiptWatermark
              showWatermark={!!(type === 'view' && initialBillStatus)}
              billStatus={initialBillStatus}
            />
          </Partition>
          <Partition
            title={editableTableTitleText}
            id="detailInfo"
            className="relative mb-xs"
          >
            <Form.Item
              name="detailList"
              rules={rules}
              wrapperCol={{ span: 24 }}
            >
              <DetailListEditableTable
                type={type}
                billType={billType}
                editableTableRef={editableTableRef}
              />
            </Form.Item>
          </Partition>
          {!hasClearApportionDetail && showApportionDetail ? (
            <ApportionDetail
              type={type}
              form={form}
              businessTypes={businessTypes}
              setBusinessTypes={setBusinessTypes}
            />
          ) : null}
          <Partition
            title={payInfoTitleText}
            id="payInfo"
            className="relative mb-xs"
          >
            <ConfigForm proportion={4} list={payInfoFormList} />
          </Partition>
          <Partition
            title="单据附件"
            id="attachment"
            className="relative flex-1"
          >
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
          </Partition>
        </Form>
      </Flex>
      <Flex className="border-t bg-white p-sm" justify="between">
        <Space className="w-full text-text" size="middle">
          <div>制单人：{id ? initialData?.createUserName : showName}</div>
          {initialData?.gmtCreate ? (
            <div>制单时间：{initialData?.gmtCreate}</div>
          ) : null}
          {initialData?.gmtModified ? (
            <div>保存时间：{initialData?.gmtModified}</div>
          ) : null}
        </Space>
        <Space>
          <Button size="large" onClick={closeActiveTab}>
            取消
          </Button>
          <Condition visible={showSaveDraftBtn}>
            <Button size="large" onClick={onClickSaveDraft}>
              保存成草稿
            </Button>
          </Condition>
          <Condition visible={showSaveBtn}>
            <Button size="large" type="primary" onClick={onClickSave}>
              保存
            </Button>
          </Condition>
          <Condition visible={!!(type === 'view' && initialData)}>
            <CheckBeforeEdit
              showBtn
              closePreTab
              receiptType={billType}
              authId={authIdObj?.edit}
              id={id ?? undefined}
              beforeCheckRequest={
                financeExpenseAndOtherIncomeBillDeleteOrUpdateCheck
              }
            />
          </Condition>
          <Condition visible={type === 'view'}>
            <Button
              size="large"
              type="primary"
              authId={authIdObj?.add}
              onClick={onClickToAdd}
            >
              新增
            </Button>
          </Condition>
        </Space>
      </Flex>
      <SaveFailedReasonModal
        ref={saveFailedReasonModalRef}
        onSaveContinue={handleSaveContinue}
        onCreateReceiptNo={onCreateReceiptNo}
        onEditReceiptNo={onEditReceiptNo}
      />
    </Flex>
  );
};

const useStyles = createStyles(({ css }) => ({
  rootContainer: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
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
