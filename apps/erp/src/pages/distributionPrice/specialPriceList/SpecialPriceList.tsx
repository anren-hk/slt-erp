import { useMemo, useCallback, useRef } from 'react';
import {
  Button,
  Flex,
  msgSuccess,
  Space,
  Typography,
  type IUploadFile,
} from '@slt/base-ui';
import {
  BatchDropdown,
  BizTable,
  ExportBusinessType,
  ImportBusinessType,
  ImportButton,
  importTemplateUrl,
} from '@slt/biz-ui';
import {
  basicQueryDistributionPriceConfigSpecialImport,
  basicSpecialPriceListApi,
  bossTaskExport,
  type BasicSpecialPriceListDTO,
} from '@slt/services';
import { getColumns, getSearchColumns } from './columns';
import { useSpecialPriceList } from './useSpecialPriceList';
import { AddSpecialPrice } from './components/addSpecialPrice/AddSpecialPrice';
import type { CommonRecord } from '@slt/base-utils';
import { useOpenTab } from '@/hooks/useOpenTab';
import { windowOpen } from '@slt/utils';
import { routerMap } from '@/router/routerMap';
import { net } from '@slt/net';
import { useMutation } from '@slt/net-query';
import { userExportConfigs } from '../constant';
import { authIdsMap } from '@/constants/authIds';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';

const SpecialPriceList = () => {
  const { tableRef, onReload, batchDeleteSpecialPrice } = useSpecialPriceList();
  const { openTab } = useOpenTab();
  const { costVisible } = useCostAuthContext();
  const search = useMemo(() => {
    return {
      searchColumns: getSearchColumns(),
    };
  }, []);

  const searchParamsRef = useRef<CommonRecord>({});

  const { mutate: exportGoodsList } = useMutation(bossTaskExport);

  const columns = useMemo(() => {
    return getColumns({ tableRef, batchDeleteSpecialPrice, costVisible });
  }, [tableRef, batchDeleteSpecialPrice, costVisible]);

  const handleImportGoodsList = useCallback(
    async (
      fileInfo: IUploadFile | undefined,
      cb?: () => void,
      isImportEdit?: boolean,
    ) => {
      if (fileInfo) {
        const { url, size, name } = fileInfo;
        const res = await net.fetch(
          basicQueryDistributionPriceConfigSpecialImport({
            fileName: name,
            fileUrl: url,
            fileSize: size,
            fileType: isImportEdit ? 2 : 1,
          }),
        );
        if (res.success) {
          cb?.();
          msgSuccess('操作成功');
          openTab(routerMap.importResult.route, {
            search: {
              businessType: isImportEdit
                ? ImportBusinessType.客户特殊价导入修改
                : ImportBusinessType.客户特殊价导入新增,
            },
          });
        }
      }
    },
    [openTab],
  );

  const downloadExcelUrl = useCallback((downloadExcelUrl: string) => {
    windowOpen({
      route: `${downloadExcelUrl}?t=${Date.now()}`,
    });
  }, []);

  const handleExportCheck = useCallback(async () => {
    const values = {
      ...searchParamsRef.current,
      pageSize: 200,
    };
    const params = {
      templateId: ExportBusinessType.客户特殊价导入修改,
      fileName: ExportBusinessType[ExportBusinessType.客户特殊价导入修改],
      queryCondition: values,
      userExportConfigs,
    };
    const res = await exportGoodsList(params);
    if (res.success) {
      openTab(routerMap.exportResult.route, {
        search: { businessType: ExportBusinessType.客户特殊价导入修改 },
      });
    }
  }, [exportGoodsList, openTab]);

  const toolbarLeft = useMemo(() => {
    return (
      <Space>
        <AddSpecialPrice
          tableRef={tableRef}
          triggerRender={(showModal) => (
            <Button type="primary" onClick={showModal} authId="148">
              新增客户特殊价
            </Button>
          )}
        />
        <ImportButton
          addImportDownloadCustomApi={async () => {
            downloadExcelUrl(
              importTemplateUrl[ImportBusinessType['客户特殊价导入新增']],
            );
            await Promise.resolve();
          }}
          onDownloadEditTemplate={handleExportCheck}
          showItems={['addImport', 'editImport', 'queryImport']}
          businessType={ImportBusinessType.客户特殊价导入新增}
          title="导入新增客户特殊价"
          editImportTitle="导入修改客户特殊价"
          importDesc={[
            {
              text: '客户编码、规格编码、特殊价必填',
              style: {
                color: '#FF4D4F',
              },
            },
            {
              text: '如果供应商编码未填写，则仅匹配自有商品、自有组合、分销组合商品',
            },
            {
              text: '如果填写了供应商，则按照供应商编码+规格编码匹配分销商品',
            },
            {
              text: '如果填的特殊价商品在系统中已存在，则系统会覆盖更新',
            },
          ]}
          editImportDesc={[
            {
              text: '客户编码、规格编码、特殊价必填',
              style: {
                color: '#FF4D4F',
              },
            },

            {
              text: '导入修改时，按照客户编码、供应商编码、规格编码和系统中的特殊价商品进行匹配，如果已存在则修改对应数据，如果不存在则导入修改失败',
            },
          ]}
          onOk={handleImportGoodsList}
        />
        <BatchDropdown
          tableRef={tableRef}
          reload={onReload}
          deleteProps={{
            authId: '150',
            tableId: 'specialPriceList',
            content: '是否确认删除所选数据？',
            batchResult: true,
            onConfirm: (ids) => {
              return batchDeleteSpecialPrice({ ids: ids.join(',') });
            },
          }}
          customItems={{
            after: [
              {
                key: '1',
                label: (
                  <AddSpecialPrice
                    tableRef={tableRef}
                    sceneType="batch"
                    isEdit
                    triggerRender={(showModal) => (
                      <Typography.Text
                        onClick={showModal}
                        className="px-sm py-[5px]"
                        authId="149"
                      >
                        修改价格
                      </Typography.Text>
                    )}
                  />
                ),
                authId: '149',
              },
            ],
          }}
        />
      </Space>
    );
  }, [
    batchDeleteSpecialPrice,
    downloadExcelUrl,
    handleExportCheck,
    handleImportGoodsList,
    onReload,
    tableRef,
  ]);

  return (
    <Flex className="h-full">
      <BizTable<BasicSpecialPriceListDTO, CommonRecord>
        requestConfig={{
          api: {
            url: basicSpecialPriceListApi,
          },
          onBeforeRequest: (params) => {
            searchParamsRef.current = params;
          },
          beforeData: {
            beforeSearchData: ({
              isbns,
              goodsSourceTypeList,
              ...remainParams
            }) => {
              const modifiedParams = {
                ...remainParams,
                ...(remainParams?.isbnsVagueType === 1
                  ? { isbn: isbns[0] }
                  : { isbnList: isbns }),
                goodsSourceTypeList: [goodsSourceTypeList],
              };
              return modifiedParams;
            },
          },
        }}
        search={search}
        table={{
          id: 'specialPriceList',
          columns,
          tableRef,
          rowKey: 'id',
          rowSelection: {
            type: 'checkbox',
          },
          wrapperClassName: 'px-sm',
        }}
        exportConfig={{
          businessType: ExportBusinessType.客户特殊价导出,
          authId: authIdsMap.distributionPrice.export,
          tableId: 'specialPriceList',
        }}
        toolbar={{ left: toolbarLeft }}
      />
    </Flex>
  );
};

export default SpecialPriceList;
