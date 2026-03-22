import { useCallback, useState } from 'react';
import { Form, Modal, msgSuccess, msgWarn } from '@slt/base-ui';
import {
  omsBusinessConfigDeleteFormula,
  omsBusinessConfigGet,
  omsOrderBatchFormulaGoodsChange,
  omsOrderBatchGoodsChange,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { useOrderContext } from '../../../context/PageContext';
import { batchOperationConfirm } from '@slt/biz-ui';
import type { FormulaInfoDTO } from './types';
import { BatchModifiedGoodsTypeEnum } from './constants';
import { parseJSON } from '@slt/base-utils';
import { echoFormulaGoodsInfo } from './utils';

type BatchChangeGoodsFormValues = {
  orderRangeType: number;
  batchModifiedGoodsType: BatchModifiedGoodsTypeEnum;
  originalPlatformSkuId?: string;
  originalSkuCodeList: { code: string; key: string }[];
  currentSkuCodeList: { code: string; key: string }[];
  formulaKey?: string;
};

export type BatchChangeGoodsProps = {
  authId?: string;
};

export const useBatchChangeGoods = (props: BatchChangeGoodsProps) => {
  const [visible, setVisible] = useState(false);
  const [selectedNum, setSelectedNum] = useState(0);
  const [formulaInfoList, setFormulaInfoList] = useState<FormulaInfoDTO[]>([]);

  const [form] = Form.useForm<BatchChangeGoodsFormValues>();

  const { tableRef, queryParams, onReload } = useOrderContext();

  const batchModifiedGoodsType = Form.useWatch('batchModifiedGoodsType', form);

  const { mutate: batchGoodsChange, isMutating: isLoading } = useMutation(
    omsOrderBatchGoodsChange,
  );
  const { mutate: batchFormulaGoodsChange, isMutating } = useMutation(
    omsOrderBatchFormulaGoodsChange,
  );
  const { mutate: queryFormulaList } = useMutation(omsBusinessConfigGet);
  const { mutate: delFormula } = useMutation(omsBusinessConfigDeleteFormula);

  /**获取公式列表 */
  const getFormulaList = useCallback(async () => {
    const res = await queryFormulaList({
      group: 1,
    });
    if (res.success && res.data) {
      const { formulaChangeGoods } = res.data;
      const list = parseJSON<FormulaInfoDTO[]>(formulaChangeGoods, 'array');
      const newList = list?.map((item) => {
        const { detailList, ...rest } = item;
        return {
          ...rest,
          detailList: detailList?.map((item) => {
            return {
              originalGoods: echoFormulaGoodsInfo(item?.originalGoods),
              replaceGoods: echoFormulaGoodsInfo(item?.replaceGoods),
            };
          }),
        };
      });
      setFormulaInfoList(newList);
    }
  }, [queryFormulaList]);

  const showModal = useCallback(() => {
    const { selectedRowKeys = [] } = tableRef?.current?.getSelectedRows() || {};
    setVisible(true);
    setSelectedNum(selectedRowKeys?.length || 0);
    void getFormulaList();
  }, [getFormulaList, tableRef]);

  const handleCancel = useCallback(() => {
    form.resetFields();
    setVisible(false);
    setSelectedNum(0);
  }, [form]);

  const handleOk = useCallback(() => {
    void form.validateFields().then(async (values) => {
      const {
        orderRangeType,
        originalSkuCodeList,
        currentSkuCodeList,
        ...rest
      } = values;
      const { selectedRowKeys = [] } =
        tableRef?.current?.getSelectedRows() || {};

      if (orderRangeType === 1 && !selectedRowKeys?.length) {
        msgWarn('请先勾选订单');
        return;
      }

      const params = {
        ...rest,
        originalSkuCode:
          originalSkuCodeList?.length > 0
            ? originalSkuCodeList[0]?.code
            : undefined,
        currentSkuIdList: currentSkuCodeList?.map((item) => item.key),
        saleOrderIdList: orderRangeType === 1 ? selectedRowKeys : undefined,
        query:
          orderRangeType === 2
            ? { ...queryParams, page: undefined, pageSize: undefined }
            : undefined,
      };

      const api =
        batchModifiedGoodsType === BatchModifiedGoodsTypeEnum.按固定公式替换
          ? batchFormulaGoodsChange
          : batchGoodsChange;
      const res = await api(params);
      if (res.success) {
        handleCancel();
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
    });
  }, [
    batchFormulaGoodsChange,
    batchGoodsChange,
    batchModifiedGoodsType,
    form,
    handleCancel,
    onReload,
    queryParams,
    tableRef,
  ]);

  /**删除公式 */
  const handleDelFormula = useCallback(
    (id: string) => {
      if (id) {
        const { formulaKey } = form.getFieldsValue();
        if (formulaKey === id) {
          msgWarn('不能删除当前选中的公式');
          return;
        }

        Modal.confirm({
          title: '提示',
          content: '确认删除吗？',
          onOk: async () => {
            const res = await delFormula(id);
            if (res.success) {
              msgSuccess('删除成功');
              void getFormulaList();
            }
          },
        });
      }
    },
    [delFormula, form, getFormulaList],
  );

  return {
    ...props,
    visible,
    form,
    isLoading: isLoading || isMutating,
    selectedNum,
    batchModifiedGoodsType,
    formulaInfoList,
    showModal,
    handleCancel,
    handleOk,
    handleDelFormula,
    getFormulaList,
  };
};
