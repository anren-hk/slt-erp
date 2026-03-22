import { CustomTabs, EditableTable, Flex } from '@slt/base-ui';
import type { CodeItemDTO } from '@slt/services';
import { CodeTypeOptions } from '../constants';
import type { CodeTableListProps } from '../types';
import { useCodeTableList } from './useCodeTableList';
import { getColumns } from './columns';
import { AddCode } from './components/addCode/AddCode';
import { ProductTypeList } from '../productTypeList/ProductTypeList';
import { createStyles } from 'antd-style';

export const CodeTableList = (props: CodeTableListProps) => {
  const {
    logisticsResourcesId,
    codeType,
    isDeliveryCode,
    dataSource,
    selectedRow,
    canEdit,
    onTabChange,
    onReload,
    onRowDataChange,
    onRowClick,
    handleInputOnBlur,
    handleInputOnFocus,
  } = useCodeTableList(props);

  const { styles } = useStyles();

  const columns = getColumns({
    canEdit,
    codeType,
    handleInputOnBlur,
    handleInputOnFocus,
  });

  const onRow = !isDeliveryCode
    ? (record: CodeItemDTO) => {
        return {
          onClick: () => {
            onRowClick(record);
          },
        };
      }
    : undefined;

  return (
    <Flex className="pt-paddingXS h-full border-t" gap={16}>
      <Flex
        className={isDeliveryCode ? 'h-full w-[100%]' : 'h-full w-[50%]'}
        vertical
      >
        <CustomTabs
          activeKey={codeType}
          items={CodeTypeOptions}
          onChange={onTabChange}
          tabBarExtraContent={{
            right: (
              <AddCode
                authId="2086"
                type={codeType}
                logisticsResourcesId={logisticsResourcesId}
                onReload={onReload}
              />
            ),
          }}
          className={styles.custom_tab}
        />
        <Flex className="flex-1 overflow-hidden">
          <EditableTable
            columnsSetting={false}
            resizableHeader={false}
            rowKey="id"
            id="id"
            columns={columns}
            dataSource={dataSource}
            pagination={false}
            onRow={onRow}
            handleSave={onRowDataChange}
            scroll={{ y: 'auto' }}
          />
        </Flex>
      </Flex>
      {!isDeliveryCode ? (
        <Flex className="h-full w-[50%]">
          <ProductTypeList
            logisticsResourcesId={logisticsResourcesId}
            waybillCodeId={selectedRow?.id}
          />
        </Flex>
      ) : null}
    </Flex>
  );
};

const useStyles = createStyles(({ css, prefixCls }) => {
  return {
    custom_tab: css`
      .${prefixCls}-tabs-extra-content {
        position: absolute;
        left: 230px;
      }
    `,
  };
});
