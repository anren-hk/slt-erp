import {
  Button,
  Condition,
  Empty,
  Flex,
  Form,
  Input,
  Modal,
  PlusCircleOutlined,
  Spin,
  Typography,
} from '@slt/base-ui';
import type { SelectExceptionModalProps } from './SelectExceptionModal.type';
import { useSelectExceptionModal } from './useSelectExceptionModal';
import { OperableOptionGroup } from '@slt/biz-ui';
import { forwardRef, useImperativeHandle, type Ref } from 'react';
import type { SaleOrderPageDTO } from '@slt/services';
export interface ExceptionModalRef {
  show: (record?: SaleOrderPageDTO[]) => void;
}

export const SelectExceptionModal = forwardRef(
  (props: SelectExceptionModalProps, ref: Ref<ExceptionModalRef>) => {
    const [form] = Form.useForm<{ exceptionMessage?: string }>();
    const {
      selectType,
      open,
      queryLoading,
      systemExceptions,
      customExceptions,
      searchValue,
      showAddInput,
      showExceptionDes,
      confirmLoading,
      modalTitle,
      selectedId,
      selectedNum,
      handleSelected,
      setShowAddInput,
      setSearchValue,
      handleSearch,
      handleReset,
      handleShowModal,
      handleCancel,
      handleAddCustomException,
      handleCancelAdd,
      handleOk,
      trigger,
      handleClearSelected,
      handleEditCustomException,
      handleDelCustomException,
    } = useSelectExceptionModal({ ...props, form });
    useImperativeHandle(ref, () => ({
      show: handleShowModal,
    }));
    return (
      <>
        {trigger(handleShowModal)}
        <Modal
          type="edit"
          title={modalTitle}
          size="l"
          open={open}
          destroyOnClose
          confirmLoading={confirmLoading}
          bodyProps={{ style: { overflow: 'hidden' } }}
          onCancel={handleCancel}
          footer={() => (
            <Flex justify="space-between">
              <Flex gap={24} align="center">
                <Typography.Link onClick={() => setShowAddInput(true)}>
                  <PlusCircleOutlined className="mr-xs" />
                  新增自定义异常
                </Typography.Link>
                <span>
                  已选：
                  <span className="text-info">{selectedNum}</span>
                </span>
                <Typography.Link onClick={handleClearSelected}>
                  清空
                </Typography.Link>
              </Flex>
              <Flex gap={12} justify="end">
                <Button onClick={handleCancel}>取消</Button>
                <Button
                  color="primary"
                  variant="solid"
                  loading={confirmLoading}
                  onClick={handleOk}
                >
                  确定
                </Button>
              </Flex>
            </Flex>
          )}
        >
          <Flex gap={8} className="mb-base rounded-sm">
            <Input
              placeholder="请输入"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onPressEnter={() => handleSearch()}
            />
            <Button type="primary" onClick={handleSearch}>
              搜索
            </Button>
            <Button onClick={handleReset}>重置</Button>
          </Flex>
          <Spin spinning={queryLoading}>
            <Form
              enableUnsavedWarning={false}
              form={form}
              style={{ maxHeight: 'calc(100vh - 400px)', overflowY: 'auto' }}
            >
              <div className="mb-xs text-lg text-text">系统异常</div>
              <Condition visible={!systemExceptions.length}>
                <Empty />
              </Condition>
              <OperableOptionGroup<typeof selectType>
                businessText="异常"
                type={selectType}
                value={selectedId}
                list={systemExceptions}
                fieldNames={{ label: 'exceptionName', value: 'id' }}
                onChange={handleSelected}
              />
              <Typography.Text className="mb-xs mt-lg text-lg text-text">
                自定义异常
              </Typography.Text>
              <Condition visible={!(customExceptions.length || showAddInput)}>
                <Empty />
              </Condition>
              <OperableOptionGroup<typeof selectType>
                type={selectType}
                value={selectedId}
                list={customExceptions}
                fieldNames={{ label: 'exceptionName', value: 'id' }}
                operateConfig={{
                  onEdit: handleEditCustomException,
                  onDelete: handleDelCustomException,
                }}
                addConfig={{
                  showAddInput,
                  onAdd: handleAddCustomException,
                  onCancelAdd: handleCancelAdd,
                }}
                onChange={handleSelected}
              />
              {showExceptionDes ? (
                <Form.Item
                  label="异常描述"
                  name="exceptionMessage"
                  className="mb-sm mt-lg"
                >
                  <Input
                    placeholder="请输入异常描述（非必填）"
                    maxLength={100}
                  />
                </Form.Item>
              ) : null}
            </Form>
          </Spin>
        </Modal>
      </>
    );
  },
);
