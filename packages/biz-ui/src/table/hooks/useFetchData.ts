import type { CommonRecord } from '@slt/base-utils';
import type { SortOrder, TableSortParams } from '@slt/utils';
import { isEqual, cloneDeep } from 'lodash-es';
import type { Dispatch, Key, SetStateAction } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  SummaryColumnFields,
  TableRequestConfig,
  PageInfo,
} from '../types';
import {
  addRowIndexForPageData,
  formatTableSorter,
  getSummaryData,
  getValueByLabelInValue,
  queryDataTrim,
} from '../utils';
import { useDeepCompareEffect } from './useDeepCompareEffect';
import { useTableRequest } from './useTableRequest';
import type { NewFormInstance } from '@slt/base-ui';
import { getLayoutConfigById } from '@slt/base-ui';
import { net, type YTRequest, type YTResponse } from '@slt/net';
import type { CommonTableResultVO, ToastVO } from '@slt/services';
import { useRequest } from 'ahooks';

type Props<DTO extends CommonRecord, RequestParams extends CommonRecord> = {
  form: NewFormInstance<RequestParams>;
  showRowIndex: boolean;
  requestConfig: TableRequestConfig<DTO, RequestParams>;
  /**
   * 请求相关的副作用
   * @type {any[]}
   */
  effects?: unknown[];
  manualRequest?: boolean;
  /**默认分页大小 */
  defaultPageSize?: number;
  summaryApi?:
    | ((data?: RequestParams) => YTRequest<CommonRecord>)
    | YTRequest<CommonRecord>;
  summaryExtraParams?: CommonRecord;
  summaryData?: CommonRecord | SummaryColumnFields[];
  batchQueryConfirm: (data?: ToastVO[]) => void;
  tableId?: string;
};

export const useFetchData = <
  DTO extends CommonRecord,
  RequestParams extends CommonRecord,
