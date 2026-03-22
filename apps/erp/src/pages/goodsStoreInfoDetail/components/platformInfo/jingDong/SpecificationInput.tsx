import {
  DeleteOutlined,
  FileImageOutlined,
  Flex,
  Form,
  FROM_ITEM_ERROR_PLACEHOLDER,
  getSpecialCounts,
  Input,
  MAX_AUTO_CORRECT_IMAGE_SIZE,
  msgInfo,
  SmallImageUpload,
  Typography,
  type ImageCheckedInfo,
  type UploadFile,
} from '@slt/base-ui';
import { PlatformSelectPackages } from '../PlatformSelectPackages';
import { useCallback } from 'react';
import type { FormType } from './type';

interface Props {
  name: ['specList', string];
  index: number;
  showImage?: boolean;
  onDelete: (id: string) => void;
}

export const SpecificationInput = (props: Props) => {
  const { name, index, showImage, onDelete } = props;

  const form = Form.useFormInstance<FormType>();

  const handleDelete = () => {
    const id = form.getFieldValue([...name, index, 'id']) as string;

    onDelete(id);
  };

  const setSpuImage = useCallback(() => {
    const spuImgs = form.getFieldValue('imageList') as UploadFile[] | undefined;

    if (!spuImgs?.length) {
      msgInfo('暂未上传SPU主图，无法复用');
      return;
    }

    form.setFieldValue([...name, index, 'img'], spuImgs.slice(0, 10));
  }, [form, index, name]);

  return (
    <Flex vertical>
      <Flex>
        <Form.Item
          name={[index, 'label']}
          required={false}
          rules={[
            ({ getFieldValue }) => ({
              validator(_, value?: string) {
                const len = value?.length || 0;

                if (!len) {
                  return Promise.reject(new Error('规格名称必填'));
                } else if (len > 40) {
                  return Promise.reject(new Error('规格值名称最多填写40个字'));
                }

                const specList = getFieldValue(name) as {
                  id: string;
                  label?: string;
                  img?: UploadFile[];
                }[];

                const id = getFieldValue([...name, index, 'id']) as string;

                const isExist = specList
                  ?.filter((item) => item.id !== id)
                  .some((item) => item.label === value);

                if (isExist) {
                  return Promise.reject(new Error('规格名称已存在'));
                }

                return Promise.resolve();
              },
            }),
          ]}
          className="mb-[4px]"
        >
          <Input
            className="w-[250px]"
            placeholder="请输入"
            showCount
            count={{
              max: 25,
            }}
          />
        </Form.Item>
        <Form.Item className="bg-red-500 mb-[0px] ml-[4px]">
          <DeleteOutlined
            className="cursor-pointer text-lg text-description"
            onClick={handleDelete}
          />
        </Form.Item>
      </Flex>
      {showImage ? (
        <Flex vertical gap={8}>
          <Flex justify="space-between">
            <Typography.Text>
              <Typography.Text
                type="danger"
                className="relative top-[2px] mr-xxs"
              >
                *
              </Typography.Text>
              SKU主图
            </Typography.Text>
            <Typography.Link onClick={setSpuImage}>
              复用SPU主图到SKU
            </Typography.Link>
          </Flex>
          <Form.Item
            name={[index, 'img']}
            rules={[
              {
                validator: (
                  _: any,
                  list: (UploadFile & ImageCheckedInfo)[],
                ) => {
                  if (!list?.length) {
                    return Promise.reject(new Error('请上传规格图'));
                  }

                  if (
                    list?.some((item) => item?.checkedInfo?.result === false)
                  ) {
                    return Promise.reject(
                      new Error(FROM_ITEM_ERROR_PLACEHOLDER),
                    );
                  }
                  return Promise.resolve();
                },
              },
            ]}
            className="w-[250px]"
          >
            <SmallImageUpload
              canCrop
              imageSize={46}
              imagePlaceholder={
                <Flex
                  align="center"
                  justify="center"
                  className="h-full w-full rounded-sm border border-dashed text-[#d9d9d9]"
                >
                  <FileImageOutlined className="text-lg" />
                </Flex>
              }
              customUploadType={{
                'image/png': ['.png'],
                'image/jpeg': ['.jpg', '.jpeg'],
              }}
              checkAfterUpload
              maxSingleSize={MAX_AUTO_CORRECT_IMAGE_SIZE}
              maxCount={10}
              checkRules={{
                maxSize: 3,
                acceptSuffix: ['.png', '.jpg', '.jpeg'],
                whRatio: ['1:1'],
                minImageSize: { width: 480, height: 480 },
              }}
              extraElementRender={(props) => (
                <PlatformSelectPackages
                  {...props}
                  checkboxMode="single"
                  accept={['.png', '.jpg', '.jpeg']}
                />
              )}
            />
          </Form.Item>
        </Flex>
      ) : null}
    </Flex>
  );
};
