import { AddSpecialPrice } from './component/addSpecialPrice/AddSpecialPrice';
import { useSupplierCostPrice } from './useSupplierCostPrice';
import { useColumn } from './useColumn';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { supplierPriceBookList } from '@slt/services';
import { useTabSearch, useOpenTaxRate } from '@/store/system';
import { Alert, Button, Flex, Space, Typography } from '@slt/base-ui';
import {
  BatchDropdown,
  BizTable,
  ExportBusinessType,
  ImportBusinessType,
  ImportButton,
} from '@slt/biz-ui';
import { isEmpty } from 'lodash-es';

const SupplierCostPrice = () => {
  const openTaxRate = useOpenTaxRate();
  const { tabSearch } = useTabSearch();
  const {
    tableRef,
    handleImport,
    mutateDeleteSupplierPrice,
    singleDeleteSupplierPriceBookDelete,
  } = useSupplierCostPrice();

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  const { tableColumns, searchColumns } = useColumn({
    tableRef,
    singleDeleteSupplierPriceBookDelete,
  });

  return (
    <Flex vertical className="flex-1">
      <Alert
        className="m-xs"
        type="info"
        showIcon
        message={`仅支持给线下供应商（未关联线上书链通账号的供应商）设置价格本，价格本应用范围：① 采购业务中${openTaxRate ? '含税' : '折前'}单价和折扣的取值来源；② 订单推送供应商云仓时，商品采购价的取值来源`}
      />

      <BizTable
        manualRequest={!isEmpty(tabSearch)}
        requestConfig={{
          api: supplierPriceBookList(),
        }}
        table={{
          id: 'supplierCostPrice',
          rowKey: 'id',
          tableRef,
          columns: tableColumns,
          rowSelection: { type: 'checkbox' },
          wrapperClassName: 'px-sm',
        }}
        toolbar={{
          left: (
            <Space>
              <AddSpecialPrice
                tableRef={tableRef}
                triggerRender={(showModal) => (
                  <Button type="primary" onClick={showModal} authId="2249">
                    新增
                  </Button>
                )}
              />

              <ImportButton
                authIds={{
                  addImport: '2250',
                }}
                businessType={ImportBusinessType['供应商价格本导入']}
                title="导入供应商价格本"
                type="default"
                importBtnText={{ add: '导入' }}
                importDesc={[
                  {
                    text: `供应商编码、规格编码必填，指定单价和指定折扣至少填写一个`,
                    style: { color: '#FF4D4F' },
                  },
                  {
                    text: '导入时，若供应商+规格维度已存在价格，则将进行覆盖更新',
                  },
                ]}
                onOk={handleImport}
              >
                导入
              </ImportButton>
              <BatchDropdown
                tableRef={tableRef}
                customItems={{
                  before: [
                    {
                      key: 'editStandardPrice',
                      label: (
                        <AddSpecialPrice
                          isEdit
                          sceneType="batch"
                          tableRef={tableRef}
                          triggerRender={(showModal) => (
                            <Typography.Text authId="2251" onClick={showModal}>
                              批量修改
                            </Typography.Text>
                          )}
                        />
                      ),
                      authId: '2251',
                    },
                  ],
                }}
                deleteProps={{
                  authId: '2252',
                  batchResult: false,
                  optName: '批量删除',
                  onConfirm: (ids) => {
                    return mutateDeleteSupplierPrice({
                      idList: ids as string[],
                    });
                  },
                }}
              />
            </Space>
          ),
        }}
        exportConfig={{
          businessType: ExportBusinessType.供应商价格本导出,
          tableId: 'supplierCostPrice',
          authId: '2254',
        }}
        showRowIndex
        search={{
          searchColumns,
        }}
      />
    </Flex>
  );
};

export default SupplierCostPrice;
