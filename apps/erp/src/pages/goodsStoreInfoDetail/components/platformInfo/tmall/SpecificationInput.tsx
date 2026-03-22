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
import { getRandomValue } from './utils';

interface Props {
  name: Array<string | number>;
  index: number;
  showImage?: boolean;
  onDelete: (id: string) => void;
}

export const SpecificationInput = (props: Props) => {
  const { showImage = false, name, index, onDelete } = props;

  const form = Form.useFormInstance();

  const handleDelete = () => {
    const id = form.getFieldValue([...name, index, 'id']) as string;
    onDelete(id);
  };

  const handleBlur = (text: string) => {
    const value = form.getFieldValue([...name, index, 'value']) as string;

    if (!value && text.trim()) {
      form.setFieldValue([...name, index, 'value'], getRandomValue());
    }
  };

  return (
    <Flex gap={4} align="center">
      {showImage ? (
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
              maxImageSize: {
                width: 10000,
                height: 10000,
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
      ) : null}
      <Form.Item
        name={[index, 'label']}
        required={false}
        rules={[
          ({ getFieldValue }) => ({
            validator(_, value) {
              const len = getSpecialCounts(value || '');

              if (!len) {
                return Promise.reject(new Error('请输入规格名称'));
              } else if (len > 100) {
                return Promise.reject(new Error('不能超过50个字（100个字符）'));
              }

              const saleProp = getFieldValue(name);
              const id = getFieldValue([...name, index, 'id']);

              const isExist = saleProp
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
          maxLength={100}
          isExceed={false}
          onBlur={(e) => handleBlur(e.target.value)}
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
