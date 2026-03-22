import { TagGroup, Typography } from '@slt/base-ui';
import { SelectBrandModal, type BrandInfoType } from '@slt/biz-ui';
import { type FC } from 'react';

interface Props {
  /**
   * 是否禁用
   */
  disabled?: boolean;
  value?: BrandInfoType[];
  onChange?: (value: BrandInfoType[]) => void;
  /**
   * tag选择类型
   * @default checkbox
   */
  type?: 'radio' | 'checkbox';
}

const { Link } = Typography;

/** 商品品牌选择展示弹窗 */
export const SelectGoodsBrandModal: FC<Props> = ({
  value = [],
  onChange,
  disabled,
  type = 'radio',
}) => {
  return (
    <div>
      {value.length ? (
        <>
          <TagGroup
            value={value?.map((item) => ({
              label: item.label,
              key: item.id,
            }))}
          />
          <div className="mt-xxs" />
        </>
      ) : null}
      <SelectBrandModal
        selectedValues={value}
        type={type}
        isRequired={false}
        selectedInfos={value}
        saveText="保存"
        disabled={disabled}
        btnText={
          <Link className="whitespace-nowrap" disabled={disabled}>
            请选择
          </Link>
        }
        rowNum={2}
        addConfig={{
          maxLength: 30,
        }}
        onOk={onChange}
      />
    </div>
  );
};
