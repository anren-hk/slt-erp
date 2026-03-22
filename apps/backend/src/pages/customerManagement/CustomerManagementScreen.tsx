import { Flex, Typography } from '@slt/base-ui';
import {
  BatchDropdown,
  BizTable,
  SelectTagModal,
  SelectTagModalUseCase,
} from '@slt/biz-ui';
import { BasicTagType, bossCustomerManagePageUrl } from '@slt/services';
import type { ReactElement } from 'react';
import { useMemo } from 'react';
import { getColumns, searchColumns } from './columns';
import { AddOrEditCustomerModal } from './components/addOrEditCustomerModal/AddOrEditCustomerModal';
import { useCustomerManagement } from './useCustomerManagement';
import { SetupTestAccount } from './components/SetupTestAccount';
import { ChargeCommissionSetModal } from './components/chargeCommissionSetModal/ChargeCommissionSetModal';
import { BatchSetFinanceServiceModal } from './components/batchSetFinanceServiceModal/BatchSetFinanceServiceModal';

const CustomerManagementScreen = () => {
  const {
    tableRef,
    mutateBatchEnable,
    mutateBatchDisable,
    reload,
    handleToDetail,
  } = useCustomerManagement();

  const columns = useMemo(
    () =>
      getColumns({
        reload,
        onToDetail: handleToDetail,
      }),
    [reload, handleToDetail],
  );

  const leftToolbar = useMemo((): ReactElement => {
    return (
      <Flex vertical={false} gap={8}>
        <BatchDropdown
          tableRef={tableRef}
          reload={reload}
          customItems={{
            after: [
              {
                authId: '275',
                key: 'batchUpdate',
                label: (
                  <AddOrEditCustomerModal
                    type="batch"
                    modalTitle="修改业务人员"
                    tableRef={tableRef}
                    reload={reload}
                  >
                    <Typography.Text>修改业务人员</Typography.Text>
                  </AddOrEditCustomerModal>
                ),
                type: 'item',
              },
              {
                authId: '2316',
                key: 'batchSet',
                label: (
                  <BatchSetFinanceServiceModal
                    tableRef={tableRef}
                    reload={reload}
                  />
                ),
                type: 'item',
              },
            ],
          }}
          enableProps={{
            authId: '272',
            batchResult: false,
            onConfirm: (ids) => {
              return mutateBatchEnable({ tenantIds: ids.join(','), enable: 1 });
            },
          }}
          disableProps={{
            authId: '273',
            batchResult: false,
            content: '确定停用当前账号，停用后用户将不可登录，请谨慎操作？',
            onConfirm: (ids) => {
              return mutateBatchDisable({
                tenantIds: ids.join(','),
                enable: 0,
              });
            },
          }}
        />

        <BatchDropdown
          title="设置标签"
          tableRef={tableRef}
          reload={reload}
          customItems={{
            after: [
              {
                authId: '274',
                key: '平台标签',
                label: (
                  <SelectTagModal
                    title="设置平台标签"
                    tagType={BasicTagType['平台标签']}
                    scene="batch"
                    tableRef={tableRef}
                    useCase={SelectTagModalUseCase['租户']}
                    btnText={
                      <Typography.Text className="whitespace-nowrap">
                        平台标签
                      </Typography.Text>
                    }
                  />
                ),
              },
              {
                authId: '274',
                key: '客户标签',
                label: (
                  <SelectTagModal
                    title="设置客户标签"
                    tagType={BasicTagType['租户标签']}
                    scene="batch"
                    tableRef={tableRef}
                    useCase={SelectTagModalUseCase['租户']}
                    btnText={
                      <Typography.Text className="whitespace-nowrap">
                        客户标签
                      </Typography.Text>
                    }
                  />
                ),
              },
            ],
          }}
        />
        <SetupTestAccount tableRef={tableRef} reload={reload} />
        <ChargeCommissionSetModal
          batchOperate
          tableRef={tableRef}
          reload={reload}
        />
      </Flex>
    );
  }, [tableRef, reload, mutateBatchEnable, mutateBatchDisable]);

  return (
    <BizTable
      table={{
        id: '1731135943',
        columns,
        tableRef,
        rowSelection: { type: 'checkbox' },
        rowKey: 'id',
        wrapperClassName: 'px-sm',
      }}
      search={{ searchColumns }}
      requestConfig={{
        api: {
          url: bossCustomerManagePageUrl,
        },
      }}
      toolbar={{ left: leftToolbar }}
    />
  );
};

export default CustomerManagementScreen;
