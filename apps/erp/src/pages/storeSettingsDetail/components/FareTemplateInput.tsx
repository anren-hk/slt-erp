import { ApiSelect, Flex, Image, Typography } from '@slt/base-ui';
import {
  platformRolloutFareTemplates,
  type QueryShopListDTO,
} from '@slt/services';

export type StoreFareTemplateType = {
  shopId: string;
  shopName: string;
  fareTemplateId: string;
  fareTemplateName: string;
};

interface Props {
  data: QueryShopListDTO;
  value?: StoreFareTemplateType;
  onChange?: (value?: StoreFareTemplateType) => void;
}

export const FareTemplateInput = (props: Props) => {
  const { data, value, onChange } = props;

  const handleChange = (value?: { value: string; label: string }) => {
    if (value) {
      onChange?.({
        shopId: data.id!,
        shopName: data.shopName!,
        fareTemplateId: value.value,
        fareTemplateName: value.label,
      });
    } else {
      onChange?.(undefined);
    }
  };

  return (
    <Flex align="center" gap={4} className="w-full">
      <Flex gap={4} align="center">
        <Image
          className="rounded-full"
          width={24}
          height={24}
          src={data.platformLogoUrl}
          preview={false}
        />
        <Typography.Text>{data.shopName}</Typography.Text>
      </Flex>
      <ApiSelect
        className="!w-[360px]"
        request={() => platformRolloutFareTemplates({ shopId: data.id! })}
        fieldNames={{
          label: 'platformFareTemplateName',
          value: 'platformFareTemplateId',
        }}
        labelInValue
        value={
          value
            ? { value: value.fareTemplateId, label: value.fareTemplateName }
            : undefined
        }
        placeholder="请选择"
        showSearch={false}
        onChange={handleChange}
      />
    </Flex>
  );
};
