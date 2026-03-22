import { AddGoodsSkuModal } from '@/components/biz';
import {
  DeleteOutlined,
  Flex,
  LinkButton,
  message,
  type NewFormInstance,
  PlusOutlined,
  Table,
  Typography,
} from '@slt/base-ui';
import type { BasicGoodsPageSkuDTO } from '@slt/services';
import { EnableGoodsEnum } from '@slt/utils';
import { set } from 'lodash-es';
import { type Key, useCallback, useState } from 'react';
import { goodsContentTableColumns } from './columns';
import { type IFormData, type ParticipatingGoodsVO } from './types';

type Props = {
  form: NewFormInstance<IFormData>;
  value?: Array<ParticipatingGoodsVO>;
  onChange?: (newVal: Array<ParticipatingGoodsVO>) => void;
};

/**
 * @description 新增促销规则 - 参与商品
 * @author anye
 * @date 2024-11-01
 */
export const GoodsContent = (props: Props) => {
  const { form, value, onChange } = props;

  const [selectedRowKeys, setSelectedRowKeys] = useState<Array<Key>>([]);

  const onClickDelete = useCallback(() => {
    if (!selectedRowKeys.length) {
      message.info('请先选择数据');
      return;
    }

    const exists = form.getFieldValue('participatingGoods') as
      | Array<ParticipatingGoodsVO>
      | undefined;
    const newList =
      exists?.filter(
        (item) =>
          !selectedRowKeys.map(String).includes(String(item.goodsSkuId)),
      ) ?? [];
    onChange?.(newList);
  }, [form, onChange, selectedRowKeys]);

  const onFinishAddGoods = useCallback(
    (value: Array<BasicGoodsPageSkuDTO>) => {
      const newVals = value.map(
        (r): ParticipatingGoodsVO => ({
          pic: r.specPicUrlList?.[0]?.url,
          goodsSkuId: r.id,
          goodsSpuId: r.goodsId,
          goodsSpuNo: r.goodsNo,
          goodsSpuName: r.goodsName,
          goodsSkuNo: r.goodsSkuNo,
          goodsSkuName: r.goodsSkuName,
          price: r.price,
          standardPrice: r.standardPrice,
          basicDistributionPrice: r.basicDistributionPrice,
        }),
      );
      onChange?.(newVals);
    },
    [onChange],
  );

  return (
    <Flex vertical>
      <Flex className="mb-xs" vertical={false} gap={8}>
        <AddGoodsSkuModal
          title="商品选择"
          tableId="1731401597"
          extraParams={{
            enable: EnableGoodsEnum.启用,
          }}
          trigger={(onClick) => {
            return (
              <LinkButton sceneType="add" onClick={onClick}>
                添加行
              </LinkButton>
            );
          }}
          selectionType="checkbox"
          onOk={onFinishAddGoods}
          echoData={() => {
            const exists = form.getFieldValue('participatingGoods') as
              | Array<ParticipatingGoodsVO>
              | undefined;
            return (
              exists?.map((r) => {
                const item: BasicGoodsPageSkuDTO = {
                  id: `${r.goodsSkuId}`,
                  goodsId: r.goodsSpuId,
                  goodsNo: r.goodsSpuNo,
                  goodsName: r.goodsSpuName,
                  goodsSkuNo: r.goodsSkuNo,
                  goodsSkuName: r.goodsSkuName,
                  price: r.price,
                  standardPrice: r.standardPrice,
                  basicDistributionPrice: r.basicDistributionPrice,
                };
                set(item, 'specPicUrlList[0].url', r.pic);
                return item;
              }) ?? []
            );
          }}
        />
        <LinkButton sceneType="delete" onClick={onClickDelete}>
          删除行
        </LinkButton>
      </Flex>
      <Table
        id="1730962930"
        columns={goodsContentTableColumns}
        dataSource={value}
        rowSelection={{
          fixed: true,
          type: 'checkbox',
          selectedRowKeys,
          onChange: setSelectedRowKeys,
        }}
        scroll={{ y: 200 }}
        rowKey="goodsSkuId"
        pagination={false}
        virtual
      />
    </Flex>
  );
};
