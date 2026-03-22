import { routerMap } from '@/router/routerMap';
import {
  ColumnWidth,
  GoodsImage,
  TableOperationGroup,
  Tag,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import {
  OperationLogModal,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import {
  basicSupplierMerchantSelectInput,
  type SupplierPriceBookVO,
} from '@slt/services';
import { PLACEHOLDER, SystemLogType } from '@slt/utils';
import { useMemo, type RefObject } from 'react';
import { AddSpecialPrice } from './component/addSpecialPrice/AddSpecialPrice';
import { createCostAuthColumn } from '@/utils/globalAuth';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';

const { Text } = Typography;

type ColumnProps = {
  tableRef: RefObject<BizTableRef<SupplierPriceBookVO>>;
  singleDeleteSupplierPriceBookDelete: (id: string) => void;
};

export const useColumn = (props: ColumnProps) => {
  const { tableRef, singleDeleteSupplierPriceBookDelete } = props;

  const { costVisible } = useCostAuthContext();

  const tableColumns: TableColumnType<SupplierPriceBookVO>[] = useMemo(() => {
    return [
      {
        width: ColumnWidth.Remark,
        title: '供应商名称',
        dataIndex: 'merchantCustomName',
        key: 'merchantCustomName',
        sort: true,
      },
      {
        width: ColumnWidth.Remark,
        title: '供应商编码',
        dataIndex: 'merchantNo',
        key: 'merchantNo',
        sort: true,
      },
      {
        width: ColumnWidth.Remark,
        title: '图片',
        dataIndex: 'skuPic',
        key: 'skuPic',
        render: (url: string) => {
          if (url) {
            return <GoodsImage size="small" key={url} src={url} />;
          }
        },
      },
      {
        width: ColumnWidth.Remark,
        title: '商品名称',
        dataIndex: 'spuName',
        key: 'spuName',
        sort: true,
        render: (_, record) => {
          const { goodsType, spuName } = record;
          // TODO: yifeng 2025 08 14 临时使用，后面替换
          if (goodsType === 2) {
            return (
              <Text>
                <Tag color="blue">组合</Tag>
                <Text>{spuName || PLACEHOLDER}</Text>
              </Text>
            );
          } else {
            return <Text>{spuName || PLACEHOLDER}</Text>;
          }
        },
      },
      {
        width: ColumnWidth.Remark,
        title: '商品编码',
        dataIndex: 'spuNo',
        key: 'spuNo',
        sort: true,
      },
      {
        width: ColumnWidth.Remark,
        title: '规格名称',
        dataIndex: 'skuName',
        key: 'skuName',
        sort: true,
      },
      {
        width: ColumnWidth.Remark,
        title: '规格编码',
        dataIndex: 'skuNo',
        key: 'skuNo',
        sort: true,
      },
      createCostAuthColumn(
        {
          width: ColumnWidth.Remark,
          title: '指定单价',
          dataIndex: 'prePrice',
          key: 'prePrice',
          sort: true,
        },
        costVisible,
      ),
      {
        width: ColumnWidth.Remark,
        title: '指定折扣',
        dataIndex: 'discount',
        key: 'discount',
        sort: true,
      },
      createCostAuthColumn(
        {
          width: ColumnWidth.Remark,
          title: '最近采购单价',
          dataIndex: 'recentPurchasePrice',
          key: 'recentPurchasePrice',
        },
        costVisible,
      ),
      {
        width: ColumnWidth.Remark,
        title: '最近采购折扣',
        dataIndex: 'recentPurchaseDiscount',
        key: 'recentPurchaseDiscount',
      },
      {
        width: 'time',
        title: '最近采购时间',
        dataIndex: 'recentPurchaseTime',
        key: 'recentPurchaseTime',
      },
      {
        width: ColumnWidth.Action,
        title: '操作',
        key: 'action',
        fixed: 'right',
        render: (_, record) => (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <AddSpecialPrice
                    tableRef={tableRef}
                    record={record}
                    isEdit
                    triggerRender={(showModal) => (
                      <Typography.Link authId="2251" onClick={showModal}>
                        编辑
                      </Typography.Link>
                    )}
                  />
                ),
                key: 'edit',
                show: true,
              },
              {
                label: (
                  <Typography.Link
                    authId={{
                      authId: '2252',
                      authType: 'hidden',
                    }}
                    onClick={() => {
                      singleDeleteSupplierPriceBookDelete(record.id);
                    }}
                  >
                    删除
                  </Typography.Link>
                ),
                key: 'del',
                show: true,
              },
              {
                label: (
                  <OperationLogModal
                    operateModule={routerMap.supplierCostPrice.name}
                    searchSource={SystemLogType.ERP}
                    id={String(record.id)}
                    extraParams={{
                      needGlobalCostPermission: true,
                    }}
                    tableId="1736304381"
                  />
                ),
                key: 'log',
                authId: '2253',
                show: true,
              },
            ]}
          />
        ),
      },
    ];
  }, [tableRef, singleDeleteSupplierPriceBookDelete, costVisible]);

  const searchColumns: QueryFormListItem[] = useMemo(() => {
    return [
      {
        type: 'supplierSelect',
        fieldProps: {
          allowClear: true,
          placeholder: '请选择供应商',
          fieldNames: { label: 'key', value: 'value' },
          request: basicSupplierMerchantSelectInput,
          params: {
            enable: true,
            supplierTenantIdIsNull: true,
          },
        },
        formItemProps: {
          label: '供应商',
          name: 'supplierId',
        },
      },
      {
        key: 'spuNoList',
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入商品编码',
          allowClear: true,
        },
        formItemProps: {
          label: '商品编码',
          name: 'spuNoList',
        },
      },
      {
        key: 'spuName',
        type: 'input',
        fieldProps: {
          placeholder: '请输入商品名称',
          allowClear: true,
        },
        formItemProps: {
          label: '商品名称',
          name: 'spuName',
        },
      },
      {
        key: 'skuNoList',
        type: 'batchInput',
        fieldProps: {
          placeholder: '请输入规格编码',
          allowClear: true,
        },
        formItemProps: {
          label: '规格编码',
          name: 'skuNoList',
        },
      },
      {
        key: 'skuName',
        type: 'input',
        fieldProps: {
          placeholder: '请输入规格名称',
          allowClear: true,
        },
        formItemProps: {
          label: '规格名称',
          name: 'skuName',
        },
      },
    ];
  }, []);

  return { searchColumns, tableColumns };
};
