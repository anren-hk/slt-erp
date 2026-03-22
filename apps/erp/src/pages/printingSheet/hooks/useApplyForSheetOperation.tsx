import type { SaveFailedReasonModalRef } from '@/components/biz/receipt/saveFailedReasonModal/types';
import type { NewResultGoodsDTO } from '@/components/biz/receipt/types';
import { useCreateBillNo } from '@/hooks/bizHooks';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useActions } from '@/store/system';
import {
  Form,
  msgSuccess,
  useAnchor,
  type EditableTableRef,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import {
  basicBillNoGeneratorGen,
  billBillNoRepeated,
  printingBillCheckCreateOrUpdate,
  printingBillCreate,
  printingBillUpdate,
  userQueryDepartmentByUser,
  type PrintingBillCreateRequest,
  type PrintingBillReceiveAddressDetailRequest,
} from '@slt/services';
import type { UploadFile } from '@slt/upload-core';
import { BillBusinessType } from '@slt/utils';
import dayjs from 'dayjs';
import { cloneDeep } from 'lodash-es';
import { useCallback, useMemo, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { ApplyForSheetOperationProps } from '../components/applyForSheetOperation/types';
import { ApplyBillStatusType } from '../types';
import { getFileTypeNumber } from '../utils/fileTypeAbout';
import { useEditableTableValidatorRules } from '@slt/biz-ui';

export const useApplyForSheetOperation = (
  options: ApplyForSheetOperationProps,
) => {
  const { id, type, detailData, ...rest } = options;

  const { mutate: mutatePrintingBillCreate, isMutating: addLoading } =
    useMutation(printingBillCreate);
  const { mutate: mutatePrintingBillUpdate, isMutating: editLoading } =
    useMutation(printingBillUpdate);
  const { mutate: saveBeforeCheck, isMutating: checkLoading } = useMutation(
    printingBillCheckCreateOrUpdate,
  );
  const { mutate: queryDepartmentByUser } = useMutation(
    userQueryDepartmentByUser,
  );
  /**校验单据编号是否重复 */
  const { mutate: checkBillNoRepeated, isMutating: checkBillNoLoading } =
    useMutation(billBillNoRepeated);

  const containerRef = useRef<HTMLDivElement>(null);
  const saveFailedReasonModalRef = useRef<SaveFailedReasonModalRef>(null);
  const goodsDetailRef = useRef<EditableTableRef>(null);
  const printingInfoRef = useRef<EditableTableRef>(null);
  const printingCraftRef = useRef<EditableTableRef>(null);
  const deliveryAddressRef = useRef<EditableTableRef>(null);
  /**单据编号是否重复 */
  const billNoRepeatRef = useRef<string | null>(null);
  const [form] = Form.useForm<PrintingBillCreateRequest>();
  const { getCurrentAnchor, onChange } = useAnchor();
  /**是否保存为草稿 */
  const isSaveDraftRef = useRef<boolean>(false);

  const { closeAndRefreshPrevTab, closeActiveTab } = useActions();
  const { openTab } = useOpenTab();
  const { initReceiptNumber } = useCreateBillNo({
    request: basicBillNoGeneratorGen,
    needCreate: type === 1, //新增时需要自动生成
    businessType: BillBusinessType.印刷申请单,
    form,
    billNoFormItemName: 'billNo',
  });

  const { rules: goodsDetailRules } = useEditableTableValidatorRules({
    emptyMsg: '请添加一个商品',
    editableTableRef: goodsDetailRef,
    virtual: false,
  });

  const { rules: printingInfoRules } = useEditableTableValidatorRules({
    emptyMsg: '请添加印装信息',
    editableTableRef: printingInfoRef,
  });

  const { rules: printingCraftRules } = useEditableTableValidatorRules({
    emptyMsg: '请添加印刷工艺',
    editableTableRef: printingCraftRef,
  });

  const { rules: deliveryAddressRules } = useEditableTableValidatorRules({
    emptyMsg: '请添加收货地址',
    editableTableRef: deliveryAddressRef,
  });

  /**保存、保存草稿按钮loading */
  const { saveLoading, saveDraftLoading } = useMemo(() => {
    const loading =
      checkLoading || checkBillNoLoading || addLoading || editLoading;
    return {
      saveLoading: !isSaveDraftRef.current && loading,
      saveDraftLoading: isSaveDraftRef.current && loading,
    };
  }, [addLoading, checkBillNoLoading, checkLoading, editLoading]);

  /**
   * @Desc: 获取表单数据。
   * 当为保存为草稿时，不校验表单，直接返回表单数据；
   * 否则，先校验表单，校验通过后再返回表单数据，不通过会抛出错误
   */
  const handleFormatValues = useCallback(
    async (
      isDraft: boolean,
    ): Promise<PrintingBillCreateRequest | undefined> => {
      const result = isDraft
        ? form.getFieldsValue()
        : await form.validateFields();

      if (result) {
        // 处理地址
        const {
          sampleBookAddress = [],
          printingReceiveAddressDetailList = [],
          ...rest
        } = result;
        const values = cloneDeep(rest) as CommonRecord;
        if (sampleBookAddress && sampleBookAddress.length > 0) {
          sampleBookAddress[0]?.value &&
            (values.provinceId = sampleBookAddress[0].value);
          sampleBookAddress[1]?.value &&
            (values.cityId = sampleBookAddress[1].value);
          sampleBookAddress[2]?.value &&
            (values.areaId = sampleBookAddress[2].value);
          sampleBookAddress[3]?.value &&
            (values.townId = sampleBookAddress[3].value);
        }

        values.printingReceiveAddressDetailList =
          printingReceiveAddressDetailList.map((item) => {
            const { address, warehouseId, ...restItem } = item;
            const newAddress = { ...restItem };
            if (address && address.length > 0) {
              address[0]?.value && (newAddress.provinceId = address[0].value);
              address[1]?.value && (newAddress.cityId = address[1].value);
              address[2]?.value && (newAddress.areaId = address[2].value);
              address[3]?.value && (newAddress.townId = address[3].value);
            }

            // 处理收货仓库labelInValue的情况
            if (warehouseId?.label) {
              newAddress.warehouseId = warehouseId?.value;
            } else {
              newAddress.warehouseId = warehouseId;
            }
            return newAddress;
          });

        // 处理其他字段格式
        if (values?.billDateTime && dayjs.isDayjs(values?.billDateTime)) {
          values.billDateTime = values?.billDateTime?.format(
            'YYYY-MM-DD HH:mm:ss',
          );
        }
        if (
          values?.expectDeliveryTime &&
          dayjs.isDayjs(values?.expectDeliveryTime)
        ) {
          values.expectDeliveryTime = values?.expectDeliveryTime?.format(
            'YYYY-MM-DD 00:00:00',
          );
        }
        if (values.departmentId && Array.isArray(values.departmentId)) {
          values.departmentId =
            values.departmentId[values.departmentId.length - 1];
        }
        // 处理附件
        if (
          values.printingBillAttachmentList &&
          Array.isArray(values.printingBillAttachmentList)
        ) {
          values.printingBillAttachmentList = values.printingBillAttachmentList
            .filter((item) => item.url)
            .map((item) => {
              const fileType = getFileTypeNumber(item as unknown as UploadFile);
              const { name, url } = item as unknown as UploadFile;
              return { fileName: name, fileUrl: url, fileType };
            });
        }
        if (
          values?.goodsDetail?.publicationTime &&
          typeof values?.goodsDetail?.publicationTime === 'object'
        ) {
          values.goodsDetail.publicationTime = dayjs(
            values.goodsDetail.publicationTime,
          ).format('YYYY-MM');
        }

        // 处理labelInValue的情况
        if (values?.customerId?.label) {
          values.customerId = values.customerId?.value;
        }
        if (values?.entrustPublishHouseId?.label) {
          values.entrustPublishHouseId = values.entrustPublishHouseId?.value;
        }

        return values as PrintingBillCreateRequest;
      }
    },
    [form],
  );

  const handleAdd = useCallback(() => {
    closeAndRefreshPrevTab();
    openTab(routerMap.printingApplyForSheetAdd.route);
  }, [closeAndRefreshPrevTab, openTab]);

  const handleCancel = useCallback(() => {
    closeActiveTab();
  }, [closeActiveTab]);

  /** 调接口保存数据 */
  const handleFinish = useCallback(
    async (values: PrintingBillCreateRequest) => {
      const params = type === 2 ? { ...values, id } : values;
      const api =
        type === 2 ? mutatePrintingBillUpdate : mutatePrintingBillCreate;
      const res = await api(params);
      if (res.success) {
        msgSuccess(`${type === 2 ? '编辑' : '新增'}成功`);
        const receiptId = res.data || id;
        if (receiptId) {
          closeAndRefreshPrevTab();
          openTab(routerMap.printingApplyForSheetDetail.route, {
            search: { id: receiptId, ignoreAuth: true },
          });
        }
      }
    },
    [
      mutatePrintingBillUpdate,
      mutatePrintingBillCreate,
      closeAndRefreshPrevTab,
      id,
      openTab,
      type,
    ],
  );

  /**前置条件校验都通过后再去校验单据编号是否重复*/
  const handleCheckBillNoRepeat = useCallback(
    async (values: PrintingBillCreateRequest) => {
      /**单据编号 */
      const { billNo } = form.getFieldsValue();
      if (billNo) {
        const params = {
          id,
          businessType: BillBusinessType.印刷申请单,
          billNo,
        };
        // NOTE:后端说复制不要id
        if (type === 1 && id) {
          delete params.id;
        }

        const res = await checkBillNoRepeated(params);
        if (res.success && res.data) {
          const { continues, continuesResultList } = res.data;
          if (continues && !continuesResultList?.length) {
            void handleFinish(values);
          } else {
            //展示校验不通过信息
            if (saveFailedReasonModalRef?.current) {
              saveFailedReasonModalRef?.current?.showModal(res.data);
            }
          }
        }
      }
    },
    [checkBillNoRepeated, form, handleFinish, id, type],
  );

  /** 新增编辑保存前校验 */
  const handleCheck = useCallback(
    async (params: PrintingBillCreateRequest) => {
      const res = await saveBeforeCheck(params);
      if (res.success && res.data) {
        const { continues, continuesResultList } = res.data;
        if (continues && !continuesResultList?.length) {
          void handleCheckBillNoRepeat(params);
        } else {
          //展示校验不通过信息
          if (saveFailedReasonModalRef?.current) {
            saveFailedReasonModalRef?.current?.showModal(res.data);
          }
        }
      }
    },
    [saveBeforeCheck, handleCheckBillNoRepeat],
  );

  const handleSave = useCallback(
    async (isDraft = false) => {
      isSaveDraftRef.current = isDraft;
      try {
        const values = await handleFormatValues(isDraft);
        if (values) {
          if (isDraft) {
            void handleFinish({
              ...values,
              billStatus: ApplyBillStatusType.草稿,
            });
          } else {
            void handleCheck({
              ...values,
              billStatus: ApplyBillStatusType.待接单,
            });
          }
        }
      } catch (error) {
        //
      }
    },
    [handleFormatValues, handleCheck, handleFinish],
  );

  /** 继续保存 */
  const handleSaveContinue = useCallback(
    async (list?: NewResultGoodsDTO[]) => {
      const { goodsDetail } = form.getFieldsValue();
      isSaveDraftRef.current = false;
      const values = await handleFormatValues(false);
      if (!values) {
        return;
      }
      if (list?.length && goodsDetail) {
        const newDataSource = cloneDeep(goodsDetail);
        // 将填入的固定成本设置进商品明细里面
        list.forEach((item) => {
          // 行号转换成索引
          const rowIndex = +item.rowNo - 1;
          newDataSource[rowIndex].handWriteCostPrice = item.handWriteCostPrice;
        });
        form.setFieldValue('goodsDetail', newDataSource);
        values.goodsDetail = newDataSource;
      }

      void handleCheckBillNoRepeat({
        ...values,
        billStatus: ApplyBillStatusType.待接单,
      });
    },
    [form, handleCheckBillNoRepeat, handleFormatValues],
  );

  /** 保存校验不通过-生成新的单据编号 */
  const onCreateReceiptNo = useCallback(async () => {
    const { businessType } = form.getFieldsValue();
    businessType && (await initReceiptNumber(businessType));
  }, [form, initReceiptNumber]);

  /** 保存校验不通过-手动修改单据编号 */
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

  /**通过业务员查询所属部门信息 */
  const getDepartmentByUser = useCallback(
    async (id?: string) => {
      if (id) {
        const res = await queryDepartmentByUser({ id });
        if (res.success && res.data) {
          const departmentIds = res.data?.map((item) => item.departmentId);
          departmentIds?.shift();
          if (departmentIds?.length) {
            form.setFieldValue('departmentId', departmentIds);
          }
        }
      }
    },
    [form, queryDepartmentByUser],
  );

  /**表单值变化 */
  const onValuesChange = useCallback(
    (values: PrintingBillCreateRequest) => {
      //单据编号改变
      if ('billNo' in values) {
        billNoRepeatRef.current = null;
      }
      //业务员改变
      if ('salesManId' in values) {
        void getDepartmentByUser(values['salesManId']);
      }
    },
    [getDepartmentByUser],
  );

  const initialValues = useMemo(() => {
    if (detailData) {
      if (type === 1 && detailData.billDateTime) {
        delete detailData.billDateTime;
      }
      return detailData;
    }

    const value: Partial<PrintingBillCreateRequest> = {
      businessType: BillBusinessType.印刷申请单,
      offerSample: false,
      printingPackageInfoList: [{ key: uuidv4() }],
      printingPackageCraftList: [{ key: uuidv4() }],
      printingReceiveAddressDetailList: [{ id: uuidv4(), receiveMethod: 1 }],
    };
    return value;
  }, [detailData, type]);

  const printingReceiveAddressValidator = useCallback(
    (_: unknown, list: { qty: string | number }[]) => {
      if (list?.length) {
        const printingQuantity = Number(form.getFieldValue('qty') || 0);
        const receiptNumSum = list.reduce(
          (sum, item) => sum + Number(item?.qty || 0),
          0,
        );
        if (printingQuantity > 0 && printingQuantity !== receiptNumSum) {
          return Promise.reject(new Error('收货数量合计必须等于印刷数量'));
        }
      }

      return Promise.resolve();
    },
    [form],
  );

  return {
    id,
    type,
    containerRef,
    saveFailedReasonModalRef,
    form,
    goodsDetailRef,
    printingInfoRef,
    printingCraftRef,
    deliveryAddressRef,
    billNoRepeatRef,
    initialValues,
    saveLoading,
    saveDraftLoading,
    detailData,
    goodsDetailRules,
    printingInfoRules,
    printingCraftRules,
    deliveryAddressRules,
    printingReceiveAddressValidator,
    getCurrentAnchor,
    onChange,
    handleAdd,
    handleCancel,
    handleSave,
    handleSaveContinue,
    onCreateReceiptNo,
    onEditReceiptNo,
    onValuesChange,
    ...rest,
  };
};
