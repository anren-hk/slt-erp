import {
  Flex,
  Button,
  Form,
  type FormProps,
  Partition,
  FullSpin,
  msgSuccess,
  msgInfo,
  Checkbox,
  Typography,
  Switch,
  Condition,
} from '@slt/base-ui';
import {
  transferConfigQueryService,
  transferConfigSaveService,
  type TransferConfigQueryResponse,
} from '@slt/services';
import { useMutation, useQuery } from '@slt/net-query';
import { ALLOT_SETTING_TITLE } from '../constants';
import { isSubset } from '@slt/utils';
import { useSystemConfigurationContext } from '../PageContext';

function AllotSetting() {
  const [form] = Form.useForm<TransferConfigQueryResponse>();
  const { showSaveBtn } = useSystemConfigurationContext();

  const {
    data: allotData,
    isLoading,
    reload: allotDataReload,
  } = useQuery(transferConfigQueryService());
  const { mutate: mutateTransferConfigSave } = useMutation(
    transferConfigSaveService,
  );

  const onFinish: FormProps<TransferConfigQueryResponse>['onFinish'] = (
    values,
  ) => {
    if (!allotData) {
      return;
    }

    const isSame = isSubset(allotData, values);
    if (isSame) {
      msgInfo('请勿重复保存');
      return;
    }

    mutateTransferConfigSave({ ...values }).then((res) => {
      if (res.code === 200) {
        msgSuccess('保存成功');
        allotDataReload();
      } else {
        form.resetFields();
      }
    });
  };
  return (
    <Flex className="h-full min-h-[300px] w-full" vertical>
      {allotData && !isLoading ? (
        <Form
          form={form}
          enableUnsavedWarning={false}
          onFinish={onFinish}
          initialValues={allotData}
        >
          <Partition title={ALLOT_SETTING_TITLE}>
            <Flex>
              <Form.Item name="allowExcessStorage">
                <Switch defaultChecked={false} />
              </Form.Item>
              <Flex className="ml-xs pt-xxs">
                <Typography.Text>允许超额入库</Typography.Text>
              </Flex>
            </Flex>
          </Partition>
          <Condition visible={showSaveBtn}>
            <Form.Item>
              <Button className="ml-sm" type="primary" htmlType="submit">
                保存
              </Button>
            </Form.Item>
          </Condition>
        </Form>
      ) : null}
      <FullSpin spinning={Boolean(!allotData || isLoading)} />
    </Flex>
  );
}

export default AllotSetting;
