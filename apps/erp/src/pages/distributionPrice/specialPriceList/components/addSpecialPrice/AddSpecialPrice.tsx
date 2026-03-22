import { useMemo, type LegacyRef, useCallback } from 'react';
import {
  Checkbox,
  Col,
  Condition,
  EditableTable,
  Flex,
  Form,
  Modal,
  PlusOutlined,
  Row,
  SysTooltip,
  Typography,
  type RcTableReference,
} from '@slt/base-ui';
import {
  AddGoodsSkuModal,
  ClientSelect,
  GoodsSkuDistributionType,
} from '@/components/biz';
import { basicDistributorMerchantSelectInput } from '@slt/services';
import { useAddSpecialPrice } from './useAddSpecialPrice';
import type {
  AddSpecialPriceProps,
  GoodsSpecialPriceDTO,
} from '../../../types';
import { getColumns } from './columns';
import { EnableGoodsEnum } from '@slt/utils';
import { SyncGoodsResultModal } from '../syncGoodsResultModal/SyncGoodsResultModal';
import { createStyles } from 'antd-style';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';

export const AddSpecialPrice = (props: AddSpecialPriceProps) => {
  const { isEdit = false, triggerRender } = props;
  const {
    visible,
    form,
    dataSource,
    editableTableRef,
    rules,
    hasCooperationDistributor,
    syncGoodsResultRef,
    isLoading,
    notificationContextHolder,
    showModal,
    handleOk,
    handleCancel,
    onDelete,
    onRowDataChange,
    onSelectedGoods,
    handleBatchModify,
    onDistributionChange,
    currentBatchBasicPrice,
  } = useAddSpecialPrice(props);
  const { styles, cx } = useStyles();
  const { costVisible } = useCostAuthContext();

  const columns = getColumns({
    costVisible,
    onDelete,
    handleBatchModify,
    isEdit,
    dataSource,
  });

  const invalidCount = useMemo(() => {
    return dataSource.filter(
      (item) =>
        item?.batch &&
        (item.specialPrice === undefined || item.specialPrice < 0),
    ).length;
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

  const rowClassName = useCallback((record: GoodsSpecialPriceDTO) => {
    if (
      record.batch &&
      (record.specialPrice === undefined || record.specialPrice < 0)
    ) {
      return 'table_row_is_selected';
    }
    return '';
  }, []);

  return (
    <>
      {notificationContextHolder}
      {triggerRender(showModal)}
      <Modal
        type="edit"
        size="xl"
        title={`${isEdit ? '修改' : '新增'}客户特殊价`}
        destroyOnClose
        open={visible}
        onOk={handleOk}
        onCancel={handleCancel}
        confirmLoading={isLoading}
      >
        <Form enableUnsavedWarning={false} name="addSpecialPrice" form={form}>
          <Condition visible={!isEdit}>
            <Row>
              <Col span={12}>
                <Form.Item
                  label="客户"
                  name="distributionIds"
                  rules={[{ required: true, message: '请选择客户' }]}
                >
                  <ClientSelect
                    placeholder="请选择客户"
                    mode="multiple"
                    isInputShowTag
                    searchKey="searchKey"
                    request={basicDistributorMerchantSelectInput}
                    onChange={onDistributionChange}
                    params={{ enable: true }}
                  />
                </Form.Item>
              </Col>
              {hasCooperationDistributor ? (
                <Col span={12}>
                  <Form.Item
                    label=" "
                    name="autoDistribution"
                    valuePropName="checked"
                    style={{ marginLeft: 12 }}
                    initialValue
                  >
                    <Checkbox>
                      特殊价商品自动加入所选协同客户的分销商品管理
                      <SysTooltip
                        title={
                          <>
                            <div>
                              <Typography.Text className="text-white">
                                1.该配置项勾选后，仅对协同的客户生效，其他客户（如线下客户、未合作的客户）不执行自动加入分销商品的逻辑；加入的商品供货状态默认=供货中
                              </Typography.Text>
                            </div>
                            <div>
                              <Typography.Text className="text-white">
                                2.如果添加的商品编码存在重复数据，系统只会在下游分销商创建一个分销商品（优先级顺序：商品信息＞自有组合＞分销组合＞分销商品
                              </Typography.Text>
                            </div>
                          </>
                        }
                      />
                    </Checkbox>
                  </Form.Item>
                </Col>
              ) : null}
            </Row>
          </Condition>

          <Row>
            <Col span={24}>
              <Form.Item label="" name="goodsList" rules={rules}>
                <Flex
                  className="mb-xs"
                  justify="space-between"
                  vertical={false}
                  gap={8}
                >
                  <Condition visible={!isEdit}>
                    <AddGoodsSkuModal
                      title="商品选择"
                      tableId="1731401597"
                      selectionType="checkbox"
                      extraParams={{
                        enable: EnableGoodsEnum.启用,
                      }}
                      distributionTypes={[
                        GoodsSkuDistributionType.商品,
                        GoodsSkuDistributionType.分销,
                        GoodsSkuDistributionType.组合,
                      ]}
                      trigger={(onClick) => {
                        return (
                          <Typography.Link onClick={onClick}>
                            &nbsp;
                            <PlusOutlined />
                            &nbsp;添加商品
                          </Typography.Link>
                        );
                      }}
                      echoData={() => dataSource}
                      clearSelectedRowsWhenPageSizeChange={false}
                      onOk={onSelectedGoods}
                    />
                  </Condition>
                  {warningMessage}
                </Flex>

                <EditableTable
                  className={`${cx(styles.edit_table)}`}
                  columnsSetting={false}
                  resizableHeader
                  rowKey="id"
                  id={`addSpecialPrice_${'1755498927'}`}
                  ref={
                    editableTableRef as unknown as
                      | LegacyRef<RcTableReference>
                      | undefined
                  }
                  columns={columns}
                  dataSource={dataSource}
                  pagination={false}
                  virtual
                  scroll={{ y: 400 }}
                  handleSave={onRowDataChange}
                  rowClassName={rowClassName}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
      <SyncGoodsResultModal ref={syncGoodsResultRef} />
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
