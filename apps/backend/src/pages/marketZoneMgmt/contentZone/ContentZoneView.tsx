import { Flex, useAuthProps } from '@slt/base-ui';
import { BizTable, type BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  bmsContentZoneBossPageUrl,
  bmsContentZoneDetailBossDelete,
  bmsContentZoneDetailBossSave,
  bmsContentZoneDetailBossSort,
  type BmsContentZoneBossPageVO,
} from '@slt/services';
import { useCallback, useMemo, useRef } from 'react';
import { twMerge } from 'tailwind-merge';
import { getContentZoneTableColumns, queryFormSearchColumns } from './columns';
import { EditModal } from './EditModal';
import { SetGoodsModal } from './SetGoodsModal';
import { SetSupplierModal } from './SetSupplierModal';

/**
 * @description 内容专区
 * @author anye
 * @date 2024-12-10
 */
export const ContentZoneView = () => {
  const tableRef = useRef<BizTableRef<BmsContentZoneBossPageVO>>(null);

  const { hasAuth: canEditContentZone } = useAuthProps({
    authId: '859',
  });

  const { mutate: mutateContentZoneDetailSave } = useMutation(
    bmsContentZoneDetailBossSave,
  );

  const { mutate: mutateContentZoneDetailDelete } = useMutation(
    bmsContentZoneDetailBossDelete,
  );

  const { mutate: mutateContentZoneDetailSort } = useMutation(
    bmsContentZoneDetailBossSort,
  );

  const reload = async () => {
    await tableRef.current?.reload();
  };

  const renderEditNode = useCallback((record: BmsContentZoneBossPageVO) => {
    return <EditModal record={record} reload={reload} />;
  }, []);

  const renderSetSupplierNode = useCallback(
    (record: BmsContentZoneBossPageVO) => {
      return (
        <SetSupplierModal
          record={record}
          reloadRoot={reload}
          mutateContentZoneDetailSave={mutateContentZoneDetailSave}
          mutateContentZoneDetailDelete={mutateContentZoneDetailDelete}
          mutateContentZoneDetailSort={mutateContentZoneDetailSort}
        />
      );
    },
    [
      mutateContentZoneDetailDelete,
      mutateContentZoneDetailSave,
      mutateContentZoneDetailSort,
    ],
  );

  const renderSetGoodsNode = useCallback(
    (record: BmsContentZoneBossPageVO) => {
      return (
        <SetGoodsModal
          record={record}
          reloadRoot={reload}
          mutateContentZoneDetailSave={mutateContentZoneDetailSave}
          mutateContentZoneDetailDelete={mutateContentZoneDetailDelete}
          mutateContentZoneDetailSort={mutateContentZoneDetailSort}
        />
      );
    },
    [
      mutateContentZoneDetailDelete,
      mutateContentZoneDetailSave,
      mutateContentZoneDetailSort,
    ],
  );

  const tableColumns = useMemo(() => {
    return getContentZoneTableColumns({
      canEditContentZone,
      renderEditNode,
      renderSetSupplierNode,
      renderSetGoodsNode,
    });
  }, [
    canEditContentZone,
    renderEditNode,
    renderSetGoodsNode,
    renderSetSupplierNode,
  ]);

  return (
    <Flex className="h-full" vertical>
      <div className="flex-1">
        <BizTable
          table={{
            wrapperClassName: twMerge('px-sm'),
            id: '1734333448',
            columns: tableColumns,
            tableRef,
            rowSelection: false,
          }}
          requestConfig={{
            api: { url: bmsContentZoneBossPageUrl },
          }}
          search={{ searchColumns: queryFormSearchColumns }}
        />
      </div>
    </Flex>
  );
};
