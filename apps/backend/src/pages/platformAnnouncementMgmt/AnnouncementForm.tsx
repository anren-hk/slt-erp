import {
  Button,
  Checkbox,
  Col,
  Condition,
  DatePicker,
  Flex,
  Form,
  Input,
  Radio,
  Row,
  Space,
  Switch,
  WangEditor,
} from '@slt/base-ui';
import { useActions } from '@/store/system';
import dayjs from 'dayjs';
import { useRef } from 'react';
import { v4 } from 'uuid';
import { useStyles } from './AnnouncementForm.styles';
import {
  AnnouncementTypeEnum,
  calculateMethodOptions,
  pushPageOptions,
} from './constants';
import { useAnnouncementForm } from './hooks/useAnnouncementForm';

type Props = {
  isDetailPage?: boolean;
};

const AnnouncementForm = (props: Props) => {
  const { isDetailPage } = props;
  const isFirstRender = useRef(true);
  const editorID = `editor_AnnouncementForm_${v4()}`;

  const { form, handleSave, isScheduledPush, isPublish } =
    useAnnouncementForm();

  const { closeActiveTab } = useActions();

  const { styles } = useStyles();

  const verifyRichTextIsValidate = (value: string) => {
    // 编辑器无内容时获得的文本为'<p><br></p>'
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return Promise.resolve();
    }
    if (!value || value === '<p><br></p>') {
      return Promise.reject('请输入详细内容');
    }
    return Promise.resolve();
  };

  return (
    <Flex vertical justify="space-between" className={styles.formPage}>
      {/* <BaseInfoForm isDetailPage={isDetailPage} form={form} /> */}
      <Form
        id="staffAddBaseForm"
        enableUnsavedWarning={!isDetailPage}
        form={form}
        labelCol={{ span: 2 }}
        // wrapperCol={{ span: 16 }}
        initialValues={{
          type: AnnouncementTypeEnum.版本更新,
        }}
        // disabled={isDetailPage}
        // onFieldsChange={handleFieldsChange}
        className={styles.groupContainer}
      >
        <Row>
          <Col span={20}>
            <Form.Item
              label="公告标题："
              name="title"
              rules={[
                { required: true, message: '请输入公告标题' },
                {
                  type: 'string',
                  max: 50,
                  message: '字数限制50字内，不允许重复',
                },
                // {
                //   validator: (_rule: any, value: any) => {
                //     console.log('value22', value);
                //   },
                // },
              ]}
            >
              <Input placeholder="请输入公告标题" />
            </Form.Item>
          </Col>
          <Col span={20}>
            <Form.Item
              label="公告类型："
              name="type"
              rules={[{ required: true, message: '请选择公告类型' }]}
            >
              <Radio.Group
                // defaultValue={AnnouncementTypeEnum.versionUpdate}
                options={calculateMethodOptions}
              />
            </Form.Item>
          </Col>
          <Col span={20}>
            <Form.Item
              name="content"
              label="详细内容："
              rules={[
                {
                  required: true,
                  message: '请输入详细内容',
                },
                {
                  validator: (_rule: any, value: any) => {
                    return verifyRichTextIsValidate(value);
                  },
                },
              ]}
            >
              <WangEditor height={300} autoFocus={false} editorId={editorID} />
            </Form.Item>
          </Col>
          <Col span={20}>
            <Form.Item
              label="推送页面："
              name="pushPages"
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Checkbox.Group disabled={isPublish} options={pushPageOptions} />
            </Form.Item>
          </Col>
          <Col span={20}>
            <Form.Item label="自动弹窗：">
              <Space>
                <Form.Item name="autoPopup" noStyle>
                  <Switch />
                </Form.Item>
                <div>开启后，用户进入对应页面将自动弹出公告详情弹窗</div>
              </Space>
            </Form.Item>
          </Col>
          <Col span={20}>
            <Form.Item label="定时推送：">
              <Space>
                <Form.Item
                  name="scheduledPush"
                  noStyle
                  className="inline-block"
                >
                  <Switch disabled={isPublish} />
                </Form.Item>
                {isScheduledPush ? (
                  <Form.Item
                    name="scheduledTime"
                    label=" "
                    rules={[{ required: true, message: '请选择定时推送时间' }]}
                    noStyle
                    className="inline-block"
                  >
                    <DatePicker
                      disabled={isPublish}
                      placeholder="请选择定时推送时间"
                      format="YYYY-MM-DD HH:mm:ss"
                      showTime={{ defaultValue: dayjs('00:00:00', 'HH:mm:ss') }}
                    />
                  </Form.Item>
                ) : (
                  <></>
                )}
              </Space>
            </Form.Item>
          </Col>
        </Row>
      </Form>
      <Condition visible={!isDetailPage}>
        <Flex justify="flex-end" className={styles.actions}>
          <Space>
            <Button size="large" onClick={closeActiveTab}>
              取消
            </Button>
            <Button
              size="large"
              type="primary"
              htmlType="submit"
              onClick={handleSave}
            >
              保存
            </Button>
          </Space>
        </Flex>
      </Condition>
    </Flex>
  );
};

export default AnnouncementForm;
