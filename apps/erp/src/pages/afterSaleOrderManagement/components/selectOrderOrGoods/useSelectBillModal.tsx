import { useCallback, useEffect, useState } from 'react';
import type { SaleBillDetailDTO } from '@/pages/outWarehouseManagement/types';
import { omsSaleOrderListDetail, billSalePageQuery } from '@slt/services';
import { useTableExpandSubList } from '@/hooks/bizHooks';
import type { CommonRecord } from '@slt/base-utils';
import type { IProps } from './type';
import { net } from '@slt/net';
import { set } from 'lodash-es';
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
      request: omsSaleOrderListDetail,
      rowSelectionType: 'checkbox',
      extraParams: { page: 1, pageSize: 1000 },
      defaultCheckedKeys: [],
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
  const [selectGoods, setSelectGoods] = useState<React.Key[]>([]);
  //订单选中的订单key
  const [selectedBillRowKeys, setSelectedBillRowKeys] = useState<string[]>([]);
  //订单选中的Rows
  const [selectBillRows, setSelectedBillRows] = useState<CommonRecord[]>([]); //选中的rows（不需要可以去掉）
  /**当前点击选中的订单数据*/
  const [selectedBillRow, setSelectedBillRow] = useState<CommonRecord>();
  /**所有得订单数据*/
  const [allBillRows, setAllBillRows] = useState<CommonRecord>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { expandColumn, tableRowClassName, onFlatList } =
    useTableExpandSubList<SaleBillDetailDTO>({
      rowKey: 'id',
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
        saleOrderId: billId,
      };

      const request = subTableOptions?.request || omsSaleOrderListDetail;
      const res = await net.fetch(
        request({
          ...params,
          ...subTableOptions?.extraParams,
        }) as any,
      );
      setIsLoading(false);

      if (res.success && res.data) {
        const list = res?.data?.map((el: any) => ({
          billId: billId,
          ...el,
        })) as any;

        const newList = list as SaleBillDetailDTO[];
        setGoodsDataSource([...goodsDataSource, ...newList]);
        //选中所有商品，包括子商品
        if (type === 'check') {
          if (mainTableOptions.rowSelectionType === 'checkbox') {
            setSelectGoods([...selectGoods, ...newList.map((el) => el.id)]);
          } else {
            setSelectGoods([...newList.map((el) => el.id)]);
            setFilteredDataSource(newList);
          }
        } else {
          setFilteredDataSource(newList);
        }
      }
    },
    [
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
      if (selectedBillRowKeys && selectedBillRowKeys.length > 0) {
        const currentRow = list?.filter((item: CommonRecord) =>
          selectedBillRowKeys.includes(item.id),
        );
        //如果已经有选中的的则使用选中的订单数据
        if (currentRow?.length) {
          setSelectedBillRow(currentRow[0]);
          setSelectedBillRows(currentRow);
          getDataSource(currentRow?.[mainTableOptions.rowKey || 'id'], 'click');
        } else {
          //如果上次选中的单据 已经不再了 那就清空所有选中的单据
          setSelectedBillRow([]);
          setSelectedBillRows([]);
          setSelectedBillRowKeys([]);
          getDataSource(currentRow?.[mainTableOptions.rowKey || 'id'], 'click');
        }
      } else if (list?.length) {
        setSelectedBillRow(list[0]);
        getDataSource(list[0]?.[mainTableOptions.rowKey || 'id'], 'click');
      }

      setAllBillRows(dataSource);
      return dataSource;
    },
    [
      selectedBillRowKeys,
      mainTableOptions.rowKey,
      getDataSource,
      setSelectedBillRowKeys,
    ],
  );
  /***根据勾选的订单获取商品信息 */
  const setSelectedBillRowsTrigger = useCallback(
    (record: CommonRecord, type: 'selected' | 'cancel') => {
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
                    .map((e) => e.id),
                ]
              : [
                  ...goodsDataSource
                    .filter((el) => el.billId === record.id)
                    .map((e) => e.id),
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
          .map((el) => el.id);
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
              record.id,
              ...(
                goodsDataSource.filter(
                  (el) => el?.parent_uid && el?.parent_uid === record.id,
                ) || []
              ).map((e) => e.id),
            ]);
          } else {
            setSelectGoods([...selectGoods, record.id]);
          }

          if (!selectedBillRowKeys.find((el) => el === record.billId)) {
            setSelectedBillRowKeys([...selectedBillRowKeys, record.billId]);
            /**还要选中这一行*/
            setSelectedBillRows([
              ...selectBillRows,
              allBillRows.find((el: CommonRecord) => el.id === record.billId) ??
                [],
            ]);
          }

          getDataSource(record.billId, 'click');
          //查看当前订单是否被选中，如果未选中，则选中
          break;
        case 'cancel':
          {
            const currentSelectedGoods = selectGoods.filter(
              (el) => el !== record.id,
            );
            //查看当前是否是组合商品
            if (record.isBom) {
              const currentGoodsSubList = (
                goodsDataSource.filter(
                  (el) => el?.parent_uid && el?.parent_uid === record.id,
                ) || []
              ).map((e) => e.id);
              setSelectGoods([
                ...selectGoods.filter(
                  (el) => !currentGoodsSubList.includes(el) && el !== record.id,
                ),
              ]);
            } else {
              setSelectGoods(currentSelectedGoods);
            }

            const hasSelectGoods = goodsDataSource.filter(
              (el) =>
                currentSelectedGoods.includes(el.id) &&
                el.billId === record.billId,
            );
            //当前订单下选中的商品行
            //查看当前订单是否还存在选中过的商品，如果没有则取消订单选中
            if (!hasSelectGoods.length) {
              setSelectedBillRowKeys(
                selectedBillRowKeys.filter((el) => el !== record.billId),
              );
              setSelectedBillRows(
                selectBillRows.filter(
                  (el: CommonRecord) => el.billId !== record.billId,
                ),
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
                .map((e) => e.id),
            ]);
            if (!hasSelectedBill) {
              setSelectedBillRowKeys([...selectedBillRowKeys, record.billId]);
              setSelectedBillRows([
                ...selectBillRows,
                allBillRows.find((el: CommonRecord) => el.id === record.billId),
              ]);
            }
          }

          break;
        case 'cancelAll':
          //取消订单选中
          {
            //当前选中的订单id
            const currentIds = selectedBillRowKeys.filter(
              (el) => el !== record.billId,
            );
            setSelectedBillRowKeys(currentIds);
            setSelectedBillRows(
              selectBillRows.filter(
                (el: CommonRecord) => el.billId !== record.billId,
              ),
            );
            //当前订单选中的所有商品行
            const hasSelectGoods = goodsDataSource
              .filter(
                (el) =>
                  el.billId === record.billId && selectGoods.includes(el.id),
              )
              ?.map((e) => e.id);
            setSelectGoods(
              selectGoods.filter((el) => !hasSelectGoods.includes(el)),
            );
          }

          break;
        default:
          break;
      }
    },
    [
      goodsDataSource,
      selectGoods,
      getDataSource,
      selectedBillRowKeys,
      selectBillRows,
      allBillRows,
    ],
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
    if (
      props?.mainTableOptions?.defaultCheckedKeys?.length &&
      !selectedBillRowKeys.length
    ) {
      setSelectedBillRowKeys(props?.mainTableOptions?.defaultCheckedKeys);
      getDataSource(props?.mainTableOptions?.defaultCheckedKeys?.[0], 'click');
    }
    if (
      props?.subTableOptions?.defaultCheckedKeys?.length &&
      !selectGoods.length
    ) {
      setSelectGoods(props?.subTableOptions?.defaultCheckedKeys);
    }
  }, [
    props?.mainTableOptions?.defaultCheckedKeys,
    getDataSource,
    props?.subTableOptions?.defaultCheckedKeys,
    selectGoods.length,
    selectedBillRowKeys.length,
  ]);

  const convertStringValuesToArray = (
    obj: Record<string, any>,
  ): Record<string, any> => {
    const updateKey = [
      'extOriginalIdList',
      'saleOrderIdList',
      'buyerNickList',
      'receiveMobileList',
      'receiveNameList',
      'includeSkuCodeList',
      'logisticsNoList',
      'sourceExtOriginalIdList',
    ];
    return Object.keys(obj).reduce(
      (acc, key) => {
        if (typeof obj[key] === 'string' && updateKey.includes(key)) {
          acc[key] = obj[key] === '' ? undefined : [obj[key]];
        } else {
          acc[key] = obj[key];
        }
        return acc;
      },
      {} as Record<string, any>,
    );
  };

  /***搜索参数 */
  const beforeSearchData = useCallback((params: CommonRecord) => {
    const { departmentId } = params;
    const newParams = {
      ...convertStringValuesToArray(params),
      departmentId: departmentId?.length
        ? departmentId[departmentId.length - 1]
        : undefined,
    };
    return newParams;
  }, []);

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
    getDataSource,
    selectedBillRow,
    allBillRows,
  };
};
