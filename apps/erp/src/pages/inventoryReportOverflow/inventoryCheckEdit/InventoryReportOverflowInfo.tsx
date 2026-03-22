import {
  AddGoodsSkuModal,
  GoodsSkuDistributionType,
  ImportGoodsModal,
  ReceiptFooter,
  ReceiptWatermark,
  SaveFailedReasonModal,
} from '@/components/biz';
import {
  Button,
  Col,
  ConfigForm,
  EditableTable,
  Flex,
  Form,
  LinkButton,
  Partition,
  Row,
  Spin,
  Typography,
} from '@slt/base-ui';

import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useActions } from '@/store/system';
import { BillTypeEnum, EnableGoodsEnum } from '@slt/utils';
import { debounce } from 'lodash-es';
import type { InventoryCheckInfoProps } from '../type';
import { useInventoryReportOverflowInfo } from './hooks/useInventoryReportOverflowInfo';
import { useInventoryReportOverflowInfoForm } from './hooks/useInventoryReportOverflowInfoForm';
import { useStyles } from './inWarehouseAddEdit.styles';
import { checkAddGoodsMaxNumRule } from '@/hooks/bizHooks';
import { maxBillDetailRows } from '@/constants/bill';
import { useMemo } from 'react';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';

const importDesc = [
  {
    text: (
      <>
        <Typography.Text className="text-primary">
          规格编码、数量必填；
        </Typography.Text>
        <Typography.Text>成本单价、备注可选填</Typography.Text>
      </>
    ),
  },
  {
    text: (
      <>
        <Typography.Text>
          成本单价未填写时，默认取仓库成本价；备注超过200字时，将自动截取
        </Typography.Text>
      </>
    ),
  },
  {
    text: `最多支持导入${maxBillDetailRows}条`,
  },
];

/**报溢单详情单 */
export const InventoryReportOverflowInfo = (props: InventoryCheckInfoProps) => {
  const {
    isDetail,
    type,
    id,
    form,
    detailInfo,
    detailLoading,
    dataSource,
    editableTableRef,
    billNoRepeatRef,
    saveFailedReasonModalRef,
    departmentOptions,
    rules,
    tableRowClassName,
    handleReceiptCancel,
    handleReceiptSave,
    handleReceiptAdd,
    handleBatchModify,
    handleDelete,
    onSelectedGoods,
    onRowDataChange,
    onValuesChange,
    handleSaveContinue,
    onCreateReceiptNo,
    onEditReceiptNo,
    checkBeforeClick,
    checkAfterSelected,
    getImportGoodsList,
  } = useInventoryReportOverflowInfo(props);
  const { billStatus } = detailInfo || {};

  const { styles } = useStyles();
  const { openTab } = useOpenTab();
  const { closeAndRefreshPrevTab } = useActions();
  const { formColumns, tableColumns } = useInventoryReportOverflowInfoForm(
    isDetail,
    departmentOptions,
    billNoRepeatRef,
    handleDelete,
  );

  const { getAllRowRevealWhileEditing } = useCostAuthContext();

  const summaryData = useMemo(() => {
    return [
      {
        key: 'stock',
      },
      {
        key: 'totalAmount',
        needDecimals: 2,
        costVisible: getAllRowRevealWhileEditing(dataSource ?? [], 'uid'),
      },
    ];
  }, [dataSource, getAllRowRevealWhileEditing]);

  return (
    <Flex className="flex h-full w-full" vertical>
      {(type === 'add' && !id) || !detailLoading ? (
        <>
          <Flex className="flex-1 overflow-auto">
            <Form
              id={!isDetail ? 'inventoryCheckInfoForm' : ''}
              name="inventoryCheckInfoForm"
              className="w-full"
              labelWidth={80}
              form={form}
              disabled={isDetail}
              initialValues={detailInfo}
              onValuesChange={onValuesChange}
            >
              <Partition title="基本信息" className="relative">
                <ConfigForm proportion={4} isShowAll list={formColumns} />
                <ReceiptWatermark
                  showWatermark={isDetail}
                  billStatus={billStatus}
                />
              </Partition>
              <Partition title="商品明细" className="mt-xs">
                <Row>
                  <Col span={24}>
                    <Form.Item
                      label=""
                      name="goodsList"
                      className={styles.form_item_style}
                      rules={rules}
                    >
                      {!isDetail ? (
                        <Flex className="mb-xs" vertical={false} gap={12}>
                          <AddGoodsSkuModal
                            title="商品选择"
                            tableId="1731401597"
                            selectionType="checkbox"
                            extraParams={{
                              enable: EnableGoodsEnum.启用,
                            }}
                            distributionTypes={[GoodsSkuDistributionType.商品]}
                            needSubGoodsList
                            trigger={(onClick) => {
                              return (
                                <LinkButton
                                  sceneType="add"
                                  onClick={() => checkBeforeClick(onClick)}
                                >
                                  添加商品
                                </LinkButton>
                              );
                            }}
                            onOk={onSelectedGoods}
                            onModalCanClose={(list) =>
                              checkAfterSelected(list?.length)
                            }
                            limitSelectedProducts={checkAddGoodsMaxNumRule}
                          />
                          <ImportGoodsModal
                            billType={BillTypeEnum.报溢单}
                            title="导入报溢单"
                            importDesc={importDesc}
                            selectedNum={dataSource?.length}
                            maxNum={maxBillDetailRows}
                            getImportGoodsList={getImportGoodsList}
                            beforeTrigger={checkBeforeClick}
                          />
                        </Flex>
                      ) : null}
                      <EditableTable
                        id="inventoryReportOverflowInfoEditableTable"
                        rowKey="uid"
                        ref={editableTableRef}
                        resizableHeader
                        columnsSetting
                        pagination={false}
                        columns={tableColumns}
                        summaryData={summaryData}
                        dataSource={dataSource}
                        scroll={{ y: 500 }}
                        virtual
                        rowClassName={tableRowClassName}
                        handleSave={debounce(onRowDataChange, 200)}
                        onBatchModify={handleBatchModify}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Partition>
            </Form>
          </Flex>
          {/* 单据footer */}
          <ReceiptFooter
            billType={BillTypeEnum.报溢单}
            pageType={type}
            detailInfo={detailInfo}
            handleCancel={handleReceiptCancel}
            handleSave={handleReceiptSave}
            handleAdd={handleReceiptAdd}
            customEditBtn={
              <Button
                authId="906"
                size="large"
                onClick={() => {
                  closeAndRefreshPrevTab();
                  openTab(routerMap.inventoryReportOverFlowEdit.route, {
                    search: { id },
                  });
                }}
              >
                编辑
              </Button>
            }
            addAuthId="904"
            editAuthId="906"
          />
          <SaveFailedReasonModal
            ref={saveFailedReasonModalRef}
            onSaveContinue={handleSaveContinue}
            onCreateReceiptNo={onCreateReceiptNo}
            onEditReceiptNo={onEditReceiptNo}
          />
        </>
      ) : (
        <Spin className="flex h-full w-full items-center justify-center" />
      )}
    </Flex>
  );
};

export default InventoryReportOverflowInfo;
