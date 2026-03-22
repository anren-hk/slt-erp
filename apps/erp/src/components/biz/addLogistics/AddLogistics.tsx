import {
  Button,
  ConfigForm,
  Flex,
  Form,
  Modal,
  Partition,
  Typography,
} from '@slt/base-ui';
import { Fragment } from 'react';
import { getFormConfig } from './formConfig';
import type { AddLogisticsProps } from './types';
import { useAddLogistics } from './useAddLogistics';

export const AddLogistics = (props: AddLogisticsProps) => {
  const { addTrigger } = props;

  const {
    authId,
    visible,
    form,
    id,
    logisticsResourceList,
    onSelectChange,
    showModal,
    handleOk,
    handleCancel,
  } = useAddLogistics(props);

  return (
    <Fragment>
      {id ? (
        <Typography.Link onClick={showModal} authId={authId}>
          编辑
        </Typography.Link>
      ) : (
        (addTrigger?.(showModal) ?? (
          <Button type="primary" onClick={showModal} authId={authId}>
            新增
          </Button>
        ))
      )}

      <Modal
        type="edit"
        size="m"
        title={`${id ? '编辑' : '新增'}物流公司`}
        open={visible}
        onOk={handleOk}
        onCancel={handleCancel}
      >
        <Form
          name="deliverInfo"
          labelWidth={90}
          form={form}
          enableUnsavedWarning={false}
        >
          <Flex vertical gap={12}>
            <Partition title="">
              <ConfigForm
                proportion={2}
                isShowAll
                list={getFormConfig({
                  id,
                  logisticsResourceList,
                  onSelectChange,
                })}
              />
            </Partition>
          </Flex>
        </Form>
      </Modal>
    </Fragment>
  );
};
