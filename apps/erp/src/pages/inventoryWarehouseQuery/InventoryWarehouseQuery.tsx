import { BizTable, ExportBusinessType } from '@slt/biz-ui';
import {
  Button,
  CaretDownOutlined,
  Dropdown,
  Flex,
  Typography,
} from '@slt/base-ui';
import { inventoryQueryInfoList } from '@slt/services';
import { useInventoryWarehouseQuery } from './useInventoryWarehouseQuery';
import { useCallback, useMemo } from 'react';
import { AngleView } from './types';
import { authIdsMap } from '@/constants/authIds';

import { InventoryLink } from '@/components/biz';
import { isNil } from 'lodash-es';

/** 分仓库查询 */
const InventoryWarehouseQuery = () => {
  const {
    form,
    visualAngle,
    showExpandButton,
    initialSearchValues,
    isShowNumberFilterTypeAndEnable,
    summaryData,
    tableRef,
    searchColumns,
    tableColumnsByVisualAngle,
    onValuesChange,
    onReset,
    showOnclick,
    clearOnClick,
    beforeSearchData,
    beforeListData,
    handleVisualAngleChange,
    toManualRecalculateCostPage,
  } = useInventoryWarehouseQuery();

  const handleClick = useCallback(
    (angle: AngleView) => {
      if (visualAngle === angle) {
        return;
      }

      void handleVisualAngleChange(angle);
    },
    [handleVisualAngleChange, visualAngle],
  );

  const rightToolbar = useMemo(() => {
    return (
      <Flex gap={8} align="center">
        <Dropdown
          menu={{
            items: [
              {
                label: '横向库存',
                key: AngleView['横向库存'],
                onClick: () => handleClick(AngleView['横向库存']),
              },
              {
                label: '纵向库存',
                key: AngleView['纵向库存'],
                onClick: () => handleClick(AngleView['纵向库存']),
              },
            ],
          }}
        >
          <Button className="!gap-0 !p-xxs" type="text">
            <Typography.Text>
              {visualAngle === AngleView['横向库存'] ? '横向库存' : '纵向库存'}
            </Typography.Text>
            <CaretDownOutlined />
          </Button>
        </Dropdown>
      </Flex>
    );
  }, [handleClick, visualAngle]);

  const getFormValues = useCallback(() => {
    // 1、获取当前选择、仓库分类、仓库类型
    const { warehouseCategoryId, warehouseType } = form.getFieldsValue();
    // 2、将值进行encodeURIComponent，独立处理每个字段
    const result: {
      warehouseCategoryId?: string;
      warehouseType?: string | number;
    } = {};

    if (warehouseCategoryId) {
      result.warehouseCategoryId = encodeURIComponent(
        JSON.stringify(warehouseCategoryId),
      );
    }

    if (!isNil(warehouseType)) {
      result.warehouseType = warehouseType;
    }

    return result;
  }, [form]);
  return (
    <Flex vertical className="h-full">
      <BizTable
        requestConfig={{
          api: inventoryQueryInfoList(),
          beforeData: {
            beforeLabelInValueKeys: ['goodsSkuNoList', 'warehouseCategoryId'],
            beforeSearchData,
            beforeListData,
          },
          extraParams: {
            ...(visualAngle === AngleView['横向库存']
              ? { warehouseMode: true }
              : {}),
          },
        }}
        rowContextMenu={
          visualAngle === AngleView['纵向库存']
            ? (record) => {
                const warehouseId = encodeURIComponent(
                  JSON.stringify([
                    {
                      label: record.warehouseName,
                      value: record.warehouseId,
                    },
                  ]),
                );
                return [
                  {
                    key: 1,
                    authId: authIdsMap.inventoryQuery.bindSaleNum,
                    label: (
                      <InventoryLink
                        value={authIdsMap.inventoryWarehouseQuery.canSaleStock}
                        showText="可销占用明细"
                        authId={authIdsMap.inventoryWarehouseQuery.canSaleStock}
                        linkPage="可销售库存"
                        searchParams={{
                          warehouseId,
                          skuId: record.skuId,
                          goodsSpuName: record.goodsSpuName,
                          goodsSkuName: record.goodsSkuName,
                          goodsSkuNo: record.goodsSkuNo,
                          ...getFormValues(),
                        }}
                      />
                    ),
                  },
                  {
                    key: 2,
                    authId: authIdsMap.inventoryWarehouseQuery.canDeliverStock,
                    label: (
                      <InventoryLink
                        value={record.bindDeliverNum}
                        authId={
                          authIdsMap.inventoryWarehouseQuery.canDeliverStock
                        }
                        linkPage="可发货库存"
                        showText="可发占用明细"
                        searchParams={{
                          warehouseId,
                          skuId: record.skuId,
                          goodsSpuName: record.goodsSpuName,
                          goodsSkuName: record.goodsSkuName,
                          goodsSkuNo: record.goodsSkuNo,
                          ...getFormValues(),
                        }}
                      />
                    ),
                  },
                  {
                    key: 3,
                    authId: authIdsMap.inventoryWarehouseQuery.stock,
                    label: (
                      <InventoryLink
                        value={record.stock}
                        authId={authIdsMap.inventoryWarehouseQuery.stock}
                        linkPage="实际库存"
                        showText="库存变动明细"
                        searchParams={{
                          warehouseId: encodeURIComponent(
                            JSON.stringify([
                              {
                                label: record.warehouseName,
                                value: record.warehouseId,
                              },
                            ]),
                          ),
                          skuId: record.skuId,
                          goodsSpuName: record.goodsSpuName,
                          ...getFormValues(),
                        }}
                      />
                    ),
                  },
                ];
              }
            : undefined
        }
        exportConfig={{
          businessType:
            visualAngle === AngleView['横向库存']
              ? ExportBusinessType['分仓库查询-横向库存']
              : ExportBusinessType['分仓库存导出'],
          authId: authIdsMap.inventoryWarehouseQuery.export,
          extraExportParams: {
            ...(visualAngle === AngleView['横向库存']
              ? { dynamicHeader: true }
              : {}),
          },
          childrenKey: '-',
        }}
        expandButtonConfig={{
          isShow: showExpandButton,
          text: '更多仓库',
          showOnclick: showOnclick,
          clearOnClick: clearOnClick,
        }}
        table={{
          rowSelection: false,
          tableRef,
          id: 'specificationDimensionQuery',
          rowKey: 'uniqueId',
          columns: tableColumnsByVisualAngle,
          wrapperClassName: 'px-sm',
        }}
        summaryData={summaryData}
        showRowIndex
        search={{
          form,
          onValuesChange: onValuesChange,
          onReset: onReset,
          searchColumns,
          enableQuerySettings: true,
          initialValues: {
            ...initialSearchValues,
            ...isShowNumberFilterTypeAndEnable,
          },
        }}
        toolbar={{
          left: (
            <Flex gap={8} align="center">
              <Typography.Text type="secondary">
                注：成本均价，如果在产生业务后执行了修改期初库存数量及成本/插单/修单/删单，采用T+1的算法，成本需要在第二天才会更新显示为最新成本
              </Typography.Text>
              <Typography.Link
                authId="2261"
                onClick={toManualRecalculateCostPage}
              >
                去手工核算最新成本
              </Typography.Link>
            </Flex>
          ),
          right: rightToolbar,
        }}
      />
    </Flex>
  );
};

export default InventoryWarehouseQuery;
