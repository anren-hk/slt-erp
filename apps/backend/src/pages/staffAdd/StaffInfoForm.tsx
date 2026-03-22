import { Button, Condition, Flex, Space } from '@slt/base-ui';
import BaseInfoForm from './components/BaseInfoForm';
import { useStaffInfoForm } from './hooks/useStaffInfoForm.biz';
import { useActions } from '@/store/system';
import { useStyles } from './StaffInfoForm.styles';

type Props = {
  isDetailPage?: boolean;
};

const StaffInfoForm = (props: Props) => {
  const { isDetailPage } = props;

  const { form, handleSave } = useStaffInfoForm();

  const { closeActiveTab } = useActions();

  const { styles } = useStyles();

  return (
    <Flex vertical justify="space-between" className={styles.formPage}>
      <BaseInfoForm isDetailPage={isDetailPage} form={form} />
      <Condition visible={!isDetailPage}>
        <Flex justify="flex-end" className={styles.actions}>
          <Space>
            <Button size="large" onClick={closeActiveTab}>
              取消
            </Button>
            <Button
              size="large"
              type="primary"
              htmlType="submit"
              onClick={handleSave}
            >
              保存
            </Button>
          </Space>
        </Flex>
      </Condition>
    </Flex>
  );
};

export default StaffInfoForm;
