import { useCallback, useRef, useState } from 'react';
import { cloneDeep, isNil, omit } from 'lodash-es';
import {
  Button,
  Flex,
  Form,
  msgSuccess,
  msgWarn,
  notification,
  Progress,
  Typography,
  usePageContext,
  type DefaultOptionType,
  type EditableTableRef,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  basicAddSpecialPrice,
  basicDistributionPriceConfigSpecialAddDistribution,
  basicQueryDistributionGoodsListSkuMultiplePrice,
  basicQueryDistributionGoodsPriceConfigUpdateBatchV2,
  type BasicGoodsPageSkuDTO,
  type DistributionPriceConfigDetailRequest,
  type DistributionPriceConfigSpecialAddDistributionResponse,
} from '@slt/services';
import {
  UpdateType,
  type AddSpecialPriceFormValues,
  type AddSpecialPriceProps,
  type GoodsSpecialPriceDTO,
  type ValuesType,
} from '../../../types';
import {
  useEditableTableValidatorRules,
  useInterfacePolling,
} from '@slt/biz-ui';
import { parseJSON, retainNumberTwoDecimal } from '@slt/base-utils';
import { CooperativeStatusEnum, genTabContainerId } from '@slt/utils';
import {
  calcFormulaPrice,
  priceTypeObj,
} from '@/pages/distributionPrice/utils';
import type { SyncGoodsResultModalRefProps } from '../syncGoodsResultModal/SyncGoodsResultModal';
import { mergeGoodsWithPriceData } from '@/pages/supplierCostPrice/component/addSpecialPrice/useAddSpecialPrice';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';

