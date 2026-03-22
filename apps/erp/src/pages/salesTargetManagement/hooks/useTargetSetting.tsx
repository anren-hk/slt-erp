import type { FormItemOptions } from '@/layout/formLayout/types';
import {
  ConfigForm,
  Form,
  Modal,
  msgSuccess,
  msgWarn,
  Row,
  type EditableTableRef,
} from '@slt/base-ui';
import {
  getTargetSettingBaseCommonInfo,
  getTargetSettingInfo,
} from '../utils/formConfig';
import { TargetSettingDetailTable } from '../components/targetSettingDetailTable/TargetSettingDetailTable';
import {
  AssessmentDimensionEnumObj,
  AssessmentTimeMethodEnumObj,
  type SalesTargetSettingProps,
  type StockSaleTargetCreateParamsFormValue,
} from '../types';
import { useMutation } from '@slt/net-query';
import {
  stockSalesTargetCheckDuplicate,
  stockSalesTargetDetail,
  stockSaleTargetCreateOrUpdate,
  type StockSaleTargetCreateParams,
} from '@slt/services';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  getDefaultDataByTypeSelect,
  getValidateMessage,
  handleFormatFormData,
  handleFormatResData,
} from '../utils';
import { useEditableTableValidatorRules } from '@slt/biz-ui';
import { useActions } from '@/store/system';
import { MESSAGE_DURATION } from '../utils/constants';
import { DecomposeConfirm } from '../components/DecomposeConfirm';
import { useDepartmentSelectState } from '../components/targetSettingDetailTable/hooks/useDepartmentSelectState';
import { useShopSelectState } from '../components/targetSettingDetailTable/hooks/useShopSelectState';
import { useGoodSelectState } from '../components/targetSettingDetailTable/hooks/useGoodSelectState';
import { zeroNumber } from '@slt/utils';

