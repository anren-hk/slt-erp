import { EditableTable, Flex, Modal, Typography } from '@slt/base-ui';
import { createStyles } from 'antd-style';
import { getColumns } from './columns';
import { useSplitOrder } from './useSplitOrder';
import { SplitOrderList } from './components/splitOrderList/SplitOrderList';
import { ConfirmSplitModal } from './components/confirmSplitModal/ConfirmSplitModal';

/**批量拆分订单 */
export const SplitOrder = () => {
  const {
    isLoading,
    isSaveLoading,
    visible,
    confirmVisible,
    dataSource,
    selectedRowKeys,
    splitOrderList,
    previewSplitList,
    showSplitBySupplierBtn,
    showModal,
    handleCancel,
    handleOk,
    handleSplitByCustom,
    handleCheckBeforeSplit,
    handleRestoreSplit,
    onRowSelectionChange,
    onRowDataChange,
    handleConfirmCancel,
    handleConfirmOk,
  } = useSplitOrder();

  const { styles } = useStyles();
  const columns = getColumns();

  return (
    <>
      <Typography.Link onClick={showModal} authId="773">
        拆分订单
      </Typography.Link>
      <Modal
        type="edit"
        size="xl"
        title="拆分订单"
        open={visible}
        destroyOnClose
        onCancel={handleCancel}
        onOk={handleOk}
        confirmLoading={isSaveLoading}
        okText="确定拆分"
        wrapClassName={styles.split_order_modal}
      >
        <Flex gap={24}>
          <Flex className="w-[680px]" vertical>
            <Flex
              justify="space-between"
              align="center"
              className="mb-base h-[24px]"
            >
              <div className="text-lg font-[600]">原单商品</div>
              <Flex>
                <Flex>
                  <Typography.Text>
                    快速拆分：
                    <Typography.Link
                      onClick={() => handleCheckBeforeSplit('single')}
                    >
                      按一单一品拆分
                    </Typography.Link>
                    {showSplitBySupplierBtn ? (
                      <Typography.Link
                        onClick={() => handleCheckBeforeSplit('supplier')}
                        className="ml-xs"
                      >
                        按供应商拆分
                      </Typography.Link>
                    ) : null}
                  </Typography.Text>
                </Flex>
                <Flex className="ml-lg">
                  <Typography.Text>
                    自定义拆分：
                    <Typography.Link onClick={handleSplitByCustom}>
                      拆分成新订单
                    </Typography.Link>
                  </Typography.Text>
                </Flex>
              </Flex>
            </Flex>
            <EditableTable
              columnsSetting={false}
              resizableHeader
              rowKey="id"
              id={`split_order_${'1755770294'}`}
              loading={isLoading}
              columns={columns}
              dataSource={dataSource}
              pagination={false}
              rowSelection={{
                type: 'checkbox',
                selectedRowKeys,
                onChange: onRowSelectionChange,
                getCheckboxProps: (record) => {
                  return {
                    disabled: Number(record.splitMaxNum) === 0,
                  };
                },
              }}
              scroll={{ y: 300 }}
              virtual={false}
              handleSave={onRowDataChange}
            />
          </Flex>
          <Flex className="flex-1" vertical>
            <Flex
              justify="space-between"
              align="center"
              className="mb-base h-[24px] w-full"
            >
              <div className="text-lg font-[600]">拆分预览</div>
              <Typography.Link onClick={handleRestoreSplit}>
                全部还原
              </Typography.Link>
            </Flex>
            <Flex className="max-h-[330px] overflow-auto" vertical gap={16}>
              <SplitOrderList dataSource={splitOrderList} />
            </Flex>
          </Flex>
        </Flex>
      </Modal>
      <ConfirmSplitModal
        visible={confirmVisible}
        confirmLoading={isSaveLoading}
        previewSplitList={previewSplitList}
        onCancel={handleConfirmCancel}
        onOk={handleConfirmOk}
      />
    </>
  );
};

const useStyles = createStyles(({ token, css, prefixCls }) => {
  return {
    split_order_modal: css`
      .${prefixCls}-modal-body {
        padding-top: ${token.paddingSM}px;
      }
    `,
  };
});
