import { useCallback, useEffect, useState, useMemo } from 'react';
import type { SaleBillDetailDTO } from '@/pages/outWarehouseManagement/types';
import { billQuerySaleGoodsDetailList, billSalePageQuery } from '@slt/services';
import { useTableExpandSubList } from '@/hooks/bizHooks';
import type { CommonRecord } from '@slt/base-utils';
import type { IProps } from './type';
import { net } from '@slt/net';
import { BillTypeEnum } from '@slt/utils';
import { Modal } from '@slt/base-ui';
export const useSelectBillModal = (props: IProps) => {
  const {
    mainTableOptions = {
      request: billSalePageQuery,
      rowKey: 'id',
      extraParams: {
        filterCompleteReturn: true,
      },
      rowSelectionType: 'checkbox',
    },
    subTableOptions = {
      request: billQuerySaleGoodsDetailList,
      rowSelectionType: 'checkbox',
      extraParams: { page: 1, pageSize: 1000 },
    },
  } = props;
  /***所有已加载过的订单和商品数据映射关系 */
  const [goodsDataSource, setGoodsDataSource] = useState<
    Array<SaleBillDetailDTO>
  >([]);
  /***过滤后的商品数据-页面展示的商品 */
  const [filteredDataSource, setFilteredDataSource] = useState<
    SaleBillDetailDTO[]
  >([]);
  /***已经选中的商品数据 */
  const [selectGoods, setSelectGoods] = useState<string[]>([]);
  //订单选中的订单key
  const [selectedBillRowKeys, setSelectedBillRowKeys] = useState<string[]>([]);
  //订单选中的Rows
  const [_, setSelectedBillRows] = useState<CommonRecord[]>([]); //选中的rows（不需要可以去掉）
  /**当前点击选中的订单数据*/
  const [selectedBillRow, setSelectedBillRow] = useState<CommonRecord>();
  /***所有已经加载过得订单数据 */
  const [allBillDatasource, setAllBillDataSource] = useState<CommonRecord[]>(
    [],
  );
  const selectBillRows = useMemo(() => {
    return (
      allBillDatasource.filter((el) => selectedBillRowKeys.includes(el.id)) ||
      []
    );
  }, [allBillDatasource, selectedBillRowKeys]);
  const [isLoading, setIsLoading] = useState(false);
  const { expandColumn, tableRowClassName, onFlatList } =
    useTableExpandSubList<SaleBillDetailDTO>({
      rowKey: 'uid',
      dataSource: filteredDataSource,
      setDataSource: setFilteredDataSource,
    });
  //获取商品明细详情
  const getDataSource = useCallback(
    async (billId: string, type: 'check' | 'click') => {
      if (!billId) {
        return;
      }

      /****检查是否已经加载过该单据 */
      const hasLoaded = goodsDataSource.find(
        (item: any) => item.billId === billId,
      );
      if (hasLoaded) {
        if (
          type === 'click' ||
          mainTableOptions?.rowSelectionType === 'radio'
        ) {
          setFilteredDataSource(
            goodsDataSource.filter((el) => el.billId === billId),
          );
        }
        return;
      }

      setIsLoading(true);
      const params = {
        page: 1,
        pageSize: 2000,
        billId: billId,
      };
      const request = subTableOptions?.request || billQuerySaleGoodsDetailList;
      const res = await net.fetch(
        request({
          ...params,
          ...subTableOptions?.extraParams,
        }) as any,
      );
      setIsLoading(false);
      if (res.success && res.data) {
        const { list } = res.data as any;
        const newList = onFlatList(list) as SaleBillDetailDTO[];
        setGoodsDataSource([...goodsDataSource, ...newList]);
        //选中所有商品，包括子商品
        if (type === 'check') {
          if (mainTableOptions.rowSelectionType === 'checkbox') {
            setSelectGoods([
              ...selectGoods,
              ...newList.map((el) => el.uid.toString()),
            ]);
          } else {
            setSelectGoods([...newList.map((el) => el.uid.toString())]);
            setFilteredDataSource(newList);
          }
        } else {
          setFilteredDataSource(newList);
        }
      }
    },
    [
      onFlatList,
      subTableOptions?.extraParams,
      subTableOptions?.request,
      selectGoods,
      setSelectGoods,
      setFilteredDataSource,
      mainTableOptions.rowSelectionType,
      goodsDataSource,
    ],
  );
  /***获取数据后 */
  const beforeListData = useCallback(
    (dataSource: CommonRecord[], res: CommonRecord) => {
      const { list } = res;
      if (list.length === 0) {
        setSelectGoods([]);
        setGoodsDataSource([]);
        setFilteredDataSource([]);
      }
      if (selectedBillRowKeys && selectedBillRowKeys.length > 0) {
        const currentRow = list?.find(
          (item: any) =>
            item[mainTableOptions.rowKey || 'id'] ===
            selectedBillRow?.[0]?.[mainTableOptions.rowKey || 'id'],
        );
        //默认选中第一条订单数据
        setSelectedBillRow(currentRow);
        getDataSource(currentRow?.[mainTableOptions.rowKey || 'id'], 'click');
      } else if (list?.length) {
        setSelectedBillRow(list[0]);
        getDataSource(list[0]?.[mainTableOptions.rowKey || 'id'], 'click');
      }

      /**检查本次加载得数据是否已经存在再allBillDatasource数据中如果有则不管，没有则追加 */
      setAllBillDataSource((prevDataSource) => {
        const existingIds = new Set(prevDataSource.map((item) => item.id));
        const newItems = dataSource.filter((item) => !existingIds.has(item.id));
        return [...prevDataSource, ...newItems];
      });
      return dataSource;
    },
    [
      selectedBillRowKeys,
      mainTableOptions.rowKey,
      selectedBillRow,
      getDataSource,
    ],
  );
  /***根据勾选的订单获取商品信息 */
  const setSelectedBillRowsTrigger = useCallback(
    (record: CommonRecord, type: 'selected' | 'cancel') => {
      //
      const isBatch = mainTableOptions?.rowSelectionType === 'checkbox';
      if (type === 'selected') {
        /***检查该订单是否加载过商品 */
        const hasLoadGoods = goodsDataSource.find(
          (el) => el.billId === record.id,
        );
        if (hasLoadGoods) {
          //已经加载过的商品则把这个订单下的所有商品取出来，全选中
          setSelectGoods(
            isBatch
              ? [
                  ...selectGoods,
                  ...goodsDataSource
                    .filter((el) => el.billId === record.id)
                    .map((e) => e.uid.toString()),
                ]
              : [
                  ...goodsDataSource
                    .filter((el) => el.billId === record.id)
                    .map((e) => e.uid.toString()),
                ],
          );
          if (!isBatch) {
            setFilteredDataSource(
              goodsDataSource.filter((el) => el.billId === record.id),
            );
          }
        } else {
          getDataSource(record.id, 'check');
        }
      } else {
        /****取消的话直接在全部商品中取消 */
        //取出这个订单所有的商品id
        const thisBillAllGoods = goodsDataSource
          .filter((el) => el.billId === record.id)
          .map((el) => el.uid.toString());
        setSelectGoods(
          selectGoods.filter((e) => !thisBillAllGoods.includes(e)),
        );
      }
    },
    [
      getDataSource,
      goodsDataSource,
      selectGoods,
      mainTableOptions?.rowSelectionType,
    ],
  );

  /***商品行项checkbox变化 */
  const setSelectGoodsTrigger = useCallback(
    (
      record: CommonRecord,
      type: 'selected' | 'cancel' | 'selectedAll' | 'cancelAll',
    ) => {
      switch (type) {
        case 'selected':
          //查看当前商品是否是组合商品，如果是则需要把其子商品一同选中
          if (record.isBom) {
            setSelectGoods([
              ...selectGoods,
              record.uid.toString(),
              ...(
                goodsDataSource.filter(
                  (el) => el?.parent_uid && el?.parent_uid === record.uid,
                ) || []
              ).map((e) => e.uid.toString()),
            ]);
          } else {
            setSelectGoods([...selectGoods, record.uid.toString()]);
          }

          if (!selectedBillRowKeys.find((el) => el === record.billId)) {
            setSelectedBillRowKeys([...selectedBillRowKeys, record.billId]);
          }

          getDataSource(record.billId, 'click');
          //查看当前订单是否被选中，如果未选中，则选中
          break;
        case 'cancel':
          {
            const currentSelectedGoods = selectGoods.filter(
              (el) => el !== record.uid.toString(),
            );
            //查看当前是否是组合商品
            if (record.isBom) {
              const currentGoodsSubList = (
                goodsDataSource.filter(
                  (el) => el?.parent_uid && el?.parent_uid === record.uid,
                ) || []
              ).map((e) => e.uid.toString());
              setSelectGoods([
                ...selectGoods.filter(
                  (el) =>
                    !currentGoodsSubList.includes(el) &&
                    el !== record.uid.toString(),
                ),
              ]);
            } else {
              setSelectGoods(currentSelectedGoods);
            }

            const hasSelectGoods = goodsDataSource
              .filter(
                (el) =>
                  el.billId === record.billId &&
                  selectGoods.includes(el.uid.toString()),
              )
              ?.map((e) => e.uid.toString());
            //当前订单下选中的商品行
            //查看当前订单是否还存在选中过的商品，如果没有则取消订单选中
            if (!hasSelectGoods.length) {
              setSelectedBillRowKeys(
                selectedBillRowKeys.filter((el) => el !== record.billId),
              );
            }
          }

          break;
        case 'selectedAll':
          {
            //查看当前订单是否被选中，如果未选中，则选中
            const hasSelectedBill = selectedBillRowKeys.find(
              (el) => el === record.billId,
            );
            setSelectGoods([
              ...selectGoods,
              ...goodsDataSource
                .filter((el) => el.billId === record.billId)
                .map((e) => e.uid.toString()),
            ]);
            if (!hasSelectedBill) {
              setSelectedBillRowKeys([...selectedBillRowKeys, record.billId]);
            }
          }

          break;
        case 'cancelAll':
          //取消订单选中
          {
            //当前选中的订单id

            setSelectedBillRowKeys(
              selectedBillRowKeys.filter((el) => el !== record.billId),
            );
            //当前订单选中的所有商品行
            const hasSelectGoods = goodsDataSource
              .filter(
                (el) =>
                  el.billId === record.billId &&
                  selectGoods.includes(el.uid.toString()),
              )
              ?.map((e) => e.uid.toString());
            setSelectGoods(
              selectGoods.filter((el) => !hasSelectGoods.includes(el)),
            );
          }

          break;
        default:
          break;
      }
    },
    [goodsDataSource, selectGoods, getDataSource, selectedBillRowKeys],
  );

  const onReset = useCallback(() => {
    setFilteredDataSource([]);
  }, []);

  /***点击订单行项 */
  const onRowClick = useCallback(
    async (billRecord: any) => {
      setSelectedBillRow(billRecord);
      getDataSource(billRecord.id, 'click');
    },
    [getDataSource, setSelectedBillRow],
  );
  useEffect(() => {
    if (props?.mainTableOptions?.defaultCheckedKeys?.length) {
      setSelectedBillRowKeys(props?.mainTableOptions?.defaultCheckedKeys);
      getDataSource(props?.mainTableOptions?.defaultCheckedKeys?.[0], 'click');
    }
    if (props?.subTableOptions?.defaultCheckedKeys?.length) {
      setSelectGoods(props?.subTableOptions?.defaultCheckedKeys);
    }
  }, [
    props?.mainTableOptions?.defaultCheckedKeys,
    getDataSource,
    props?.subTableOptions?.defaultCheckedKeys,
  ]);
  /***搜索参数 */
  const beforeSearchData = useCallback(
    (params: CommonRecord) => {
      const { departmentId } = params;
      const newParams = {
        ...params,
        departmentId: departmentId?.length
          ? departmentId[departmentId.length - 1]
          : undefined,
        billStatus: 2,
        createType: 1, //1表示手动创建的出库单
        billType: BillTypeEnum.销售出库单,
        ...(props?.search || {}),
      };
      return newParams;
    },
    [props?.search],
  );

  const checkSelectedBillRows = (
    selectBillRows: CommonRecord[],
    cb: () => void,
  ) => {
    if (selectBillRows.length === 0) {
      return;
    }

    // 使用 Set 来存储唯一的 warehouseId 和 shopId
    const warehouseIds = new Set<number>();
    const shopIds = new Set<number>();
    for (const bill of selectBillRows) {
      warehouseIds.add(bill.warehouseId);
      shopIds.add(bill.shopId);
    }

    const warehouseIdMismatch = warehouseIds.size > 1;
    const shopIdMismatch = shopIds.size > 1;

    if (warehouseIdMismatch && shopIdMismatch) {
      Modal.confirm({
        title: '请选择相同店铺和仓库的单据',
        onOk: cb,
        content: (
          <>
            <p>1、所选单据的店铺不一致</p>
            <p>2、所选单据的仓库不一致</p>
          </>
        ),
      });
    } else if (warehouseIdMismatch) {
      Modal.confirm({
        title: '请选择相同仓库的单据',
        content: '1、所选单据的仓库不一致',
        onOk: cb,
      });
    } else if (shopIdMismatch) {
      Modal.confirm({
        title: '请选择相同店铺的单据',
        content: '1、所选单据的店铺不一致',
        onOk: cb,
      });
    } else {
      cb();
    }
  };

  return {
    ...props,
    setSelectedBillRows,
    setSelectedBillRowsTrigger,
    beforeSearchData,
    isLoading,
    selectedBillRowKeys,
    setSelectedBillRowKeys,
    onRowClick,
    beforeListData,
    filteredDataSource,
    expandColumn,
    tableRowClassName,
    selectGoods,
    onReset,
    setSelectGoods,
    setSelectGoodsTrigger,
    selectBillRows,
    checkSelectedBillRows,
    goodsDataSource,
  };
};
