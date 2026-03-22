import { useCallback, useMemo, useState } from 'react';
import { Form, Modal, msgSuccess } from '@slt/base-ui';
import { useCheckOpenPrintAssistant } from '@/hooks/bizHooks/print/useCheckStartPrintAssistant';
import { usePrintShipmentContext } from '@/pages/printShipment/context/PageContext';
import { BasicWebSocket } from '@/utils/basicWebSocket';
import { PrintToolCodeEnum, printToolInfo } from '@/constants/print';
import { parseJSON } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import {
  tmsWaybillPrintData,
  tmsWaybillPrintDataLogisticsCount,
  tmsWaybillPrintDataPreCheck,
  type QueryPrintParams,
  type WaybillPrintDataDTO,
} from '@slt/services';
import { batchOperationConfirm } from '@slt/biz-ui';
import {
  PrintType,
  type PrintModalProps,
  type PrintOrderInfoProps,
  type PrintPreviewMsgDTO,
} from '../types';
import { PrintStep, PrintTypeCn } from '../constants';
import { usePrintCallbackMsg } from './usePrintCallbackMsg';
import { PrintStatusEnum } from '@/pages/printShipment/constants';
export const usePrintModal = (props: PrintModalProps) => {
  const { printType } = props;
  const [visible, setVisible] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [printLoading, setPrintLoading] = useState(false);
  const [printStep, setPrintStep] = useState<PrintStep | null>(null);
  const [printOrderInfo, setPrintOrderInfo] =
    useState<PrintOrderInfoProps | null>(null);

  const [form] = Form.useForm();

  const { mutate: printPreCheck, isMutating: checkLoading } = useMutation(
    tmsWaybillPrintDataPreCheck,
  );
  const { mutate: queryPrintDataLogisticsCount } = useMutation(
    tmsWaybillPrintDataLogisticsCount,
  );
  const { mutate: queryPrintData } = useMutation(tmsWaybillPrintData);

  const { getPrintedDeliveryConfig, getCheckedRows, onReload } =
    usePrintShipmentContext();

  const { printNotifyRef, handlePrintCallbackMsg } = usePrintCallbackMsg();

  const btnText = useMemo(() => `打印${PrintTypeCn[printType]}`, [printType]);

  /**校验选中的订单是否存在物流单号 */
  const handleCheckLogisticsNo = useCallback(() => {
    const selectedRows = getCheckedRows()?.selectedRows;
    const result = selectedRows?.every((item) => item.logisticsNo);
    if (!result) {
      Modal.warning({
        title: '提示',
        content: '选中的订单中存在物流单号为空的订单，请先获取电子面单',
        okText: '关闭',
        okButtonProps: {
          type: 'default',
        },
      });
    }

    return result;
  }, [getCheckedRows]);

  /**打印物流单-校验选中的订单是否存在已经打印过 */
  const handleCheckPrintStatus = useCallback(() => {
    const selectedRows = getCheckedRows()?.selectedRows;
    return selectedRows?.some(
      (item) => item.printStatus === PrintStatusEnum.已打印,
    );
  }, [getCheckedRows]);

  /**打印物流单-获取物流公司对应的打印数量 */
  const getPrintDataLogisticsCount = useCallback(async () => {
    const selected = getCheckedRows();
    if (selected?.selectedRowKeys) {
      const res = await queryPrintDataLogisticsCount({
        orderIds: selected?.selectedRowKeys,
        templateType: printType,
      });
      if (res.success && res.data) {
        setPrintOrderInfo(res.data);
      }
    }
  }, [getCheckedRows, printType, queryPrintDataLogisticsCount]);

  /**打印物流单-其他校验 */
  const handleCheckOrderInfo = useCallback(async () => {
    const selected = getCheckedRows();
    if (selected?.selectedRowKeys) {
      const res = await printPreCheck({
        orderIds: selected?.selectedRowKeys,
        templateType: printType,
      });
      if (res.success) {
        const { allSuccess, total, success } = res?.data || {};
        //全部校验通过才能进行打印
        if (allSuccess && total === success) {
          /**检验通过获取打印展示信息 */
          void getPrintDataLogisticsCount();
          setPrintStep(PrintStep.StepPrintOrderInfo);
          setVisible(true);
        } else {
          batchOperationConfirm({
            response: res,
            tableId: 'batchOperateResultList',
            copyKey: 'key',
            reload: onReload,
            getTableColumns: () => [
              {
                title: '订单号',
                key: 'key',
                dataIndex: 'key',
                width: '40%',
              },
              {
                title: '失败原因',
                key: 'failReason',
                dataIndex: 'failReason',
                width: '50%',
              },
            ],
          });
        }
      }
    }
  }, [
    getCheckedRows,
    getPrintDataLogisticsCount,
    onReload,
    printPreCheck,
    printType,
  ]);

  const handleCheckBeforePrint = useCallback(() => {
    const selected = getCheckedRows();
    /**
     * 1、校验是否存在已打印的订单；
     * 2、其他校验；
     * */
    if (printType === PrintType.LogisticsBill) {
      if (handleCheckPrintStatus()) {
        setPrintStep(PrintStep.StepPrintRepeat);
        setVisible(true);
      } else {
        /**打印物流单-其他校验 */
        void handleCheckOrderInfo();
      }
    } else {
      /**打印发货单、汇总单 */
      setPrintOrderInfo({
        totalCount: selected?.selectedRows?.length,
      });
      setPrintStep(PrintStep.StepPrintOrderInfo);
      setVisible(true);
    }
  }, [getCheckedRows, handleCheckOrderInfo, handleCheckPrintStatus, printType]);

  const { loading: printAssistantCheckLoading, checkOpenPrintAssistant } =
    useCheckOpenPrintAssistant({
      afterReCheck: handleCheckBeforePrint,
    });

  const getSelectedPrintToolCodes = useCallback(() => {
    const selected = getCheckedRows();
    if (printType === PrintType.LogisticsBill) {
      const pintToolCodes = selected?.selectedRows?.map(
        (item) => item.waybillChannelNo,
      );
      return [...new Set(pintToolCodes)] as PrintToolCodeEnum[];
    } else {
      /**发货单、汇总单统一使用菜鸟组件打印 */
      return [PrintToolCodeEnum.CN];
    }
  }, [getCheckedRows, printType]);

  /**
   * 1、校验是否存在物流单号为空的订单（打印物流单时必须）；
   * 2、是否已启动对应的打印组件；
   */
  const showModal = useCallback(async () => {
    const selected = getCheckedRows();
    if (selected?.selectedRows) {
      if (
        (printType === PrintType.LogisticsBill && handleCheckLogisticsNo()) ||
        printType !== PrintType.LogisticsBill
      ) {
        /**根据勾选订单-平台类型检测是否已启动对应打印组件*/
        const pintToolCodes = getSelectedPrintToolCodes();
        const result = await checkOpenPrintAssistant(pintToolCodes);
        result && handleCheckBeforePrint();
      }
    }
  }, [
    checkOpenPrintAssistant,
    getCheckedRows,
    getSelectedPrintToolCodes,
    handleCheckBeforePrint,
    handleCheckLogisticsNo,
    printType,
  ]);

  const handleCancel = useCallback(() => {
    setVisible(false);
    setPrintStep(null);
    setPrintOrderInfo(null);
    setPreviewLoading(false);
    setPrintLoading(false);
    form.resetFields();
  }, [form]);

  /**获取打印数据 */
  const getPrintData = useCallback(
    async (preview: boolean) => {
      const selected = getCheckedRows();
      if (selected?.selectedRowKeys) {
        const params: QueryPrintParams = {
          templateType: printType,
          orderIds: selected?.selectedRowKeys,
          preview,
        };
        /**物流单-打印后是否直接发货 */
        if (printType === PrintType.LogisticsBill && !preview) {
          params.printAfterDelivery = getPrintedDeliveryConfig?.();
        }

        const res = await queryPrintData(params);
        return res;
      }
    },
    [getCheckedRows, getPrintedDeliveryConfig, printType, queryPrintData],
  );

  /**向打印组件发送数据 */
  const sendMessage = useCallback(
    (obj: {
      /**是否是预览 */
      isPreview: boolean;
      /**打印组件枚举 */
      printToolCodeList: PrintToolCodeEnum[];
      /**打印数据 */
      data: WaybillPrintDataDTO;
    }) => {
      const { isPreview, printToolCodeList, data } = obj;

      if (printToolCodeList?.length) {
        printToolCodeList.forEach((printToolCode) => {
          const { webSocketUrl } = printToolInfo[printToolCode] || {};
          const printDataList: string[] = data?.[printToolCode] || [];

          if (webSocketUrl && printDataList?.length) {
            printDataList?.forEach((printData: string) => {
              const params = {
                api: webSocketUrl,
                initSendData: printData,
                onMessageCallback: (value: string) => {
                  /**抛出错误信息提示 */
                  handlePrintCallbackMsg(printToolCode, value);

                  /**仅预览 */
                  if (isPreview) {
                    const obj = parseJSON<PrintPreviewMsgDTO>(value, 'object');
                    const { previewURL, previewUrl, previewImage, detailinfo } =
                      obj || {};
                    /** 菜鸟、有赞、抖音、拼多多、小红书-previewURL;微信小店-previewUrl */
                    const url = previewURL || previewUrl;
                    if (url) {
                      window.open(url);
                    } else if (
                      PrintToolCodeEnum.KS === printToolCode &&
                      previewImage?.length
                    ) {
                      previewImage?.[0] && window.open(previewImage[0]);
                    } else if (
                      PrintToolCodeEnum.JDWJ === printToolCode &&
                      detailinfo?.imgdata
                    ) {
                      const previewPage = window.open();
                      previewPage?.document?.write(`
                              <div style="text-align: center">
                              <img src="data:;base64,${detailinfo?.imgdata}" style="width:120mm;border:1px solid #000;" />
                              </div>
                          `);
                    }
                  }
                },
              };

              new BasicWebSocket(params);
            });
          }
        });
      }
    },
    [handlePrintCallbackMsg],
  );

  /**打印预览*/
  const handlePreview = useCallback(async () => {
    setPreviewLoading(true);
    const res = await getPrintData(true).finally(() =>
      setPreviewLoading(false),
    );
    if (res?.success && res?.data) {
      printNotifyRef.current = true;
      if (printType === PrintType.LogisticsBill) {
        /**物流单预览 */
        const printToolCodeList = Object.keys(res.data) as PrintToolCodeEnum[];
        sendMessage({
          isPreview: true,
          printToolCodeList,
          data: res.data,
        });
      } else {
        /**发货单、汇总单预览统一使用菜鸟组件 */
        sendMessage({
          isPreview: true,
          printToolCodeList: [PrintToolCodeEnum.CN],
          data: res.data,
        });
      }
    }
  }, [getPrintData, printNotifyRef, printType, sendMessage]);

  /**打印 */
  const handlePrint = useCallback(async () => {
    setPrintLoading(true);
    const res = await getPrintData(false).finally(() => setPrintLoading(false));
    if (res?.success && res?.data) {
      printNotifyRef.current = true;
      const printToolCodeList = Object.keys(res.data) as PrintToolCodeEnum[];
      if (printToolCodeList?.length) {
        msgSuccess('打印处理中，请稍后');
        sendMessage({
          isPreview: false,
          printToolCodeList,
          data: res.data,
        });
        handleCancel();
      }
    }
  }, [getPrintData, handleCancel, printNotifyRef, sendMessage]);

  const handleOk = useCallback(() => {
    if (printStep === PrintStep.StepPrintRepeat) {
      void form.validateFields().then(() => {
        /**打印物流单-其他校验 */
        void handleCheckOrderInfo();
      });
    } else {
      void handlePrint();
    }
  }, [form, handleCheckOrderInfo, handlePrint, printStep]);

  return {
    ...props,
    form,
    visible,
    btnText,
    printStep,
    printOrderInfo,
    printAssistantCheckLoading,
    checkLoading,
    previewLoading,
    printLoading,
    showModal,
    handleOk,
    handleCancel,
    handlePreview,
  };
};
