/***
 * @description: 订单选择模态框
 * @lastModify: 2024/12/17 11:09
 */
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  Button,
  Flex,
  InfoCircleOutlined,
  LinkButton,
  Modal,
  Table,
  Typography,
  msgWarn,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { BizTable, type BizTableRef } from '@slt/biz-ui';
import { omsSaleOrderPage } from '@slt/services';
import React, { useCallback, memo, useMemo, useRef } from 'react';
// TODO: hongyi 20250507 - 循环引用
import { OrderDetails as AfterSaleDetails } from '../../afterSaleOrderDetail/OrderDetails';
import { getColumns, getGoodsColumns, getSearchColumns } from './columns';
import type { IProps } from './type';
import { useSelectBillModal } from './useSelectBillModal';
import { OrderStatus } from '@/pages/order/orderManagement/constants';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';

/**
 * @description 选单
 * @param IProps
 * @returns
 */
export const AddGoodsSkuFromOrderModal: React.FC<IProps> = (props: IProps) => {
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const { costVisible } = useCostAuthContext();

  const {
    filteredDataSource,
    tableRowClassName,
    isLoading,
    onRowClick,
    selectGoods,
    selectedBillRowKeys,
    setSelectedBillRowKeys,
    setSelectedBillRows,
    setSelectedBillRowsTrigger,
    beforeSearchData,
    beforeListData,
    selectBillRows,
    setSelectGoods,
    expandColumn,
    getDataSource,
    selectedBillRow,
    setSelectGoodsTrigger,
    allBillRows,
  } = useSelectBillModal(props);
  const { openTab } = useOpenTab();
  const {
    title,
    trigger,
    mainTableOptions = {
      request: omsSaleOrderPage,
      rowKey: 'id',
      extraParams: {
        orderStatusList: [OrderStatus.Delivered],
        fromAfterSaleCreate: true,
      },
      defaultCheckedKeys: [],
      show: true,
      rowSelectionType: 'radio',
      columns: getColumns({
        linkTo: (id: string) => {
          openTab(routerMap.outWarehouseDetail.route, {
            search: {
              id: id,
            },
          });
        },
      }),
    },
    subTableOptions = {
      rowSelectionType: 'checkbox',
      show: true,
      defaultCheckedKeys: [],
      columns: getGoodsColumns({ expandColumn, costVisible }),
    },
  } = props;

  const search = useMemo(() => {
    return {
      searchColumns: getSearchColumns(),
      proportion: 3,
      initialValues: {},
    };
  }, []);

  const cachedGoodsColumns = useMemo(() => {
    return getGoodsColumns({ expandColumn, costVisible });
  }, [expandColumn, costVisible]);

  const cachedDataSource = useMemo(() => {
    return allBillRows.length > 0 || mainTableOptions?.show === false
      ? filteredDataSource
      : [];
  }, [allBillRows.length, mainTableOptions?.show, filteredDataSource]);

  const handleSelect = useCallback(
    (record: CommonRecord, selected: boolean) => {
      setSelectGoodsTrigger(record, selected ? 'selected' : 'cancel');
    },
    [setSelectGoodsTrigger],
  );

  const handleSelectAll = useCallback(
    (
      selected: boolean,
      _selectedRows: CommonRecord[],
      changeRows: CommonRecord[],
    ) => {
      if (changeRows.length > 0) {
        setSelectGoodsTrigger(
          changeRows[0],
          selected ? 'selectedAll' : 'cancelAll',
        );
      }
    },
    [setSelectGoodsTrigger],
  );

  const getCheckboxProps = useCallback(
    (record: CommonRecord) => {
      return {
        disabled:
          !!record.isChild ||
          !!subTableOptions?.defaultCheckedKeys?.includes(record?.id),
      };
    },
    [subTableOptions?.defaultCheckedKeys],
  );

  // 缓存rowSelection配置
  const cachedRowSelection = useMemo(() => {
    return {
      fixed: true,
      selectedRowKeys: selectGoods || subTableOptions?.defaultCheckedKeys || [],
      type: subTableOptions?.rowSelectionType || 'checkbox',
      onSelect: handleSelect,
      onSelectAll: handleSelectAll,
      getCheckboxProps,
    };
  }, [
    selectGoods,
    subTableOptions?.defaultCheckedKeys,
    subTableOptions?.rowSelectionType,
    handleSelect,
    handleSelectAll,
    getCheckboxProps,
  ]);

  const OrderDetailGoodsSelector = memo(() => {
    return (
      <Table
        rowKey="id"
        id="salesReturnedBillGoodsSelector"
        columns={cachedGoodsColumns as any}
        dataSource={cachedDataSource}
        loading={isLoading}
        pagination={false}
        rowClassName={tableRowClassName as any}
        rowSelection={cachedRowSelection}
      />
    );
  });

  const afterSaleOrderIdList = useMemo(
    () => selectedBillRow?.afterSaleOrderIdStr?.split(',') || [],
    [selectedBillRow?.afterSaleOrderIdStr],
  );

  return (
    <Modal
      title={title || '原单退货'}
      type="edit"
      size="xxl"
      footer={(onCancel, onOk) => (
        <Flex justify="space-between">
          {selectedBillRow?.afterSaleOrderIdStr ? (
            <Flex align="center" wrap className="wrap-break-word max-w-[70%]">
              <Typography.Text
                ellipsis
                type="warning"
                title={selectedBillRow?.afterSaleOrderIdStr}
              >
                <InfoCircleOutlined type="warning" className="mr-xs" />
                内部订单号 {selectedBillRow?.id}
                已有关联售后单：
              </Typography.Text>
              {afterSaleOrderIdList?.map((e: string, index: number) => {
                return (
                  <>
                    <span>
                      <AfterSaleDetails key={e} saleOrderId={e} text={e} />
                    </span>
                    {afterSaleOrderIdList?.length !== index + 1 ? '，' : null}
                  </>
                );
              })}
            </Flex>
          ) : (
            <span />
          )}
          <Flex gap={8} className="flex-end w-[125px]">
            <Button onClick={onCancel}>取消</Button>
            <Button type="primary" onClick={onOk}>
              确定
            </Button>
          </Flex>
        </Flex>
      )}
      trigger={
        trigger ? trigger : <LinkButton sceneType="add">原单退货</LinkButton>
      }
      onBeforeTrigger={async () => {
        if (
          subTableOptions?.show &&
          !mainTableOptions?.show &&
          !mainTableOptions.defaultCheckedKeys?.length
        ) {
          msgWarn('请选择订单');
          return false;
        }

        setSelectedBillRows([]);
        setSelectGoods([]);
        setSelectedBillRowKeys([]);

        if (mainTableOptions?.defaultCheckedKeys?.length) {
          setSelectedBillRowKeys(mainTableOptions?.defaultCheckedKeys || []);
          getDataSource(mainTableOptions?.defaultCheckedKeys[0], 'click');
        }

        setSelectGoods(subTableOptions?.defaultCheckedKeys || []);
        return true;
      }}
      onOk={(cb: () => void) => {
        if (!subTableOptions?.show && mainTableOptions?.show) {
          if (selectBillRows.length <= 0) {
            msgWarn('请选择订单');
          } else {
            props.onSelectedBillsChange?.(selectBillRows);
            cb();
          }
        } else {
          if (selectGoods.length <= 0) {
            msgWarn('请选择订单商品');
          } else {
            const selectedGoodsData = filteredDataSource.filter(
              (el) =>
                selectGoods.includes(el.id) &&
                !subTableOptions?.defaultCheckedKeys?.includes(el?.id),
            );
            if (
              selectedGoodsData.length <= 0 &&
              subTableOptions?.defaultCheckedKeys
            ) {
              cb();
              return;
            }

            props.onSelectedBillsChange?.(selectBillRows);
            props.onSelectedGoodsChange?.(selectedGoodsData);
            cb();
          }
        }
      }}
    >
      <Flex vertical className="h-[800px]">
        {mainTableOptions?.show ? (
          <BizTable
            requestConfig={{
              api: mainTableOptions?.request || omsSaleOrderPage,
              extraParams: mainTableOptions?.extraParams || {
                orderStatusList: [OrderStatus.Delivered],
                fromAfterSaleCreate: true,
              },
              beforeData: {
                beforeSearchData,
                beforeListData,
              },
            }}
            search={search}
            table={{
              scroll: { y: 200 },
              id: 'orderSelectList',
              columns:
                mainTableOptions?.columns ||
                getColumns({
                  linkTo: (id: string) => {
                    openTab(routerMap.outWarehouseDetail.route, {
                      search: {
                        id: id,
                      },
                    });
                  },
                }),
              tableRef,
              rowKey: mainTableOptions?.rowKey || 'id',
              rowSelection: {
                type: mainTableOptions?.rowSelectionType || 'checkbox',
                hideSelectAll: true,
                selectedRowKeys: selectedBillRowKeys,
                showSelectedCount: selectedBillRowKeys?.length,
                onSelect: (record: CommonRecord, selected: boolean) => {
                  if (selected) {
                    setSelectedBillRowKeys((before) => {
                      return mainTableOptions?.rowSelectionType === 'checkbox'
                        ? [...before, record[mainTableOptions?.rowKey || 'id']]
                        : [record.id];
                    });
                    setSelectedBillRows((before) => {
                      return mainTableOptions?.rowSelectionType === 'checkbox'
                        ? [...before, record]
                        : [record];
                    });
                    setSelectedBillRowsTrigger(record, 'selected');
                  } else {
                    if (mainTableOptions?.rowSelectionType === 'checkbox') {
                      setSelectedBillRowKeys((before) => {
                        return before.filter(
                          (el) =>
                            el !== record[mainTableOptions?.rowKey || 'id'],
                        );
                      });
                      setSelectedBillRows((before) => {
                        return before.filter(
                          (el) =>
                            el?.[mainTableOptions?.rowKey || 'id'] !=
                            record[mainTableOptions?.rowKey || 'id'],
                        );
                      });
                      setSelectedBillRowsTrigger(record, 'cancel');
                    }
                  }
                },
                //TODO 目前不用全选所有逻辑未补充
                onSelectAll: (
                  selected: boolean,
                  selectedRows: CommonRecord[],
                  changeRows: CommonRecord[],
                ) => {
                  if (selected) {
                    setSelectedBillRowKeys((before) => {
                      const ids = changeRows.map((el) => el.id);
                      return [...before, ...ids];
                    });
                    setSelectedBillRows((before) => {
                      return [...before, ...changeRows];
                    });
                  } else {
                    const ids = changeRows.map((el) => el.id);
                    setSelectedBillRowKeys((before) => {
                      return before.filter((el) => ids.indexOf(el) == -1);
                    });
                    setSelectedBillRows((before) => {
                      return before.filter((el) => ids.indexOf(el.id) == -1);
                    });
                  }
                },
              },
              onRow: (record) => {
                return {
                  onClick: () => {
                    if (mainTableOptions?.rowSelectionType === 'radio') {
                      setSelectedBillRowKeys([record.id]);
                      setSelectedBillRows([record]);
                      setSelectedBillRowsTrigger(record, 'selected');
                    }

                    onRowClick?.(record as any);
                  },
                };
              },
            }}
          />
        ) : null}
        {subTableOptions?.show ? <OrderDetailGoodsSelector /> : null}
      </Flex>
    </Modal>
  );
};
