import { Form } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { useEffect, useRef } from 'react';

type UseReloadByTabSearchOptions = {
  onReload?: () => void;
  tabSearch?: CommonRecord;
};

export const useReloadByTabSearch = <
  T extends CommonRecord,
  P extends CommonRecord,
>(
  options: UseReloadByTabSearchOptions,
) => {
  const { onReload, tabSearch } = options;
  const tableRef = useRef<BizTableRef<T>>(null);
  const [form] = Form.useForm<P>();

  useEffect(() => {
    if (tabSearch) {
      form.resetFields();
      form.setFieldsValue({ ...tabSearch } as CommonRecord);
      if (onReload) {
        onReload?.();
      } else {
        tableRef.current?.reload();
      }
    }
  }, [tabSearch, form, onReload]);

  return {
    form,
    tableRef,
  };
};
