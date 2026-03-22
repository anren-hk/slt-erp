import {
  AddGoodsSkuModal,
  GoodsSkuDistributionType,
  ImportGoodsModal,
  ReceiptFooter,
  ReceiptWatermark,
  SaveFailedReasonModal,
} from '@/components/biz';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { useActions } from '@/store/system';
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
import { BillTypeEnum, EnableGoodsEnum } from '@slt/utils';
import { debounce } from 'lodash-es';
import type { InventoryCheckInfoProps } from '../type';
import { useInventoryReportLossInfo } from './hooks/useInventoryReportLossInfo';
import { useInventoryReportLossInfoForm } from './hooks/useInventoryReportLossInfoForm';
import { useStyles } from './inWarehouseAddEdit.styles';
import { checkAddGoodsMaxNumRule } from '@/hooks/bizHooks';
import { maxBillDetailRows } from '@/constants/bill';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';
import { useMemo } from 'react';

const importDesc = [
  {
    text: (
      <>
        <Typography.Text className="text-primary">
          规格编码、数量必填；
        </Typography.Text>
        <Typography.Text>备注可选填，超过200字时，将自动截取</Typography.Text>
      </>
    ),
  },
  {
    text: `最多支持导入${maxBillDetailRows}条`,
  },
];

/**报损单详情 */
export const InventoryReportLossInfo = (props: InventoryCheckInfoProps) => {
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
  } = useInventoryReportLossInfo(props);
  const { billStatus } = detailInfo || {};

  const { styles } = useStyles();
  const { openTab } = useOpenTab();
  const { closeAndRefreshPrevTab } = useActions();

  const { formColumns, tableColumns } = useInventoryReportLossInfoForm(
    isDetail,
    departmentOptions,
    billNoRepeatRef,
    handleDelete,
  );

  const { costVisible } = useCostAuthContext();

  const summaryData = useMemo(() => {
    return [
      {
        key: 'stock',
      },
      {
        key: 'totalAmount',
        needDecimals: 2,
        costVisible,
      },
    ];
  }, [costVisible]);

  return (
    <Flex className="flex h-full w-full" vertical>
      {(type === 'add' && !id) || !detailLoading ? (
        <>
          <Flex className="flex-1 overflow-auto">
            <Form
              id={!isDetail ? 'InventoryReportLossInfo' : ''}
              name="InventoryReportLossInfo"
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
                            distributionTypes={[GoodsSkuDistributionType.商品]}
                            extraParams={{
                              enable: EnableGoodsEnum.启用,
                            }}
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
                            billType={BillTypeEnum.报损单}
                            title="导入报损单"
                            importDesc={importDesc}
                            selectedNum={dataSource?.length}
                            maxNum={maxBillDetailRows}
                            getImportGoodsList={getImportGoodsList}
                            beforeTrigger={checkBeforeClick}
                          />
                        </Flex>
                      ) : null}

                      <EditableTable
                        id="inventoryReportLossInfoEditableTable"
                        rowKey="uid"
                        ref={editableTableRef}
                        resizableHeader
                        columnsSetting
                        pagination={false}
                        columns={tableColumns}
                        dataSource={dataSource}
                        summaryData={summaryData}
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
            billType={BillTypeEnum.报损单}
            pageType={type}
            detailInfo={detailInfo}
            handleCancel={handleReceiptCancel}
            handleSave={handleReceiptSave}
            handleAdd={handleReceiptAdd}
            customEditBtn={
              <Button
                size="large"
                authId="902"
                onClick={() => {
                  closeAndRefreshPrevTab();
                  openTab(routerMap.inventoryReportLossEdit.route, {
                    search: { id },
                  });
                }}
              >
                编辑
              </Button>
            }
            addAuthId="900"
            editAuthId="902"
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

export default InventoryReportLossInfo;