export const useTargetSetting = (options: SalesTargetSettingProps) => {
  const { id, type, isCopy = false } = options;
  const { closeAndRefreshPrevTab, updateFormValueToLatest } = useActions();
  const { mutate: mutateStockSaleTargetDetail } = useMutation(
    stockSalesTargetDetail,
  );
  const { mutate: mutateStockSaleTargetCreateOrUpdate } = useMutation(
    stockSaleTargetCreateOrUpdate,
  );
  const { mutate: mutateStockSalesTargetCheckDuplicate } = useMutation(
    stockSalesTargetCheckDuplicate,
  );
  const [form] = Form.useForm<StockSaleTargetCreateParamsFormValue>();
  const {
    assessType = AssessmentTimeMethodEnumObj.按年,
    assessDimension = AssessmentDimensionEnumObj.公司,
    assessIndex,
    decomposeDept,
    decomposeShop,
    decomposeMonth,
    totalTarget,
    detailList,
  } = Form.useWatch([], form) || {};
  const editableTableRef = useRef<EditableTableRef>(null);
  const { rules } = useEditableTableValidatorRules({
    emptyMsg: '请添加',
    editableTableRef,
    hasChildren: true,
  });
  // 详情列表是否编辑过
  const isHasEdit = useRef(false);
  const departmentState = useDepartmentSelectState();
  const shopState = useShopSelectState();
  const goodState = useGoodSelectState();

  const providerValue = useMemo(
    () => ({ ...departmentState, ...shopState, ...goodState }),
    [departmentState, shopState, goodState],
  );

  const isView = useMemo(() => type === 'View', [type]);

  /** 不需要展示详情表格的情况 */
  const noShowDetailTable = useMemo(
    () =>
      assessDimension === AssessmentDimensionEnumObj.公司 &&
      !(decomposeDept || decomposeShop || decomposeMonth),
    [assessDimension, decomposeDept, decomposeShop, decomposeMonth],
  );

  /** 处理编辑和查看详情时的数据获取 */
  const getFormInitValues = useCallback(
    async (isCopy = false) => {
      if (id) {
        const res = await mutateStockSaleTargetDetail({ salesTargetId: id });
        if (res?.data && res.success) {
          const newData = handleFormatResData({
            data: res.data,
            isCopy,
            shopOptions: shopState.shopOptions,
            updateDepartmentSelection:
              departmentState.updateDepartmentSelection,
            updateGoodSelection: goodState.updateGoodSelection,
            updateShopSelection: shopState.updateShopSelection,
          });
          form.setFieldsValue(newData);
          // 处理编辑页面未变更信息点击取消，不应该弹窗提示保存
          updateFormValueToLatest();
        }
      }
    },
    // NOTE：不能依赖state
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      id,
      form,
      mutateStockSaleTargetDetail,
      updateFormValueToLatest,
      shopState.shopOptions,
    ],
  );

  /** 获取详情表格的默认值 */
  const getFormDefaultValues = useCallback(
    (options: {
      assessDimension: number;
      isSplitToDepartment: boolean;
      isSplitToStore: boolean;
      isSplitToMonth: boolean;
    }) => {
      const {
        assessDimension,
        isSplitToDepartment,
        isSplitToStore,
        isSplitToMonth,
      } = options;
      // 根据不同情况，设置表格的默认值
      const detailDefaultValues = getDefaultDataByTypeSelect({
        assessDimension,
        isSplitToDepartment,
        isSplitToStore,
        isSplitToMonth,
      });
      form.setFieldValue('detailList', detailDefaultValues);
      isHasEdit.current = false;
    },
    [form],
  );

  useEffect(() => {
    if (type !== 'Add' || isCopy) {
      void getFormInitValues(isCopy);
    } else {
      getFormDefaultValues({
        assessDimension: AssessmentDimensionEnumObj.公司,
        isSplitToDepartment: false,
        isSplitToStore: false,
        isSplitToMonth: true,
      });
    }
  }, [type, isCopy, getFormInitValues, getFormDefaultValues]);

  const formItemList: FormItemOptions[] = useMemo(() => {
    return [
      {
        key: 'baseInfo',
        href: '#baseInfo',
        title: '基本信息',
        itemElement: (
          <>
            <ConfigForm
              proportion={1}
              list={getTargetSettingBaseCommonInfo({
                form,
                isView,
                isHasEdit,
                getFormDefaultValues,
              })}
            />
            <DecomposeConfirm
              isHasEdit={isHasEdit}
              isView={isView}
              form={form}
              assessType={assessType}
              assessDimension={assessDimension}
              decomposeDept={decomposeDept}
              decomposeShop={decomposeShop}
              getFormDefaultValues={getFormDefaultValues}
            />
          </>
        ),
      },
      {
        key: 'targetSetting',
        href: '#targetSetting',
        title: '目标设置',
        itemElement: (
          <>
            <ConfigForm
              proportion={2}
              list={getTargetSettingInfo({
                totalTarget,
                detailList,
                assessIndex,
                assessType,
                assessDimension,
                decomposeMonth: !!decomposeMonth,
                decomposeShop: !!decomposeShop,
                form,
                noShowDetailTable,
              })}
            />
            {!noShowDetailTable ? (
              <Row>
                <Form.Item name="detailList" rules={rules} className="w-full">
                  <TargetSettingDetailTable
                    isView={isView}
                    assessIndex={assessIndex}
                    assessType={assessType}
                    assessDimension={assessDimension}
                    decomposeDept={!!decomposeDept}
                    decomposeShop={!!decomposeShop}
                    decomposeMonth={!!decomposeMonth}
                    totalTarget={totalTarget}
                    editableTableRef={editableTableRef}
                    isHasEdit={isHasEdit}
                  />
                </Form.Item>
              </Row>
            ) : null}
          </>
        ),
      },
    ];
  }, [
    form,
    assessIndex,
    assessDimension,
    assessType,
    decomposeDept,
    decomposeShop,
    decomposeMonth,
    totalTarget,
    noShowDetailTable,
    rules,
    getFormDefaultValues,
    isView,
    detailList,
  ]);

  const handleSave = useCallback(
    async (requestParams: StockSaleTargetCreateParams) => {
      const res = await mutateStockSaleTargetCreateOrUpdate(requestParams);
      if (res.success) {
        msgSuccess('保存成功');
        closeAndRefreshPrevTab();
      }
    },
    [mutateStockSaleTargetCreateOrUpdate, closeAndRefreshPrevTab],
  );

  const onFinish = useCallback(
    async (values: StockSaleTargetCreateParamsFormValue) => {
      const targetId = id && !isCopy ? id : undefined;
      const newValues = { ...values, id: targetId };
      const { totalTarget } = newValues;
      if (!totalTarget) {
        msgWarn('目标金额不能为0');
        return;
      }

      const checkedMsg = getValidateMessage(newValues);
      if (checkedMsg) {
        msgWarn(checkedMsg, MESSAGE_DURATION);
        return;
      }

      const requestParams = handleFormatFormData(newValues);
      const {
        assessDimension,
        assessIndex,
        timeRange,
        decomposeDept,
        decomposeShop,
        decomposeMonth,
      } = requestParams;
      const checkResult = await mutateStockSalesTargetCheckDuplicate({
        assessDimension,
        assessIndex,
        timeRange,
        decomposeDept: decomposeDept ?? zeroNumber,
        decomposeShop: decomposeShop ?? zeroNumber,
        decomposeMonth: decomposeMonth ?? zeroNumber,
        id: targetId,
      });
      if (!checkResult.success) {
        return;
      }

      if (checkResult.data) {
        const targetName = checkResult.data;
        Modal.confirm({
          title: '提示',
          content: `校验到当前【考核时间】+【考核指标】+【考核维度】已设置过销售目标（${targetName}），请确认是否要继续重复创建？`,
          onOk: () => {
            void handleSave(requestParams);
          },
        });
        return;
      }

      void handleSave(requestParams);
    },
    [mutateStockSalesTargetCheckDuplicate, handleSave, id, isCopy],
  );

  return {
    isHasEdit,
    isView,
    form,
    formItemList,
    providerValue,
    onFinish,
  };
};
