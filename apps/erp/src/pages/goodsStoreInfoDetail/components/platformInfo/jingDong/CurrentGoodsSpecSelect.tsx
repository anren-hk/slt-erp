import { Form, PlusOutlined, Typography } from '@slt/base-ui';
import { getDefaultValueBySku } from '../utils';
import { usePlatformInfoContext } from '../../platformInfoContext';
import CurrentPlatformSkuModal from '../CurrentPlatformSkuModal';
import type { FormType } from './type';
import type { DistributionSku } from '@slt/services';

interface Props {
  index: number;
  onChange?: (skuId?: string) => void;
}

export const CurrentGoodsSpecSelect = (props: Props) => {
  const { index, onChange } = props;

  const form = Form.useFormInstance<FormType>();
  const rolloutSkuList = Form.useWatch('rolloutSkuList', form);

  const { data: platformInfoData } = usePlatformInfoContext();

  const targetSku = rolloutSkuList?.[index];

  const { skuId, skuName } = targetSku ?? {};

  const handleOk = (data: DistributionSku[]) => {
    if (skuId === data[0].id) {
      return;
    }

    const { stock, price } = getDefaultValueBySku(data[0], platformInfoData);

    onChange?.(data[0].id);
    form.setFieldValue(
      ['rolloutSkuList', index, 'skuName'],
      data[0].distributionSkuName,
    );
    form.setFieldValue(['rolloutSkuList', index, 'quantity'], stock);
    form.setFieldValue(['rolloutSkuList', index, 'price'], price);
  };

  return (
    <CurrentPlatformSkuModal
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
