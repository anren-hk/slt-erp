import { SelectPackages, type RelatedResource } from '@/components/biz';
import { ListingLink } from '@/pages/goodsStoreInfoDetail/components/ListingLink';
import {
  formatMaterials,
  HTTP_REG,
  PLATFORM_REG,
} from '@/pages/goodsStoreInfoDetail/components/utils';
import {
  Flex,
  Form,
  imageValidatorRules,
  MAX_AUTO_CORRECT_IMAGE_SIZE,
  MediaUpload,
  SysTooltip,
  Typography,
  usePageContext,
  type UploadFile,
} from '@slt/base-ui';
import { UploadStatus } from '@slt/upload-core';
import type { DataImageNumberType } from '@slt/utils';
import {
  echoUploadImg,
  ResourceAssociateEnum,
  GoodsCombineType,
} from '@slt/utils';
import { createStyles } from 'antd-style';
import { RelationPackage } from './RelationPackage';
import type { GoodsSpuVOFormValues } from '../../goodsInfoDetail';

type Props = {
  type: 'add' | 'edit' | 'view';
  isViewMode?: boolean;
  goodsType?: GoodsCombineType;
};

export const ImgInfo = (props: Props) => {
  const { type, goodsType = GoodsCombineType.普通 } = props;

  const readonly = type === 'view';

  const { styles } = useStyles();

  const { id } = usePageContext();

  const form = Form.useFormInstance<GoodsSpuVOFormValues>();

  const goodsNo = Form.useWatch(['goodsNo'], form);
  const goodsName = Form.useWatch(['goodsName'], form);
  const resource = Form.useWatch(['resource'], form);

  const handleRelatedPackage = (data: RelatedResource[]) => {
    if (data[0]) {
      form.setFieldValue('resource', {
        id: data[0].resourceId,
        name: data[0].resourceName,
      });

      if (data[0].cover) {
        if (data[0].mainPicList.length) {
          form.setFieldValue(
            'mainPicUrlList',
            data[0].mainPicList.map((item) => echoUploadImg(item.url)),
          );
          if (data[0].detailPicList.length) {
            form.setFieldValue(
              'detailPicInfoList',
              data[0].detailPicList.map((item) => echoUploadImg(item.url)),
            );
          }
        }
      }
    }
  };

  const handleApplyListingLink = (
    data: { url: string; urlType: DataImageNumberType }[],
  ) => {
    const materials = formatMaterials(
      data.map((item) => ({
        url: item.url,
        materialType: item.urlType,
      })),
    );

    form?.setFieldsValue({
      mainPicUrlList: [...(materials?.mainImage || [])],
      detailPicInfoList: [...(materials?.detailImage || [])],
    });
  };

  return (
    <Flex vertical id={'imgInfo' + id} className={styles.container}>
      <Flex align="center" gap="small">
        <Typography.Title
          level={4}
          onClick={() => {
            const element = document.getElementById('imgInfo');
            if (element) {
              element.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }}
        >
          图片信息
        </Typography.Title>
      </Flex>
      <Flex className="w-full">
        <Form.Item
          name="resource"
          className="w-full"
          wrapperCol={{ span: 12 }}
          label={
            <Flex align="center" gap={4}>
              <Typography.Text>关联素材包</Typography.Text>
              <SysTooltip
                title="可以从素材库中关联素材包，当下游分销商选品后，可以下载对应的素材包"
                placement="top"
                className="cursor-help"
              />
            </Flex>
          }
        >
          <RelationPackage goodsType={goodsType} disabled={readonly} />
        </Form.Item>
      </Flex>
      <Form.Item
        name="babyLink"
        validateTrigger={['onChange', 'onBlur']}
        wrapperCol={{ span: 12 }}
        label={
          <Typography.Text style={{ textAlign: 'left' }}>
            宝贝链接抓图
          </Typography.Text>
        }
        rules={[
          {
            validator: (_, value) => {
              if (!value) {
                return Promise.resolve();
              }

              if (!HTTP_REG.test(value)) {
                return Promise.reject(new Error('链接不正确'));
              }

              if (!PLATFORM_REG.test(value)) {
                return Promise.reject(
                  new Error(
                    '抓图失败 失败原因：仅支持京东、淘宝、天猫链接抓图',
                  ),
                );
              }

              return Promise.resolve();
            },
          },
        ]}
        initialValue={form.getFieldValue('babyLink') as string}
        valuePropName="value"
      >
        <ListingLink
          onApply={handleApplyListingLink}
          formName="babyLink"
          disabled={readonly}
          onChange={(value) => {
            form.setFieldValue('babyLink', value);
          }}
        />
      </Form.Item>
      <Flex vertical>
        <Typography.Text className={styles.subTitle}>主图信息</Typography.Text>
        <Flex vertical>
          <Typography.Text type="secondary" className={styles.photoTitle}>
            图片支持上传png、jpeg、jpg格式；每张不超过3M，不超过20张；建议宽高比1:1；建议800*800；拖动可调整图片顺序
          </Typography.Text>
          <Form.Item
            name="mainPicUrlList"
            rules={[
              {
                validator: (_, value: UploadFile[]) => {
                  if (!value) {
                    return Promise.resolve();
                  }

                  const isAllSuccess = value.every((file) => {
                    return file.status === UploadStatus.Done;
                  });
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
              maxCount={20}
              maxSingleSize={MAX_AUTO_CORRECT_IMAGE_SIZE}
              customUploadType={{
                'image/png': ['.png'],
                'image/jpeg': ['.jpg', '.jpeg'],
              }}
              checkAfterUpload
              checkRules={{
                acceptSuffix: ['.png', '.jpg', '.jpeg'],
                maxSize: 3,
              }}
              extraElementRender={(props) => (
                <SelectPackages
                  {...props}
                  resourceType={ResourceAssociateEnum.商品}
                  createRelatedAuthId="2101"
                  basicInfo={{
                    id: '',
                    code: goodsNo ?? '',
                    name: goodsName ?? '',
                  }}
                  relatedPackage={resource}
                  onRelatedPackage={(data) => {
                    handleRelatedPackage(data);

                    return Promise.resolve(true);
                  }}
                />
              )}
              extraTagInfo={{
                title: '主图',
              }}
            />
          </Form.Item>
        </Flex>
      </Flex>
      <Flex vertical>
        <Typography.Text className={styles.subTitle}>
          详情图信息
        </Typography.Text>
        <Flex vertical>
          <Typography.Text type="secondary" className={styles.photoTitle}>
            图片支持上传png、jpeg、jpg格式；每张不超过10M，不超过50张；建议宽度1000选品市场展示最佳；拖动可调整图片顺序
          </Typography.Text>
          <Form.Item
            name="detailPicInfoList"
            rules={[
              {
                validator: (_, value: UploadFile[]) => {
                  if (!value) {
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
                maxSize: 10,
              }}
              extraElementRender={(props) => (
                <SelectPackages
                  {...props}
                  resourceType={ResourceAssociateEnum.商品}
                  createRelatedAuthId="2101"
                  basicInfo={{
                    id: '',
                    code: goodsNo ?? '',
                    name: goodsName ?? '',
                  }}
                  relatedPackage={resource}
                  onRelatedPackage={(data) => {
                    handleRelatedPackage(data);

                    return Promise.resolve(true);
                  }}
                />
              )}
            />
          </Form.Item>
        </Flex>
      </Flex>
    </Flex>
  );
};

const useStyles = createStyles(({ token }) => ({
  container: {
    padding: `${token.paddingXS}px ${token.paddingMD}px 0`,
    backgroundColor: token.colorWhite,
  },
  subTitle: {
    padding: `${token.paddingXXS}px ${token.paddingXS}px`,
  },
  photoTitle: {
    padding: `${token.paddingXXS}px 0`,
  },
}));
