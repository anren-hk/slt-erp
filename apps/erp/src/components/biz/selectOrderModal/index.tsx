/***
 * @description: 订单选择模态框
 * @lastModify: 2024/12/17 11:09
 */
import type { SaleBillDetailDTO } from '@/pages/outWarehouseManagement/types';
import { LinkButton, Modal, msgWarn, Table, Tabs } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { BizTable, type BizTableRef } from '@slt/biz-ui';
import React, { cloneElement, memo, useMemo, useRef } from 'react';
import { isNil } from 'lodash-es';
import { SalesBillSearchColumns } from './columns';
import type { IProps } from './type';
import { useSelectBillModal } from './useSelectBillModal';
import { useCheckGoodsMaxNum } from '@/hooks/bizHooks';

/**
 * @description 选单
 * @param props
 * @returns
 */
export const AddGoodsSkuFromOrderModal: React.FC<IProps> = (props: IProps) => {
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  // 1. 从 props 中解构需要的属性
  const {
    title = '原单退货',
    trigger,
    beforeTrigger,
    billType,
    value,
    onSelectedGoodsChange,
    onSelectedBillsChange,
    selectedNum,
    maxNum,
    ...restProps
  } = props;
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
    handleAfterClose,
    defaultConfig,
  } = useSelectBillModal({
    ...props,
  });

  const { checkSelectedMaxNum } = useCheckGoodsMaxNum({
    selectedNum,
    maxNum,
  });

  // 更新表格列配置
  const mainTableColumns = useMemo(
    () => defaultConfig.mainTableOptions.getColumns(expandColumn),
    [defaultConfig.mainTableOptions, expandColumn],
  );
  const subTableColumns = useMemo(() => {
    return defaultConfig.subTableOptions.getColumns?.(expandColumn);
  }, [defaultConfig.subTableOptions, expandColumn]);

  const search = useMemo(() => {
    const { searchFromConfig, initialValues = {} } =
      defaultConfig.mainTableOptions.search || {};
    return {
      searchColumns: searchFromConfig || SalesBillSearchColumns(),
      proportion: 3,
      initialValues,
      style: {
        marginBottom: 0,
        padding: '0 4px',
      },
    };
  }, [defaultConfig.mainTableOptions.search]);

  const OrderDetailGoodsSelector = memo(() => {
    // 添加一个ref来保存滚动位置
    const scrollPositionRef = useRef(0);

    // 添加一个函数来保存当前滚动位置
    const saveScrollPosition = () => {
      const tableBody = document.querySelector(
        '#genConfigSelectConfigTableModal .ant-table-body',
      );
      if (tableBody) {
        scrollPositionRef.current = tableBody.scrollTop;
      }
    };

    // 添加一个函数来恢复滚动位置
    const restoreScrollPosition = () => {
      setTimeout(() => {
        const tableBody = document.querySelector(
          '#genConfigSelectConfigTableModal .ant-table-body',
        );
        if (tableBody && scrollPositionRef.current) {
          tableBody.scrollTop = scrollPositionRef.current;
        }
      }, 0);
    };

    return (
      <Tabs
        className="tabs-full-height"
        items={[
          {
            label: '商品明细',
            key: 'goodsDetail',
            children: (
              <Table<SaleBillDetailDTO>
                rowKey="uid"
                id="genConfigSelectConfigTableModal"
                loading={isLoading}
                columns={subTableColumns}
                dataSource={filteredDataSource}
                pagination={false}
                scroll={{ y: 200 }}
                columnsSetting
                rowClassName={tableRowClassName}
                rowSelection={{
                  fixed: true,
                  selectedRowKeys: selectGoods,
                  type:
                    defaultConfig.subTableOptions?.rowSelectionType ||
                    'checkbox',
                  onSelect: (record, selected: boolean) => {
                    // 保存当前滚动位置
                    saveScrollPosition();

                    if (selected) {
                      setSelectGoodsTrigger(record, 'selected');
                    } else {
                      setSelectGoodsTrigger(record, 'cancel');
                    }

                    // 恢复滚动位置
                    restoreScrollPosition();
                  },
                  onSelectAll: (
                    selected: boolean,
                    selectedRows: SaleBillDetailDTO[],
                    changeRows: SaleBillDetailDTO[],
                  ) => {
                    // 保存当前滚动位置
                    saveScrollPosition();

                    if (selected) {
                      setSelectGoodsTrigger(changeRows[0], 'selectedAll');
                    } else {
                      setSelectGoodsTrigger(changeRows[0], 'cancelAll');
                    }

                    // 恢复滚动位置
                    restoreScrollPosition();
                  },
                  getCheckboxProps: (record: SaleBillDetailDTO) => ({
                    disabled: record.isChild,
                  }),
                }}
              />
            ),
          },
        ]}
      />
    );
  });

  return (
    <Modal
      {...restProps}
      fixedMaxHeight
      title={title}
      type="edit"
      size="xl"
      tableId="1747732433"
      trigger={
        trigger ? (
          cloneElement(trigger as React.ReactElement, {
            className: 'text-red-500',
          })
        ) : (
          <LinkButton sceneType="add">原单退货</LinkButton>
        )
      }
      afterClose={handleAfterClose}
      destroyOnClose
      onBeforeTrigger={async () => {
        setSelectedBillRowKeys([]);
        setSelectedBillRows([]);
        setSelectGoods(defaultConfig.subTableOptions?.defaultCheckedKeys || []);
        if (beforeTrigger) {
          const result = await beforeTrigger();
          return result || false;
        }
        return true;
      }}
      onOk={(cb: () => void) => {
        if (
          !defaultConfig.subTableOptions?.show &&
          defaultConfig.mainTableOptions?.show
        ) {
          if (selectBillRows.length <= 0) {
            msgWarn('请选择订单');
          } else {
            onSelectedBillsChange?.(selectBillRows);
            cb();
          }
        } else {
          if (selectGoods.length <= 0) {
            msgWarn('请选择订单商品');
          } else {
            /**校验单次最大勾选条数 */
            const result =
              !isNil(selectedNum) && !isNil(maxNum)
                ? checkSelectedMaxNum(selectBillRows?.length)
                : true;
            if (result) {
              const selectedGoodsData = goodsDataSource.filter((el) =>
                selectGoods.includes(el.uid),
              );
              checkSelectedBillRows(selectBillRows, () => {
                onSelectedGoodsChange?.(selectedGoodsData, selectBillRows);
                onSelectedBillsChange?.(selectBillRows);
                cb();
              });
            }
          }
        }
      }}
    >
      {defaultConfig.mainTableOptions.show ? (
        <BizTable
          requestConfig={{
            api: defaultConfig.mainTableOptions.request,
            // extraParams: search?.initialValues,
            beforeData: {
              beforeSearchData,
              beforeListData,
            },
          }}
          isTableFullScreen={false}
          splitterProps={{ style: { height: '99%' } }} // 弹窗中列表分隔面板高度设置100%，当一侧收起时，弹窗body会出现滚动条
          search={search}
          table={{
            id: '1747732433',
            columns: mainTableColumns,
            tableRef,
            rowKey: defaultConfig.mainTableOptions.rowKey,
            rowSelection: {
              type:
                defaultConfig.mainTableOptions?.rowSelectionType || 'checkbox',
              hideSelectAll: true,
              selectedRowKeys: selectedBillRowKeys,
              showSelectedCount: selectedBillRowKeys?.length,
              onSelect: (record: CommonRecord, selected: boolean) => {
                if (selected) {
                  setSelectedBillRowKeys((before: string[]) => {
                    return defaultConfig.mainTableOptions?.rowSelectionType ===
                      'checkbox'
                      ? [
                          ...before,
                          record[
                            defaultConfig.mainTableOptions?.rowKey || 'id'
                          ],
                        ]
                      : [record.id];
                  });
                  setSelectedBillRows((before: CommonRecord[]) => {
                    return defaultConfig.mainTableOptions?.rowSelectionType ===
                      'checkbox'
                      ? [...before, record]
                      : [record];
                  });
                  setSelectedBillRowsTrigger(record, 'selected');
                } else {
                  if (
                    defaultConfig.mainTableOptions?.rowSelectionType ===
                    'checkbox'
                  ) {
                    setSelectedBillRowKeys((before: string[]) => {
                      return before.filter(
                        (el) =>
                          el !==
                          record[
                            defaultConfig.mainTableOptions?.rowKey || 'id'
                          ],
                      );
                    });
                    setSelectedBillRows((before: CommonRecord[]) => {
                      return before.filter(
                        (el) =>
                          el?.[
                            defaultConfig.mainTableOptions?.rowKey || 'id'
                          ] !=
                          record[
                            defaultConfig.mainTableOptions?.rowKey || 'id'
                          ],
                      );
                    });
                    setSelectedBillRowsTrigger(record, 'cancel');
                  }
                }
              },
              onSelectAll: (
                selected: boolean,
                selectedRows: CommonRecord[],
                changeRows: CommonRecord[],
              ) => {
                if (selected) {
                  setSelectedBillRowKeys((before: string[]) => {
                    const ids = changeRows.map((el) => el.id);
                    return [...before, ...ids];
                  });
                  setSelectedBillRows((before: CommonRecord[]) => {
                    return [...before, ...changeRows];
                  });
                } else {
                  const ids = changeRows.map((el) => el.id);
                  setSelectedBillRowKeys((before: string[]) => {
                    return before.filter((el) => ids.indexOf(el) == -1);
                  });
                  setSelectedBillRows((before: CommonRecord[]) => {
                    return before.filter((el) => ids.indexOf(el.id) == -1);
                  });
                }
              },
            },
            onRow: (record) => ({
              onClick: () => {
                if (
                  defaultConfig.mainTableOptions?.rowSelectionType === 'radio'
                ) {
                  setSelectedBillRowKeys([record.id]);
                  setSelectedBillRows([record]);
                  setSelectedBillRowsTrigger(record, 'selected');
                }

                onRowClick?.(record as any);
              },
            }),
          }}
          bottomView={<OrderDetailGoodsSelector />}
        />
      ) : null}
    </Modal>
  );
};
