import { useMemo } from 'react';
import { Checkbox, Flex, Row, Col, Spin, TypographyV2 } from '@slt/base-ui';
import type {
  BasicShopPullDownShowDTO,
  PullDownPlatformShopDTO,
} from '@slt/services';

type Props = {
  loading?: boolean;
  shopTreeList: BasicShopPullDownShowDTO[];
} & Omit<CheckboxGroupItemProps, 'shopItem'>;

export type CheckboxGroupItemProps = {
  shopItem: BasicShopPullDownShowDTO;
  selectedKeys: { key: string; value: string }[];
  onCheckboxChange: (
    checked: boolean,
    obj: { key: string; value: string },
  ) => void;
  onGroupCheckboxChange: (
    checked: boolean,
    shopList: PullDownPlatformShopDTO[],
  ) => void;
};

/**按平台展示 */
export const PlatformShopCheckboxList = (props: Props) => {
  const { loading, shopTreeList, ...rest } = props;
  return (
    <Spin spinning={loading} wrapperClassName="w-full">
      <Flex vertical gap={12}>
        {shopTreeList?.length ? (
          shopTreeList?.map((item) => (
            <CheckboxGroupItem
              key={item.platformType}
              shopItem={item}
              {...rest}
            />
          ))
        ) : (
          <TypographyV2.Text>暂无数据</TypographyV2.Text>
        )}
      </Flex>
    </Spin>
  );
};

const CheckboxGroupItem = (props: CheckboxGroupItemProps) => {
  const { shopItem, selectedKeys, onCheckboxChange, onGroupCheckboxChange } =
    props;

  const currentSelectedKeys = selectedKeys?.filter((item) => {
    return !!shopItem.shopVOList?.find((item2) => item2.id === item.value);
  });

  const groupChecked = useMemo(() => {
    return shopItem.shopVOList?.every((item) =>
      selectedKeys?.find((item2) => item.id === item2.value),
    );
  }, [selectedKeys, shopItem.shopVOList]);

  const groupIndeterminate = useMemo(() => {
    return (
      currentSelectedKeys?.length > 0 &&
      currentSelectedKeys?.length !== shopItem.shopVOList?.length
    );
  }, [currentSelectedKeys?.length, shopItem.shopVOList?.length]);

  return (
    <Flex vertical className="w-full">
      <Flex className="mb-xs text-base font-[500]">
        <Checkbox
          checked={groupChecked}
          indeterminate={groupIndeterminate}
          onChange={(e) =>
            onGroupCheckboxChange(e.target.checked, shopItem.shopVOList || [])
          }
        >
          【{shopItem.platformName}】
        </Checkbox>
      </Flex>
      <Row className="w-full">
        {shopItem.shopVOList?.map((item) => {
          const isChecked = !!selectedKeys?.find(
            (item2) => item2.value === item.id,
          );
          return (
            <Col key={item.id} className="mb-xs text-sm" span={8}>
              <Checkbox
                value={item.id}
                checked={isChecked}
                onChange={(e) =>
                  onCheckboxChange(e.target.checked, {
                    key: item.shopName,
                    value: item.id,
                  })
                }
              >
                {item.shopName}
              </Checkbox>
            </Col>
          );
        })}
      </Row>
    </Flex>
  );
};
