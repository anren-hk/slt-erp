import { useCallback, useRef } from 'react';

import { Modal, msgSuccess, type IUploadFile } from '@slt/base-ui';
import { ImportBusinessType, type BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  supplierPriceBookDelete,
  supplierPriceBookImport,
  type SupplierPriceBookVO,
} from '@slt/services';
import { net } from '@slt/net';
import { routerMap } from '@/router/routerMap';
import { useOpenTab } from '@/hooks/useOpenTab';

export const useSupplierCostPrice = () => {
  const tableRef = useRef<BizTableRef<SupplierPriceBookVO>>(null);
  const { openTab } = useOpenTab();

  const reloadTable = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);
  const { mutate: mutateDeleteSupplierPrice } = useMutation(
    supplierPriceBookDelete,
  );

  const handleImport = useCallback(
    async (fileInfo: IUploadFile | undefined, cb?: () => void) => {
      if (fileInfo) {
        const { url, size, name } = fileInfo;
        const res = await net.fetch(
          supplierPriceBookImport({
            fileName: name,
            fileUrl: url,
            fileSize: size,
          }),
        );
        if (res.success) {
          cb?.();
          msgSuccess('操作成功');
          tableRef.current?.reload();
          openTab(routerMap.importResult.route, {
            search: { businessType: ImportBusinessType.供应商价格本导入 },
          });
        }
      }
    },
    [openTab],
  );

  const singleDeleteSupplierPriceBookDelete = useCallback(
    (id: string) => {
      Modal.confirm({
        title: '确认删除所选供应商价格吗?',
        onOk: async () => {
          const res = await mutateDeleteSupplierPrice({ idList: [id] });
          if (res.success) {
            msgSuccess('删除成功');
            reloadTable();
          }
        },
      });
    },
    [mutateDeleteSupplierPrice, reloadTable],
  );

  return {
    tableRef,
    handleImport,
    reloadTable,
    mutateDeleteSupplierPrice,
    singleDeleteSupplierPriceBookDelete,
  };
};
