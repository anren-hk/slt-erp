import { Flex, msgError } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { BatchDropdown, BizTable } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicGoodsSpuTypeBatchDelete,
  basicGoodsSpuTypeBatchEnable,
  basicGoodsSpuTypeListByPageUrl,
  basicGoodsSpuTypeSave,
  OfficialGoodsType,
} from '@slt/services';
import type { ReactElement } from 'react';
import { useMemo, useRef } from 'react';
import { twMerge } from 'tailwind-merge';
import { AddModal } from './AddModal';
import { deleleModalContent, getTableColumns, searchConfigs } from './columns';

/**
 * @description 商品类型管理
 * @author anye
 * @date 2024-11-06
 */
const GoodsSpuTypeMgmtScreen = () => {
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const { mutate: mutateGoodsSpuTypeBatchEnable } = useMutation(
    basicGoodsSpuTypeBatchEnable,
  );

  const { mutate: mutateGoodsSpuTypeBatchDelete } = useMutation(
    basicGoodsSpuTypeBatchDelete,
  );

  const { mutate: mutateGoodsSpuTypeSave } = useMutation(basicGoodsSpuTypeSave);

  const reload = async () => {
    await tableRef.current?.reload();
  };

  const leftToolbar = useMemo((): ReactElement => {
    return (
      <Flex vertical={false} gap={8}>
        <AddModal
          reload={reload}
          mutateGoodsSpuTypeSave={mutateGoodsSpuTypeSave}
        />
        <BatchDropdown
          tableRef={tableRef}
          enableProps={{
            batchResult: false,
            onConfirm: (ids) => {
              return mutateGoodsSpuTypeBatchEnable({
                ids: ids.join(','),
                isEnable: 1,
              });
            },
          }}
          disableProps={{
            batchResult: false,
            onConfirm: (ids) => {
              const enableIds = ids.filter(
                (id) =>
                  !(
                    [
                      OfficialGoodsType.图书,
                      OfficialGoodsType.准图书,
                    ] as string[]
                  ).includes(id as string),
              );

              if (!enableIds.length) {
                const names =
                  tableRef.current
                    ?.getSelectedRows()
                    .selectedRows.map((item) => item.name) ?? [];

                msgError(`${names.join('和')}不能停用`);
                return Promise.resolve({
                  success: false,
                  data: false,
                });
              }

              return mutateGoodsSpuTypeBatchEnable({
                ids: enableIds.join(','),
                isEnable: 0,
              });
            },
          }}
          deleteProps={{
            batchResult: false,
            content: deleleModalContent,
            onConfirm: (ids) => {
              return mutateGoodsSpuTypeBatchDelete({ ids: ids.join(',') });
            },
          }}
          reload={reload}
        />
      </Flex>
    );
  }, [
    mutateGoodsSpuTypeBatchDelete,
    mutateGoodsSpuTypeBatchEnable,
    mutateGoodsSpuTypeSave,
  ]);

  const tableColumns = useMemo(() => {
    return getTableColumns({
      reload,
      mutateGoodsSpuTypeBatchDelete,
      mutateGoodsSpuTypeSave,
    });
  }, [mutateGoodsSpuTypeBatchDelete, mutateGoodsSpuTypeSave]);

  return (
    <BizTable
      table={{
        wrapperClassName: twMerge('px-sm'),
        id: '1730897472',
        columns: tableColumns,
        tableRef,
        rowKey: 'id',
        rowSelection: { type: 'checkbox' },
      }}
      toolbar={{ left: leftToolbar }}
      search={{ searchColumns: searchConfigs }}
      requestConfig={{
        api: { url: basicGoodsSpuTypeListByPageUrl },
      }}
    />
  );
};

export default GoodsSpuTypeMgmtScreen;
