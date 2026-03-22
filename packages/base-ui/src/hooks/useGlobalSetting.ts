import { useCallback, useEffect } from 'react';
import { useMutation, useQuery } from '@slt/net-query';
import { getFormComponent, saveFormComponent } from '@slt/services';
import {
  clearLayoutConfig,
  initLayoutConfig,
  type LayoutConfigItem,
} from '../table/utils/layoutConfigStore';

/**
 * 加载全局配置
 * 每次登录后应该只加载一此，但是设置 noCache 是为了防止退出登录不重新加载
 */
export const useLoadGlobalSetting = () => {
  const { data } = useQuery(getFormComponent(), {
    noCache: false,
  });

  useEffect(() => {
    if (data) {
      clearLayoutConfig();

      if (data.length) {
        // 加载所有配置（table 和 form）
        const allConfig = data.reduce(
          (acc, item) => {
            try {
              const data = JSON.parse(item.data) as LayoutConfigItem;

              // 兼容老数据
              if (data.columnsOrder && Array.isArray(data.columnsOrder)) {
                const firstItem = data.columnsOrder[0];
                if (typeof firstItem === 'string') {
                  data.columnsOrder = (
                    data.columnsOrder as unknown as string[]
                  ).map((key) => ({ key }));
                }
              }

              if (data.columnsFixed && !Array.isArray(data.columnsFixed)) {
                data.columnsFixed = Object.entries(
                  data.columnsFixed as Record<string, boolean>,
                ).map(([key, value]) => ({
                  key,
                  value,
                }));
              }

              if (data.columnsHidden && !Array.isArray(data.columnsHidden)) {
                data.columnsHidden = Object.entries(
                  data.columnsHidden as Record<string, boolean>,
                ).map(([key, value]) => ({
                  key,
                  value,
                }));
              }

              if (data.columnsName && !Array.isArray(data.columnsName)) {
                data.columnsName = Object.entries(
                  data.columnsName as Record<string, string>,
                ).map(([key, value]) => ({
                  key,
                  value,
                }));
              }

              if (data.columnsWidth && !Array.isArray(data.columnsWidth)) {
                data.columnsWidth = Object.entries(
                  data.columnsWidth as Record<string, number>,
                ).map(([key, value]) => ({
                  key,
                  value,
                }));
              }

              acc[item.id] = data;
              return acc;
            } catch {
              // 如果解析失败，则不添加到配置中
              return acc;
            }
          },
          {} as Record<string, LayoutConfigItem>,
        );

        initLayoutConfig(allConfig);
      }
    }
  }, [data]);
};

export const useGlobalSetting = () => {
  const { mutate: saveSetting } = useMutation(saveFormComponent);

  const saveTableSetting = useCallback(
    (id: string, data: LayoutConfigItem) => {
      void saveSetting({ id, data: JSON.stringify(data), type: 'table' });
    },
    [saveSetting],
  );

  const saveFormSetting = useCallback(
    (id: string, data: LayoutConfigItem) => {
      void saveSetting({ id, data: JSON.stringify(data), type: 'form' });
    },
    [saveSetting],
  );

  return {
    saveTableSetting,
    saveFormSetting,
  };
};
