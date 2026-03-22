import {
  Checkbox,
  Condition,
  Flex,
  Form,
  FullSpin,
  Modal,
  msgError,
  msgSuccess,
  Switch,
  Typography,
  type CheckboxOptionType,
} from '@slt/base-ui';
import { net } from '@slt/net';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicGoodsSpuTypeListAllEnable,
  bossGoodsSpuTypeTenantRelationGrant,
  bossGoodsSpuTypeTenantRelationQuery,
  bossGoodsSpuTypeTenantRelationMoveMenuQuery,
  OfficialGoodsType,
  iacBossCustomOpenFinanceQueryIacAnonBossLogin,
} from '@slt/services';
import { useRequest } from 'ahooks';
import { useCallback, useMemo } from 'react';
import { FinanceServiceContent } from './batchSetFinanceServiceModal/FinanceServiceContent';

type FormValues = {
  goodsSpuTypeIdList?: string[];
  showMoveMenu?: boolean;
  openFinance?: boolean;
  openEasyInvest?: boolean;
};

type Props = {
  tenantId: string;
};

export const BusinessSettingsModal = (props: Props) => {
  const { tenantId } = props;

  const [form] = Form.useForm<FormValues>();
  const openFinance = Form.useWatch('openFinance', form);

  const {
    isLoading,
    data: goodsSpuTypeData,
    reload: refetchBasicGoodsSpuTypeListAllEnable,
  } = useQuery(basicGoodsSpuTypeListAllEnable(), {
    queryOptions: { enabled: false },
  });
  const { isMutating, mutate: save } = useMutation(
    bossGoodsSpuTypeTenantRelationGrant,
  );

  const { runAsync: fetchSelectedValues, loading } = useRequest(
    (tenantId: string) =>
      net.fetch(bossGoodsSpuTypeTenantRelationQuery({ tenantId })),
    { manual: true },
  );

  const { mutate: fetchMoveMenu } = useMutation(
    bossGoodsSpuTypeTenantRelationMoveMenuQuery,
  );

  const { mutate: fetchFinanceInfo } = useMutation(
    iacBossCustomOpenFinanceQueryIacAnonBossLogin,
  );

  const options: CheckboxOptionType[] = useMemo(() => {
    const allData = [
      ...(goodsSpuTypeData?.map((item) => ({ ...item, extra: 'true' })) ?? []),
      // ...(selectedData?.filter((item) => item.extra !== 'true') ?? []),
    ];

    return (
      allData.map(({ key, value, extra }) => ({
        value,
        label:
          extra === 'true' ? (
            key
          ) : (
            <>
              {key}
              <Typography.Text type="danger">（已停用）</Typography.Text>
            </>
          ),
        disabled: (
          [OfficialGoodsType.图书, OfficialGoodsType.准图书] as string[]
        ).includes(value),
      })) ?? []
    );
  }, [goodsSpuTypeData]);

  /** 回显设置内容 */
  const handleEchoSet = useCallback(() => {
    form.resetFields();
    void refetchBasicGoodsSpuTypeListAllEnable();
    void fetchSelectedValues(tenantId).then(({ data }) => {
      const values = data?.map((r) => r.value) || [];
      form.setFieldsValue({ goodsSpuTypeIdList: values });
    });
    void fetchMoveMenu({ id: tenantId }).then(({ data }) => {
      form.setFieldsValue({ showMoveMenu: data ?? false });
    });
    void fetchFinanceInfo({ id: tenantId }).then(({ data }) => {
      form.setFieldsValue({
        openFinance: data?.openFinance ?? false,
        openEasyInvest: data?.openEasyInvest ?? false,
      });
    });
  }, [
    fetchFinanceInfo,
    fetchMoveMenu,
    fetchSelectedValues,
    form,
    refetchBasicGoodsSpuTypeListAllEnable,
    tenantId,
  ]);

  const handleOk = useCallback(
    async (cb: () => void) => {
      const {
        goodsSpuTypeIdList = [],
        showMoveMenu = false,
        openFinance = false,
        openEasyInvest = false,
      } = form.getFieldsValue();

      if (!goodsSpuTypeIdList.length) {
        msgError('请至少选择一项商品类型');
        return;
      }

      const params = {
        tenantId,
        goodsSpuTypeIdList,
        showMoveMenu,
        openFinance,
        ...(openFinance ? { openEasyInvest } : {}),
      };

      const { success, data } = await save(params);
      if (success && data) {
        cb();
        msgSuccess('设置成功');
      }
    },
    [form, save, tenantId],
  );

  return (
    <Modal
      title="业务设置"
      type="edit"
      okText="保存"
      size="m"
      confirmLoading={isMutating}
      trigger={
        <Typography.Link onClick={handleEchoSet}>业务设置</Typography.Link>
      }
      onOk={handleOk}
    >
      <FullSpin spinning={isLoading || loading} />
      <Form
        enableUnsavedWarning={false}
        form={form}
        mbSize="small"
        labelCol={{ span: 6 }}
      >
        <Form.Item name="goodsSpuTypeIdList" label="支持的商品类型">
          <Checkbox.Group className="gap-xs" options={options} />
        </Form.Item>
        <Form.Item
          name="showMoveMenu"
          label="开启一键搬移功能"
          valuePropName="checked"
        >
          <Switch />
        </Form.Item>
        <FinanceServiceContent openFinance={openFinance} />
      </Form>
    </Modal>
  );
};
