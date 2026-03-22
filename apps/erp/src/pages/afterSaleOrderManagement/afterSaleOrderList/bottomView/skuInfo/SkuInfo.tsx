import { useEffect, useMemo, useState } from 'react';
import {
  EditableTable,
  Flex,
  ReloadOutlined,
  useAuthProps,
} from '@slt/base-ui';
import { getColumns, summaryData } from './columns';
import { useSkuInfo } from './useSkuInfo';
import { useOrderContext } from '../../context/PageContext';
import { AfterSaleOrderPermission } from '@/pages/afterSaleOrderManagement/permission';

const tableId = 'afterSaleOrderSkuList';

export const SkuInfo = () => {
  const [currentRow, setCurrentRow] = useState<any>();
  const { isLoading, dataSource, onChangeGoodsInfo, onReload } = useSkuInfo();
  const { selectedRow, setExportDetailColumns } = useOrderContext();
  const { returnStatus } = selectedRow || {};
  const { hasAuth } = useAuthProps({
    authId: AfterSaleOrderPermission.编辑,
  });

  const columns = useMemo(() => {
    return getColumns({
      onChangeGoodsInfo,
      currentRow,
      returnStatus,
      hasAuth,
      afterSaleBillSelectRow: selectedRow,
    });
  }, [currentRow, hasAuth, onChangeGoodsInfo, returnStatus, selectedRow]);

  useEffect(() => {
    setExportDetailColumns(columns);
  }, [columns, setExportDetailColumns]);
  return (
    <Flex vertical className="h-full">
      <Flex justify="end" align="center">
        <div
          onClick={onReload}
          className="mb-xs mr-xxs cursor-pointer select-none text-primary"
          title="刷新"
        >
          <ReloadOutlined className="mr-[2px]" />
        </div>
      </Flex>
      <EditableTable
        id={tableId}
        rowKey="id"
        columnsSetting
        resizableHeader
        loading={isLoading}
        columns={columns}
        summaryData={summaryData}
        dataSource={dataSource}
        pagination={false}
        virtual
        autoScrollY
        onRow={(record) => {
          return {
            onClick: () => {
              setCurrentRow(record);
            },
          };
        }}
        showPopoverFormItem={false}
      />
    </Flex>
  );
};
