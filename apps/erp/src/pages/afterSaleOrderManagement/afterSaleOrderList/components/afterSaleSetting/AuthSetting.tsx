import { Typography, Flex } from '@slt/base-ui';
import {
  tmallSubAccountAuthOperateDoc,
  TmallSubAccountAuthModal,
} from '@/components/biz';
import { type FormInstance, Form } from '@slt/base-ui';
import type { AfterSalesSettingProps } from './type';

type Props = {
  form: FormInstance<AfterSalesSettingProps>;
  cb?: () => void;
};

export const AuthSetting = (props: Props) => {
  const { form, cb } = props;

  const handleLink = () => {
    window.open(tmallSubAccountAuthOperateDoc);
  };
  return (
    <Form
      form={form}
      enableUnsavedWarning={false}
      onFinish={() => {
        cb?.();
      }}
    >
      <Typography.Text className="mb-sm text-base font-strong">
        子账号授权设置
      </Typography.Text>
      <Flex className="mb-xs mt-sm">
        淘宝（天猫）店铺子账号授权
        <TmallSubAccountAuthModal
          trigger={<Typography.Link className="ml-lg">去设置</Typography.Link>}
        />
      </Flex>
      <Typography.Text className="text-text-quaternary">
        淘宝（天猫）店铺同意退款需要子账号授权，
        <Typography.Link onClick={handleLink}>查看操作文档</Typography.Link>
      </Typography.Text>
    </Form>
  );
};
