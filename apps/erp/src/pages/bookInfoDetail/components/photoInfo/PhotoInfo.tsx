import type { FormInstance, UploadFile } from '@slt/base-ui';
import {
  Col,
  Flex,
  Form,
  imageValidatorRules,
  MAX_AUTO_CORRECT_IMAGE_SIZE,
  MediaUpload,
  Row,
  Typography,
  UploadTypeEnum,
} from '@slt/base-ui';
import { UploadStatus } from '@slt/upload-core';
import { createStyles } from 'antd-style';
import { gutter } from '../../constants/gutter';
import { SelectPackages } from '@/components/biz';

type Props = {
  form: FormInstance;
  type: 'add' | 'edit' | 'view';
};

export const PhotoInfo = (props: Props) => {
  const { form, type } = props;

  const readonly = type === 'view';

  const { styles } = useStyles();

  return (
    <Flex vertical id="photoInfo" className={styles.container}>
      <Flex align="center" gap="small">
        <Typography.Title level={4}>图片信息</Typography.Title>
      </Flex>
      <Row gutter={gutter}>
        <Col span={24}>
          <Flex vertical>
            <Typography.Text type="secondary" className={styles.photoTitle}>
              主图：图片支持上传png、jpeg、jpg格式；每张不超过2M，不超过1张；建议宽高比1:1；建议800*800；拖动可调整图片顺序
            </Typography.Text>
            <Form.Item
              name="mainImage"
              rules={[
                {
                  validator: (_, value: UploadFile[]) => {
                    if (!value?.length) {
                      return Promise.resolve();
                    }

                    const isAllSuccess = value.every(
                      (file) => file.status === UploadStatus.Done,
                    );
                    if (!isAllSuccess) {
                      return Promise.reject(new Error('存在图片没有上传成功'));
                    }
                    return Promise.resolve();
                  },
                },
                ...(imageValidatorRules ?? []),
              ]}
              validateTrigger={['onChange']}
            >
              <MediaUpload
                readonly={readonly}
                maxCount={1}
                maxSingleSize={MAX_AUTO_CORRECT_IMAGE_SIZE}
                customUploadType={{
                  'image/png': ['.png'],
                  'image/jpeg': ['.jpg', '.jpeg'],
                }}
                checkAfterUpload
                checkRules={{
                  acceptSuffix: ['.png', '.jpg', '.jpeg'],
                  maxSize: 2,
                }}
                extraTagInfo={{
                  title: '主图',
                }}
                extraElementRender={(props) => (
                  <SelectPackages {...props} type="all" checkboxMode="single" />
                )}
              />
            </Form.Item>
          </Flex>
          <Flex vertical>
            <Typography.Text type="secondary" className={styles.photoTitle}>
              主图视频：视频支持上传mp4格式；每段不超过100M，不超过3个；拖动可调整视频顺序
            </Typography.Text>
            <Form.Item
              name="mainVideo"
              rules={[
                {
                  validator: (_, value: UploadFile[]) => {
                    if (!value?.length) {
                      return Promise.resolve();
                    }

                    const isAllSuccess = value.every(
                      (file) => file.status === UploadStatus.Done,
                    );
                    if (!isAllSuccess) {
                      return Promise.reject(new Error('存在视频没有上传成功'));
                    }
                    return Promise.resolve();
                  },
                },
                ...(imageValidatorRules ?? []),
              ]}
              validateTrigger={['onChange']}
            >
              <MediaUpload
                readonly={readonly}
                maxUploadVideoCount={3}
                maxUploadVideoSize={100}
                maxSingleSize={100}
                uploadType={[UploadTypeEnum.Video]}
                uploadPlaceholder="上传视频"
                extraElementRender={(props) => (
                  <SelectPackages {...props} type="all" />
                )}
              />
            </Form.Item>
          </Flex>
          <Flex vertical>
            <Typography.Text type="secondary" className={styles.photoTitle}>
              附图：图片支持上传png、jpeg、jpg格式；每张不超过2M，不超过10张；拖动可调整图片顺序
            </Typography.Text>
            <Form.Item
              name="subImage"
              rules={[
                {
                  validator: (_, value: UploadFile[]) => {
                    if (!value?.length) {
                      return Promise.resolve();
                    }

                    const isAllSuccess = value.every(
                      (file) => file.status === UploadStatus.Done,
                    );
                    if (!isAllSuccess) {
                      return Promise.reject(new Error('存在图片没有上传成功'));
                    }
                    return Promise.resolve();
                  },
                },
                ...(imageValidatorRules ?? []),
              ]}
              validateTrigger={['onChange']}
            >
              <MediaUpload
                readonly={readonly}
                maxCount={10}
                maxSingleSize={MAX_AUTO_CORRECT_IMAGE_SIZE}
                customUploadType={{
                  'image/png': ['.png'],
                  'image/jpeg': ['.jpg', '.jpeg'],
                }}
                checkAfterUpload
                checkRules={{
                  acceptSuffix: ['.png', '.jpg', '.jpeg'],
                  maxSize: 2,
                }}
                extraElementRender={(props) => (
                  <SelectPackages {...props} type="all" />
                )}
              />
            </Form.Item>
          </Flex>
          <Flex vertical>
            <Typography.Text type="secondary" className={styles.photoTitle}>
              透明图：图片支持上传png、jpeg、jpg格式；每张不超过2M，不超过10张；拖动可调整图片顺序
            </Typography.Text>
            <Form.Item
              name="materialImage"
              rules={[
                {
                  validator: (_, value: UploadFile[]) => {
                    if (!value?.length) {
                      return Promise.resolve();
                    }

                    const isAllSuccess = value.every(
                      (file) => file.status === UploadStatus.Done,
                    );
                    if (!isAllSuccess) {
                      return Promise.reject(new Error('存在图片没有上传成功'));
                    }
                    return Promise.resolve();
                  },
                },
                ...(imageValidatorRules ?? []),
              ]}
              validateTrigger={['onChange']}
            >
              <MediaUpload
                readonly={readonly}
                maxCount={10}
                maxSingleSize={MAX_AUTO_CORRECT_IMAGE_SIZE}
                customUploadType={{
                  'image/png': ['.png'],
                  'image/jpeg': ['.jpg', '.jpeg'],
                }}
                checkAfterUpload
                checkRules={{
                  acceptSuffix: ['.png', '.jpg', '.jpeg'],
                  maxSize: 2,
                }}
                extraElementRender={(props) => (
                  <SelectPackages {...props} type="all" />
                )}
              />
            </Form.Item>
          </Flex>
          <Flex vertical>
            <Typography.Text type="secondary" className={styles.photoTitle}>
              版权图：图片支持上传png、jpeg、jpg格式；每张不超过2M，不超过1张；拖动可调整图片顺序
            </Typography.Text>
            <Form.Item
              name="copyrightImage"
              rules={[
                {
                  validator: (_, value: UploadFile[]) => {
                    if (!value?.length) {
                      return Promise.resolve();
                    }

                    const isAllSuccess = value.every(
                      (file) => file.status === UploadStatus.Done,
                    );
                    if (!isAllSuccess) {
                      return Promise.reject(new Error('存在图片没有上传成功'));
                    }
                    return Promise.resolve();
                  },
                },
                ...(imageValidatorRules ?? []),
              ]}
              validateTrigger={['onChange']}
            >
              <MediaUpload
                readonly={readonly}
                maxCount={1}
                maxSingleSize={MAX_AUTO_CORRECT_IMAGE_SIZE}
                customUploadType={{
                  'image/png': ['.png'],
                  'image/jpeg': ['.jpg', '.jpeg'],
                }}
                checkAfterUpload
                checkRules={{
                  acceptSuffix: ['.png', '.jpg', '.jpeg'],
                  maxSize: 2,
                }}
                extraElementRender={(props) => (
                  <SelectPackages {...props} type="all" checkboxMode="single" />
                )}
              />
            </Form.Item>
          </Flex>
          <Flex vertical>
            <Typography.Text type="secondary" className={styles.photoTitle}>
              详情图：图片支持上传png、jpeg、jpg格式；每张不超过2M，不超过50张；建议宽度1000选品市场展示最佳；拖动可调整图片顺序
            </Typography.Text>
            <Form.Item
              name="detailImage"
              rules={[
                {
                  validator: (_, value: UploadFile[]) => {
                    if (!value?.length) {
                      return Promise.resolve();
                    }

                    const isAllSuccess = value.every(
                      (file) => file.status === UploadStatus.Done,
                    );
                    if (!isAllSuccess) {
                      return Promise.reject(new Error('存在图片没有上传成功'));
                    }
                    return Promise.resolve();
                  },
                },
                ...(imageValidatorRules ?? []),
              ]}
              validateTrigger={['onChange']}
            >
              <MediaUpload
                readonly={readonly}
                maxCount={50}
                maxSingleSize={MAX_AUTO_CORRECT_IMAGE_SIZE}
                customUploadType={{
                  'image/png': ['.png'],
                  'image/jpeg': ['.jpg', '.jpeg'],
                }}
                checkAfterUpload
                checkRules={{
                  acceptSuffix: ['.png', '.jpg', '.jpeg'],
                  maxSize: 2,
                }}
                extraElementRender={(props) => (
                  <SelectPackages {...props} type="all" />
                )}
              />
            </Form.Item>
          </Flex>
        </Col>
      </Row>
    </Flex>
  );
};

const useStyles = createStyles(({ token, css }) => ({
  container: css`
    padding: ${token.paddingXS}px ${token.paddingMD}px ${token.paddingMD}px;
    background-color: ${token.colorWhite};
    .ant-form-item {
      margin-bottom: 0px;
    }
  `,
  title: {
    fontSize: token.fontSizeHeading4,
    fontWeight: 500,
  },
  photoTitle: {
    padding: `${token.paddingXXS}px 0`,
  },
  inputNumber: {
    width: '100%',
  },
  dataPicker: {
    width: '100%',
  },
}));
