import { Table, type TableColumnType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { EventEmitter } from 'ahooks/lib/useEventEmitter';
import { useCallback, useEffect, useState, useRef } from 'react';
import { v4 as uuid } from 'uuid';

/** 子表格列设置的唯一ID */
const SUB_TABLE_ID = 'combinationGoods-subTable';

/** 自定义事件名称 */
const COLUMN_SETTING_CHANGE_EVENT = 'combinationGoods-subTable-column-change';

type Props = {
  record: { id: string; children?: CommonRecord[] };
  expanded: boolean;
  activeKey: string;
  subTableReload?: EventEmitter<void>;
  columns: TableColumnType<any>[];
  /** 直接传入数据（展开全部模式使用） */
  initialData?: CommonRecord[];
};

export const ExpandedRowTable = ({ expanded, columns, initialData }: Props) => {
  // 用于强制刷新表格的 key
  const [refreshKey, setRefreshKey] = useState(0);
  // 记录当前表格实例的 ID，用于区分是自己触发的还是其他表格触发的
  const instanceIdRef = useRef(uuid());

  // 监听全局列设置变化事件
  useEffect(() => {
    const handleColumnChange = (e: CustomEvent<{ sourceId: string }>) => {
      // 不刷新自己触发的事件
      if (e.detail.sourceId !== instanceIdRef.current) {
        setRefreshKey((prev) => prev + 1);
      }
    };

    window.addEventListener(
      COLUMN_SETTING_CHANGE_EVENT,
      handleColumnChange as EventListener,
    );

    return () => {
      window.removeEventListener(
        COLUMN_SETTING_CHANGE_EVENT,
        handleColumnChange as EventListener,
      );
    };
  }, []);

  // 列设置保存后的回调
  const handleColumnSettingSave = useCallback(() => {
    // 发送全局事件通知其他表格刷新
    window.dispatchEvent(
      new CustomEvent(COLUMN_SETTING_CHANGE_EVENT, {
        detail: { sourceId: instanceIdRef.current },
      }),
    );
  }, []);

  if (!expanded) {
    return null;
  }

  return (
    <Table
      key={refreshKey}
      pagination={false}
      columns={columns}
      resizableHeader
      columnsSetting={{
        onSave: handleColumnSettingSave,
      }}
      dataSource={initialData || []}
      id={SUB_TABLE_ID}
    />
  );
};
