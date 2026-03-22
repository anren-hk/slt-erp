import {
  Flex,
  Form,
  Image,
  PlusOutlined,
  Typography,
  type FormListFieldData,
} from '@slt/base-ui';
import { type QueryShopListDTO } from '@slt/services';
import { windowOpen } from '@slt/utils';
import { isNil } from 'lodash-es';
import { AfterSaleAddressItem } from './AfterSaleAddressItem';

type Props = {
  type: 'setting' | 'rollout';
  fields: Array<FormListFieldData>;
  list?: QueryShopListDTO[];
  addTemplateUrl?: string;
};

/**
 * @description 售后地址选择列表---铺货资料和铺货至店铺共用组件
 */
export const AfterSaleAddress = (props: Props) => {
  const { type, fields, list = [], addTemplateUrl } = props;

  return (
    <Flex
      className={type === 'rollout' ? 'mb-lg mr-sm bg-layout p-sm' : ''}
      vertical
      gap={8}
    >
      {/* 存在店铺时 / 铺货设置弹窗时 不展示新增店铺 */}
      {fields.length || type === 'rollout' ? (
        <>
          {fields
            .map((field) => {
              const shopInfo = list.find((_, index) => index === field.name);
              return { shopInfo, field };
            })
            .filter((r) => !isNil(r.shopInfo))
            .map((data) => {
              const { shopInfo, field } = data;

              return (
                <Form.Item
                  className="mb-0"
                  key={field.key}
                  label={
                    <Flex gap={4} align="center">
                      {type === 'setting' ? (
                        <Flex>
                          <Image
                            className="rounded-full"
                            width={24}
                            height={24}
                            src={shopInfo?.platformLogoUrl}
                            preview={false}
                          />
                        </Flex>
                      ) : null}
                      <Typography.Text
                        ellipsis={{ tooltip: true }}
                        className="!max-w-[120px]"
                      >
                        {shopInfo?.shopName}
                      </Typography.Text>
                    </Flex>
                  }
                  name={field.name}
                  required={type === 'rollout'}
                  rules={
                    type === 'rollout'
                      ? [
                          {
                            validator(_, value: any) {
                              if (!value?.merchantAddressId) {
                                return Promise.reject(
                                  new Error('请选择售后地址'),
                                );
                              }

                              return Promise.resolve();
                            },
                          },
                        ]
                      : undefined
                  }
                >
                  <AfterSaleAddressItem
                    shopInfo={shopInfo as QueryShopListDTO}
                  />
                </Form.Item>
              );
            })}
          {addTemplateUrl ? (
            <Typography.Link
              className="self-start"
              onClick={() => {
                windowOpen({ route: addTemplateUrl });
              }}
            >
              <PlusOutlined />
              &nbsp;新增售后地址
            </Typography.Link>
          ) : null}
        </>
      ) : (
        <Typography.Text className="leading-8 text-description">
          暂未绑定店铺，无法设置物流模板
        </Typography.Text>
      )}
    </Flex>
  );
};
