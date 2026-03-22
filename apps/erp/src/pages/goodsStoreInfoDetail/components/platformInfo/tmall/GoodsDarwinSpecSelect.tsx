import { Form, PlusOutlined, Typography } from '@slt/base-ui';
import { AddPlatformInfoSkuModal } from '@/components/biz';
import { getDefaultValueBySku } from '../utils';
import { usePlatformInfoContext } from '../../platformInfoContext';
import type { CommonRecord } from '@slt/base-utils';
import type { TmallDarwinSkuFormValues } from './type';
import { echoUploadImg } from '@slt/utils';

interface Props {
  index: number;
  onChange?: (skuId?: string) => void;
}

interface SkuItem {
  skuId?: string;
  skuName?: string;
  props?: Record<string, any>;
  skuQuantity?: number;
  skuPrice?: number;
}
export const GoodsDarwinSpecSelect = (props: Props) => {
  const { index, onChange } = props;

  const form = Form.useFormInstance<{
    sku: SkuItem[];
    productSpec: TmallDarwinSkuFormValues['productSpec'];
  }>();
  const sku = Form.useWatch('sku', form);

  const { data: platformInfoData } = usePlatformInfoContext();

  const targetSku = sku?.[index];

  const { skuId: targetSkuId, skuName: targetSkuName } = targetSku ?? {};

  const handleOk = (data: CommonRecord[]) => {
    const { skuId, skuName, mainImageUrl } = data[0] as {
      skuId: string;
      skuName: string;
      mainImageUrl: string;
    };

    if (targetSkuId === skuId) {
      return;
    }

    const { stock, price } = getDefaultValueBySku(data[0], platformInfoData);

    onChange?.(skuId);
    form.setFieldValue(['sku', index, 'skuName'], skuName);
    form.setFieldValue(['sku', index, 'skuQuantity'], stock);
    form.setFieldValue(['sku', index, 'skuPrice'], price);

    const isSingle = Object.keys(targetSku?.props ?? {}).length === 1;

    if (isSingle) {
      const productSpec = form.getFieldValue(
        'productSpec',
      ) as TmallDarwinSkuFormValues['productSpec'];

      form.setFieldValue(
        'productSpec',
        productSpec.map((item) => {
          if (item.uid === targetSku?.props?.productSpec) {
            return {
              ...item,
              img: mainImageUrl ? [echoUploadImg(mainImageUrl)] : [],
            };
          }

          return item;
        }),
      );
    }
  };

  return (
    <AddPlatformInfoSkuModal
      title="添加商品规格"
      tableId="1738995347762"
      selectionType="radio"
      disabledItems={sku
        ?.map((item: any) => item.skuId)
        .filter((item: any) => item !== targetSkuId)}
      trigger={(onClick) =>
        targetSkuId ? (
          <Typography.Link
            title={targetSkuName}
            className="inline-block w-full truncate"
            onClick={onClick}
          >
            {targetSkuName}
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