export const useAddSpecialPrice = (props: AddSpecialPriceProps) => {
  const { tableRef, isEdit, sceneType = 'row', record, ...rest } = props;
  const [visible, setVisible] = useState(false);
  const [dataSource, setDataSource] = useState<GoodsSpecialPriceDTO[]>([]);
  const [hasCooperationDistributor, setHasCooperationDistributor] =
    useState(false);

  const [form] = Form.useForm<AddSpecialPriceFormValues>();

  const { batchSetRevealWhileEditing } = useCostAuthContext();

  const editableTableRef = useRef<EditableTableRef>(null);
  const syncGoodsResultRef = useRef<SyncGoodsResultModalRefProps>(null);

  const { mutate: addSpecialPrice, isMutating: isLoading } =
    useMutation(basicAddSpecialPrice);
  const { mutate: editSpecialPrice } = useMutation(
    basicQueryDistributionGoodsPriceConfigUpdateBatchV2,
  );

  const { mutate: syncGoodsToDistribution } = useMutation(
    basicDistributionPriceConfigSpecialAddDistribution,
  );

  const { mutate: goodsListSkuMultiplePricMutate } = useMutation(
    basicQueryDistributionGoodsListSkuMultiplePrice,
  );

  const { id: pageId } = usePageContext();
  const tabContainerId = genTabContainerId(pageId);

  /**批量修改特殊价时，当前选择的价格类型 */
  const [currentBatchBasicPrice, setCurrentBatchBasicPrice] =
    useState<string>('');

  const [notificationApi, notificationContextHolder] =
    notification.useNotification({
      getContainer: () =>
        document.getElementById(tabContainerId as string) as HTMLElement,
    });

  const { startPolling, stopPolling } = useInterfacePolling<
    string,
    DistributionPriceConfigSpecialAddDistributionResponse
  >({
    request: syncGoodsToDistribution,
  });

  const { rules } = useEditableTableValidatorRules({
    emptyMsg: '请至少添加一个商品',
    editableTableRef,
  });

  const setGoodsListFieldsValue = useCallback(
    (list: GoodsSpecialPriceDTO[]) => {
      form.setFieldsValue({
        goodsList: list,
      });
    },
    [form],
  );

  const fetchAndMergeGoodsPriceData = useCallback(
    async (goodsList: any[], ids: string, idFliedName: string = 'skuId') => {
      const res = await goodsListSkuMultiplePricMutate({ ids });
      const dataSource = mergeGoodsWithPriceData(
        goodsList.map((val) => omit(val, 'referenceCost')),
        res.data,
        idFliedName,
        {
          costPrice2: 'referenceCost',
        },
      );

      setDataSource(dataSource);
      setGoodsListFieldsValue(dataSource);
    },
    [goodsListSkuMultiplePricMutate, setGoodsListFieldsValue],
  );

  const showModal = useCallback(() => {
    if (isEdit) {
      if (sceneType !== 'batch') {
        void fetchAndMergeGoodsPriceData([record], record.skuId);
      } else {
        const selectRows = tableRef?.current?.getSelectedRows()?.selectedRows;
        if (!selectRows?.length) {
          msgWarn('请先勾选数据');
          return;
        }

        void fetchAndMergeGoodsPriceData(
          selectRows,
          selectRows?.map((val) => val.skuId)?.join(','),
        );
      }
    }

    setVisible(true);
  }, [fetchAndMergeGoodsPriceData, isEdit, record, sceneType, tableRef]);

  const handleCancel = useCallback(() => {
    setVisible(false);
    form.resetFields();
    setDataSource([]);
    setHasCooperationDistributor(false);
    setCurrentBatchBasicPrice('');
  }, [form]);

  const onReload = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  const handleBatchModify = useCallback(
    (key: string, val?: number | ValuesType) => {
      let newList = [...dataSource];
      if (typeof val === 'undefined' || typeof val === 'number') {
        newList = dataSource.map((item) => ({ ...item, [key]: val }));
      } else {
        newList = dataSource.map((item) => {
          let calcValue = undefined;
          if (val.updateType === UpdateType.DirectModify) {
            calcValue = val.specialPrice;
          } else if (val.updateType === UpdateType.FormulaModify) {
            setCurrentBatchBasicPrice(
              priceTypeObj[val?.calculation?.basicPrice]?.label,
            );
            calcValue = calcFormulaPrice({
              skuInfo: item,
              formula: val.calculation,
            });
          }
          return {
            ...item,
            [key]: calcValue,
          };
        });

        if (val.updateType === UpdateType.DirectModify) {
          // 直接修改显示全部
          batchSetRevealWhileEditing(newList, 'id', true);
        }
      }

      const invalidList = newList.filter(
        (item) => item.specialPrice === undefined || item.specialPrice < 0,
      );
      const validList = newList.filter(
        (item) => item.specialPrice !== undefined && item.specialPrice >= 0,
      );

      invalidList.sort((a, b) => {
        if (a?.goodsNo < b?.goodsNo) {
          return -1;
        }
        if (a?.goodsNo > b?.goodsNo) {
          return 1;
        }
        return 0;
      });

      newList = [...invalidList, ...validList];

      setDataSource(() => newList.map((val) => ({ ...val, batch: true })));
      setGoodsListFieldsValue(newList);
      setTimeout(() => {
        void editableTableRef?.current?.validateFields();
      }, 0);
    },
    [batchSetRevealWhileEditing, dataSource, setGoodsListFieldsValue],
  );

  const onSelectedGoods = useCallback(
    (list: BasicGoodsPageSkuDTO[]) => {
      const listIdMap = new Map(list?.map((item) => [item.id, item]) || []);

      const updatedDataSource =
        dataSource?.filter((item) => listIdMap.has(item.id)) || [];

      const existingIds = new Set(dataSource?.map((item) => item.id) || []);
      const filteredList = list
        ?.filter((item) => {
          return !existingIds.has(item.id);
        })
        ?.map((item) => {
          return {
            ...item,
            specialDiscount: 1,
          };
        });
      const newList = [...updatedDataSource, ...filteredList];
      void fetchAndMergeGoodsPriceData(
        newList,
        newList.map((val) => val.id)?.join(','),
        'id',
      );
    },
    [dataSource, fetchAndMergeGoodsPriceData],
  );

  const onDelete = useCallback(
    (index?: number) => {
      if (!isNil(index)) {
        const newList = cloneDeep(dataSource);
        newList.splice(index, 1);
        setDataSource(newList);
        setGoodsListFieldsValue(newList);
      }
    },
    [dataSource, setGoodsListFieldsValue],
  );

  const onRowDataChange = useCallback(
    (row?: GoodsSpecialPriceDTO, list?: GoodsSpecialPriceDTO[]) => {
      if (list) {
        setDataSource(list);
        setGoodsListFieldsValue(list);
      }
    },
    [setGoodsListFieldsValue],
  );

  /** 同步生成下游的分销商品任务进度查询 */
  const querySyncGoodsProgress = useCallback(
    (taskId: string) => {
      startPolling(taskId, (data, uid) => {
        if (data) {
          const {
            complete,
            total = 0,
            success = 0,
            fail = 0,
            failList = [],
          } = data || {};

          complete && stopPolling(uid);

          notificationApi?.open({
            key: taskId,
            style: { width: 300 },
            placement: 'bottomRight',
            message: '任务执行中',
            duration: null,
            description: (
              <Flex vertical gap={8}>
                <Typography.Text className="text-sm font-strong">
                  特殊价新增成功，正在同步生成下游的分销商品
                </Typography.Text>
                <Flex gap={16}>
                  <Typography.Text className="text-sm font-strong">
                    商品数量：{total}
                  </Typography.Text>
                  <Typography.Text className="text-sm font-strong">
                    成功：<span className="text-success">{success}</span>
                  </Typography.Text>
                  <Typography.Text className="text-sm font-strong">
                    失败：<span className="text-error">{fail}</span>
                  </Typography.Text>
                </Flex>
                <Progress
                  percent={retainNumberTwoDecimal(
                    ((success + fail) / total) * 100,
                  )}
                />
                {complete && !!failList?.length ? (
                  <Flex justify="end" className="mt-xs">
                    <Button
                      size="small"
                      type="primary"
                      onClick={() => {
                        syncGoodsResultRef.current?.showModal(failList);
                      }}
                    >
                      查看失败商品
                    </Button>
                  </Flex>
                ) : null}
              </Flex>
            ),
            onClose: () => {
              stopPolling(uid);
              notification.destroy(taskId);
            },
          });
        }
      });
    },
    [notificationApi, startPolling, stopPolling],
  );

  const handleOk = useCallback(() => {
    void form.validateFields().then(async (values) => {
      if (!dataSource?.length) {
        msgWarn('请先添加商品');
        return;
      }

      const { autoDistribution, distributionIds } = values;
      const detailRequests = dataSource?.map((item) => {
        const { id, goodsId, specialPrice, specialDiscount } = item;
        return {
          goodsId,
          skuId: id,
          specialPrice,
          specialDiscount,
          ...(isEdit ? { id } : {}),
        };
      }) as DistributionPriceConfigDetailRequest[];
      const params = {
        autoDistribution,
        distributionIds,
        detailRequests,
      };
      const res = isEdit
        ? await editSpecialPrice({
            detailRequests: params.detailRequests,
          })
        : await addSpecialPrice(params);
      if (res.success) {
        const { taskId } = res.data || {};
        msgSuccess(isEdit ? '编辑成功' : '新增成功');
        onReload();
        handleCancel();
        if (autoDistribution && taskId) {
          void querySyncGoodsProgress(taskId);
        }
      }
    });
  }, [
    addSpecialPrice,
    dataSource,
    editSpecialPrice,
    form,
    handleCancel,
    isEdit,
    onReload,
    querySyncGoodsProgress,
  ]);

  /**客户下拉框改变 */
  const onDistributionChange = useCallback(
    (ids: string[], options: DefaultOptionType | DefaultOptionType[]) => {
      const result = (options as DefaultOptionType[])?.find((item) => {
        const { cooperationStatus } = parseJSON<{ cooperationStatus: number }>(
          item.extra,
          'object',
        );
        return (
          (cooperationStatus as CooperativeStatusEnum) ===
          CooperativeStatusEnum.已合作
        );
      });
      setHasCooperationDistributor(!!result);
    },
    [],
  );

  console.log('🐞 ==situ==> dataSource', record, dataSource);

  return {
    form,
    visible,
    dataSource,
    editableTableRef,
    rules,
    hasCooperationDistributor,
    syncGoodsResultRef,
    isLoading,
    notificationContextHolder,
    showModal,
    handleOk,
    handleCancel,
    onDelete,
    onRowDataChange,
    onSelectedGoods,
    handleBatchModify,
    onDistributionChange,
    currentBatchBasicPrice,
    ...rest,
  };
};
