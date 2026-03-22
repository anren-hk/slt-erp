import type { ModalFuncProps } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { NetQueryDataType } from '@slt/net-query';
import type { BatchOperationResultVO } from '@slt/services';
import type { RawValue } from '@slt/utils';
import type { ReactElement, RefObject } from 'react';
import type { BatchOperationConfirmParams } from '../batchOperationRes/types';
import type { BizTableRef } from '../table/types';

export type OperationConfirmProps<DataType extends CommonRecord> =
  OperationConfirmConfitionalProps<DataType> & {
    children: (onClick: () => void) => ReactElement;
    modalProps: ModalFuncProps;
    /** 请求成功后的提示 */
    successMsg?: string;
    /** 请求失败后的提示 */
    errorMsg?: string;
    /** 传入后，会根据batch来判断是否验证选择（至少选择一条数据） */
    tableRef?: RefObject<BizTableRef<DataType>>;
    getTableColumns?: BatchOperationConfirmParams<DataType>['getTableColumns'];
    /** 刷新操作 */
    reload?: () => void | Promise<void>;
    /** 是否为异步操作
     * @default false
     */
    isAsync?: boolean;
    /***继续按钮文案 */
    continueName?: string;
  };

export type OperationConfirmConfitionalProps<DataType extends CommonRecord> =
  | {
      /** 返回值是否是批量格式 */
      batchResult: true;
      tableId: string;
      /** 复制失败数据取值的字段名 */
      copyKey?: string;
      singleMsgField?: undefined;
      /** 传入tableRef后，onOk会返回已选的ids */
      onConfirm: BatchResultTrueConfirmFunc<DataType>;
    }
  | {
      /** 返回值是否是批量格式 */
      batchResult: false;
      tableId?: undefined;
      /** 通过message提示失败数据（主要用于 批量和单个操作同一个接口场景） */
      singleMsgField?: string;
      /** 复制失败数据取值的字段名 */
      copyKey?: string;
      /** 传入tableRef后，onOk会返回已选的ids */
      onConfirm: BatchResultFalseConfirmFunc<DataType>;
    };

export type BatchResultTrueConfirmFunc<DataType extends CommonRecord> = (
  ids: Array<RawValue>,
  rows: Array<DataType>,
  selectedRowKeys?: Array<RawValue>,
  extraParams?: CommonRecord,
) => Promise<NetQueryDataType<BatchOperationResultVO>> | boolean;

export type BatchResultFalseConfirmFunc<DataType extends CommonRecord> = (
  ids: Array<RawValue>,
  rows: Array<DataType>,
) => Promise<NetQueryDataType<boolean>>;
