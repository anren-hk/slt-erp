import {
  Button,
  Col,
  ConfigForm,
  Flex,
  Form,
  Modal,
  Partition,
  Switch,
  Typography,
} from '@slt/base-ui';
import { useAddPlatformType } from './useAddPlatformType';
import type { AddPlatformTypeProps } from '../types';
import { getAuthInfoConfigs, getBaseInfoConfigs } from './formConfig';

export const AddPlatformType = (props: AddPlatformTypeProps) => {
  const {
    authId,
    visible,
    form,
    authType,
    id,
    dockingTypeList,
    authTypeList,
    showModal,
    handleOk,
    handleCancel,
    onInputBlur,
    onUploadChange,
  } = useAddPlatformType(props);

  return (
    <>
      {id ? (
        <Typography.Link onClick={showModal} authId={authId}>
          编辑
        </Typography.Link>
      ) : (
        <Button type="primary" onClick={showModal} authId={authId}>
          新增
        </Button>
      )}
      <Modal
        type="edit"
        size="l"
        title={`${id ? '编辑' : '新增'}平台资料`}
        open={visible}
        onOk={handleOk}
        onCancel={handleCancel}
      >
        <Form name="platformTypeManagement" labelWidth={90} form={form}>
          <Flex vertical gap={12}>
            <Partition
              title="平台基本信息"
              extraNode={
                <Col span={4}>
                  <Form.Item
                    label="启用状态"
                    name="enable"
                    style={{ marginBottom: 0 }}
                    labelCol={{ span: 15 }}
                    wrapperCol={{ span: 4 }}
                    initialValue
                  >
                    <Switch />
                  </Form.Item>
                </Col>
              }
            >
              <ConfigForm
                proportion={2}
                isShowAll
                list={getBaseInfoConfigs({
                  dockingTypeList,
                  onInputBlur,
                  onUploadChange,
                })}
              />
            </Partition>
            <Partition title="授权相关信息">
              <ConfigForm
                proportion={2}
                isShowAll
                list={getAuthInfoConfigs({ authTypeList })}
              />
            </Partition>
          </Flex>
        </Form>
      </Modal>
    </>
  );
};
