import { BizTable, type BizTableRef } from '@slt/biz-ui';
import { useTools } from '../hooks/useTools';
import { useQueryColumns } from '../hooks/useQueryColumns';
import { templateTypeMap, type TemplateTypeEnum } from '../utils';
import { useColumns } from '../hooks/useColumns';
import { useRef } from 'react';
import { fareTemplateListApi } from '@slt/services';
import { useTabRefresh } from '@/hooks/useTabRefresh';

interface Props {
  type: TemplateTypeEnum;
}

export const FareTemplateTable = ({ type }: Props) => {
  const tableRef = useRef<BizTableRef<any>>(null);

  const tools = useTools(type);
  const { queryColumns } = useQueryColumns();
  const { tableColumns } = useColumns(tableRef, type);

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  return (
    <BizTable
      toolbar={tools}
      search={{ searchColumns: queryColumns }}
      className="bg-fill-tertiary"
      requestConfig={{
        api: () => ({ url: fareTemplateListApi }),
        extraParams: {
          templateType: templateTypeMap[type],
        },
      }}
      table={{
        id: `1733139354802-${type}`,
        columns: tableColumns,
        wrapperClassName: 'px-[12px]',
        tableRef,
        virtual: true,
        rowKey: 'id',
        rowSelection: {
          type: 'checkbox',
          columnWidth: 32,
        },
      }}
    />
  );
};
