import {
  Flex,
  Switch,
  Typography,
  Button,
  Form,
  type FormProps,
  Partition,
  FullSpin,
  msgSuccess,
  msgInfo,
  Condition,
  useDesignToken,
} from '@slt/base-ui';
import {
  purchaseConfigQueryService,
  purchaseConfigSaveService,
  type PurchaseConfigQueryResponse,
} from '@slt/services';
import { useMutation, useQuery } from '@slt/net-query';
import { PURCHASE_SETTING_TITLE } from '../constants';
import { isSubset } from '@slt/utils';
import { useSystemConfigurationContext } from '../PageContext';

function PurchaseSetting() {
  const [form] = Form.useForm<PurchaseConfigQueryResponse>();
  const { showSaveBtn } = useSystemConfigurationContext();
  const token = useDesignToken();
  const {
    data: purchaseData,
    isLoading,
    reload: purchaseDataReload,
  } = useQuery(purchaseConfigQueryService());
  const { mutate: mutatePurchaseConfigSave } = useMutation(
    purchaseConfigSaveService,
  );

  const onFinish: FormProps<PurchaseConfigQueryResponse>['onFinish'] = (
    values,
  ) => {
    if (!purchaseData) {
      return;
    }

    const isSame = isSubset(purchaseData, values);
    if (isSame) {
      msgInfo('请勿重复保存');
      return;
    }

    // NOTE:后续放出印刷协同功能时，需将printCoordination字段删除
    void mutatePurchaseConfigSave({ ...values, printCoordination: false }).then(
      (res) => {
        if (res.success) {
          msgSuccess('保存成功');
          void purchaseDataReload();
        } else {
          form.resetFields();
        }
      },
    );
  };
  return (
    <Flex className="h-full min-h-[300px] w-full" vertical>
      {purchaseData && !isLoading ? (
        <Form
          form={form}
          enableUnsavedWarning={false}
          onFinish={onFinish}
          initialValues={purchaseData}
        >
          <Partition title={PURCHASE_SETTING_TITLE}>
            <Flex className="mb-md">
              <Form.Item name="allowExcessStorage" className="mb-0">
                <Switch defaultChecked={false} />
              </Form.Item>
              <Flex className="ml-xs">
                <Typography.Text>允许超额入库</Typography.Text>
              </Flex>
            </Flex>
            <Flex>
              <Form.Item name="weightReminder">
                <Switch defaultChecked={false} />
              </Form.Item>
              <Flex vertical className="ml-xs pt-xxs">
                <Typography.Text>开单对无重量的商品进行提示</Typography.Text>
                <Typography.Text style={{ color: token.colorTextDescription }}>
                  开启后,保存采购订单/采购入库单/采购退货单时,将对未设置重量的商品品进行强提示,
                  但允许继续保存
                </Typography.Text>
              </Flex>
            </Flex>
            <Flex>
              <Form.Item name="updateFixedPrice">
                <Switch defaultChecked={false} />
              </Form.Item>
              <Flex vertical className="ml-xs pt-xxs">
                <Typography.Text>
                  使用商品最新的采购折后单价更新固定成本价
                </Typography.Text>
                <Typography.Text style={{ color: token.colorTextDescription }}>
                  使用单据日期最新的采购入库单的单价更新固定成本价，开启税率管理时，使用折后不含税单价更新固定成本价。
                </Typography.Text>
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
      <FullSpin spinning={Boolean(!purchaseData || isLoading)} />
    </Flex>
  );
}

export default PurchaseSetting;
