import {
  Flex,
  Form,
  Radio,
  SysTooltip,
  Typography,
  type FormInstance,
} from '@slt/base-ui';
import {
  ImportFiledEmptyEnum,
  type MerchantImportFieldEmptyFormValues,
} from './type';

type Props = {
  form: FormInstance<MerchantImportFieldEmptyFormValues>;
  isSupplier: boolean;
};

export const MerchantImportFieldEmptyForm = (props: Props) => {
  const { form, isSupplier } = props;

  return (
    <Flex>
      <Form
        className="w-full"
        enableUnsavedWarning={false}
        autoFocusField={false}
        form={form}
        initialValues={{ filedEmpty: ImportFiledEmptyEnum.空值过滤不更新 }}
      >
        <Form.Item label="字段内容为空时：" name="filedEmpty" className="!mb-0">
          <Radio.Group
            options={[
              {
                value: ImportFiledEmptyEnum.空值过滤不更新,
                label: '过滤，不更新',
              },
              {
                value: ImportFiledEmptyEnum.空值覆盖更新,
                label: (
                  <Flex>
                    <Typography.Text>覆盖更新</Typography.Text>
                    <SysTooltip
                      title={
                        <Typography.Text className="text-white">
                          需要支持更新为空的字段包括：
                          {isSupplier
                            ? '采购税率、拼音码、简称、供应商标签、所属销售、采购折扣、备注、税号、开户银行、银行账户、开户地址、电话、银行信息-账户名称、银行信息-开户银行、银行信息-银行账号'
                            : '销售税率、拼音码、简称、客户标签、所属销售、结算规则'}
                          、联系信息-联系人、联系信息-手机号、联系信息-联系地址、寄件信息-联系人、寄件信息-联系电话、寄件信息-省/市/区/街道、寄件信息-详细地址、收件信息-联系人、收件信息-联系电话、收件信息-省/市/区/街道、收件信息-详细地址
                        </Typography.Text>
                      }
                    />
                  </Flex>
                ),
              },
            ]}
          />
        </Form.Item>
      </Form>
    </Flex>
  );
};
