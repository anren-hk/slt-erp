import { TagGroup, Typography } from '@slt/base-ui';
import type { BaseTagDTO, SelectTagModalUseCase } from '@slt/biz-ui';
import { SelectTagModal } from '@slt/biz-ui';
import type { BasicTagType } from '@slt/services';
import { type FC } from 'react';

interface Props {
  /**
   * 是否禁用
   */
  disabled?: boolean;
  value?: BaseTagDTO[];
  onChange?: (value: BaseTagDTO[]) => void;
  useCase?: SelectTagModalUseCase;
  tagType: BasicTagType;
}

const { Link } = Typography;

export const SetMerchantTag: FC<Props> = ({
  value = [],
  useCase,
  onChange,
  disabled,
  tagType,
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
      <SelectTagModal
        tagType={tagType}
        useCase={useCase}
        isRequired={false}
        selectedTags={value}
        saveText="保存"
        disabled={disabled}
        btnText={
          <Link className="whitespace-nowrap" disabled={disabled}>
            请选择
          </Link>
        }
        onOk={onChange}
      />
    </div>
  );
};
