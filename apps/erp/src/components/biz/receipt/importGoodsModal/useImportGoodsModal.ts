import { useCallback, useState } from 'react';
import { msgSuccess, msgWarn, type IUploadFile } from '@slt/base-ui';
import {
  billBillGoodsImportTaskCreate,
  billBillGoodsImportTaskResult,
  type BasicGoodsPageSkuDTO,
  type BillGoodsImportListDTO,
} from '@slt/services';
import { net } from '@slt/net';
import { maxBillDetailRows } from '@/constants/bill';
import type { ImportGoodsModalProps, ImportResultDTO } from './types';
import { ImportStatus } from './constants';
import {
  billImportGoodsTemplateUrl,
  billImportGoodsTemplateUrlWithTax,
} from '@slt/biz-ui';
import { useOpenTaxRate } from '@/store/system';

export const useImportGoodsModal = (props: ImportGoodsModalProps) => {
  const {
    getImportGoodsList,
    billType,
    selectedNum = 0,
    maxNum = maxBillDetailRows,
    needCheckTax = false,
  } = props;
  const [importLoading, setImportLoading] = useState<boolean>(false);
  const [importResult, setImportResult] = useState<ImportResultDTO>({
    resultVisible: false,
    successNum: 0,
    failNum: 0,
    totalNum: 0,
  });
  const openTaxRate = useOpenTaxRate();

  const formatField = useCallback((item: BillGoodsImportListDTO) => {
    return {
      ...item,
      goodsNum: item?.num ? Number(item?.num) : undefined,
      goodsNo: item?.goodsCode,
      id: item?.skuId,
      goodsSkuName: item?.skuName,
      goodsSkuNo: item?.skuCode,
      costAmount: item?.costPrice ? Number(item?.costPrice) : undefined, //折前单价
      discount: item?.discount ? Number(item?.discount) : undefined, //折扣
      apportionmentRatio: item?.apportionmentRatio
        ? Number(item?.apportionmentRatio)
        : undefined, //子商品比例
      gift: item?.isGift, //是否赠品
    };
  }, []);

  /**
   * 轮询接口状态检测
   * @param taskId 任务ID
   * @param interval 轮询间隔(毫秒)
   * @param maxRetries 最大重试次数
   */
  const pollTaskStatus = useCallback(
    async (
      taskId: string,
      interval = 2000,
      maxRetries = 50,
      currentRetry = 0,
    ): Promise<void> => {
      try {
        const res = await net.fetch(
          billBillGoodsImportTaskResult({ taskId, billType }),
        );
        if (!res.success) {
          setImportLoading(false);
          return Promise.reject(new Error('任务执行失败'));
        }

        const {
          status = 1,
          failNum = 0,
          successNum = 0,
          totalNum = 0,
          failFileUrl,
          successList = [],
          execErrorMsg = '导入失败，请重试',
        } = res.data || {};

        if (status > 1) {
          setImportLoading(false);
          setImportResult({
            failNum,
            successNum,
            totalNum,
            failFileUrl,
            resultVisible: failNum > 0,
          });
          if (status === ImportStatus.处理成功) {
            if (successNum > 0 && successList?.length) {
              msgSuccess('导入成功');
            }

            /**将字段映射为与选择商品弹窗中一致，方便复用选择商品回调方法 */
            const newList =
              (successList?.map((item) => {
                const { subGoodsList } = item || {};

                /**子商品列表 */
                const newSubGoodsList = subGoodsList?.map((item2) =>
                  formatField(item2),
                );

                return {
                  ...formatField(item),
                  subGoodsList: newSubGoodsList, //子商品列表
                };
              }) as unknown as BasicGoodsPageSkuDTO[]) || [];
            getImportGoodsList(newList);
          } else if (status === ImportStatus.处理失败) {
            msgWarn(execErrorMsg);
          }
          return;
        }

        if (currentRetry >= maxRetries) {
          setImportLoading(false);
          return Promise.reject('轮询超时');
        }

        await new Promise((resolve) => setTimeout(resolve, interval));
        return pollTaskStatus(taskId, interval, maxRetries, currentRetry + 1);
      } catch (error) {
        if (currentRetry >= maxRetries) {
          setImportLoading(false);
          return Promise.reject(`任务轮询超时（${maxRetries}次尝试）`);
        }

        await new Promise((resolve) => setTimeout(resolve, interval));
        return pollTaskStatus(taskId, interval, maxRetries, currentRetry + 1);
      }
    },
    [billType, formatField, getImportGoodsList],
  );

  /**导入商品 */
  const handleImport = useCallback(
    async (fileInfo: IUploadFile | undefined, cb?: () => void) => {
      if (fileInfo?.url) {
        setImportLoading(true);
        /***这里首先调用billPurchaseImportTaskId接口，获取任务id */
        const res = await net.fetch(
          billBillGoodsImportTaskCreate({
            fileUrl: fileInfo.url,
            supportMaxSize: maxNum - selectedNum,
            billType,
          }),
        );
        /** 然后需要根据taskId轮询billPurchaseImportResult这个接口得结果进行轮询 */
        if (res.success && res.data) {
          try {
            await pollTaskStatus(res.data);
            cb?.();
          } catch (error) {
            setImportLoading(false);
          }
        } else {
          setImportLoading(false);
        }
      }
    },
    [billType, maxNum, pollTaskStatus, selectedNum],
  );

  const onCloseResultModal = useCallback(() => {
    setImportResult((prev: ImportResultDTO) => ({
      ...prev,
      resultVisible: false,
    }));
  }, []);

  /** 导入模板链接 */
  const getImportTemplateUrl = useCallback(() => {
    return needCheckTax && openTaxRate
      ? billImportGoodsTemplateUrlWithTax[billType]
      : billImportGoodsTemplateUrl[billType];
  }, [billType, needCheckTax, openTaxRate]);

  return {
    ...props,
    importLoading,
    importResult,
    handleImport,
    onCloseResultModal,
    getImportTemplateUrl,
  };
};
