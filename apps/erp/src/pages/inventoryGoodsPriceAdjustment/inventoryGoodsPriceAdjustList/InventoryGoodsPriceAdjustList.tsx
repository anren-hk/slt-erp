import { useInventoryReportLoss } from './useInventoryGoodsPriceAdjustList';
import { getColumns, getSearchColumns } from './columns';

import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

import { adjustPriceBillList } from '@slt/services';
import { BatchDropdown, BizTable } from '@slt/biz-ui';
import { formatDateAndTime } from '@slt/base-utils';

import { Alert, Button, Flex } from '@slt/base-ui';
import { BillTypeEnum, type RawValue } from '@slt/utils';

import { useCallback, useMemo } from 'react';
import dayjs from 'dayjs';
import { BottomView } from '../bottomView/BottomView';
import { authIdsMap } from '@/constants/authIds';
import { UpdateRemark } from '@/components/biz';

// 商品调价单列表
const InventoryGoodsPriceAdjustList = () => {
  const { openTab } = useOpenTab();

  /**新增单据 */
  const handleAddInventoryCount = useCallback(() => {
    openTab(routerMap.inventoryGoodsPriceAdjustmentAdd.route);
  }, [openTab]);

  /**点击单号跳转详情页面 */
  const linkToInWarehouseDetail = useCallback(
    (id: string) => {
      if (id) {
        openTab(routerMap.inventoryGoodsPriceAdjustmentDetail.route, {
          search: { id },
        });
      }
    },
    [openTab],
  );

  const {
    tableRef,
    selectedRow,
    gotoEdit,
    gotoDelete,
    reloadTable,
    onRowClick,
    beforeListData,
    beforeSearchData,
    batchDeletePurchaseBill,
  } = useInventoryReportLoss({
    linkToInWarehouseDetail,
  });

  const search = useMemo(() => {
    return {
      searchColumns: getSearchColumns(),
      initialValues: {
        billDateTimeStart: formatDateAndTime(
          dayjs().startOf('day').subtract(6, 'd'),
        ),
        billDateTimeEnd: formatDateAndTime(dayjs().endOf('day')),
      },
    };
  }, []);

  const columns = useMemo(() => {
    return getColumns({
      tableRef,
      gotoEdit,
      gotoDelete,
      linkToInWarehouseDetail,
    });
  }, [tableRef, gotoDelete, gotoEdit, linkToInWarehouseDetail]);

  const bottomView = useMemo(() => {
    const { id = '' } = selectedRow || {};
    return <BottomView billId={id} />;
  }, [selectedRow]);

  const toolbar = {
    left: (
      <Flex gap={8}>
        <Button type="primary" authId="2256" onClick={handleAddInventoryCount}>
          新增成本调价单
        </Button>
        <BatchDropdown
          tableRef={tableRef}
          reload={reloadTable}
          deleteProps={{
            authId: '2259',
            tableId: 'InventoryAllotOutInfo',
            optName: '删除草稿',
            content: (
              <>
                <div>是否确认删除所选数据</div>
                <div className="text-text-secondary">
                  注：批量删除时，仅支持删除草稿状态的单据
                </div>
              </>
            ),
            batchResult: true,
            onConfirm: (ids: RawValue[]) => {
              return batchDeletePurchaseBill({ ids: ids.join(',') });
            },
          }}
          customItems={{
            before: [
              {
                key: 'updateRemark',
                authId: authIdsMap.inventoryGoodsPriceAdjustment.updateRemark,
                label: (
                  <UpdateRemark<any>
                    tableRef={tableRef}
                    billType={BillTypeEnum.库存调价单}
                  />
                ),
              },
            ],
          }}
        />
      </Flex>
    ),
  };
  return (
    <Flex vertical className="h-full w-full">
      <div className="bg-white px-xs pt-xs">
        <Alert type="info" showIcon message="用于移动加权的库存成本调整" />
      </div>

      <Flex flex={1}>
        <BizTable
          requestConfig={{
            api: adjustPriceBillList(),
            beforeData: {
              beforeSearchData,
              beforeListData,
              beforeLabelInValueKeys: ['skuIdList'],
            },
          }}
          table={{
            tableRef,
            id: 'InventoryGoodsPriceAdjustList',
            rowKey: 'id',
            columns,
            rowSelection: { type: 'checkbox' },
            wrapperClassName: 'px-sm',
            autoRowClickStyle: true,
            onRow: (record) => {
              return {
                onClick: () => {
                  onRowClick(record);
                },
              };
            },
          }}
          showRowIndex
          clearSelectedOnReset
          search={{ ...search }}
          toolbar={toolbar}
          bottomView={bottomView}
        />
      </Flex>
    </Flex>
  );
};

export default InventoryGoodsPriceAdjustList;
