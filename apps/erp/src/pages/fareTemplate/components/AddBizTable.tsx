import {
  Flex,
  Pagination,
  Table,
  Typography,
  useDesignToken,
  type AnyObject,
  type TableColumnType,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import {
  addRowIndexForPageData,
  useRowSelection,
  type TableSelectedData,
} from '@slt/biz-ui';
import { useImperativeHandle, useMemo, useState, type RefObject } from 'react';
import { useStyles } from '../style';

export interface AddBizTableRef<T> {
  getSelectedRows: () => TableSelectedData<T>;
  setSelectedRowData: (rows: T[]) => void;
}

interface Props<T extends CommonRecord> {
  id: string;
  rowKey: string;
  columns: TableColumnType<T>[];
  dataSource: T[];
  tableRef?: RefObject<AddBizTableRef<T>>;
}

export const AddBizTable = <T extends CommonRecord>(props: Props<T>) => {
  const {
    id,
    rowKey,
    dataSource: propsDataSource,
    columns: propsColumns,
    tableRef,
  } = props;

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const token = useDesignToken();
  const { styles } = useStyles();

  const { rowSelection, selectedData, getSelectedRowData, setSelectedRowData } =
    useRowSelection<T>({
      rowKey,
      rowSelection: {
        showSelectedCount: true,
        type: 'checkbox',
        columnWidth: 32,
      },
    });

  const columns = useMemo(() => {
    return [
      {
        title: '序号',
        key: 'rowIndex',
        align: 'center',
      },
      ...propsColumns,
    ];
  }, [propsColumns]);

  const dataSource = useMemo(() => {
    return addRowIndexForPageData({
      pageData: propsDataSource,
      currentPage: 1,
      pageSize: 9999999,
    });
  }, [propsDataSource]);

  const handlePaginationChange = (page: number, pageSize: number) => {
    setPage(page);
    setPageSize(pageSize);
  };

  const currentPageDataSource = useMemo(() => {
    const currentData = dataSource.slice(
      (page - 1) * pageSize,
      page * pageSize,
    );

    if (currentData.length) {
      return currentData;
    }

    if (page > 1) {
      setPage(page - 1);
    }

    return [];
  }, [dataSource, page, pageSize]);

  useImperativeHandle(
    tableRef,
    () => ({
      getSelectedRows: getSelectedRowData,
      setSelectedRowData,
    }),
    [getSelectedRowData, setSelectedRowData],
  );

  return (
    <>
      <Table
        id={id}
        rowKey={rowKey}
        resizableHeader={false}
        columnsSetting={false}
        dataSource={currentPageDataSource}
        columns={columns as TableColumnType<AnyObject>[]}
        rowSelection={rowSelection}
        scroll={{
          y: 200,
        }}
        pagination={false}
      />
      <Flex align="center" justify="space-between" className="mt-xs">
        <Typography.Text>
          已勾选
          <Typography.Text style={{ color: token.colorPrimary }}>
            {selectedData.selectedRowKeys.length}
          </Typography.Text>
          条
        </Typography.Text>
        <Pagination
          className={styles.addBizTablePagination}
          total={dataSource.length}
          showSizeChanger
          showQuickJumper
          defaultPageSize={pageSize}
          pageSizeOptions={[20, 50, 100, 200, 500]}
          onChange={handlePaginationChange}
        />
      </Flex>
    </>
  );
};
