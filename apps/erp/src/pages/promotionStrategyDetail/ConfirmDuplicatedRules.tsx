import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  Button,
  Flex,
  Modal,
  modalWidthBySizeType,
  Space,
  Table,
  Typography,
  type ModalProps,
} from '@slt/base-ui';
import { parseJSON } from '@slt/base-utils';
import type { BasicPromotionStrategyCreateDTO } from '@slt/services';
import { isNil } from 'lodash-es';
import { forwardRef, useCallback, useImperativeHandle, useState } from 'react';
import type { ConfirmDuplicatedRulesRef, RuleContentType } from './types';

type Props = {
  saveLoading: boolean;
  targetType: number;
  onContinueSave: (filteredIds: Array<string>) => void;
};

/** 促销规则重复提示 */
export const ConfirmDuplicatedRules = forwardRef<
  ConfirmDuplicatedRulesRef,
  Props
>((props, ref) => {
  const { saveLoading, targetType, onContinueSave } = props;

  const [modalOpen, setModalOpen] = useState(false);
  const [list, setList] = useState<
    BasicPromotionStrategyCreateDTO['clashPromotionStrategyList']
  >([]);

  const { openTab } = useOpenTab();

  const showModal = useCallback(
    (data: BasicPromotionStrategyCreateDTO['clashPromotionStrategyList']) => {
      setList(data);
      setModalOpen(true);
    },
    [],
  );

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setList([]);
  }, []);

  const continueSave = useCallback(() => {
    const skuIds = list?.map((r) => r.targetId);
    onContinueSave(skuIds ?? []);
  }, [list, onContinueSave]);

  const modalFooter = useCallback<
    Exclude<ModalProps['footer'], boolean | undefined>
  >(
    (onCancel, onOk) => {
      const duplicatedRules = list
        ?.map((r) => r.promotionStrategy?.ruleContent as string | undefined)
        .filter((rule) => !isNil(rule))
        .map((rule) => parseJSON<RuleContentType>(rule, 'object'));
      /** 重复列表中含有“全部分销商”或“排除分销商”类型的策略，则不显示过滤按钮 */
      const hiddenTypes = [1, 3];
      const showFilterButton =
        !hiddenTypes.includes(targetType) &&
        !!duplicatedRules?.every(
          (r) => !hiddenTypes.includes(r.targetUsers.type),
        );

      return (
        <Space>
          {showFilterButton ? (
            <Button type="default" loading={saveLoading} onClick={onOk}>
              过滤重复内容并继续保存
            </Button>
          ) : null}
          <Button type="primary" onClick={onCancel}>
            知道了
          </Button>
        </Space>
      );
    },
    [list, saveLoading, targetType],
  );

  useImperativeHandle(ref, () => ({ show: showModal }));

  return (
    <Modal
      open={modalOpen}
      title="温馨提示"
      type="edit"
      width={modalWidthBySizeType.s}
      footer={modalFooter}
      onOk={continueSave}
      onCancel={closeModal}
    >
      <Flex vertical>
        <Typography.Text>
          分销商与其它促销规则重复，请修改后再保存
        </Typography.Text>
        <Typography.Text type="secondary">
          注：设置同一时间段同一个分销商的商品规格不允许与其他促销规则重复
        </Typography.Text>

        <Table
          className="mt-xs"
          id="1730973397"
          columns={[
            {
              title: '规则名称',
              key: 'promotionStrategyName',
              width: 'time',
            },
            { title: '客户名称', key: 'targetName', width: 'time' },
            {
              title: '操作',
              key: 'opts',
              width: 'time',
              render: (_, record) => {
                const { promotionStrategyId } = record;
                return (
                  <Typography.Link
                    onClick={() => {
                      openTab(routerMap.promotionStrategyEdit.route, {
                        search: { id: promotionStrategyId },
                      });
                    }}
                  >
                    去查看
                  </Typography.Link>
                );
              },
            },
          ]}
          dataSource={list}
          pagination={false}
          scroll={{ x: true, y: 400 }}
        />
      </Flex>
    </Modal>
  );
});
