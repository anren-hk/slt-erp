import {
  DeleteOutlined,
  FileImageOutlined,
  Flex,
  Form,
  getSpecialCounts,
  imageValidatorRules,
  MAX_AUTO_CORRECT_IMAGE_SIZE,
  Select,
  SingleImageUpload,
} from '@slt/base-ui';
import { getRandomValue } from './utils';
import { InputSelect } from '../InputSelect';
import { PlatformSelectPackages } from '../PlatformSelectPackages';

interface Props {
  name: Array<string | number>;
  index: number;
  options: Array<{ label: string; value: string }>;
  canInput?: boolean;
  showImage?: boolean;
  onDelete: (id: string) => void;
}

export const SpecificationSelect = (props: Props) => {
  const {
    showImage = false,
    canInput = false,
    name,
    index,
    options,
    onDelete,
  } = props;

  const form = Form.useFormInstance();

  const handleDelete = () => {
    const id = form.getFieldValue([...name, index, 'id']);

    onDelete(id);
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
        name={[index]}
        required={false}
        rules={[
          ({ getFieldValue }) => ({
            validator(_, value) {
              const len = getSpecialCounts(value?.label || '');

              if (!len) {
                return Promise.reject(new Error('请输入规格名称'));
              } else if (len > 100) {
                return Promise.reject(new Error('不能超过50个字（100个字符）'));
              }

              const saleProp = getFieldValue(name);
              const id = getFieldValue([...name, index, 'id']);

              const isExist = saleProp
                ?.filter((item: any) => item.id !== id)
                .some((item: any) => item.label === value?.label);

              if (isExist) {
                return Promise.reject(new Error('规格名称已存在'));
              }

              return Promise.resolve();
            },
          }),
        ]}
      >
        {canInput ? (
          <SelectInputWrapper options={options} />
        ) : (
          <SelectWrapper options={options} />
        )}
      </Form.Item>
      <Form.Item>
        <DeleteOutlined
          className="text-lg text-description"
          onClick={handleDelete}
        />
      </Form.Item>
    </Flex>
  );
};

interface SelectWrapperProps {
  options: Array<{ label: string; value: string }>;
  value?: any;
  onChange?: (value: any) => void;
}

const SelectInputWrapper = (props: SelectWrapperProps) => {
  const { options, value, onChange } = props;

  return (
    <InputSelect
      className="!w-[250px]"
      placeholder="请选择"
      isSpecial
      isExceed={false}
      maxLength={100}
      options={options}
      value={value}
      onChange={onChange}
      generateNewValue={(text) => ({
        value: getRandomValue(),
        label: text,
      })}
    />
  );
};

const SelectWrapper = (props: SelectWrapperProps) => {
  const { options, value: propsValue, onChange: propsOnChange } = props;

  const value = propsValue?.value
    ? { value: propsValue?.value, label: propsValue?.label }
    : undefined;

  const handleChange = (newValue: any) => {
    const data = {
      ...propsValue,
      value: newValue.value,
      label: newValue.label,
    };

    if (value?.value !== data.value) {
      propsOnChange?.(data);
    }
  };

  return (
    <Select
      className="!w-[250px]"
      options={options}
      placeholder="请选择"
      labelInValue
      showSearch
      optionFilterProp="label"
      value={value}
      onChange={handleChange}
    />
  );
};
