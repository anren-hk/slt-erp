import { Form, PlusOutlined, Typography } from '@slt/base-ui';
import { AddPlatformInfoSkuModal } from '@/components/biz';
import { getDefaultValueBySku } from '../utils';
import { usePlatformInfoContext } from '../../platformInfoContext';
import type { TaobaoSchemaDTO } from '@slt/services';
import { isImageSchemaById } from './utils';
import type { CommonRecord } from '@slt/base-utils';

interface Props {
  index: number;
  onChange?: (skuId?: string) => void;
  isSkuNameOnlyDisplay?: boolean;
  propImageConfig?: TaobaoSchemaDTO;
  salePropConfig?: CommonRecord[];
}

interface SkuItem {
  skuId?: string;
  skuName?: string;
  props?: Record<string, any>;
  skuQuantity?: number;
  skuPrice?: number;
}

interface SalePropItem {
  id: string;
  img?: Array<{ url: string }>;
}

export const GoodsSpecSelect = (props: Props) => {
  const {
    index,
    onChange,
    isSkuNameOnlyDisplay = false,
    propImageConfig,
    salePropConfig,
  } = props;

  const form = Form.useFormInstance<{
    sku: SkuItem[];
    saleProp: Record<string, SalePropItem[]>;
  }>();
  const sku = Form.useWatch('sku', form);

  const { data: platformInfoData } = usePlatformInfoContext();

  const targetSku = sku?.[index];

  const { skuId, skuName } = targetSku ?? {};

  const handleOk = (
    data: { skuId: string; skuName: string; mainImageUrl: string }[],
  ) => {
    if (skuId === data[0].skuId) {
      return;
    }

    const { stock, price } = getDefaultValueBySku(data[0], platformInfoData);

    onChange?.(data[0].skuId);
    form.setFieldValue(['sku', index, 'skuName'], data[0].skuName);
    form.setFieldValue(['sku', index, 'skuQuantity'], stock);
    form.setFieldValue(['sku', index, 'skuPrice'], price);

    /** 存在图片属性的销售属性 */
    const exitImgs = salePropConfig?.find((item) =>
      isImageSchemaById(propImageConfig, item.id),
    );

    if (!exitImgs && !data[0]?.mainImageUrl) {
      return;
    }

    const { saleProp, sku } = form.getFieldsValue();

    const salePropImg = saleProp?.[exitImgs?.id];

    const selectedPropsValue = sku?.[index]?.props?.[exitImgs?.id];
    const targetIndex = salePropImg?.findIndex((item: any) => {
      return item.id === selectedPropsValue;
    });

    if (targetIndex !== -1) {
      form.setFieldValue(
        ['saleProp', exitImgs?.id, targetIndex, 'img'],
        [
          {
            url: data[0]?.mainImageUrl,
          },
        ],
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
