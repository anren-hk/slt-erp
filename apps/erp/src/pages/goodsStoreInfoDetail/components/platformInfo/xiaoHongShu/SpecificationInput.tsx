import {
  DeleteOutlined,
  FileImageOutlined,
  Flex,
  Form,
  getSpecialCounts,
  imageValidatorRules,
  MAX_AUTO_CORRECT_IMAGE_SIZE,
  SingleImageUpload,
  SpecialCountsInput,
} from '@slt/base-ui';
import { PlatformSelectPackages } from '../PlatformSelectPackages';

interface Props {
  name: Array<string | number>;
  index: number;
  showImage?: boolean;
  onDelete: (id: string) => void;
}

export const SpecificationInput = (props: Props) => {
  const { name, index, onDelete } = props;

  const form = Form.useFormInstance();

  const handleDelete = () => {
    const id = form.getFieldValue([...name, index, 'id']);

    onDelete(id);
  };

  return (
    <Flex gap={4} align="center">
      <Form.Item name={[index, 'img']} rules={imageValidatorRules}>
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
            whRatio: ['1:1', '3:4'],
            ratioSpecificLimits: {
              '1:1': {
                minImageSize: { width: 800, height: 800 },
              },
              '3:4': {
                minImageSize: { width: 750, height: 1000 },
              },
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
              const len = getSpecialCounts(value || '');

              if (!len) {
                return Promise.reject(new Error('规格名称必填'));
              } else if (len > 60) {
                return Promise.reject(
                  new Error('规格值名称最多填写30个字（60个字符）'),
                );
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
        <SpecialCountsInput
          className="w-[250px]"
          placeholder="请输入"
          showCount
          maxLength={60}
          isExceed={false}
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
