import { Form, PlusOutlined, Typography } from '@slt/base-ui';
import { AddPlatformInfoSkuModal } from '@/components/biz';
import { getDefaultValueBySku } from '../utils';
import { usePlatformInfoContext } from '../../platformInfoContext';
import type { FormType } from './type';
import type { CommonRecord } from '@slt/base-utils';

interface Props {
  index: number;
  onChange?: (skuId?: string) => void;
}

export const GoodsSpecSelect = (props: Props) => {
  const { index, onChange } = props;

  const form = Form.useFormInstance<FormType>();
  const rolloutSkuList = Form.useWatch('rolloutSkuList', form);

  const { data: platformInfoData } = usePlatformInfoContext();

  const targetSku = rolloutSkuList?.[index];

  const { skuId, skuName } = targetSku ?? {};

  const handleOk = (data: CommonRecord[]) => {
    if (skuId === data[0].skuId) {
      return;
    }

    const { stock, price } = getDefaultValueBySku(data[0], platformInfoData);

    onChange?.(data[0].skuId);
    form.setFieldValue(['rolloutSkuList', index, 'skuName'], data[0].skuName);
    form.setFieldValue(['rolloutSkuList', index, 'quantity'], stock);
    form.setFieldValue(['rolloutSkuList', index, 'price'], price);
  };

  return (
    <AddPlatformInfoSkuModal
      title="添加商品规格"
      tableId="1738995341262"
      selectionType="radio"
      disabledItems={
        rolloutSkuList
          ?.map((item) => item.skuId)
          .filter((item) => item)
          .filter((item) => item !== skuId) as string[] | undefined
      }
      trigger={(onClick) =>
        skuId ? (
          <Typography.Link
            title={skuName}
            className="line-clamp-1"
            onClick={onClick}
          >
            {skuName}
          </Typography.Link>
        ) : (
          <Typography.Link
            className="flex items-center gap-xxs"
            onClick={onClick}
          >
            <PlusOutlined />
            添加商品规格
          </Typography.Link>
        )
      }
      onOk={handleOk}
    />
  );
};
