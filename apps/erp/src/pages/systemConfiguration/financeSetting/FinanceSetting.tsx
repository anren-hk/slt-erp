import {
  Button,
  Condition,
  Flex,
  FullSpin,
  Modal,
  msgSuccess,
  Partition,
  Switch,
  Typography,
} from '@slt/base-ui';
import { useSystemConfigurationContext } from '../PageContext';
import { useCallback, useState } from 'react';
import { useMutation } from '@slt/net-query';
import { iacTenantTaxRateSet } from '@slt/services';
import { useFinanceTaxRateMgmtSetting } from '@/hooks/bizHooks/useFinanceTaxRateMgmtSetting';

export const FinanceSetting = () => {
  const { showSaveBtn } = useSystemConfigurationContext();
  const { echoLoading, openTaxRate, setOpenTaxRate } =
    useFinanceTaxRateMgmtSetting();

  const [checked, setChecked] = useState(!!openTaxRate);

  const { mutate: saveSetting, isMutating: saveLoading } =
    useMutation(iacTenantTaxRateSet);

  const handleChecked = useCallback((value: boolean) => {
    if (value) {
      Modal.confirm({
        title: '提示',
        content: (
          <Flex vertical>
            <Typography.Text>是否确认开启税率管理？</Typography.Text>
            <Typography.Text type="danger">
              注：开启后，只要产生了任意状态的采购类/销售类含税单据都不支持关闭，请谨慎操作
            </Typography.Text>
          </Flex>
        ),
        onOk: () => {
          setChecked(true);
        },
      });
    } else {
      setChecked(false);
    }
  }, []);

  const handleSave = useCallback(async () => {
    const res = await saveSetting({ openTaxRate: checked });
    if (res.success) {
      msgSuccess('设置成功');
      setOpenTaxRate(checked);
    }
  }, [checked, saveSetting, setOpenTaxRate]);

  return (
    <Partition title="财务设置">
      {echoLoading ? (
        <FullSpin spinning />
      ) : (
        <>
          <Flex gap={8} align="center">
            <Switch checked={checked} onChange={handleChecked} />
            <Typography.Text>开启税率管理</Typography.Text>
            <Typography.Text type="secondary">
              开启后，商品及价格设置等地方默认设置的均为含税价格，采购/销售类单据开单也均支持录入含税单价/含税金额/税率等信息，报表统计也支持按含税价格统计
            </Typography.Text>
          </Flex>
          <Condition visible={showSaveBtn}>
            <Button
              type="primary"
              className="mt-lg"
              loading={saveLoading}
              onClick={handleSave}
            >
              保存
            </Button>
          </Condition>
        </>
      )}
    </Partition>
  );
};
