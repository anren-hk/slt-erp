import {
  ConfigForm,
  DownOutlined,
  Flex,
  UpOutlined,
  Typography,
  type FormItemConfigDTO,
} from '@slt/base-ui';
import { useState } from 'react';

interface Props {
  list: FormItemConfigDTO[];
}

const MAX_SHOW_COUNT = 2;

export const CategoryAttributes = (props: Props) => {
  const { list } = props;
  const [isCollapsed, setIsCollapsed] = useState(true);
  const requiredList =
    list.filter((item) => item.formItemProps?.required) ?? [];
  const otherList = list.filter((item) => !item.formItemProps?.required) ?? [];

  // 判断其他属性是否超过2个
  const isOtherListOverLimit = otherList.length > MAX_SHOW_COUNT;
  // 根据展开状态决定显示的其他属性列表
  const visibleOtherList = otherList.slice(0, MAX_SHOW_COUNT);
  const hiddenOtherList = otherList.slice(MAX_SHOW_COUNT);

  return (
    <Flex vertical gap={12}>
      <Flex gap={4}>
        <Typography.Text className="w-[100px] text-right">
          类目属性
        </Typography.Text>
        <Typography.Text className="text-description">
          错误填写类目、属性，可能会引起商品下架，影响您的正常销售，请认真填写
        </Typography.Text>
      </Flex>
      {list?.length ? (
        <Flex
          vertical
          className="my-sm ml-[84px] mr-[28px] bg-fill-quaternary p-sm"
        >
          {requiredList.length > 0 ? (
            <Flex vertical gap={16}>
              <Flex gap={8} align="center" className="w-full">
                <Flex gap={20}>
                  <Typography.Text className="text-base font-strong">
                    必填属性
                  </Typography.Text>
                </Flex>
              </Flex>
              <Flex vertical>
                <ConfigForm proportion={2} list={requiredList} />
              </Flex>
            </Flex>
          ) : null}

          {otherList.length > 0 ? (
            <Flex vertical gap={16}>
              <Flex>
                <Typography.Text className="text-base font-strong">
                  其他属性
                </Typography.Text>
              </Flex>
              <Flex vertical>
                <ConfigForm proportion={2} list={visibleOtherList} />

                {/* 可能隐藏的表单项 */}
                {isOtherListOverLimit ? (
                  <div className={isCollapsed ? 'hidden' : ''}>
                    <ConfigForm proportion={2} list={hiddenOtherList} />
                  </div>
                ) : null}
              </Flex>
              {isOtherListOverLimit ? (
                <Flex justify="center">
                  <Typography.Link
                    className="flex gap-xxs"
                    onClick={() => setIsCollapsed(!isCollapsed)}
                  >
                    {isCollapsed ? '展开全部' : '收起'}
                    {isCollapsed ? <DownOutlined /> : <UpOutlined />}
                  </Typography.Link>
                </Flex>
              ) : null}
            </Flex>
          ) : null}
        </Flex>
      ) : null}
    </Flex>
  );
};