>(
  props: Props<DTO, RequestParams>,
) => {
  const {
    manualRequest,
    showRowIndex,
    requestConfig,
    form,
    effects = [],
    defaultPageSize = 20,
    summaryApi,
    summaryExtraParams,
    summaryData,
    batchQueryConfirm,
    tableId,
  } = props;

  const {
    api,
    project,
    extraParams,
    beforeData,
    transformTableData,
    onBeforeRequest,
    onRequestFinally,
  } = requestConfig || {};
  const { beforeSearchData, beforeListData, beforeLabelInValueKeys } =
    beforeData || {};

  const { requestData } = useTableRequest<DTO, RequestParams>({
    transformTableData,
  });

  const { runAsync } = useRequest((req: YTRequest<DTO>) => net.fetch(req));

  const [tableData, setTableData] = useState<DTO[]>([]);
  const [summaryResData, setSummaryResData] = useState<CommonRecord>({});
  const [pageInfo, setPageInfo] = useState<PageInfo>(() => ({
    current: 1,
    pageSize: defaultPageSize,
  }));
  const [sorterInfo, setSorterInfo] = useState<Record<string, SortOrder>>({});
  const [total, setTotal] = useState(0);
  const [tableLoading, setTableLoading] = useState(false);
  const [sortParams, setSortParams] = useState<TableSortParams>();

  const { url } = useMemo(() => {
    if (!api) {
      return { url: '' };
    }
    return typeof api === 'function' ? api() : api;
  }, [api]);

  const manualRequestRef = useRef<boolean | undefined>(manualRequest);
  const isInitialMountRef = useRef(true);
  const prevUrlRef = useRef<string>(url);
  //记录之前的pageInfo信息
  const prevPageInfoRef = useRef<PageInfo>(cloneDeep(pageInfo));
  //记录之前的sortInfo信息
  const prevSorterInfoRef = useRef<Record<string, SortOrder>>(
    cloneDeep(sorterInfo),
  );
  //记录之前的依赖信息
  const prevEffectsRef = useRef<any[]>(cloneDeep(effects));
  //缓存最后一次提交的查询参数(用于轮询时不受表单变化影响)
  const lastSubmittedParamsRef = useRef<CommonRecord>({});

  /** 单独处理参数的逻辑方法，最终参数给到api直接请求 */
  const getRequestParams = useCallback(() => {
    const { current, pageSize } = pageInfo;
    const sorterParams = formatTableSorter(sorterInfo);

    // 过滤掉被隐藏的字段
    const layoutConfig = tableId
      ? getLayoutConfigById(`${tableId}_search`)
      : {};
    const hiddenKeys =
      layoutConfig.columnsHidden
        ?.filter((item) => item.value)
        .map((item) => item.key) || [];

    const formValues = form.getFieldsValue();
    const filteredFormValues = { ...formValues };

    hiddenKeys.forEach((key) => {
      delete filteredFormValues[key];
    });

    let newParams: CommonRecord = {
      ...filteredFormValues, // form表单的搜索条件参数
      ...extraParams, // 外部手动传入的额外参数
      ...sorterParams, // 排序参数
      ...sortParams, // 列表统一排序交互的参数
      page: current,
      pageSize,
    };

    if (beforeLabelInValueKeys) {
      newParams = getValueByLabelInValue(newParams, beforeLabelInValueKeys);
    }

    newParams = beforeSearchData?.(newParams as RequestParams) ?? newParams;

    return queryDataTrim(newParams);
  }, [
    beforeLabelInValueKeys,
    beforeSearchData,
    extraParams,
    form,
    pageInfo,
    sorterInfo,
    sortParams,
    tableId,
  ]);

  /**列表合计行统计接口 */
  const requestSummaryData = useCallback(
    async (params: CommonRecord) => {
      if (summaryApi && Array.isArray(summaryData)) {
        const { url: summaryUrl, data: summaryParamsData } =
          typeof summaryApi === 'function' ? summaryApi() : summaryApi;
        const cleanSummaryParamsData = summaryParamsData
          ? queryDataTrim(summaryParamsData)
          : summaryParamsData;
        const res = await runAsync({
          url: summaryUrl,
          data: {
            ...cleanSummaryParamsData,
            ...params,
            ...summaryExtraParams,
          },
          project,
        } as YTRequest<DTO>);
        if (res.success && res.data) {
          const summaryShowData = getSummaryData(res.data, summaryData);
          setSummaryResData(summaryShowData);
        }
      }
    },
    [project, runAsync, summaryApi, summaryData, summaryExtraParams],
  );

  const tableRequest = useCallback(
    async (
      sorter: Record<string, SortOrder>,
      filter: Record<string, Key[] | null>,
      options: any,
      silent = false,
      useCachedParams = false, // 新增参数:是否使用缓存参数
    ) => {
      const { current, pageSize } = pageInfo;

      //  根据 useCachedParams 决定使用缓存参数还是获取最新参数
      const params = useCachedParams
        ? lastSubmittedParamsRef.current
        : getRequestParams();

      if (!silent && !useCachedParams) {
        lastSubmittedParamsRef.current = params;
      }

      try {
        if (!api) {
          return {
            success: false,
            data: [],
            total: 0,
          };
        }

        const { url } = typeof api === 'function' ? api() : api;

        if (!silent) {
          setTableLoading(true);
        }

        onBeforeRequest?.(params);

        // 添加主数据请求
        const response = await requestData(
          url,
          params as RequestParams,
          project,
        );
        if (response) {
          const res = response as unknown as {
            currentPage: number;
            totalRecords: number;
            pageData: DTO[];
            allData:
              | CommonTableResultVO<DTO>
              | {
                  pageVO: CommonTableResultVO<DTO>;
                  toastVOList?: ToastVO[];
                };
          };
          const { currentPage, totalRecords, pageData, allData } = res;

          const formatData =
            beforeListData?.(
              pageData,
              'pageVO' in allData ? allData.pageVO : allData,
              allData,
            ) ?? pageData;
          const data = showRowIndex
            ? addRowIndexForPageData({
                pageData: formatData,
                currentPage,
                pageSize,
              })
            : formatData;

          setTotal(totalRecords);
          if (!isEqual(pageInfo, { current, pageSize })) {
            setPageInfo({
              current: currentPage,
              pageSize,
            });
          }

          if ('toastVOList' in allData) {
            batchQueryConfirm(allData.toastVOList ?? []);
          }

          void requestSummaryData(params);

          return {
            data,
            success: true,
            total: totalRecords,
          };
        } else {
          setTotal(0);
        }
      } finally {
        setTableLoading(false);
        onRequestFinally?.();
      }

      return {
        success: false,
        data: [],
        total: 0,
      };
    },
    [
      pageInfo,
      getRequestParams,
      api,
      onBeforeRequest,
      requestData,
      project,
      beforeListData,
      showRowIndex,
      batchQueryConfirm,
      requestSummaryData,
      onRequestFinally,
    ],
  );
  const fetchData = useCallback(
    async (options?: any) => {
      if (tableRequest) {
        const { data } = await tableRequest(sorterInfo, {}, options ?? {});
        setTableData(data);
      }
    },
    [tableRequest, sorterInfo],
  );

  useEffect(() => {
    manualRequestRef.current = manualRequest;
  }, [manualRequest]);

  useDeepCompareEffect(() => {
    if (!url) {
      return;
    }
    // 如果是手动请求，则不需要请求数据
    if (manualRequestRef.current) {
      manualRequestRef.current = false;
      return;
    }
    // 如果是初始化，则需要请求数据
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      prevUrlRef.current = url;
      prevPageInfoRef.current = cloneDeep(pageInfo);
      prevSorterInfoRef.current = cloneDeep(sorterInfo);
      prevEffectsRef.current = cloneDeep(effects);
      void fetchData();
      return;
    }

    const urlChanged = url !== prevUrlRef.current;
    const pageInfoChanged = !isEqual(pageInfo, prevPageInfoRef.current);
    const sorterInfoChanged = !isEqual(sorterInfo, prevSorterInfoRef.current);
    const effectsChanged = !isEqual(effects, prevEffectsRef.current);

    let shouldFetch = false;

    if (urlChanged) {
      prevUrlRef.current = url;
      if (pageInfo.current !== 1 || Object.keys(sorterInfo).length > 0) {
        //如果url变化的情况下且pageInfo、sorterInfo发生变化，则需要重置
        setPageInfo({ current: 1, pageSize: defaultPageSize });
        setSorterInfo({});
        return;
      } else {
        //如果url发生变化，则需要重新请求数据
        shouldFetch = true;
      }
    } else {
      if (pageInfoChanged || sorterInfoChanged || effectsChanged) {
        //如果pageInfo、sorterInfo、effects发生变化，则需要重新请求数据
        shouldFetch = true;
      }
    }

    if (shouldFetch) {
      void fetchData();
    }

    prevPageInfoRef.current = cloneDeep(pageInfo);
    prevSorterInfoRef.current = cloneDeep(sorterInfo);
    prevEffectsRef.current = cloneDeep(effects);
  }, [...effects, pageInfo, sorterInfo, url]);

  const handleSetPageInfo = (newPageInfo: Partial<PageInfo>) => {
    setPageInfo((prePageInfo) => ({ ...prePageInfo, ...newPageInfo }));
  };

  const handleSetSortParams = useCallback(
    (params?: TableSortParams['order']) => {
      setSortParams(params ? { order: params } : undefined);
    },
    [],
  );

  const reset = useCallback(() => {
    setPageInfo({
      current: 1,
      pageSize: defaultPageSize,
    });
  }, [defaultPageSize]);

  // 添加静默刷新方法
  const silentReload = useCallback(async () => {
    if (tableRequest) {
      const { data } = await tableRequest(sorterInfo, {}, {}, true, true); //  silent=true, useCachedParams=true
      setTableData(data);
    }
  }, [tableRequest, sorterInfo]);
  return {
    summaryResData,
    tableLoading,
    dataSource: tableData,
    pageInfo,
    total,
    sorterInfo,
    sortParams,
    setPageInfo: handleSetPageInfo,
    setSortParams: handleSetSortParams,
    setSorterInfo,
    reload: fetchData,
    reset,
    getRequestParams,
    setDataSource: setTableData,
    silentReload,
  };
};
