import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { useAuthCheckMap } from '@/hooks/useAuthCheckMap';
import { createCtx } from '@slt/utils';

export interface CostAuthContext {
  /**
   * 成本查看权限
   */
  costVisible: boolean;
  /**
   * 获取某行的 revealWhileEditing 状态
   * @param rowKey 行标识
   */
  getSharedRevealWhileEditing: (rowKey: string) => boolean | undefined;
  /**
   * 获取多行的 revealWhileEditing 状态
   * 只要一个没有权限，都没有权限
   * @param rowKeys 行标识列表
   */
  getAllRowRevealWhileEditing: (
    dataSource: Record<string, any>[],
    rowKey: string,
  ) => boolean;
  /**
   * 设置某行的 revealWhileEditing 状态
   * 用于有成本价联动字段一起控制显隐（同一行传相同 rowKey）
   * @param rowKey 行标识
   * @param value 是否显示
   */
  setSharedRevealWhileEditing: (
    rowKey: string | string[],
    value: boolean,
  ) => void;
  /**
   * 批量设置 revealWhileEditing 状态
   * 会记录批量操作快照，用于虚拟列表滚动时恢复状态
   * @param allRowKeys 当前所有行的 rowKey 列表
   * @param value 是否显示
   */
  batchSetRevealWhileEditing: (
    dataSource: Record<string, any>[],
    rowKey: string,
    value: boolean,
  ) => void;
  /**
   * 检查某行是否在批量操作快照中
   * @param rowKey 行标识
   */
  isBatchAffected: (rowKey: string) => boolean;
  /**
   * 清理指定行的状态（用于删除行时调用）
   * @param rowKey 行标识，支持单个或批量
   */
  clearRowReveal: (rowKey: string | string[]) => void;
}

const [useCostAuthContext, Provider] = createCtx<CostAuthContext>();

type Props = PropsWithChildren;

const BATCH_REVEAL_DELAY_MS = 400;

