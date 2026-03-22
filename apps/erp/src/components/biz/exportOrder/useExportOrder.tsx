import { useCallback, useRef, useState } from 'react';
import { isEmpty } from 'lodash-es';
import {
  Form,
  msgSuccess,
  msgWarn,
  Typography,
  useAuthProps,
} from '@slt/base-ui';
import { ExportBusinessType, getExportColumnsParams } from '@slt/biz-ui';
import { bossTaskExport } from '@slt/services';
import { useMutation } from '@slt/net-query';
import { SmsCodeSceneType } from '@slt/utils';
import { useUserInfo } from '@/store/system';
import { useOpenTab } from '@/hooks/useOpenTab';
import type { ExportCheckRef } from './ExportCheck';
import type {
  ExportCheckParams,
  ExportFormParams,
  ExportOrderProps,
} from './types';
import { defaultReceiverInfoColumns } from './constants';
import { useRefreshUserInfo } from '@/hooks/useRefreshUserInfo';
import { useUploadDropState } from '@/hooks/useUploadDropState';
import type { CommonRecord } from '@slt/base-utils';

export const useExportOrder = <
  T extends CommonRecord,
  P extends CommonRecord,
  D extends CommonRecord,
>(
  options: ExportOrderProps<T, P, D>,
) => {
  const {
    showReceiptInfo,
    tableRef,
    listColumns,
    idListKey,
    detailColumns,
    receiverInfoColumns = defaultReceiverInfoColumns,
    queryParams,
    exportType,
    extraValues,
    tableId,
    detailTableId,
  } = options;
  const [visible, setVisible] = useState(false);
  const [selectedNum, setSelectedNum] = useState(0);
  const [needExportDetail, setNeedExportDetail] = useState(false);
  const [form] = Form.useForm<ExportFormParams>();

  const exportCheckRef = useRef<ExportCheckRef>(null);

  const userInfo = useUserInfo();
  const { refreshUserInfo } = useRefreshUserInfo();

  const { setDot } = useUploadDropState();
  const { hasAuth: hasRecipientAuth } = useAuthProps({
    authId: '2301', //导出收件人信息
  });

  const { openTab } = useOpenTab();

  const { mutate: exportTask, isMutating: isLoading } =
    useMutation(bossTaskExport);

  /**校验是否设置有查询条件 */
  const checkHasQueryParams = useCallback(
    (queryCondition: Record<string, unknown>) => {
      /**必须设置一个查询条件，以下查询条件排除 */
      const excludeKeys = [
        'logisticsNoFlag',
        'wordsFlag',
        'buyerWordsFlag',
        'sellerWordsFlag',
        'remarkFlag',
        'page',
        'pageSize',
      ];
      return Object.keys(queryCondition).some((key) => {
        const value = queryCondition?.[key];
        return !excludeKeys.includes(key) && !isEmpty(value);
      });
    },
    [],
  );

  const showModal = useCallback(
    (needExportDetail = false) => {
      const { selectedRowKeys = [] } =
        tableRef?.current?.getSelectedRows() || {};
      const hasQueryParams = checkHasQueryParams(queryParams);

      if (!selectedRowKeys?.length && !hasQueryParams) {
        msgWarn('请先输入查询条件或勾选需要导出的订单');
      } else {
        setVisible(true);
        setSelectedNum(selectedRowKeys?.length || 0);
        setNeedExportDetail(needExportDetail);
        form.setFieldsValue({
          orderRangeType: selectedRowKeys?.length ? 1 : 2,
        });
      }
    },
    [tableRef, queryParams, checkHasQueryParams, form],
  );

  const handleCancel = useCallback(() => {
    form.resetFields();
    setVisible(false);
    setSelectedNum(0);
    setNeedExportDetail(false);
  }, [form]);

  /**导出订单 */
  const handleExportOrder = useCallback(
    async (extraParams?: ExportCheckParams) => {
      const { orderRangeType, includeReceiptInfo, bomExportType } =
        await form.validateFields();
      const { selectedRowKeys = [] } =
        tableRef?.current?.getSelectedRows() || {};

      const newColumns = [...listColumns];
      /**是否需要导出收货信息 */
      if (includeReceiptInfo === 2) {
        newColumns.push(...receiverInfoColumns);
      }

      const exportColumns = getExportColumnsParams({
        tableId,
        columns: newColumns,
        relatedTable: needExportDetail
          ? {
              id: detailTableId,
              columns: detailColumns,
            }
          : undefined,
      });

      const sortParams = tableRef?.current?.getSortParams() || {};
      const queryConditionParams =
        orderRangeType === 1
          ? {
              [idListKey]: selectedRowKeys,
              page: 1,
              pageSize: 10000, //后端要求的参数
              ...sortParams,
            }
          : {
              ...queryParams,
              ...sortParams,
              page: 1,
            };

      const params = {
        templateId: exportType,
        fileName: ExportBusinessType[exportType],
        queryCondition: queryConditionParams,
        detailQueryCondition: needExportDetail
          ? {
              bomExportType,
            }
          : undefined,
        ...exportColumns,
        ...(extraParams || {}),
        ...(extraValues || {}),
      };
      const res = await exportTask(params);
      if (res.success) {
        setDot(true);
        void refreshUserInfo();
        handleCancel();
        msgSuccess(
          <Typography.Text>
            导出成功，
            <Typography.Link
              onClick={() => {
                openTab('/exportResult', {
                  search: { businessType: exportType },
                });
              }}
            >
              导出结果查询
            </Typography.Link>
          </Typography.Text>,
        );
      }
    },
    [
      form,
      tableRef,
      listColumns,
      needExportDetail,
      detailColumns,
      exportType,
      queryParams,
      extraValues,
      idListKey,
      tableId,
      detailTableId,
      receiverInfoColumns,
      exportTask,
      setDot,
      refreshUserInfo,
      handleCancel,
      openTab,
    ],
  );

  const handleOk = useCallback(async () => {
    const { orderRangeType, includeReceiptInfo } = await form.validateFields();
    if (orderRangeType === 2) {
      const hasQueryParams = checkHasQueryParams(queryParams);
      if (!tableRef.current?.getDataSource()?.length) {
        msgWarn('列表数据为空，导出失败');
        return;
      } else if (!hasQueryParams) {
        msgWarn('请先设置查询条件');
        return;
      }
    }

    /**直接导出无需验证码校验情况：
     * 1、不包含收货信息
     * 2、包含收货信息，且已校验过的
     */
    if (
      !includeReceiptInfo ||
      includeReceiptInfo === 1 ||
      (includeReceiptInfo === 2 && userInfo?.allowExport)
    ) {
      void handleExportOrder();
    } else {
      showReceiptInfo && exportCheckRef.current?.showExportCheckModal();
    }
  }, [
    checkHasQueryParams,
    form,
    queryParams,
    handleExportOrder,
    tableRef,
    userInfo?.allowExport,
    showReceiptInfo,
  ]);

  /**导出手机号验证校验回调 */
  const handleCheckCallback = useCallback(
    (code: string) => {
      const newParams = {
        exportVerificationDTO: {
          code,
          mobile: userInfo?.adminMobile,
          verificationType: 1, //短信验证固定传1
          smsCodeScene: SmsCodeSceneType['数据导出'],
        },
      };

      void handleExportOrder(newParams);
    },
    [handleExportOrder, userInfo?.adminMobile],
  );

  return {
    hasRecipientAuth,
    tableRef,
    visible,
    form,
    selectedNum,
    isLoading,
    exportCheckRef,
    userInfo,
    needExportDetail,
    showModal,
    handleCancel,
    handleOk,
    handleCheckCallback,
  };
};
