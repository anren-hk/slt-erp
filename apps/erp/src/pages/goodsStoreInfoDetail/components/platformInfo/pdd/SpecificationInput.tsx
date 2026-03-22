import {
  DeleteOutlined,
  FileImageOutlined,
  Flex,
  Form,
  FROM_ITEM_ERROR_PLACEHOLDER,
  getSpecialCounts,
  Input,
  MAX_AUTO_CORRECT_IMAGE_SIZE,
  SingleImageUpload,
  Typography,
} from '@slt/base-ui';
import { PlatformSelectPackages } from '../PlatformSelectPackages';

interface Props {
  name: Array<string | number>;
  index: number;
  onDelete: (id: string) => void;
}

/**
 * pdd 必须上传规格图
 */
export const SpecificationInput = (props: Props) => {
  const { name, index, onDelete } = props;

  const form = Form.useFormInstance();

  const handleDelete = () => {
    const id = form.getFieldValue([...name, index, 'id']);

    onDelete(id);
  };

  return (
    <Flex gap={4} align="center">
      <Form.Item
        name={[index, 'img']}
        rules={[
          {
            validator: (_: any, list: any[]) => {
              if (!list?.length) {
                return Promise.reject(
                  <Typography.Text
                    ellipsis={{ tooltip: true }}
                    className="absolute"
                    style={{ color: 'inherit' }}
                  >
                    请上传规格图
                  </Typography.Text>,
                );
              }

              if (list?.some((item) => item?.checkedInfo?.result === false)) {
                return Promise.reject(new Error(FROM_ITEM_ERROR_PLACEHOLDER));
              }
              return Promise.resolve();
            },
          },
        ]}
      >
        <SingleImageUpload
          imageSize={32}
          noClick
          canCrop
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
          checkRules={{
            maxSize: 3,
            acceptSuffix: ['.png', '.jpg', '.jpeg'],
            whRatio: ['1:1'],
            minImageSize: {
              width: 480,
              height: 480,
            },
          }}
          extraElementRender={(props) => (
            <PlatformSelectPackages
              {...props}
              accept={['.png', '.jpg', '.jpeg']}
              checkboxMode="single"
            />
          )}
        />
      </Form.Item>
      <Form.Item
        name={[index, 'label']}
        required={false}
        rules={[
          ({ getFieldValue }) => ({
            validator(_, value) {
              const len = value?.length || 0;

              if (!len) {
                return Promise.reject(new Error('规格名称必填'));
              } else if (len > 22) {
                return Promise.reject(new Error('规格值名称最多输入22个字'));
              }

              const specList = getFieldValue(name);
              const id = getFieldValue([...name, index, 'id']);

              const isExist = specList
                ?.filter((item: any) => item.id !== id)
                .some((item: any) => item.label === value);

              if (isExist) {
                return Promise.reject(new Error('规格名称已存在'));
              }

              return Promise.resolve();
            },
          }),
        ]}
      >
        <Input
          className="w-[250px]"
          placeholder="请输入"
          showCount
          count={{
            max: 22,
          }}
        />
      </Form.Item>
      <Form.Item>
        <DeleteOutlined
          className="cursor-pointer text-lg text-description"
          onClick={handleDelete}
        />
      </Form.Item>
    </Flex>
  );
};
