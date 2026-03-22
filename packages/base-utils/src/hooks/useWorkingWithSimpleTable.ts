import { useState } from 'react';

/**
 *  PaginationProps = antd > PaginationProps
 *  为了解耦 antd，暂时将 pagination 参数的类型设置为自定义的PaginationProps
 */
interface PaginationProps {
  showQuickJumper?:
    | boolean
    | {
        goButton?: React.ReactNode;
      };
  size?: 'default' | 'small';
  responsive?: boolean;
  role?: string;
  totalBoundaryShowSizeChanger?: number;
  onChange?: (page: number, pageSize: number) => void;
  onShowSizeChange?: (current: number, size: number) => void;
  itemRender?: (
    page: number,
    type: 'page' | 'prev' | 'next' | 'jump-prev' | 'jump-next',
    element: React.ReactNode,
  ) => React.ReactNode;
  showTotal?: (total: number, range: [number, number]) => React.ReactNode;
  [key: string]: any;
}

// 公共表格请求格式
interface ICommonTableParams {
  currentPage?: number;
  pageSize?: number;
}

// 所有接口返回的格式
interface InterfaceResponse<T = any> {
  success: boolean;
  data: T;
  msg?: string;
  encrypted?: boolean;
  encryptedData?: string;
}

// 公共表格返回数据格式
interface ITableData<T> {
  currentPage: number;
  totalRecords: number;
  totalPages: number;
  pageData: T[];
}

const defaultPagination = {
  current: 1,
  pageSize: 20,
  total: 0,
  showSizeChanger: true,
  // showQuickJumper: true,
  showTotal: (total: number) => `共 ${total} 条记录`,
};

interface IProps<T> {
  request: (
    params: ICommonTableParams,
  ) => Promise<InterfaceResponse<ITableData<T>>>;
  paginationConfig?: PaginationProps;
}

/**
 * 适用于简单的 table（只有一个 pagination 和 table 的情况）
 * 扩展 onRequest 中的传参 `moreParams` 。
 * 方便table 发生 onChangeTable 需要传递更多的参数进行处理（需在使用组件中重写 onChangeTable 方法 ）
 * @param {request: 必传，即请求数据的接口，paginationConfig： pagination 的 props 默认传 slt 的 defaultPagination}
 * @returns {onRequest: 用于自己需要掉接口的地方，...paginationProps: 传入table里}
 */
export const useWorkingWithSimpleTable = <DataSourceType>({
  request,
  paginationConfig = defaultPagination,
}: IProps<DataSourceType>) => {
  const [pagination, setPagination] = useState({
    ...paginationConfig,
  });
  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState<Array<DataSourceType>>([]);

  const onRequest = ({
    current,
    pageSize,
    ...moreParams
  }: {
    current?: number;
    pageSize?: number;
  } & Record<string, unknown>) => {
    const params = {
      currentPage: current || paginationConfig.current,
      pageSize: pageSize || paginationConfig.pageSize,
      ...moreParams,
    };
    setLoading(true);

    request(params)
      .then((res) => {
        if (res.success) {
          const { pageData = [], currentPage, totalRecords } = res?.data || {};
          setDataSource(pageData);
          setPagination({
            ...paginationConfig,
            pageSize: params.pageSize,
            current: currentPage,
            total: totalRecords,
          });
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const onChangeTable = (pagination: PaginationProps) => {
    const { current, pageSize } = pagination;
    onRequest({ current, pageSize });
  };

  return {
    pagination,
    loading,
    dataSource,
    onChangeTable,
    onRequest,
  };
};
