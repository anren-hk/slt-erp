import {
  Alert,
  Checkbox,
  Col,
  Flex,
  Image,
  message,
  Modal,
  msgInfo,
  msgWarn,
  Row,
  Typography,
} from '@slt/base-ui';
import {
  basicDistributionBatchConfigProhibitPlatform,
  platformTypeManagementList,
} from '@slt/services';
import { useGoodsStoreInfoContext } from '../context/PageContext';
import { useMutation, useQuery } from '@slt/net-query';
import { DistributionTypeEnum } from '@slt/utils';
import { useState } from 'react';

// 设置禁售平台
interface Props {
  id?: string;
  authId?: string;
  value?: string[];
  trigger?: React.ReactNode;
  disabled?: boolean;
}

export const SettingBanPlatform = (props: Props) => {
  const { id, authId, value, trigger, disabled } = props;

  const [checkedList, setCheckedList] = useState<string[]>([]);

  const { tableRef } = useGoodsStoreInfoContext();

  const { data: platformTypeList, reload } = useQuery(
    platformTypeManagementList({ enable: 1 }),
    {
      queryOptions: {
        enabled: false,
      },
    },
  );

  const { mutate: batchConfigProhibitPlatform, isMutating } = useMutation(
    basicDistributionBatchConfigProhibitPlatform,
  );

  const onBeforeTrigger = () => {
    if (!id) {
      const selectedRows = tableRef.current?.getSelectedRows().selectedRows;
      if (!selectedRows?.length) {
        msgInfo('请先勾选数据');
        return false;
      }

      const ownerSelectedRows = selectedRows.filter(
        (item) => item.distributionType !== DistributionTypeEnum.Distribution,
      );

      if (!ownerSelectedRows.length) {
        msgWarn(
          '仅支持【自有商品】设置禁售平台，【分销商品】的禁售平台同步供应商设置',
        );
        return false;
      }

      if (
        selectedRows.some(
          (item) => item.distributionType === DistributionTypeEnum.Distribution,
        )
      ) {
        msgInfo('已自动过滤分销商商品，仅支持【自有商品】设置禁售平台');
      }
    }

    reload();

    setCheckedList(value ?? []);

    return true;
  };

  const handleOk = async (cb: () => void) => {
    const selectedRowKeys: string[] | undefined = tableRef.current
      ?.getSelectedRows()
      .selectedRows.filter(
        (item) => item.distributionType !== DistributionTypeEnum.Distribution,
      )
      .map((item) => item.id);

    const { success, data } = await batchConfigProhibitPlatform({
      distributionSpuIdList: id ? [id] : (selectedRowKeys ?? []),
      platformId: checkedList,
    });

    if (success && data) {
      message.success('设置成功');
      tableRef.current?.reload();
      cb();
    }
  };

  return (
    <Modal
      type="edit"
      title="设置禁售平台"
      size="m"
      footer={disabled ? false : undefined}
      trigger={
        trigger ?? (
          <Typography.Text authId={authId}>设置禁售平台</Typography.Text>
        )
      }
      okButtonProps={{
        loading: isMutating,
      }}
      onBeforeTrigger={onBeforeTrigger}
      onOk={handleOk}
    >
      <Flex vertical gap={16}>
        <Alert
          className="px-sm py-xs"
          message="禁售平台说明："
          description={
            <Typography.Text>
              1、分销商禁止铺货、禁止推送订单，分销商品继承供应商的设置
              <br />
              2、分销商品直接继承供应商的禁售平台，设置时自动过滤
            </Typography.Text>
          }
          type="info"
        />
        <Flex className="px-sm">
          <Checkbox.Group
            disabled={disabled}
            value={checkedList}
            onChange={(value) => setCheckedList(value)}
          >
            <Row gutter={[16, 16]}>
              {platformTypeList?.list
                ?.filter((item) => `${item.id}` !== '60044')
                .map((item) => {
                  return (
                    <Col key={item.id} span={6}>
                      <Checkbox value={item.id} className="items-center">
                        <Flex gap={8} align="center">
                          <Image
                            className="flex rounded-full object-cover"
                            width={20}
                            height={20}
                            preview={false}
                            src={item.platformLogoUrl}
                          />
                          <Typography.Text>{item.platformName}</Typography.Text>
                        </Flex>
                      </Checkbox>
                    </Col>
                  );
                })}
            </Row>
          </Checkbox.Group>
        </Flex>
      </Flex>
    </Modal>
  );
};
