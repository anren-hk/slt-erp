import { useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { isObject } from 'lodash-es';
import {
  CaretDownOutlined,
  CaretRightOutlined,
  type TableColumnType,
} from '@slt/base-ui';
import { parseJSON, type CommonRecord } from '@slt/base-utils';
import type { OriginalSelectedGoodsDTO } from './types';

type TableExpandSubListProps<T> = {
  /**
   * 唯一标识字段
   * @default uid
   */
  rowKey?: string;
  dataSource: T[];
  /***设置全部数据列表 */
  setDataSource: React.Dispatch<React.SetStateAction<T[]>>;
  /***设置展示数据列表 */
  setFilteredDataSource?: React.Dispatch<React.SetStateAction<T[]>>;
};

/**
 * 处理组合品-子商品的展开/收起-会将子商品列表拍平，默认通过组合品的goodsId字段进行关联
 *目前适用模块：新增采购入库单、新增销售出库单
 *@example
 [
  {
    uid: '1',
    subGoodsList: [{ uid: '11' }, { uid: '111' }],
  },
];
==========================>
 [
  { uid: '1', isBom: true, expand: true},
  { parent_uuid: '1', uid: '11', isBom:false, expand: true, isChild: true },
  { parent_uuid: '1', uid: '111', isBom:false, expand: true, isChild: true },
];
 */

type BillGoodsExtJsonType = {
  ratio?: number;
  originQuality?: number;
  promotionStrategyId?: string;
};

export const useTableExpandSubList = <T extends CommonRecord>(
  props: TableExpandSubListProps<T>,
) => {
  const {
    rowKey = 'uid',
    dataSource,
    setDataSource,
    setFilteredDataSource,
  } = props;

  /**
   * 解析额外字段
   * 子商品分摊比例、子商品数量
   */
  const onParseJson = useCallback((item: CommonRecord) => {
    const { extJson } = item;
    const extParams = parseJSON<BillGoodsExtJsonType>(extJson, 'object') || {};
    return { promotionStrategyId: undefined, ...extParams };
  }, []);

  /**额外字段
   * 子商品分摊比例、子商品数量、促销规则id
   * */
  const onStringifyJson = useCallback((item: CommonRecord) => {
    const { ratio, originQuality, promotionStrategyId } =
      item as BillGoodsExtJsonType;
    const extJson = JSON.stringify({
      ratio,
      originQuality,
      promotionStrategyId,
    });
    return { extJson };
  }, []);

  /**子商品添加parentGoodsId字段，与组合品进行关联 */
  const parentFieldName = useMemo(() => {
    return `parent_${rowKey}`;
  }, [rowKey]);

  /**拍平数组，将子列表数据与父级建立关联 */
  const onFlatList = useCallback(
    (list: CommonRecord[]) => {
      if (list.length) {
        return list.reduce(
          (pre: CommonRecord[], item: OriginalSelectedGoodsDTO) => {
            const parentId = uuidv4();
            const subList =
              item.subGoodsList ||
              item.detailList ||
              item.combinationDetailList;
            //父级
            pre.push({
              ...item,
              ...onParseJson(item),
              [rowKey]: parentId,
              isBom: !!subList?.length, //是否是组合品
              expand: true, //默认展开
            });

            //子级
            if (subList && subList?.length > 0) {
              subList.forEach((subItem) => {
                const subId = uuidv4();
                pre.push({
                  ...subItem,
                  ...onParseJson(subItem),
                  [rowKey]: subId,
                  [parentFieldName]: parentId, //组合品唯一id
                  isBom: false, //是否是组合品
                  isChild: true, //是否是组合品的子商品
                  expand: true, //子商品展开/收起
                });
              });
            }

            return pre;
          },
          [],
        );
      } else {
        return [];
      }
    },
    [onParseJson, parentFieldName, rowKey],
  );

  const setFilteredDataSourceCb = useCallback(
    (v: T[]) => {
      setFilteredDataSource?.(v);
      const updatedDataSource = dataSource.map((dataItem) => {
        const filteredItem = v.find(
          (filterItem: T) => filterItem?.uid === dataItem.uid,
        );
        if (filteredItem) {
          return {
            ...dataItem,
            expand: filteredItem.expand,
          };
        }
        return dataItem;
      });
      setDataSource(updatedDataSource);
    },
    [dataSource, setFilteredDataSource, setDataSource],
  );

  const onRestoreList = (list: T[], resourceRowIdName = 'resourceRowId') => {
    const newList: T[] = [];
    //商品所在行号-后端校验所需参数
    let resourceRowId = 0;
    if (list.length) {
      list.forEach((item) => {
        const { isBom, isChild } = item;

        if (isChild) {
          const parentItem = newList?.find(
            (parent) => parent[rowKey] === item[parentFieldName],
          );
          if (parentItem?.detailList) {
            resourceRowId = resourceRowId + 1;
            parentItem?.detailList.push({
              ...item,
              ...onStringifyJson(item),
              [resourceRowIdName]: resourceRowId,
              isChild: undefined,
            });
          }
        } else {
          resourceRowId = resourceRowId + 1;
          newList.push({
            ...item,
            ...onStringifyJson(item),
            detailList: isBom ? [] : undefined,
            [resourceRowIdName]: resourceRowId,
          });
        }
      });
    }

    return newList;
  };

  /**子列表数据展开/收起 */
  const onExpand = useCallback(
    (id: string, expand: boolean) => {
      const newList = dataSource?.map((item) => {
        if (id === item[rowKey] || id === item[parentFieldName]) {
          return {
            ...item,
            expand,
          };
        }
        return item;
      });
      setFilteredDataSourceCb(newList);
    },
    [parentFieldName, dataSource, rowKey, setFilteredDataSourceCb],
  );

  /**table展开/收起字段列 */
  const expandColumn = useMemo(() => {
    return {
      width: 50,
      dataIndex: 'expand',
      key: 'expand',
      needColumnSetting: false,
      needExport: false,
      editable: false,
      render: (record: T, record2: T) => {
        //TODO-Table和EditableTable的render函数参数不一致
        try {
          const obj = isObject(record) ? record : record2;
          const { isBom, expand } = obj || {};
          const id = obj?.[rowKey];
          if (isBom) {
            return (
              <span
                onClick={() => {
                  onExpand(id, !expand);
                }}
                className="cursor-pointer text-text-secondary"
              >
                {expand ? (
                  <CaretDownOutlined title="收起" />
                ) : (
                  <CaretRightOutlined title="展开" />
                )}
              </span>
            );
          }
          return ' '; //返回空字符避免被替换为'-'
        } catch (error) {
          console.log('error', error);
        }
      },
    };
  }, [onExpand, rowKey]) as TableColumnType<T>;

  /**隐藏行 */
  const tableRowClassName = useCallback((record: T) => {
    const { expand, isChild } = record;
    return !expand && isChild ? '!hidden' : '';
  }, []);

  return {
    parentFieldName,
    expandColumn,
    tableRowClassName,
    onFlatList,
    onRestoreList,
  };
};
