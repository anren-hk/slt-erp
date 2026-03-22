import { useOpenTab } from '@/hooks/useOpenTab';
import type { NewFormInstance } from '@slt/base-ui';
import { Flex, LinkButton, message, Table } from '@slt/base-ui';
import type { DistributorMerchantListDTO } from '@slt/services';
import { PLACEHOLDER } from '@slt/utils';
import type { Key } from 'react';
import { useCallback, useState } from 'react';
import { targetUsersContentTableColumns } from './columns';
import type { IFormData, TargetUserDetailVO } from './types';
import { DistributorSelectModal } from '@/components/biz';

type Props = {
  form: NewFormInstance<IFormData>;
  value?: Array<TargetUserDetailVO>;
  onChange?: (newVal: Array<TargetUserDetailVO>) => void;
};

/**
 * @description 新增促销规则 - 适用对象
 * @author anye
 * @date 2024-11-01
 */
export const TargetUsersContent = (props: Props) => {
  const { form, value, onChange } = props;

  const [selectedRowKeys, setSelectedRowKeys] = useState<Array<Key>>([]);

  const { openTab } = useOpenTab();

  const onClickDelete = useCallback(() => {
    if (!selectedRowKeys.length) {
      message.info('请先选择数据');
      return;
    }

    const exists = form.getFieldValue('targetUsers') as
      | Array<TargetUserDetailVO>
      | undefined;
    const newList =
      exists?.filter(
        (item) => !selectedRowKeys.map(String).includes(String(item.id)),
      ) ?? [];
    onChange?.(newList);
    setSelectedRowKeys([]);
  }, [form, onChange, selectedRowKeys]);

  return (
    <Flex vertical>
      <Flex className="mb-xs" vertical={false} gap={8}>
        <DistributorSelectModal
          title="客户选择"
          tableId="distributorSelectModal1731490751"
          trigger={(onClick) => {
            return (
              <LinkButton sceneType="add" onClick={onClick}>
                添加行
              </LinkButton>
            );
          }}
          selectionType="checkbox"
          onOk={(newVals) => {
            const mapped = newVals.map(
              (r): TargetUserDetailVO => ({
                id: `${r.merchantBaseInfo.id}`,
                name: r.merchantBaseInfo.merchantCustomName,
                level: r.merchantBaseInfo.distributorLevel,
                no: r.merchantBaseInfo.merchantNo,
              }),
            );
            onChange?.(mapped);
          }}
          echoData={() => {
            const exists = form.getFieldValue('targetUsers') as
              | Array<TargetUserDetailVO>
              | undefined;
            return (
              exists?.map(
                (r): DistributorMerchantListDTO =>
                  ({
                    merchantBaseInfo: {
                      id: r.id,
                      merchantCustomName: r.name,
                      merchantNo: r.no || PLACEHOLDER,
                      distributorLevel: r.level,
                    },
                  }) as DistributorMerchantListDTO,
              ) ?? []
            );
          }}
        />
        <LinkButton sceneType="delete" onClick={onClickDelete}>
          删除行
        </LinkButton>
      </Flex>

      <Table
        id="1730962930"
        columns={targetUsersContentTableColumns}
        dataSource={value}
        rowSelection={{
          fixed: true,
          type: 'checkbox',
          selectedRowKeys,
          onChange: setSelectedRowKeys,
        }}
        scroll={{ y: 200 }}
        rowKey="id"
        pagination={false}
        virtual
      />
    </Flex>
  );
};
