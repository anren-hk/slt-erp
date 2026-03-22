import { Select, type SelectProps } from '@slt/base-ui';
import {
  SelectGoodsTagModal,
  type BaseGoodsTagDTO,
  type SelectGoodsTagModalRef,
} from '@slt/biz-ui';
import { useCallback, useRef, useState } from 'react';

/**
 * 商品标签选择组件
 * @description 无法回显默认值
 */
export const GoodsTagSelect = (props: {
  onChange?: (value?: string[]) => void;
}) => {
  const { onChange } = props;

  const [selectedTags, setSelectedTags] = useState<BaseGoodsTagDTO[]>([]);

  const goodsTagModalRef = useRef<SelectGoodsTagModalRef>(null);

  const handleOk = useCallback(
    (tags: BaseGoodsTagDTO[]) => {
      setSelectedTags(tags);

      onChange?.(tags.length ? tags.map((tag) => tag.value) : undefined);
      return true;
    },
    [onChange],
  );

  const handleDropdownVisibleChange = useCallback((open: boolean) => {
    if (open) {
      goodsTagModalRef.current?.open();
    }
  }, []);

  const handleClear = useCallback(() => {
    setSelectedTags([]);
    onChange?.(undefined);
  }, [onChange]);

  const handleDeselect: SelectProps['onDeselect'] = useCallback(
    (value: string) => {
      const tags = selectedTags.filter((tag) => tag.value !== value);

      setSelectedTags(tags);
      onChange?.(tags.length ? tags.map((tag) => tag.value) : undefined);
    },
    [onChange, selectedTags],
  );

  return (
    <>
      <Select
        open={false}
        placeholder="请选择商品标签"
        value={selectedTags}
        mode="multiple"
        allowClear
        suffixIcon={null}
        maxTagCount="responsive"
        onDropdownVisibleChange={handleDropdownVisibleChange}
        onClear={handleClear}
        onDeselect={handleDeselect}
      />
      <SelectGoodsTagModal
        ref={goodsTagModalRef}
        customCanOperable={false}
        selectedTags={selectedTags}
        onOk={handleOk}
      />
    </>
  );
};
