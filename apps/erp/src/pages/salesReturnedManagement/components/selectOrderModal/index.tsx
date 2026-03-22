/***
 * @description: 订单选择模态框
 * @lastModify: 2024/12/17 11:09
 */
import React, { useMemo, memo, useRef } from 'react';
import { getColumns, getSearchColumns, getGoodsColumns } from './columns';
import { BizTable } from '@slt/biz-ui';
import { routerMap } from '@/router/routerMap';
import {
  Flex,
  Typography,
  Modal,
  PlusOutlined,
  msgWarn,
  Table,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import dayjs from 'dayjs';
import { formatDateAndTime } from '@slt/base-utils';
import type { IProps } from './type';
import { billSalePageQuery } from '@slt/services';
import { useSelectBillModal } from './useSelectBillModal';
import { type BizTableRef } from '@slt/biz-ui';
import { useOpenTab } from '@/hooks/useOpenTab';
/**
 * @description 选单
 * @param props
 * @returns
 */
export const AddGoodsSkuFromOrderModal: React.FC<IProps> = (props: IProps) => {
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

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
    setSelectGoodsTrigger,
    goodsDataSource,
    checkSelectedBillRows,
  } = useSelectBillModal(props);
  const { openTab } = useOpenTab();
  const {
    title,
    triggerTitle,
    mainTableOptions = {
      request: billSalePageQuery,
      rowKey: 'id',
      extraParams: {
        filterCompleteReturn: true,
      },
      show: true,
      rowSelectionType: 'checkbox',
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
      columns: getGoodsColumns({ expandColumn }),
    },
  } = props;

  const search = useMemo(() => {
    return {
      searchColumns: getSearchColumns(),
      proportion: 3,
      initialValues: {
        billDateTimeStart: formatDateAndTime(
          dayjs().startOf('day').subtract(6, 'd'),
        ),
        billDateTimeEnd: formatDateAndTime(dayjs().endOf('day')),
      },
    };
  }, []);

  const OrderDetailGoodsSelector = memo(() => {
    return (
      <Table
        rowKey="uid"
        id="salesReturnedBillGoodsSelector"
        loading={isLoading}
        columns={subTableOptions?.columns || []}
        dataSource={filteredDataSource}
        pagination={false}
        rowClassName={tableRowClassName}
        rowSelection={{
          selectedRowKeys: selectGoods,
          type: subTableOptions?.rowSelectionType || 'checkbox',
          onSelect: (record: CommonRecord, selected: boolean) => {
            if (selected) {
              setSelectGoodsTrigger(record, 'selected');
              // setSelectedBillRowsTrigger(record, 'selected');
            } else {
              setSelectGoodsTrigger(record, 'cancel');
            }
          },
          onSelectAll: (
            selected: boolean,
            selectedRows: CommonRecord[],
            changeRows: CommonRecord[],
          ) => {
            if (selected) {
              setSelectGoodsTrigger(changeRows[0], 'selectedAll');
            } else {
              setSelectGoodsTrigger(changeRows[0], 'cancelAll');
            }
          },
          getCheckboxProps: (record: any) => {
            return {
              disabled: record.isChild,
            };
          },
        }}
      />
    );
  });

  return (
    <Modal
      title={title || '原单退货'}
      type="edit"
      size="xxl"
      trigger={
        triggerTitle ? (
          <Typography.Text className="">{triggerTitle}</Typography.Text>
        ) : (
          <Typography.Link>
            &nbsp;
            <PlusOutlined />
            &nbsp;原单退货
          </Typography.Link>
        )
      }
      onBeforeTrigger={async () => {
        setSelectedBillRowKeys([]);
        setSelectedBillRows([]);
        setSelectGoods(subTableOptions?.defaultCheckedKeys || []);
        if (!props?.search?.consumerId) {
          Modal.confirm({
            title: '提示',
            content: '请先选择客户',
            okText: '确定',
            cancelButtonProps: { style: { display: 'none' } },
            onOk: () => {
              setTimeout(() => {
                setSelectedBillRowKeys([]);
                setSelectedBillRows([]);
                setSelectGoods(subTableOptions?.defaultCheckedKeys || []);
              }, 0);
            },
          });
          return false;
        } else {
          return true;
        }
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
            const selectedGoodsData = goodsDataSource.filter((el) =>
              selectGoods.includes(el.uid),
            );
            //检查所选单据selectBillRows是否是同一个仓库warehouseId&&同一个店铺shopId，都不同则提示 1、所选单据的店铺不一致2、所选单据的仓库不一致，其中一个不通则只提示一个
            checkSelectedBillRows(selectBillRows, () => {
              props.onSelectedGoodsChange?.(selectedGoodsData);
              props.onSelectedBillsChange?.(selectBillRows);
              cb();
            });
          }
        }
      }}
    >
      <Flex vertical>
        {mainTableOptions?.show ? (
          <BizTable
            requestConfig={{
              api: mainTableOptions?.request || billSalePageQuery,
              extraParams: mainTableOptions?.extraParams || {
                filterCompleteReturn: true,
              },
              beforeData: {
                beforeSearchData,
                beforeListData,
              },
            }}
            search={search}
            table={{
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
              scroll: { y: '200px' },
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
