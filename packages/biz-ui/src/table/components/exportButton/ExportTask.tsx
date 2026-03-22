import {
  ExportSvg,
  Flex,
  msgError,
  msgSuccess,
  Typography,
  useAppContext,
  type TableColumnType,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import { bossTaskExport, type BossTaskExportParams } from '@slt/services';
import { useCallback } from 'react';
import { ExportBusinessType } from '../../../exportResultList/constants';
import type { BizTableRef } from '../../types';
import { getExportColumnsParams } from './utils';

export type ExportParam = {
  /**按已勾选数据导出 */
  ids?: string;
  /**按查询条件导出 */
  queryCondition?: CommonRecord;
  /**其它参数 */
};

export type BossTaskExportApiParams = Omit<
  BossTaskExportParams,
  'userExportConfigs' | 'templateId'
>;

/** 对外暴露的导出接口props */
export type ExportConfigApi = {
  /**
   * 导出动态字段
   * @default false
   * 动态字段，字段key不确定，可能是动态的id作为key
   */
  dynamicHeader?: boolean;
  /** 导出接口参数需要添加的额外参数 */
  exportExtraParams?: CommonRecord;
  /** 导出业务类型 */
  businessType: ExportBusinessType;
  /**权限Id */
  authId?: string;
  /**自定义导出方法 */
  onExport?: (
    exportApi?: (params: BossTaskExportApiParams) => Promise<void>,
  ) => void; // 修改返回类型;
  /** 参数处理回调函数 */
  getParams?: () => BossTaskExportApiParams;
  /**业务逻辑的额外参数 (放在queryCondition里面)*/
  extraParams?: CommonRecord;
  /**导出逻辑的额外参数 放在queryCondition外面)*/
  extraExportParams?: CommonRecord;
  /**处理分组表头的key值，处理成后端需要的格式  */
  childrenKey?: string;
  /** 处理table的dataSource是自己传入的情况 */
  tableDataSource?: CommonRecord[];
  /** 导出表格关联的子表数据 */
  relatedTable?: {
    /**
     * table id
     * 要通过id获取用户的列配置信息
     */
    id: string;
    /** table columns
     * 如果子表和主表不是在同一列渲染的，则需要传进来
     * NOTICE: 内部使用columns不关注实际record类型，所以显式传any
     */
    columns: TableColumnType<any>[];
  };
} & (
  | { tableId?: string; columns?: TableColumnType<any>[] }
  | {
      /** 导出table id, 用于获取配置 */
      tableId: string;
      /** 导出table columns */
      columns: TableColumnType<any>[];
    }
);

export type ExportTaskProps = {
  /** 自定义导出触发器 */
  trigger?: (onClick: () => void) => React.ReactNode;
  exportConfig: ExportConfigApi;
  tableRef: React.RefObject<BizTableRef<any>> | undefined;
};

export const ExportTask = (props: ExportTaskProps) => {
  const { trigger, tableRef, exportConfig } = props;
  const {
    businessType,
    relatedTable,
    authId,
    extraParams,
    exportExtraParams,
    tableId,
    columns,
    extraExportParams,
    tableDataSource,
    onExport,
    getParams,
  } = exportConfig || {};

  const { handleTaskSuccessByType } = useAppContext();

  const { mutate: exportTask } = useMutation(bossTaskExport);

  // 导出方法统一封装
  const exportApi = useCallback(
    async (params?: BossTaskExportApiParams) => {
      if (
        !tableRef?.current?.getDataSource()?.length &&
        !tableDataSource?.length
        // !window.location.href.includes('localhost')
      ) {
        msgError('列表数据为空，请重新查询');
        return;
      }

      const exportColumns = getExportColumnsParams({
        tableId,
        columns,
        relatedTable,
      });

      const exportParams = {
        templateId: businessType,
        fileName: ExportBusinessType[businessType],
        ...params,
        ...extraExportParams,
        queryCondition: {
          ...extraParams,
          ...tableRef?.current?.getRequestParams(),
          ...params?.queryCondition, // 保留原有的 queryCondition
        },
        ...exportColumns,
        ...exportExtraParams,
      };

      const res = await exportTask(exportParams);

      if (res.success) {
        msgSuccess(' 导出任务创建成功，请到任务中心查看');
        handleTaskSuccessByType?.(2);
      }
    },
    [
      tableRef,
      tableId,
      columns,
      relatedTable,
      exportExtraParams,
      businessType,
      extraExportParams,
      extraParams,
      tableDataSource,
      exportTask,
      handleTaskSuccessByType,
    ],
  );

  const handleExportClick = useCallback(() => {
    if (onExport) {
      onExport(exportApi);
    } else {
      exportApi(getParams?.());
    }
  }, [getParams, exportApi, onExport]);

  return (
    <>
      <Flex justify="flex-end" align="center" className="p-xs">
        {trigger ? (
          trigger(handleExportClick)
        ) : (
          <Typography.Link
            className="flex"
            onClick={handleExportClick}
            {...(authId ? { authId: { authId, authType: 'hidden' } } : {})}
          >
            <ExportSvg size={16} />
          </Typography.Link>
        )}
      </Flex>
    </>
  );
};
