import {
  Button,
  DeleteOutlined,
  FormOutlined,
  Modal,
  msgSuccess,
  type TableColumnType,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useMutation, useQuery } from '@slt/net-query';
import { customFormulaDelete, customFormulaList } from '@slt/services';
import { useCallback, useMemo } from 'react';
import { CustomFormulaModal } from './CustomFormulaModal';
import type { BizTableRef } from '@slt/biz-ui';

export const useCustomFormulaModal = (
  tableRef: React.RefObject<BizTableRef<CommonRecord>>,
) => {
  const { data = [], reload } = useQuery(customFormulaList());
  const { mutate: deleteCustomFormula } = useMutation(customFormulaDelete);

  const handleDelete = useCallback(
    (id: string) => {
      Modal.confirm({
        title: '提示',
        content: '确定删除此自定义公式列吗？',
        onOk: async () => {
          const { success } = await deleteCustomFormula({ id });

          if (success) {
            msgSuccess('删除成功');
            void reload();
            tableRef.current?.reload();
          }
        },
      });
    },
    [deleteCustomFormula, reload, tableRef],
  );

  const columns = useMemo((): TableColumnType<CommonRecord>[] => {
    return data.map((item) => ({
      title: item.formulaName,
      key: `customFormula_${item.id}`,
      columnSettingConfig: {
        disableChangeName: true,
        columnTitleRender: ({ columns }) => (
          <div className="inline-flex">
            <CustomFormulaModal
              id={item.id}
              // 编辑需要排除当前的名称
              columnConfig={columns.filter(
                (column) => column.key !== `customFormula_${item.id}`,
              )}
              trigger={
                <Button size="small" type="text">
                  <FormOutlined className="text-blue-6" />
                </Button>
              }
              onSuccess={() => {
                void reload();
                tableRef.current?.reload();
              }}
            />
            <Button
              size="small"
              type="text"
              onClick={() => handleDelete(item.id)}
            >
              <DeleteOutlined className="text-blue-6" />
            </Button>
          </div>
        ),
      },
      render: (
        _,
        record: {
          customFormulaValueList?: {
            id: string;
            name: string;
            value: string;
          }[];
        },
      ) => {
        const targetFormula = record.customFormulaValueList?.find(
          (formula) => formula.id === item.id,
        );

        return targetFormula?.value;
      },
    }));
  }, [data, reload, tableRef, handleDelete]);

  return { columns, reload };
};
