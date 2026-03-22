import { Button, ConfigForm, Flex, Form, Partition } from '@slt/base-ui';
import { useContactSetting } from './useContactSetting';
import { TechSupportModal } from '@slt/biz-ui';
import { useStyles } from './ContactSetting.styles';

const ContactSetting = () => {
  const {
    form,
    formValues,
    isLoading,
    isMutating,
    handleSave,
    handleCancel,
    baseInfoConfigs,
    contactInfoConfigs,
    deliveryInfoConfigs,
  } = useContactSetting();
  const { styles } = useStyles();

  return (
    <Flex className={styles.contact_setting}>
      <Form
        autoFocusField
        labelWidth={100}
        form={form}
        loading={isLoading}
        className="mb-[48px] flex h-full w-full flex-col"
        id="contactSetting"
        labelAlign="right"
        initialValues={{
          contactViewType: 2,
          ...formValues,
        }}
      >
        <Flex vertical flex={1} className={styles.contact_setting_content}>
          <Partition title="基础信息">
            <ConfigForm
              gutter={32}
              proportion={1}
              isShowAll
              list={baseInfoConfigs}
            />
          </Partition>
          <Partition title="联系人信息" className="mt-xs">
            <ConfigForm
              gutter={32}
              proportion={1}
              isShowAll
              list={contactInfoConfigs}
            />
          </Partition>
          <Partition title="发货信息" className="mt-xs">
            <ConfigForm
              gutter={32}
              proportion={1}
              isShowAll
              list={deliveryInfoConfigs}
            />
          </Partition>
        </Flex>
        <Flex justify="end" gap={8} className={styles.contact_setting_footer}>
          <Button size="large" onClick={handleCancel}>
            取消
          </Button>
          <Button
            size="large"
            type="primary"
            loading={isMutating}
            onClick={handleSave}
          >
            保存
          </Button>
        </Flex>
      </Form>
      <TechSupportModal />
    </Flex>
  );
};

export default ContactSetting;
