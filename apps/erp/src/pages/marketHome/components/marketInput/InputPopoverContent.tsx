import {
  Condition,
  DeleteOutlined,
  Flex,
  Form,
  Partition,
  Tag,
  Typography,
} from '@slt/base-ui';
import { MarketQuery } from '@/components/biz';
import { useLatestTenSearchKeywords } from './useLatestTenSearchKeywords';
import { useGetQueryConfig } from './useGetQueryConfig';

export const InputPopoverContent = () => {
  const [form] = Form.useForm();
  const { latestTenSearchKeywords, reset, deleteKeyword } =
    useLatestTenSearchKeywords();

  const { marketQueryList } = useGetQueryConfig();

  return (
    <Flex vertical style={{ width: '600px' }}>
      <Condition visible={!!latestTenSearchKeywords.length}>
        <Partition
          title="最新搜索"
          extraNode={
            <Typography.Text onClick={reset} type="secondary">
              <Flex gap={4} className="cursor-pointer">
                <DeleteOutlined />
                <span>清空</span>
              </Flex>
            </Typography.Text>
          }
        >
          <Flex wrap gap="small">
            {latestTenSearchKeywords.map((keyword) => (
              <Tag
                className="cursor-pointer"
                closable
                onClick={() => {
                  window.location.href = `/marketSearch?keyword=${keyword}`;
                }}
                key={keyword}
                onClose={() => {
                  deleteKeyword(keyword);
                }}
              >
                {keyword}
              </Tag>
            ))}
          </Flex>
        </Partition>
      </Condition>
      <Partition title="更多搜索条件">
        <Form enableUnsavedWarning={false} form={form}>
          <MarketQuery
            showSearchResult={false}
            onChange={(values) => {
              const valueArr = Object.entries(values);
              if (!valueArr.length) {
                return;
              }

              const [key, value] = valueArr[0];
              // 拿到参数跳转搜索结果页面
              window.location.href = `/marketSearch?${key}=${value}`;
            }}
            list={marketQueryList}
          />
        </Form>
      </Partition>
    </Flex>
  );
};
