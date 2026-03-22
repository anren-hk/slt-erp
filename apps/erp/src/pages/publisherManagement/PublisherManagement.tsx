import { useTabRefresh } from '@/hooks/useTabRefresh';
import { useTabSearch } from '@/store/system';

import { BatchDropdown, BizTable } from '@slt/biz-ui';
import { Button, Flex, Space } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  publisherMerchantBatchDelete,
  publisherMerchantBatchUpdateEnable,
  publisherMerchantPageQuery,
} from '@slt/services';

import { isEmpty } from 'lodash-es';

import { usePublisherManagement } from './usePublisherManagement';
import { useColumn } from './useColumn';

const PublisherManagement = () => {
  const { tabSearch } = useTabSearch();
  const {
    tableRef,
    beforeSearchData,
    addPublisherManagement,
    editPublisherManagement,
    singleDeletePublisherManagement,
  } = usePublisherManagement();
  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  const { tableColumns, searchColumns } = useColumn({
    editPublisherManagement,
    singleDeletePublisherManagement,
  });
  const { mutate: mutateDeletePublisher } = useMutation(
    publisherMerchantBatchDelete,
  );

  const { mutate: mutateBatchUpdateEnablePublisher } = useMutation(
    publisherMerchantBatchUpdateEnable,
  );

  return (
    <Flex vertical className="flex-1">
      <BizTable
        manualRequest={!isEmpty(tabSearch)}
        requestConfig={{
          api: publisherMerchantPageQuery(),
          beforeData: {
            beforeSearchData,
          },
        }}
        table={{
          id: 'publisherManagement',
          rowKey: 'id',
          tableRef,
          columns: tableColumns,
          rowSelection: { type: 'checkbox' },
          wrapperClassName: 'px-sm',
        }}
        toolbar={{
          left: (
            <Space>
              <Button
                type="primary"
                authId="2213"
                onClick={addPublisherManagement}
              >
                新增出版社
              </Button>
              <BatchDropdown
                tableRef={tableRef}
                enableProps={{
                  authId: '2215',
                  batchResult: false,
                  onConfirm: (ids) => {
                    return mutateBatchUpdateEnablePublisher({
                      idList: ids as string[],
                      enable: true,
                    });
                  },
                }}
                disableProps={{
                  authId: '2216',
                  batchResult: false,
                  onConfirm: (ids) => {
                    return mutateBatchUpdateEnablePublisher({
                      idList: ids as string[],
                      enable: false,
                    });
                  },
                }}
                deleteProps={{
                  authId: '2217',
                  batchResult: false,
                  onConfirm: (ids) => {
                    return mutateDeletePublisher({
                      idList: ids as string[],
                    });
                  },
                }}
              />
            </Space>
          ),
        }}
        showRowIndex
        search={{
          searchColumns,
        }}
      />
    </Flex>
  );
};

export default PublisherManagement;