const CostAuthContextProvider = (props: Props) => {
  const { children } = props;
  // 使用 Map 按行管理编辑状态
  const [rowRevealMap, setRowRevealMap] = useState<Map<string, boolean>>(
    () => new Map(),
  );

  // 批量操作快照：记录批量操作时影响的 rowKey 列表和目标状态
  const [batchSnapshot, setBatchSnapshot] = useState<{
    affectedKeys: Set<string>;
    value: boolean;
  } | null>(null);
  const batchRevealTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const { authCheckMap } = useAuthCheckMap();

  const costVisible = authCheckMap.globalAuth.cost;

  const getSharedRevealWhileEditing = useCallback(
    (rowKey: string): boolean | undefined => {
      // 权限开启时，这里的显示状态始终为true
      if (costVisible) {
        return true;
      }

      // 1. 如果 Map 中有该行的明确状态，使用它
      if (rowRevealMap.has(rowKey)) {
        return rowRevealMap.get(rowKey);
      }
      // 2. 如果该行在批量操作快照中，使用快照的状态
      if (batchSnapshot?.affectedKeys.has(rowKey)) {
        return batchSnapshot.value;
      }
      // 3. 否则返回 undefined，表示该行没有已知状态
      return undefined;
    },
    [
      costVisible,
      rowRevealMap,
      batchSnapshot?.affectedKeys,
      batchSnapshot?.value,
    ],
  );

  const getAllRowRevealWhileEditing = useCallback(
    (dataSource: Record<string, any>[], rowKey: string): boolean => {
      return dataSource.every((item) =>
        getSharedRevealWhileEditing?.(item[rowKey] as string),
      );
    },
    [getSharedRevealWhileEditing],
  );

  const setSharedRevealWhileEditing = useCallback(
    (rowKey: string | string[], value: boolean) => {
      if (Array.isArray(rowKey)) {
        setRowRevealMap((prev) => {
          const next = new Map(prev);
          rowKey.forEach((key) => {
            next.set(key, value);
          });
          return next;
        });
        return;
      }

      if (rowKey === 'all') {
        // 将所有key的revealWhileEditing状态设置为value
        setRowRevealMap((prev) => {
          const next = new Map(prev);
          next.forEach((_, key) => {
            next.set(key, value);
          });
          return next;
        });
      } else {
        setRowRevealMap((prev) => {
          const next = new Map(prev);
          next.set(rowKey, value);
          return next;
        });
      }
    },
    [],
  );

  const applyBatchRevealWhileEditing = useCallback(
    (allRowKeys: string[], value: boolean) => {
      // 记录批量操作快照
      setBatchSnapshot({
        affectedKeys: new Set(allRowKeys),
        value,
      });
      // 更新已渲染的行（Map 中已存在的）
      setRowRevealMap((prev) => {
        const next = new Map(prev);
        const allKeysSet = new Set(allRowKeys);
        next.forEach((_, key) => {
          if (allKeysSet.has(key)) {
            next.set(key, value);
          }
        });
        return next;
      });
    },
    [],
  );

  // 批量设置状态，同时记录快照
  const batchSetRevealWhileEditing = useCallback(
    (
      dataSource: Record<string, any>[] = [],
      rowKey: string = '',
      value: boolean = false,
    ) => {
      if (!Array.isArray(dataSource) || !dataSource.length) {
        return;
      }

      if (batchRevealTimerRef.current) {
        clearTimeout(batchRevealTimerRef.current);
        batchRevealTimerRef.current = null;
      }

      const allRowKeys = dataSource.map((item) => item[rowKey] as string);

      // 当设置隐藏时，立即隐藏
      // 当用户自己修改时，延迟显示
      // 避免看到真实金额
      if (!value) {
        applyBatchRevealWhileEditing(allRowKeys, value);
        return;
      }

      batchRevealTimerRef.current = setTimeout(() => {
        applyBatchRevealWhileEditing(allRowKeys, value);
        batchRevealTimerRef.current = null;
      }, BATCH_REVEAL_DELAY_MS);
    },
    [applyBatchRevealWhileEditing],
  );

  useEffect(() => {
    return () => {
      if (batchRevealTimerRef.current) {
        clearTimeout(batchRevealTimerRef.current);
        batchRevealTimerRef.current = null;
      }
    };
  }, []);

  // 检查某行是否在批量操作快照中
  const isBatchAffected = useCallback(
    (rowKey: string): boolean => {
      return batchSnapshot?.affectedKeys.has(rowKey) ?? false;
    },
    [batchSnapshot],
  );

  // 清理指定行的状态
  const clearRowReveal = useCallback((rowKey: string | string[]) => {
    const keys = Array.isArray(rowKey) ? rowKey : [rowKey];

    // 从 Map 中移除
    setRowRevealMap((prev) => {
      const next = new Map(prev);
      keys.forEach((key) => next.delete(key));
      return next;
    });

    // 从批量快照中移除
    setBatchSnapshot((prev) => {
      if (!prev) {
        return null;
      }

      const next = new Set(prev.affectedKeys);
      keys.forEach((key) => next.delete(key));
      if (next.size === 0) {
        return null;
      }

      return { ...prev, affectedKeys: next };
    });
  }, []);

  return (
    <Provider
      value={{
        costVisible,
        getSharedRevealWhileEditing,
        getAllRowRevealWhileEditing,
        setSharedRevealWhileEditing,
        batchSetRevealWhileEditing,
        isBatchAffected,
        clearRowReveal,
      }}
    >
      {children}
    </Provider>
  );
};

/**
 * 监听 dataSource 变化，自动清理被删除行的状态
 * 用于解决虚拟列表中删除行与滚动卸载行的状态管理问题
 * @param dataSource 数据源，需要包含 uid 字段作为行标识
 */
const useClearDeletedRowReveal = <T extends { uid?: string }>(
  dataSource: T[],
) => {
  const { clearRowReveal } = useCostAuthContext();
  const prevDataSourceRef = useRef<T[]>([]);

  useEffect(() => {
    const prevKeys = new Set(
      prevDataSourceRef.current?.map((item) => item.uid as string) ?? [],
    );
    const currentKeys = new Set(
      dataSource?.map((item) => item.uid as string) ?? [],
    );

    // 找出被删除的 rowKey
    const deletedKeys: string[] = [];
    prevKeys.forEach((key) => {
      if (!currentKeys.has(key)) {
        deletedKeys.push(key);
      }
    });

    // 清理被删除行的状态
    if (deletedKeys.length > 0) {
      clearRowReveal(deletedKeys);
    }

    prevDataSourceRef.current = dataSource;
  }, [dataSource, clearRowReveal]);
};

export {
  CostAuthContextProvider,
  useCostAuthContext,
  useClearDeletedRowReveal,
};
