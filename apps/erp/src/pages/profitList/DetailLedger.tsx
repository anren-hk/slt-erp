import { authIdsMap } from '@/constants/authIds';
import { useTabSearch } from '@/store/system';
import { Flex, Form, IconFont, Typography, type IOption } from '@slt/base-ui';
import { defaultDateFormat, type CommonRecord } from '@slt/base-utils';
import { BizTable, ExportBusinessType, type BizTableRef } from '@slt/biz-ui';
import {
  financeRecordDetailService,
  type CategoryRecordDetailVO,
  type FinanceRecordDetailParams,
} from '@slt/services';
import { DEFAULT_AMOUNT, getDateTimeRangesMap } from '@slt/utils';
import dayjs from 'dayjs';
import { cloneDeep } from 'lodash-es';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useDetailLedgerColumns } from './hooks/useDetailLedgerColumns';
import type { DetailTabSearchParams } from './type';
import { useDetailLedger } from './useDetailLedger';
import { getCode } from './utils';

const { Text } = Typography;

const defaultInitialValues = {
  billDateRange: getDateTimeRangesMap().thisMonth,
  startTime: getDateTimeRangesMap().thisMonth[0].format('YYYY-MM-DD'),
  endTime: getDateTimeRangesMap().thisMonth[1].format('YYYY-MM-DD'),
};

function DetailLedger() {
  const tableRef = useRef<BizTableRef<CategoryRecordDetailVO>>(null);
  const [form] = Form.useForm<FinanceRecordDetailParams>();
  const { tabSearch } = useTabSearch<DetailTabSearchParams>();

  const {
    searchColumns,
    tableColumns,
    projectSelectData,
    setProjectSelectData,
    handleBillTypesChange,
  } = useDetailLedgerColumns();

  const { headerData, summaryData, handleBeforeListData } = useDetailLedger();

  const handleFormatTabSearch = useCallback(
    (tabSearch: DetailTabSearchParams) => {
      if (!tabSearch) {
        return defaultInitialValues;
      }

      const categoryNos = Array.isArray(tabSearch.categoryNos)
        ? tabSearch.categoryNos
        : [tabSearch.categoryNos];

      if (tabSearch.billTypeList) {
        handleBillTypesChange(tabSearch.billTypeList);
      }

      const newTabSearch: CommonRecord = {
        ...defaultInitialValues,
        ...tabSearch,
        categoryNos: categoryNos,
      };
      return newTabSearch;
    },
    [handleBillTypesChange],
  );

  const tableInitialValues = useMemo(() => {
    return handleFormatTabSearch(tabSearch);
  }, [tabSearch, handleFormatTabSearch]);

  /** 请求前参数处理 */
  const handleBeforeSearchData = useCallback(
    (searchData: CommonRecord) => {
      const data = cloneDeep(searchData);
      const { categoryNos: preCategoryNos, sourceTypes } = data;
      const arrCategoryNos = Array.isArray(preCategoryNos)
        ? preCategoryNos
        : [preCategoryNos];
      const categoryNos = (arrCategoryNos as IOption[])?.map((item) =>
        item?.value ? item.value : item,
      ) as (string | number)[];
      data.categoryNos = categoryNos;

      if (sourceTypes) {
        data.sourceTypes = Array.isArray(sourceTypes)
          ? sourceTypes
          : [sourceTypes];
      }
      // NOTE:后端需要带时分秒
      if (data.startTime) {
        data.startTime = dayjs(data.startTime)
          .startOf('day')
          .format(defaultDateFormat.time);
      }
      if (data.endTime) {
        data.endTime = dayjs(data.endTime)
          .endOf('day')
          .format(defaultDateFormat.time);
      }

      let categoryNo: string | number | IOption | undefined = categoryNos[0];
      if (!categoryNos || categoryNos.length === 0) {
        categoryNo = undefined;
      }
      if (typeof categoryNo === 'object') {
        categoryNo = (categoryNo as IOption)?.value;
      }

      if (
        tabSearch?.projectCategoryNos &&
        (!categoryNos || categoryNos.length === 0 || categoryNo === undefined)
      ) {
        if (
          tabSearch.projectCategoryNos.length === 0 &&
          categoryNo === undefined
        ) {
          data.categoryNos = [-1];
        } else {
          data.categoryNos = tabSearch.projectCategoryNos;
        }
      }
      // 没有通过下拉选择数据，直接返回data
      if (!projectSelectData) {
        return data as FinanceRecordDetailParams;
      }

      if (projectSelectData && categoryNos[0] === -1) {
        const newCategoryNos = getCode(
          Array.isArray(projectSelectData)
            ? projectSelectData[0]
            : projectSelectData,
          'code',
        );
        const currentCategoryNos = Array.isArray(categoryNos)
          ? categoryNos
          : [categoryNos];

        return {
          ...(data as FinanceRecordDetailParams),
          categoryNos:
            newCategoryNos.length > 0 ? newCategoryNos : currentCategoryNos,
        };
      }

      // NOTE:此时categoryNos为string，并且需要根据categoryNos在projectSelectData中找到所有project为true的code
      const newCategoryNos = getCode(
        Array.isArray(projectSelectData)
          ? projectSelectData[0]
          : projectSelectData,
        'code',
        categoryNos[0],
      );

      // NOTE:这里对categoryNos重新进行了复制，所以不需要项目选择输入框发生变化时将tabSearch置空
      const newData = { ...data, categoryNos: newCategoryNos };
      return newData as FinanceRecordDetailParams;
    },
    [tabSearch, projectSelectData],
  );

  /** 导出参数 */
  const getExportParams = useCallback(() => {
    const params = {
      queryCondition: {
        ...handleBeforeSearchData(form.getFieldsValue(true)),
      },
    };
    return params;
  }, [form, handleBeforeSearchData]);

  useEffect(() => {
    if (tabSearch) {
      const newTabSearch = handleFormatTabSearch(tabSearch);
      form.setFieldsValue(newTabSearch);
      setProjectSelectData(undefined);
      form.submit();
    }
  }, [tabSearch, handleFormatTabSearch, form, setProjectSelectData]);
  return (
    <Flex className="h-full w-full" vertical>
      <BizTable<CategoryRecordDetailVO, FinanceRecordDetailParams>
        exportConfig={{
          businessType: ExportBusinessType['利润表明细账本'],
          authId: authIdsMap.profitList.exportDetail,
          getParams: getExportParams,
        }}
        search={{
          form,
          initialValues: tableInitialValues,
          searchColumns,
          proportion: 4,
          onReset: () => {
            setProjectSelectData(undefined);
          },
        }}
        requestConfig={{
          api: {
            url: financeRecordDetailService().url,
          },
          transformTableData: (data) => {
            return data.details;
          },
          beforeData: {
            beforeLabelInValueKeys: ['categoryNos'],
            beforeListData: handleBeforeListData,
            beforeSearchData: (data: CommonRecord) => {
              return handleBeforeSearchData(data);
            },
          },
        }}
        toolbar={{
          left: (
            <Flex align="center">
              <IconFont type="icon-icon_jine" className="mr-xxs text-lg" />
              <Text>此前余额：</Text>
              <Text className="text-xl font-strong">
                {headerData?.beforeAmount || DEFAULT_AMOUNT}
              </Text>
            </Flex>
          ),
        }}
        table={{
          tableRef,
          id: 'detailLedger1743068589634',
          rowKey: 'id',
          columns: tableColumns,
          rowSelection: false,
          wrapperClassName: 'px-sm',
          virtual: true,
        }}
        summaryData={summaryData}
      />
    </Flex>
  );
}

export default DetailLedger;
