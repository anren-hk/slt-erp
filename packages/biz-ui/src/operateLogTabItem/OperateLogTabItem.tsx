import { useCallback, useMemo, useRef } from 'react';
import {
  Flex,
  ReloadOutlined,
  type TableColumnType,
  type TableProps,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { SystemLogType } from '@slt/utils';
import { logRecordPageGet } from '@slt/services';
import type { YTRequest } from '@slt/net';
import { BizTable } from '../table/BizTable';
import { basicOperateLogColumns } from '../systemLogList/columns';
import type { BizTableRef } from '../table/types';

export type OperateLogTabItemContentProps = {
  /** 数据id */
  recordId?: string;
  /** 操作模块(菜单名称) */
  operateModule: string;
  /** 查询来源 1-Erp 2-Boss */
  searchSource: SystemLogType;
  /**Table额外属性 */
  tableProps?: Partial<TableProps<CommonRecord>>;
  /**是否显示刷新
   * @default false
   */
  showReloadBtn?: boolean;
  /** 不传则使用默认接口 */
  requestConfig?: Partial<{
    api: (data?: CommonRecord) => YTRequest<CommonRecord>;
    extraParams: CommonRecord;
  }>;
  /** 自定义表格列内容 */
  formateColumns?: (
    columns: Array<TableColumnType<CommonRecord>>,
  ) => Array<TableColumnType<CommonRecord>>;
};

export const OperateLogTabItemContent = (
  props: OperateLogTabItemContentProps,
) => {
  const {
    operateModule,
    searchSource,
    requestConfig,
    recordId: businessId = '',
    tableProps = {},
    showReloadBtn = false,
    formateColumns,
  } = props;
  const { extraParams } = requestConfig ?? {};

  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const onReload = useCallback(() => {
    tableRef?.current?.reload(true);
  }, [tableRef]);

  const basicColumns = useMemo(
    () => basicOperateLogColumns.filter((r) => r.key !== 'operateUserType'),
    [],
  );

  const columns = useMemo(() => {
    return formateColumns ? formateColumns(basicColumns) : basicColumns;
  }, [basicColumns, formateColumns]);

  const requestConfigParams = useMemo(() => {
    return businessId
      ? {
          api: requestConfig?.api ?? logRecordPageGet,
          extraParams: {
            ...extraParams,
            businessId,
            operateModule,
            searchSource,
            isSpecialType: false,
          },
        }
      : false;
  }, [
    businessId,
    extraParams,
    operateModule,
    requestConfig?.api,
    searchSource,
  ]);

  return (
    <>
      {showReloadBtn ? (
        <Flex justify="right">
          <ReloadOutlined
            title="刷新"
            className="mr-[2px] text-lg text-primary"
            onClick={onReload}
          />
        </Flex>
      ) : null}
      <BizTable
        key={businessId}
        table={{
          columns,
          rowKey: 'id',
          id: businessId,
          rowSelection: false,
          virtual: true,
          tableRef,
          wrapperClassName: 'mt-[-8px]', // 保证BottomView中的操作日志与tabs的间隔(8px)和其他列表一致
          ...tableProps,
        }}
        offAdaptiveHeight
        requestConfig={requestConfigParams}
        isTableFullScreen={false}
        search={false}
      />
    </>
  );
};

export const getOperateLogTabItem = (params: OperateLogTabItemContentProps) => {
  return {
    key: 'log',
    label: '操作日志',
    children: <OperateLogTabItemContent {...params} />,
  };
};
