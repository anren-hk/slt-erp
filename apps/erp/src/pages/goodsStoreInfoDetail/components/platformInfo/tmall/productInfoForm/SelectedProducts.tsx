import {
  CloseCircleFilled,
  Flex,
  Form,
  GoodsImage,
  Tooltip,
  Typography,
  type NewFormInstance,
} from '@slt/base-ui';
import type { TMProductByNameDTO } from '@slt/services';
import { SelectedProductsModal } from './SelectedProductsModal';
import type { TmallProductFormValues } from '../type';

const SHOW_MAX_COUNT = 10;

export const SelectedProducts = ({
  form,
}: {
  form: NewFormInstance<TmallProductFormValues>;
}) => {
  const selectedRows =
    Form.useWatch('selectedProducts', {
      form,
      preserve: true,
    }) ?? [];

  const handleDelete = (selected: TMProductByNameDTO) => {
    form.setFieldsValue({
      selectedProducts: selectedRows.filter(
        (item) =>
          item.dataSchemaValueMap.spuId !== selected.dataSchemaValueMap.spuId,
      ),
    });
  };

  const handleDeleteAll = () => {
    form.setFieldsValue({
      selectedProducts: [],
    });
  };

  if (!selectedRows.length) {
    // 占位用，flex 有内容时才生效
    return <div />;
  }

  return (
    <Flex gap={8} align="center">
      <Typography.Text>已选({selectedRows.length}):</Typography.Text>
      <Flex gap={12}>
        {selectedRows.slice(0, SHOW_MAX_COUNT).map((item) => (
          <Flex key={item.dataSchemaValueMap.spuId} className="relative">
            <Tooltip title={item.dataSchemaValueMap.title}>
              <GoodsImage
                src={item.dataSchemaValueMap.image}
                width={40}
                height={40}
                preview={false}
                className="rounded-sm border border-solid border-border object-cover"
              />
            </Tooltip>
            <Flex
              className="absolute right-[-6px] top-[-6px] cursor-pointer"
              onClick={() => handleDelete(item)}
            >
              <CloseCircleFilled className="text-base text-red-6" />
            </Flex>
          </Flex>
        ))}
      </Flex>
      <Flex gap={4} align="center">
        {selectedRows.length > SHOW_MAX_COUNT ? (
          <SelectedProductsModal
            data={selectedRows}
            onOk={(data) => {
              form.setFieldsValue({
                selectedProducts: data,
              });
            }}
          />
        ) : null}
        <Typography.Link onClick={handleDeleteAll}>清空所选</Typography.Link>
      </Flex>
    </Flex>
  );
};
