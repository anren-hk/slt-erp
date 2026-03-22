import { BizTable } from '@slt/biz-ui';
import { getDateTimeRangesMap, WarehouseTypeEnum } from '@slt/utils';
import { billPurchaseCollectStatisticsQuery } from '@slt/services';
import { exportBusinessTypeMap, STATISTICS_TABLE_ID_MAP } from '../constants';
import HeaderStatistics from './HeaderStatistics';
import type { CommonRecord } from '@slt/base-utils';
import { Tree, VerticalSplitPane } from '@slt/base-ui';
import type { PurchaseStatisticsDimensionType } from '../types';
import { useCollectByWarehouse } from '../hooks/useCollectByWarehouse';
import { handleFormatSearchData } from '../utils';

type PurchaseCollectStatisticsProps = {
  type: PurchaseStatisticsDimensionType;
};

export const PurchaseCollectByWarehouse = (
  props: PurchaseCollectStatisticsProps,
) => {
  const { type } = props;
  const {
    headerData,
    summaryData,
    form,
    searchColumns,
    tableColumns,
    windowHeight,
    tableRef,
    treeRef,
    treeData,
    selectedNode,
    treeLoading,
    isLoading,
    setSearchData,
    getExportParams,
    onTreeNodeChange,
    onTreeSortChange,
    onTreeNodeAdd,
    onSelectTreeNode,
  } = useCollectByWarehouse({ type });

  return (
    <VerticalSplitPane
      config={{
        minSize: 220,
      }}
      leftContext={
        <Tree
          treeRef={treeRef}
          height={windowHeight - 142}
          treeData={treeData}
          showSearch
          treeLoading={treeLoading}
          onTreeNodeChange={onTreeNodeChange}
          onTreeSortChange={onTreeSortChange}
          onTreeNodeAdd={onTreeNodeAdd}
          onSelect={onSelectTreeNode}
          deleteConfirm={{
            content: '确定要删除该分类吗？',
          }}
          searchPlaceholder="请输入分类名称定位"
        />
      }
      rightContext={
        <BizTable
          search={{
            initialValues: {
              inquiryTimeRange: getDateTimeRangesMap().last7Days,
              startTime: getDateTimeRangesMap().last7Days[0].format(
                'YYYY-MM-DD HH:mm:ss',
              ),
              endTime: getDateTimeRangesMap().last7Days[1].format(
                'YYYY-MM-DD HH:mm:ss',
              ),
              warehouseTypeList: [WarehouseTypeEnum.实物仓],
            },
            searchColumns,
            form,
            proportion: 4,
          }}
          requestConfig={{
            api: {
              url: billPurchaseCollectStatisticsQuery().url,
            },
            extraParams: {
              reportType: type,
              warehouseCategoryId: selectedNode?.key,
            },
            beforeData: {
              beforeSearchData: (searchData: CommonRecord) => {
                setSearchData(searchData);
                return handleFormatSearchData(searchData);
              },
            },
          }}
          exportConfig={{
            businessType: exportBusinessTypeMap[type],
            authId: '2173',
            getParams: getExportParams,
          }}
          toolbar={{
            left:
              headerData && !isLoading ? (
                <HeaderStatistics headerData={headerData} />
              ) : null,
          }}
          table={{
            tableRef,
            id: STATISTICS_TABLE_ID_MAP[type],
            rowKey: 'warehouseId',
            columns: tableColumns,
            rowSelection: false,
            wrapperClassName: 'px-sm',
          }}
          summaryData={summaryData}
        />
      }
    />
  );
};
