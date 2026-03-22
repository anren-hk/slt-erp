import type { MerchantAlertRef } from '@/components/biz';
import {
  BatchModifyModal,
  InviteSupplierModal,
  MerchantAlert,
} from '@/components/biz';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { Button, Flex, Form, Space, Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import {
  BatchDropdown,
  BizTable,
  ExportBusinessType,
  SelectTagModal,
  SelectTagModalUseCase,
} from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  BasicTagType,
  supplierMerchantBatchUpdateEnable,
  supplierMerchantList,
  type SupplierMerchantListDTO,
} from '@slt/services';
import { CooperativeStatusEnum, MerchantType } from '@slt/utils';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useSupplierMgmt } from './useSupplierMgmt';
import { useOpenTaxRate, useTabSearch } from '@/store/system';
import { isEmpty } from 'lodash-es';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { authIdsMap } from '@/constants/authIds';
import { MerchantImportButton } from '@/components/biz/merchantImportButton/MerchantImportButton';
import { getSupplierExportConfigs } from './data';

const { Text } = Typography;

const SupplierMgmt = () => {
  const tableRef = useRef<BizTableRef<SupplierMerchantListDTO>>(null);
  const merchantAlertRef = useRef<MerchantAlertRef>(null);

  const { tabSearch } = useTabSearch();
  const { openTab } = useOpenTab();
  const openTaxRate = useOpenTaxRate();

  const [form] = Form.useForm<CommonRecord>();

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  const reloadTable = useCallback(() => {
    tableRef.current?.reload();
    merchantAlertRef?.current?.reloadCount();
  }, [tableRef]);

  const { searchColumns, tableColumns } = useSupplierMgmt({
    reload: reloadTable,
    tableRef,
  });

  const { mutate: mutateEnableSupplier } = useMutation(
    supplierMerchantBatchUpdateEnable,
  );

  const handleQuery = useCallback(() => {
    tableRef.current?.query({
      cooperateStatusList: [CooperativeStatusEnum['待审核']],
    });
  }, []);

  const customItems = [
    {
      key: 'tag',
      authId: '259',
      label: (
        <SelectTagModal
          tagType={BasicTagType['供应商标签']}
          scene="batch"
          tableRef={tableRef}
          useCase={SelectTagModalUseCase['供应商']}
          btnText={<Text className="whitespace-nowrap">供应商标签</Text>}
        />
      ),
    },
    {
      key: 'sales',
      authId: '259',
      label: (
        <BatchModifyModal
          merchantType={MerchantType.SUPPLIER}
          tableRef={tableRef}
          type="sales"
        />
      ),
    },
  ];

  useEffect(() => {
    if (!isEmpty(tabSearch) && form) {
      form.resetFields();
      form.setFieldsValue(tabSearch);
      setTimeout(() => {
        form.submit();
      }, 0);
    }
  }, [tabSearch, form]);

  const initialValues = useMemo(() => {
    return !isEmpty(tabSearch)
      ? {}
      : {
          enable: 1,
        };
  }, [tabSearch]);

  return (
    <Flex vertical className="flex-1">
      <MerchantAlert
        ref={merchantAlertRef}
        merchantType={MerchantType.SUPPLIER}
        onQuery={handleQuery}
      />
      <BizTable
        showRowIndex
        manualRequest={!isEmpty(tabSearch)}
        requestConfig={{
          api: supplierMerchantList(),
        }}
        table={{
          id: 'supplierMgmt',
          rowKey: 'id',
          tableRef,
          columns: tableColumns,
          rowSelection: { type: 'checkbox' },
          wrapperClassName: 'px-sm',
        }}
        toolbar={{
          left: (
            <Space>
              <InviteSupplierModal
                trigger={
                  <Button
                    type="primary"
                    authId={authIdsMap.supplierMgmt.inviteSupply}
                  >
                    邀请供应商
                  </Button>
                }
              />
              <Button
                onClick={() => {
                  openTab(routerMap.supplierAdd.route);
                }}
                authId={authIdsMap.supplierMgmt.add}
              >
                新增供应商
              </Button>
              <MerchantImportButton
                merchantType={MerchantType.SUPPLIER}
                importAuthId={authIdsMap.supplierMgmt.add}
                searchForm={form}
                getExportConfigs={() =>
                  getSupplierExportConfigs({ openTaxRate })
                }
              />
              <BatchDropdown
                tableRef={tableRef}
                customItems={{ after: customItems }}
                disableProps={{
                  batchResult: false,
                  authId: authIdsMap.supplierMgmt.disable,
                  onConfirm: (ids) => {
                    return mutateEnableSupplier({
                      idList: ids as string[],
                      enable: false,
                    });
                  },
                }}
                enableProps={{
                  batchResult: false,
                  authId: authIdsMap.supplierMgmt.enable,
                  onConfirm: (ids) => {
                    return mutateEnableSupplier({
                      idList: ids as string[],
                      enable: true,
                    });
                  },
                }}
              />
            </Space>
          ),
        }}
        search={{
          searchColumns,
          form,
          initialValues,
          enableQuerySettings: true,
        }}
        exportConfig={{
          businessType: ExportBusinessType.供应商导出,
          authId: authIdsMap.supplierMgmt.export,
        }}
      />
    </Flex>
  );
};

export default SupplierMgmt;
