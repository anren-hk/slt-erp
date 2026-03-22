import {
  AddDistributorModal,
  AddLogistics,
  AddSupplierModal,
} from '@/components/biz';
import { Button, Space } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import {
  BizTable,
  ImportBusinessType,
  ImportButton,
  type BizTableRef,
  type ImportButtonProps,
} from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  financeOpeningPayReceivImport,
  financeOpeningPayReceivQueryPageUrl,
  financeOpeningPayReceivTotalData,
  OpeningPayReceiveCharacterType,
  type FinanceOpeningPayReceivQueryPageParams,
  type FinanceOpeningPayReceivTotalDataVO,
} from '@slt/services';
import { isNil } from 'lodash-es';
import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type ReactElement,
} from 'react';
import { twMerge } from 'tailwind-merge';
import {
  customerSearchColumns,
  getCustomerTableColumns,
  getLogisticsTableColumns,
  getSupplierTableColumns,
  logisticsSearchColumns,
  supplierSearchColumns,
} from './columns';
import { routerMap } from '@/router/routerMap';
import { useOpenTab } from '@/hooks/useOpenTab';
import { ImportBusinessTypeTabView } from './types';

type Props = {
  charactarType: OpeningPayReceiveCharacterType;
};

type BusinessTypeKey = keyof typeof ImportBusinessType;

/**
 * @description 期初应收应付 - 标签内容
 * @author anye
 * @date 2025-02-07
 */
export const TabView = (props: Props) => {
  const { charactarType } = props;

  const [totalCount, setTotalCount] =
    useState<FinanceOpeningPayReceivTotalDataVO>();

  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const { openTab } = useOpenTab();

  const { mutate: mutateTotalData } = useMutation(
    financeOpeningPayReceivTotalData,
  );
  const { mutate: mutatePayReceivImport } = useMutation(
    financeOpeningPayReceivImport,
  );

  const reload = async () => {
    await tableRef.current?.reload();
  };

  const beforeSearchData = useCallback(
    (
      params: FinanceOpeningPayReceivQueryPageParams,
    ): FinanceOpeningPayReceivQueryPageParams => {
      const newParams = { ...params, charactarType };

      mutateTotalData(newParams).then((res) => {
        if (!isNil(res.data)) {
          setTotalCount(res.data);
        }
      });

      return newParams;
    },
    [charactarType, mutateTotalData],
  );

  const handleImport = useCallback<NonNullable<ImportButtonProps['onOk']>>(
    async (fileInfo, cb) => {
      const fileUrl = fileInfo?.url;
      const fileName = fileInfo?.name;
      if (!fileUrl) {
        return;
      }

      const { success } = await mutatePayReceivImport({
        fileUrl,
        fileName,
        importType: charactarType,
      });

      if (success) {
        cb?.();
        openTab(routerMap.importResult.route, {
          search: {
            businessType:
              ImportBusinessType[
                ImportBusinessTypeTabView[
                  Number(charactarType)
                ] as BusinessTypeKey
              ],
          },
        });
      }
    },
    [charactarType, mutatePayReceivImport, openTab],
  );

  const tableColumns = useMemo(() => {
    switch (charactarType) {
      case OpeningPayReceiveCharacterType['供应商期初应付']:
        return getSupplierTableColumns({ reload });
      case OpeningPayReceiveCharacterType['物流公司期初应付']:
        return getLogisticsTableColumns({ reload });
      case OpeningPayReceiveCharacterType['客户期初应收']:
        return getCustomerTableColumns({ reload });
    }
  }, [charactarType]);

  const searchColumns = useMemo(() => {
    switch (charactarType) {
      case OpeningPayReceiveCharacterType['供应商期初应付']:
        return supplierSearchColumns;
      case OpeningPayReceiveCharacterType['物流公司期初应付']:
        return logisticsSearchColumns;
      case OpeningPayReceiveCharacterType['客户期初应收']:
        return customerSearchColumns;
    }
  }, [charactarType]);

  const leftToolbar = useMemo((): ReactElement => {
    const supplierToolbar: ReactElement = (
      <Space>
        <AddSupplierModal
          trigger={
            <Button authId="132" type="primary">
              新增供应商
            </Button>
          }
          reload={reload}
        />

        <ImportButton
          authIds={{
            addImport: '962',
          }}
          businessType={ImportBusinessType['供应商期初导入']}
          title="导入供应商期初"
          type="default"
          importDesc={[
            { text: '仅支持系统已有供应商期初应付导入' },
            { text: '导入模板供应商编码必填，系统通过编码进行匹配' },
            { text: '导入的期初数据会覆盖现有的期初数据' },
          ]}
          onOk={handleImport}
        >
          导入供应商期初
        </ImportButton>
      </Space>
    );

    const logisticsToolbar: ReactElement = (
      <Space>
        <AddLogistics
          addTrigger={(onClick) => {
            return (
              <Button authId="179" type="primary" onClick={onClick}>
                新增物流公司
              </Button>
            );
          }}
          onReload={reload}
        />

        <ImportButton
          authIds={{
            addImport: '965',
          }}
          businessType={ImportBusinessType['物流公司期初导入']}
          title="导入物流公司期初"
          type="default"
          importDesc={[
            { text: '仅支持系统已有物流公司期初应付导入' },
            { text: '导入模板物流编码必填，系统通过编码和名称进行匹配' },
            { text: '导入的期初数据会覆盖现有的期初数据' },
          ]}
          onOk={handleImport}
        >
          导入物流公司期初
        </ImportButton>
      </Space>
    );

    const customerToolbar: ReactElement = (
      <Space>
        <AddDistributorModal
          trigger={
            <Button authId="123" type="primary">
              新增客户
            </Button>
          }
          reload={reload}
        />

        <ImportButton
          authIds={{
            addImport: '968',
          }}
          businessType={ImportBusinessType['客户期初导入']}
          title="导入客户期初"
          type="default"
          importDesc={[
            { text: '仅支持系统已有客户期初应收导入' },
            { text: '导入模板客户编码必填，系统通过编码进行匹配' },
            { text: '导入的期初数据会覆盖现有的期初数据' },
          ]}
          onOk={handleImport}
        >
          导入客户期初
        </ImportButton>
      </Space>
    );

    switch (charactarType) {
      case OpeningPayReceiveCharacterType['供应商期初应付']:
        return supplierToolbar;
      case OpeningPayReceiveCharacterType['物流公司期初应付']:
        return logisticsToolbar;
      case OpeningPayReceiveCharacterType['客户期初应收']:
        return customerToolbar;
    }
  }, [charactarType, handleImport]);

  return (
    <div className="h-full">
      <BizTable
        table={{
          id: '1736753743',
          wrapperClassName: twMerge('px-sm'),
          columns: tableColumns,
          rowKey: 'id',
          tableRef,
          rowSelection: false,
          scroll: { y: 'calc(100% - 24px)' },
        }}
        summaryData={{
          accountsReceivPay: totalCount?.accountsReceivPayTotal,
          advancesReceivPay: totalCount?.advancesReceivPaytotal,
        }}
        requestConfig={{
          api: { url: financeOpeningPayReceivQueryPageUrl },
          beforeData: { beforeSearchData },
        }}
        search={{ searchColumns }}
        toolbar={{ left: leftToolbar }}
      />
    </div>
  );
};
