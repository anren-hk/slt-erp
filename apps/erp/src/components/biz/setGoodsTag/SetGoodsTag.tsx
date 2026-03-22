import { TagGroup, Typography } from '@slt/base-ui';
import type { BaseGoodsTagDTO } from '@slt/biz-ui';
import { SelectGoodsTagModal } from '@slt/biz-ui';
import { type FC } from 'react';

interface Props {
  disabled?: boolean;
  value?: BaseGoodsTagDTO[];
  onChange?: (value: BaseGoodsTagDTO[]) => void;
}

const { Link } = Typography;

export const SetGoodsTag: FC<Props> = ({ value = [], onChange, disabled }) => {
  return (
    <div>
      {value.length ? (
        <>
          <TagGroup
            value={value?.map((item) => ({
              label: item.label,
              key: item.value,
            }))}
          />
          <div className="mt-xxs" />
        </>
      ) : null}
      {disabled ? (
        <Link className="whitespace-nowrap" disabled>
          请选择
        </Link>
      ) : (
        <SelectGoodsTagModal
          isRequired={false}
          selectedTags={value}
          saveText="保存"
          trigger={<Link className="whitespace-nowrap">请选择</Link>}
          onOk={(tags) => {
            onChange?.(tags);

            return true;
          }}
        />
      )}
    </div>
  );
};
