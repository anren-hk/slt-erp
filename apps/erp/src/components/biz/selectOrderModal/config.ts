/***
 *@module 单据策略配置
 *@description 若新增需要选择的单据则在此配置单据相关内容
 */

import { formatDateAndTime } from '@slt/base-utils';
import {
  billPurchasePageQuery,
  billQuerySaleGoodsDetailList,
  billSalePageQuery,
  billTransferBillPageQuery,
  stockPurchaseBillDetailNoControlCostPageQuery,
  stockTransferBillDetailNoControlCostPageQuery,
} from '@slt/services';
import { BillTypeEnum } from '@slt/utils';
import dayjs from 'dayjs';
import {
  getPurchaseColumns,
  getPurchaseGoodsColumns,
  getPurchaseSearchColumns,
  SalesBillColumns,
  SalesBillGoodsColumns,
  SalesBillSearchColumns,
  stockInventoryAllotInColumns,
  stockInventoryAllotInGoodsColumns,
  stockInventoryAllotInSearchColumns,
} from './columns';
import type { ConfigMainTableOptions, SearchParams } from './type';

type ConfigType = {
  [key: string]: ConfigMainTableOptions | any;
};

/***对返回的searchFromConfig */
export const getConfig = ({
  billType,
  searchParams,
  costVisible,
}: {
  billType: BillTypeEnum;
  searchParams: SearchParams[];
  costVisible: boolean;
}): ConfigType => {
  switch (billType) {
    case BillTypeEnum.销售出库单:
      return {
        mainTableOptions: {
          request: billSalePageQuery,
          rowKey: 'id',
          show: true,
          rowSelectionType: 'checkbox',
          getColumns: SalesBillColumns,
          search: {
            searchFromConfig: SalesBillSearchColumns(),
            initialValues: {
              billDateTimeStart: formatDateAndTime(
                dayjs().startOf('day').subtract(6, 'd'),
              ),
              billDateTimeEnd: formatDateAndTime(dayjs().endOf('day')),
              ...searchParams.reduce(
                (acc: Record<string, any>, el) => {
                  acc[el.filedName] = el.filedValue;
                  return acc;
                },
                {} as Record<string, any>,
              ),
              billStatus: 2,
              createType: 1, //1表示手动创建的出库单
              billType: BillTypeEnum.销售出库单,
              filterCompleteReturn: true,
            },
          },
          validateContinue: false,
          validationFields: [
            { field: 'shopId', label: '店铺' },
            { field: 'warehouseId', label: '仓库' },
          ],
        },
        subTableOptions: {
          request: billQuerySaleGoodsDetailList,
          show: true,
          rowSelectionType: 'checkbox',
          getColumns: (expandColumn: any) =>
            SalesBillGoodsColumns({ expandColumn }),
          extraParams: {
            filterCompleteReturn: true,
          },
        },
      };
    case BillTypeEnum.采购订单:
      return {
        mainTableOptions: {
          request: billPurchasePageQuery,
          rowKey: 'id',
          show: true,
          rowSelectionType: 'checkbox',
          getColumns: getPurchaseColumns,
          search: {
            searchFromConfig: getPurchaseSearchColumns(searchParams),
            initialValues: {
              billType: BillTypeEnum.采购订单,
              /***收货状态为部分或者全部收货 */
              receivedStatusList: [3, 2],
              //单据是已确认
              status: 1,
              //过滤掉云仓订单
              cloudWarehouseBill: false,
              filterCompleteReturn: true,
              ...searchParams.reduce(
                (acc: Record<string, any>, el) => {
                  acc[el.filedName] = el.filedValue;
                  return acc;
                },
                {} as Record<string, any>,
              ),
            },
          },
          validateContinue: false,
          validationFields: [
            { field: 'supplierId', label: '供应商' },
            { field: 'warehouseId', label: '仓库' },
          ],
        },
        subTableOptions: {
          show: true,
          rowSelectionType: 'checkbox',
          getColumns: (expandColumn: any) =>
            getPurchaseGoodsColumns({ expandColumn, costVisible }),
          request: stockPurchaseBillDetailNoControlCostPageQuery,
          extraParams: {
            waitStorageQtyGtZero: true,
          },
        },
      };
    case BillTypeEnum.调拨入库单:
      return {
        mainTableOptions: {
          request: billTransferBillPageQuery,
          rowKey: 'id',
          show: true,
          rowSelectionType: 'radio',
          getColumns: stockInventoryAllotInColumns,
          search: {
            searchFromConfig: stockInventoryAllotInSearchColumns(searchParams),
            initialValues: {
              billType: BillTypeEnum.调拨出库单,
              transferInPop: true,

              // ...searchParams.reduce(
              //   (acc: Record<string, any>, el) => {
              //     acc[el.filedName] = el.filedValue;
              //     return acc;
              //   },
              //   {} as Record<string, any>,
              // ),
            },
          },
          validateContinue: false,
          validationFields: [{ field: 'warehouseId', label: '仓库' }],
        },
        subTableOptions: {
          show: true,
          rowSelectionType: 'checkbox',
          getColumns: (expandColumn: any) =>
            stockInventoryAllotInGoodsColumns({ expandColumn, costVisible }),
          request: stockTransferBillDetailNoControlCostPageQuery,
          extraParams: {
            filterCompleteReturn: true,
          },
        },
      };
    default:
      return {
        mainTableOptions: {
          request: billSalePageQuery,
          rowKey: 'id',
          show: true,
          rowSelectionType: 'checkbox',
          getColumns: SalesBillColumns,
          search: {
            searchFromConfig: SalesBillSearchColumns(),
            initialValues: {
              ...searchParams.reduce(
                (acc: Record<string, any>, el) => {
                  acc[el.filedName] = el.filedValue;
                  return acc;
                },
                {} as Record<string, any>,
              ),
            },
          },
          validationFields: [
            { field: 'shopId', label: '店铺' },
            { field: 'warehouseId', label: '仓库' },
          ],
        },
        subTableOptions: {
          request: billQuerySaleGoodsDetailList,
          show: true,
          rowSelectionType: 'checkbox',
          getColumns: (expandColumn: any) =>
            SalesBillGoodsColumns({ expandColumn }),
        },
      };
  }
};
