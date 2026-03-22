import {
  ColumnWidth,
  LinkButton,
  Modal,
  type NewFormInstance,
} from '@slt/base-ui';
import { BizTable } from '@slt/biz-ui';
import {
  basicSupplierMerchantSelectInputMore,
  billPurchasePageQuery,
} from '@slt/services';
import { BillTypeEnum } from '@slt/utils';
import { useMemo, type ReactNode } from 'react';
import { ReceiptGoodsDetail } from '../receiptGoodsDetail/ReceiptGoodsDetail';
import { useAddGoodsSkuFromInWarehouse } from './useAddGoodsSkuFromInWarehouse';
import { isNil } from 'lodash-es';
import type { FormValue } from './types';
import type { CommonRecord } from '@slt/base-utils';

export type AddGoodsSkuFromInWarehouseOrderProps = {
  form?: NewFormInstance<FormValue>;
  /**已选数量 */
  selectedNum?: number;
  /**最大数量 */
  maxNum?: number;
  initialSearchValues?: CommonRecord;
  trigger?: string | ReactNode;
  onOk?: (data: any[], cb: () => void, selectRows?: any[]) => void;
  beforeTrigger?: () => Promise<boolean>;
  defaultSelectRows?: CommonRecord[];
};

export const AddGoodsSkuFromInWarehouseOrder = (
  props: AddGoodsSkuFromInWarehouseOrderProps,
) => {
  const {
    supplierId,
    form,
    selectedRows,
    currentBillId,
    billGoodsDetailList,
    setBillGoodsDetailList,
    beforeListData,
    onSelect,
    handleGoodsSelect,
    handleGoodsSelectAll,
    handleRowClick,
    handleOk,
    handleCancel,
    handleBeforeTrigger,
  } = useAddGoodsSkuFromInWarehouse(props);

  const renderBottomView = useMemo(() => {
    if (!currentBillId) {
      return null;
    }

    const allGoodsList = billGoodsDetailList?.[currentBillId] ?? [];

    // 展示时过滤逻辑：
    // 1. 如果组合品的所有子商品的未退货数量都为0，则隐藏该组合品及其所有子商品
    // 2. 如果组合品有任何一个子商品的未退货数量>0，则展示组合品及其所有子商品（包括未退货数量为0的）
    // 3. 普通商品：过滤掉未退货数量为0的
    const displayDataSource = allGoodsList.filter((item) => {
      // 如果是子商品
      if (item.isChild && item.parentDetailId) {
        // 找到父组合品
        const parentBom = allGoodsList.find(
          (goods) => goods.id === item.parentDetailId && goods.isBom,
        );

        if (parentBom) {
          // 找到该组合品的所有子商品
          const allChildItems = allGoodsList.filter(
            (child) => child.parentDetailId === parentBom.id,
          );

          // 如果所有子商品的未退货数量都为0，则隐藏该组合品及其所有子商品
          if (
            allChildItems.length > 0 &&
            allChildItems.every((child) => (child.returnableNum ?? 0) <= 0)
          ) {
            return false;
          }
        }

        // 如果父组合品需要展示，则所有子商品都展示（包括未退货数量为0的）
        return true;
      }

      // 如果是组合品
      if (item.isBom) {
        // 找到该组合品的所有子商品
        const childItems = allGoodsList.filter(
          (child) => child.parentDetailId === item.id,
        );

        // 如果所有子商品的未退货数量都为0，则不展示该组合品
        if (
          childItems.length > 0 &&
          childItems.every((child) => (child.returnableNum ?? 0) <= 0)
        ) {
          return false;
        }

        // 如果有任何一个子商品的未退货数量>0，则展示该组合品
        return true;
      }

      // 普通商品：过滤掉未退货数量为0的
      if ((item.returnableNum ?? 0) <= 0) {
        return false;
      }

      return true;
    });

    return (
      <ReceiptGoodsDetail
        billId={currentBillId}
        dataSource={displayDataSource}
        setBillGoodsDetailList={setBillGoodsDetailList}
        handleGoodsSelect={handleGoodsSelect}
        handleGoodsSelectAll={handleGoodsSelectAll}
      />
    );
  }, [
    billGoodsDetailList,
    currentBillId,
    handleGoodsSelect,
    handleGoodsSelectAll,
    setBillGoodsDetailList,
  ]);

  const isDisableSupplierId = useMemo(() => {
    return !isNil(supplierId) ? true : false;
  }, [supplierId]);

  return (
    <Modal
      fixedMaxHeight
      tableId="id1736403524"
      title="原单退货"
      type="edit"
      size="xl"
      trigger={
        props?.trigger || <LinkButton sceneType="add">原单退货</LinkButton>
      }
      onCancel={handleCancel}
      onOk={handleOk}
      destroyOnClose
      onBeforeTrigger={handleBeforeTrigger}
    >
      <BizTable
        splitterProps={{ style: { height: '99%' } }} // 弹窗中列表分隔面板高度设置100%，当一侧收起时，弹窗body会出现滚动条
        requestConfig={{
          extraParams: {
            billType: BillTypeEnum.采购入库单,
            billStatus: 2, // 查询已确认过账的采购单
            filterCompleteReturn: true, // 过滤掉已全退货的采购入库单
          },
          beforeData: {
            beforeListData,
          },
          api: billPurchasePageQuery(),
        }}
        search={{
          initialValues: {
            supplierId,
            ...(props?.initialSearchValues || {}),
          },
          form: form,
          labelWidth: 'auto',
          proportion: 3,
          searchColumns: [
            {
              type: 'input',
              formItemProps: {
                label: '单据编号',
                name: 'billNo',
              },
            },
            {
              type: 'supplierSelect',
              fieldProps: {
                allowClear: true,
                disabled: isDisableSupplierId,
                fieldNames: { label: 'label', value: 'value' },
                request: basicSupplierMerchantSelectInputMore,
              },
              formItemProps: {
                label: '供应商名称',
                name: 'supplierId',
              },
            },
          ],
        }}
        table={{
          rowKey: 'id',
          id: 'id1736403524',
          rowSelection: {
            hideSelectAll: true,
            showSelectedCount: selectedRows.length,
            selectedRowKeys: selectedRows.map((row) => row.id),
            onSelect,
          },
          onRow: (record) => {
            return {
              onClick: () => {
                handleRowClick(record.id);
              },
            };
          },
          columns: [
            { title: '单据编号', key: 'billNo', width: ColumnWidth.Time },
            {
              title: '单据日期',
              key: 'billDateTime',
              width: ColumnWidth.Time,
            },
            {
              title: '供应商',
              key: 'supplierName',
              width: ColumnWidth.Remark,
            },
            {
              title: '仓库',
              key: 'warehouseName',
              width: ColumnWidth.Remark,
            },
            {
              title: '业务员',
              key: 'salesManName',
              width: ColumnWidth.Remark,
            },
            {
              title: '部门',
              key: 'departmentName',
              width: ColumnWidth.Remark,
            },
            { title: '单据备注', key: 'remark', width: ColumnWidth.Remark },
          ],
        }}
        bottomView={renderBottomView}
      />
    </Modal>
  );
};
