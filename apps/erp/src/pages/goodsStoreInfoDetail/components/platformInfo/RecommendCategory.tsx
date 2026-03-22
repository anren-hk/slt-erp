import {
  ExclamationCircleFilled,
  Flex,
  Form,
  Spin,
  Typography,
} from '@slt/base-ui';

interface Props {
  loading?: boolean;
  data?: Array<{ value: string; label: string }>[];
  onApplySuccess?: (
    categoryList: Array<{ value: string; label: string }>,
  ) => void;
}

export const RecommendCategory = (props: Props) => {
  const { data, loading, onApplySuccess } = props;

  const form = Form.useFormInstance();

  const handleApplyCategory = (
    item: Array<{ value: string; label: string }>,
  ) => {
    form.setFieldValue('categoryList', item);

    onApplySuccess?.(item);
  };

  return (
    <Flex vertical gap={8} className="min-h-[74px] bg-gold-1 px-sm py-xs">
      <Flex gap={4} align="center">
        <ExclamationCircleFilled className="text-lg text-gold-6" />
        <Typography.Text className="text-base text-gold-6">
          系统自动预测类目
        </Typography.Text>
      </Flex>
      <Spin spinning={loading}>
        <Flex wrap="wrap" gap={16}>
          {data?.map((item, index) => (
            <Flex
              key={index}
              gap={4}
              className="rounded-xs bg-white px-xs py-xxs"
            >
              <Typography.Text>
                {item.map((item) => item.label).join('>')}
              </Typography.Text>
              <Typography.Link onClick={() => handleApplyCategory(item)}>
                立即使用
              </Typography.Link>
            </Flex>
          ))}
        </Flex>
      </Spin>
    </Flex>
  );
};
