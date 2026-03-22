import { Flex, IconList, Tag, Typography } from '@slt/base-ui';
import { type MarketGoodsSpuCardVO } from '@slt/services';
import { IsCoverFare } from '../IsCoverFare';

const { Text } = Typography;

type MoreInfoProps = {
  data: MarketGoodsSpuCardVO;
};

export const MoreInfo = ({ data }: MoreInfoProps) => {
  return (
    <>
      <Flex gap={8} align="center">
        <Text className="w-[48px] text-right text-sm text-text-secondary">
          资料完善
        </Text>
        {data?.platformDataCompleteList?.length ? (
          <IconList
            iconSize={16}
            list={(data?.platformDataCompleteList ?? []).map((item) => ({
              label: item.name,
              src: item.logo,
              key: item.code ?? '',
            }))}
          />
        ) : (
          <Text type="secondary" className="text-sm">
            暂无
          </Text>
        )}
      </Flex>
      <Flex gap={8} align="center">
        <Text className="w-[48px] text-right text-sm text-text-secondary">
          禁售平台
        </Text>
        {data?.platformProhibitList?.length ? (
          <IconList
            iconSize={16}
            list={(data?.platformProhibitList ?? []).map((item) => ({
              label: item.name,
              src: item.logo,
              key: item.code ?? '',
            }))}
          />
        ) : (
          <Text type="secondary" className="text-sm">
            暂无
          </Text>
        )}
      </Flex>
      <Flex gap={8}>
        <Text
          className="w-[48px] text-right text-sm text-text-secondary"
          style={{ whiteSpace: 'nowrap' }}
        >
          运费
        </Text>
        <Flex>
          <IsCoverFare
            data={{
              coverFareStatus: data?.coverFareStatus,
              firstFare: data?.firstFare,
              templateId: data?.fareTemplateId,
            }}
          />
        </Flex>
      </Flex>
      <Flex>
        {data?.tenantFirstTag?.tagName ? (
          <Tag>{data?.tenantFirstTag?.tagName}</Tag>
        ) : null}
        <Text ellipsis className="text-sm text-text-secondary">
          {data?.companyName}
        </Text>
      </Flex>
    </>
  );
};
