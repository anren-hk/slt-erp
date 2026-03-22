import {
  DeleteOutlined,
  FileImageOutlined,
  Flex,
  Form,
  imageValidatorRules,
  Input,
  MAX_AUTO_CORRECT_IMAGE_SIZE,
  msgError,
  SingleImageUpload,
} from '@slt/base-ui';
import { PlatformSelectPackages } from '../PlatformSelectPackages';
import type { TmallDarwinSkuFormValues } from './type';

interface Props {
  index: number;
}

export const SpecificationNoteInput = (props: Props) => {
  const { index } = props;

  const form = Form.useFormInstance<TmallDarwinSkuFormValues>();
  const productSpec = Form.useWatch('productSpec', form) ?? [];

  const handleDelete = () => {
    if (productSpec.length === 1) {
      msgError('在该类目下，必须要发布SKU，至少保留一个标品规格');
      return;
    }

    form.setFieldValue(
      'productSpec',
      productSpec.filter((_, i) => i !== index),
    );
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
      <Form.Item>
        <Input value={productSpec[index]?.name} disabled />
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
