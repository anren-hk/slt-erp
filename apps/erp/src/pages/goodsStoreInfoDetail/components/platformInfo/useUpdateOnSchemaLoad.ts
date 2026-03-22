import { useActions } from '@/store/system';
import { isArray } from 'lodash-es';
import { useRef, useEffect } from 'react';

/**
 * 在 schemaList 第一次加载完成时执行 updateFormValueToLatest 更新当前激活的 tab 的表单的值为最新值
 */
export const useUpdateOnSchemaLoad = (
  data: { exist?: boolean } | null | undefined,
  schemaList: any[] | null | undefined,
) => {
  const { updateFormValueToLatest } = useActions();
  const hasSchemaListChanged = useRef(false);

  useEffect(() => {
    if (data && !hasSchemaListChanged.current) {
      const isSchemaReady = data.exist
        ? isArray(schemaList)
          ? !!schemaList?.length
          : schemaList
        : true;

      if (isSchemaReady) {
        updateFormValueToLatest?.();
        hasSchemaListChanged.current = true;
      }
    }
  }, [data, schemaList, updateFormValueToLatest]);
};
