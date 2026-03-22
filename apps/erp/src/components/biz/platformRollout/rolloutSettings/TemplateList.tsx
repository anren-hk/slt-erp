import {
  Flex,
  Form,
  Image,
  PlusOutlined,
  ReloadOutlined,
  Typography,
  type FormListFieldData,
} from '@slt/base-ui';
import { type QueryShopListDTO } from '@slt/services';
import { windowOpen } from '@slt/utils';
import { isNil } from 'lodash-es';
import { twMerge } from 'tailwind-merge';
import styles from './styles.module.less';
import { TemplateListItem } from './TemplateListItem';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

type Props = {
  type: 'setting' | 'rollout';
  fields: Array<FormListFieldData>;
  list?: QueryShopListDTO[];
  addFreightTemplateUrl?: string;
  reload?: () => void;
};

/**
 * @description 运费模板选择列表---铺货资料和铺货至店铺共用组件
 */
export const TemplateList = (props: Props) => {
  const { type, fields, list = [], addFreightTemplateUrl, reload } = props;

  const { openTab } = useOpenTab();

  const handleAddShop = () => {
    openTab(routerMap.shopManagement.route);
  };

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
                              if (!value?.fareTemplateId) {
                                return Promise.reject(
                                  new Error('请选择运费模板'),
                                );
                              }

                              return Promise.resolve();
                            },
                          },
                        ]
                      : undefined
                  }
                >
                  <TemplateListItem shopInfo={shopInfo as QueryShopListDTO} />
                </Form.Item>
              );
            })}
          {addFreightTemplateUrl ? (
            <Typography.Link
              className="self-start"
              onClick={() => {
                windowOpen({ route: addFreightTemplateUrl });
              }}
            >
              <PlusOutlined />
              &nbsp;新增运费模板
            </Typography.Link>
          ) : null}
        </>
      ) : (
        <Flex vertical>
          <Typography.Text className="leading-8 text-description">
            暂未绑定店铺，无法设置运费模板
          </Typography.Text>
          <Flex gap={8}>
            <Typography.Link className="flex gap-xxs" onClick={handleAddShop}>
              <PlusOutlined />
              新增店铺
            </Typography.Link>
            <Typography.Link
              className="flex gap-xxs"
              onClick={() => reload?.()}
            >
              <ReloadOutlined />
              刷新店铺
            </Typography.Link>
          </Flex>
        </Flex>
      )}
    </Flex>
  );
};
