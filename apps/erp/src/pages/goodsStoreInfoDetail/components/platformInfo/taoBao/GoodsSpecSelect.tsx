import { Form, PlusOutlined, Typography } from '@slt/base-ui';
import { AddPlatformInfoSkuModal } from '@/components/biz';
import { getDefaultValueBySku } from '../utils';
import { usePlatformInfoContext } from '../../platformInfoContext';

interface Props {
  index: number;
  isSkuNameOnlyDisplay?: boolean;
  onChange?: (skuId?: string) => void;
}

export const GoodsSpecSelect = (props: Props) => {
  const { index, onChange, isSkuNameOnlyDisplay = false } = props;

  const form = Form.useFormInstance();
  const sku = Form.useWatch('sku', form);

  const { data: platformInfoData } = usePlatformInfoContext();

  const targetSku = sku?.[index];

  const { skuId, skuName } = targetSku ?? {};

  const handleOk = (data: any[]) => {
    if (skuId === data[0].skuId) {
      return;
    }

    const { stock, price } = getDefaultValueBySku(data[0], platformInfoData);

    onChange?.(data[0].skuId);
    form.setFieldValue(['sku', index, 'skuName'], data[0].skuName);
    form.setFieldValue(['sku', index, 'skuStock'], stock);
    form.setFieldValue(['sku', index, 'skuPrice'], price);
  };

  return (
    <AddPlatformInfoSkuModal
      title="添加商品规格"
      tableId="1738995347762"
      selectionType="radio"
      disabledItems={sku
        ?.map((item: any) => item.skuId)
        .filter((item: any) => item !== skuId)}
      trigger={(onClick) =>
        skuId ? (
          isSkuNameOnlyDisplay ? (
            <Typography.Text title={skuName}>{skuName}</Typography.Text>
          ) : (
            <Typography.Link
              title={skuName}
              className="line-clamp-1"
              onClick={onClick}
            >
              {skuName}
            </Typography.Link>
          )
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
