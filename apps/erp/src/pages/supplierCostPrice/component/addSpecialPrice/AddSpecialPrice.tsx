import {
  basicSupplierMerchantSelectInput,
  type BasicGoodsPageSkuDTO,
  type SupplierPriceBookVO,
} from '@slt/services';
import { EnableGoodsEnum } from '@slt/utils';
import {
  Col,
  Condition,
  EditableTable,
  Flex,
  Form,
  LinkButton,
  Modal,
  Row,
  Typography,
} from '@slt/base-ui';
import type { AddSpecialPriceProps } from '../../type';
import { useAddSpecialPrice } from './useAddSpecialPrice';
import { getColumns, getEditColumns } from './columns';
import {
  AddGoodsSkuModal,
  GoodsSkuDistributionType,
  SupplierSelect,
} from '@/components/biz';
import { isNil } from 'lodash-es';
import { createStyles } from 'antd-style';
import { useCallback, useMemo } from 'react';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';

export const AddSpecialPrice = (props: AddSpecialPriceProps) => {
  const { tableRef, triggerRender, isEdit = false } = props;
  const {
    visible,
    form,
    dataSource,
    rules,
    showModal,
    handleOk,
    handleCancel,
    onDelete,
    onRowDataChange,
    onSelectedGoods,
    handleBatchModify,
    handleChangePrice,
    currentBatchBasicPrice,
    editableTableRef,
  } = useAddSpecialPrice(props);

  const { costVisible } = useCostAuthContext();

  const { styles, cx } = useStyles();
  const columns = useMemo(() => {
    const columnsParams = {
      tableRef,
      dataSource,
      costVisible,
      onDelete,
      handleBatchModify,
      handleChangePrice,
    };
    return isEdit ? getEditColumns(columnsParams) : getColumns(columnsParams);
  }, [
    costVisible,
    dataSource,
    handleBatchModify,
    handleChangePrice,
    isEdit,
    onDelete,
    tableRef,
  ]);

  const invalidCount = useMemo(() => {
    return dataSource
      .filter(
        (item) =>
          item?.batch && (item.prePrice === undefined || item.prePrice < 0),
      )
      .map((item) => item.id)?.length;
  }, [dataSource]);

  const warningMessage = useMemo(() => {
    return invalidCount > 0 && currentBatchBasicPrice ? (
      <div className="mb-sm">
        <Typography.Text>
          提示：存在
          <Typography.Text type="danger">{invalidCount}</Typography.Text> 个【
          {currentBatchBasicPrice}
          】为空的规格，公式无法计算，或者计算结果为负，请手工填写
        </Typography.Text>
      </div>
    ) : null;
  }, [currentBatchBasicPrice, invalidCount]);

  const rowClassName = useCallback((record: SupplierPriceBookVO) => {
    if (
      record.batch &&
      (record.prePrice === undefined || record.prePrice < 0)
    ) {
      return 'table_row_is_selected';
    }
    return '';
  }, []);

  return (
    <>
      {triggerRender(showModal)}
      <Modal
        type="edit"
        size="xl"
        title={`${isEdit ? '修改' : '新增'}供应商价格`}
        destroyOnClose
        open={visible}
        onOk={handleOk}
        onCancel={handleCancel}
      >
        <Form enableUnsavedWarning={false} name="addSpecialPrice" form={form}>
          <Condition visible={!isEdit}>
            <Row>
              <Col span={12}>
                <Form.Item
                  label="供应商"
                  name="supplierIdList"
                  rules={[{ required: true, message: '请选择供应商' }]}
                >
                  <SupplierSelect
                    placeholder="请选择供应商"
                    mode="multiple"
                    searchKey="searchKey"
                    params={{
                      enable: true,
                      supplierTenantIdIsNull: true,
                    }}
                    fieldNames={{ label: 'key', value: 'value' }}
                    request={basicSupplierMerchantSelectInput}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Condition>

          <Row>
            <Col span={24}>
              <Form.Item
                label=""
                name="goodsList"
                validateFirst
                rules={[
                  ...rules,
                  {
                    validator: (_, value: SupplierPriceBookVO[]) => {
                      const errorRowNo = value.findIndex(
                        (item) => isNil(item.prePrice) && isNil(item.discount),
                      );

                      if (errorRowNo > -1) {
                        return Promise.reject(
                          new Error(
                            `第${errorRowNo + 1}行校验未通过（指定单价和指定折扣至少填写其一）`,
                          ),
                        );
                      }

                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <Flex
                  className="mb-xs"
                  vertical={false}
                  gap={8}
                  justify="space-between"
                >
                  <Condition visible={!isEdit}>
                    <AddGoodsSkuModal
                      title="商品选择"
                      tableId="1731401597"
                      selectionType="checkbox"
                      distributionTypes={[
                        GoodsSkuDistributionType.商品,
                        GoodsSkuDistributionType.组合,
                      ]}
                      extraParams={{
                        enable: EnableGoodsEnum.启用,
                      }}
                      trigger={(onClick) => {
                        return (
                          <LinkButton sceneType="add" onClick={onClick}>
                            添加商品
                          </LinkButton>
                        );
                      }}
                      echoData={() => dataSource as BasicGoodsPageSkuDTO[]}
                      onOk={onSelectedGoods}
                    />
                  </Condition>
                  {warningMessage}
                </Flex>
                <EditableTable
                  ref={
                    editableTableRef as unknown as
                      | LegacyRef<RcTableReference>
                      | undefined
                  }
                  className={`${cx(styles.edit_table)}`}
                  columnsSetting={false}
                  resizableHeader
                  showIndex
                  rowKey="id"
                  id="supplierAddSpecialPriceTable"
                  columns={columns}
                  dataSource={dataSource}
                  pagination={false}
                  scroll={{ y: 200 }}
                  handleSave={(_, list) => onRowDataChange(list ?? [])}
                  virtual
                  rowClassName={rowClassName}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </>
  );
};

const useStyles = createStyles(({ css, token }) => ({
  edit_table: css`
    .ant-table-tbody {
      .table_row_is_selected {
        background-color: ${token.colorPrimaryBg};
        &:hover {
          .ant-table-cell {
            background-color: ${token.colorPrimaryBgHover};
          }
        }
      }
    }
  `,
}));
