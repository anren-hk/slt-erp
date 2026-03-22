import { useEffect, useRef } from 'react';
import { useTabSearch } from '@/store/system';
import { Form } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';

type Props = {
  onReload?: () => void;
};

export const useNavigateTabSearchParams = <
  T extends CommonRecord,
  K extends CommonRecord,
>(
  props?: Props,
) => {
  const { onReload } = props || {};
  const tableRef = useRef<BizTableRef<T>>(null);
  const [form] = Form.useForm<K>();

  const { tabSearch, clear } = useTabSearch();

  useEffect(() => {
    if (tabSearch) {
      form.resetFields();
      form.setFieldsValue(tabSearch);
      clear();
      void Promise.resolve().then(() => {
        if (onReload) {
          onReload?.();
        } else {
          tableRef.current?.reload();
        }
      });
    }
  }, [tabSearch, clear, form, onReload]);

  return {
    tabSearch,
    form,
    tableRef,
  };
};
