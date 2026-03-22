import { Alert, Flex } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { BatchDropdown, BizTable, type BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  BasicTagType,
  basicTagBatchDelete,
  basicTagBatchEnable,
  basicTagListByPageUrl,
  basicTagSave,
} from '@slt/services';

import { useMemo, useRef, type ReactElement } from 'react';
import { twMerge } from 'tailwind-merge';
import { AddModal } from './AddModal';
import { getTableColumns, searchColumns } from './columns';

type Props = {
  tagType: BasicTagType;
};

/**
 * @description 客户标签管理 - 页面内容
 * @author anye
 * @date 2024-12-04
 */
export const CustomerTagMgmtContent = (props: Props) => {
  const { tagType } = props;

  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const { mutate: mutateTagBatchEnable } = useMutation(basicTagBatchEnable);

  const { mutate: mutateTagBatchDelete } = useMutation(basicTagBatchDelete);

  const { mutate: mutateTagSave } = useMutation(basicTagSave);

  const alertMessage = useMemo((): string | undefined => {
    switch (tagType) {
      case BasicTagType['平台标签']: {
        return '支持自定义，用于选品市场展示使用';
      }
      case BasicTagType['租户标签']: {
        return '支持自定义，用于标记客户，内部使用';
      }
      default: {
        return undefined;
      }
    }
  }, [tagType]);

  const reload = async () => {
    await tableRef.current?.reload();
  };

  const leftToolbar = useMemo((): ReactElement => {
    return (
      <Flex vertical={false} gap={8}>
        <AddModal
          reload={reload}
          tagType={tagType}
          mutateTagSave={mutateTagSave}
        />
        <BatchDropdown
          tableRef={tableRef}
          enableProps={{
            batchResult: false,
            onConfirm: (ids) => {
              return mutateTagBatchEnable({ ids: ids.join(','), isEnable: 1 });
            },
          }}
          disableProps={{
            batchResult: false,
            onConfirm: (ids) => {
              return mutateTagBatchEnable({ ids: ids.join(','), isEnable: 0 });
            },
          }}
          deleteProps={{
            batchResult: false,
            onConfirm: (ids) => {
              return mutateTagBatchDelete({ ids: ids.join(',') });
            },
          }}
          reload={reload}
        />
      </Flex>
    );
  }, [mutateTagBatchDelete, mutateTagBatchEnable, mutateTagSave, tagType]);

  const tableColumns = useMemo(() => {
    return getTableColumns({
      tagType,
      reload,
      mutateTagSave,
      mutateTagBatchDelete,
    });
  }, [mutateTagBatchDelete, mutateTagSave, tagType]);

  return (
    <Flex className="h-full" vertical>
      {alertMessage ? (
        <div className="w-full bg-white pl-sm pr-xs pt-sm">
          <Alert type="info" message={alertMessage} showIcon />
        </div>
      ) : null}

      <div className="flex-1">
        <BizTable
          table={{
            wrapperClassName: twMerge('px-sm'),
            columns: tableColumns,
            id: '1733295848',
            tableRef,
            rowKey: 'id',
          }}
          search={{ searchColumns }}
          requestConfig={{
            api: { url: basicTagListByPageUrl },
            extraParams: { tagType },
          }}
          toolbar={{ left: leftToolbar }}
        />
      </div>
    </Flex>
  );
};
