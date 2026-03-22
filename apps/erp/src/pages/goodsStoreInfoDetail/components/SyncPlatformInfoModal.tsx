import { PlatformRadioGroup } from '@/components/biz/platformRadioGroup/PlatformRadioGroup';
import {
  Button,
  Flex,
  Modal,
  Typography,
  Checkbox,
  Alert,
  Condition,
  msgWarn,
} from '@slt/base-ui';
import { useQuery } from '@slt/net-query';
import { basicPlatformRolloutSupportTypes } from '@slt/services';
import { useState, useEffect, useCallback, useMemo } from 'react';

interface Props {
  open: boolean;
  showMainImageOption?: boolean;
  showDetailImageOption?: boolean;
  onClose: () => void;
  onConfirm?: (confirmData?: {
    syncDetailImages: boolean;
    syncMainImages: boolean;
    platformTypes: string[];
  }) => void;
  existPlatforms: number[];
}

/**
 * 同步电商平台铺货资料弹窗
 */
export const SyncPlatformInfoModal = (props: Props) => {
  const {
    open,
    showMainImageOption,
    showDetailImageOption,
    onClose,
    onConfirm,
    existPlatforms,
  } = props;

  const [syncMainImages, setSyncMainImages] = useState(true);
  const [syncDetailImages, setSyncDetailImages] = useState(true);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [isAllSelected, setIsAllSelected] = useState(true);

  const { data: platforms } = useQuery(basicPlatformRolloutSupportTypes(), {
    queryOptions: {
      enabled: open && !!existPlatforms.length,
    },
  });

  const supportedPlatforms = useMemo(() => {
    return platforms?.filter((platform) =>
      existPlatforms.includes(Number(platform.key)),
    );
  }, [existPlatforms, platforms]);

  useEffect(() => {
    if (open && supportedPlatforms) {
      setSelectedPlatforms(supportedPlatforms.map((platform) => platform.key));
      setIsAllSelected(true);
    }
  }, [open, supportedPlatforms]);

  useEffect(() => {
    if (open) {
      setSyncMainImages(showMainImageOption ?? false);
      setSyncDetailImages(showDetailImageOption ?? false);
    }
  }, [open, showMainImageOption, showDetailImageOption]);

  const handleCancel = () => {
    onConfirm?.();
    onClose();
  };

  const handleConfirm = () => {
    const hasSelectedSyncContent = syncMainImages || syncDetailImages;

    // 验证至少选择一个同步平台
    const hasSelectedPlatform = selectedPlatforms.length > 0;

    if (!hasSelectedSyncContent && !hasSelectedPlatform) {
      msgWarn('请至少选择一个同步内容和一个同步平台');
      return;
    }

    if (!hasSelectedSyncContent) {
      msgWarn('请至少选择一个同步内容');
      return;
    }

    if (!hasSelectedPlatform) {
      msgWarn('请至少选择一个同步平台');
      return;
    }

    onConfirm?.({
      platformTypes: selectedPlatforms,
      syncMainImages,
      syncDetailImages,
    });
    onClose();
  };

  // 处理平台选择
  const handleSelectedPlatform = useCallback(
    (key: string) => {
      setSelectedPlatforms((prev) => {
        if (prev.includes(key)) {
          // 如果已选中，则取消选中
          const newSelected = prev.filter((k) => k !== key);
          setIsAllSelected(false);
          return newSelected;
        } else {
          const newSelected = [...prev, key];
          // 检查是否全选
          setIsAllSelected(
            supportedPlatforms
              ? newSelected.length === supportedPlatforms.length
              : false,
          );
          return newSelected;
        }
      });
    },
    [supportedPlatforms],
  );

  // 处理全选/取消全选
  const handleSelectAll = useCallback(() => {
    if (isAllSelected) {
      setSelectedPlatforms([]);
      setIsAllSelected(false);
    } else {
      setSelectedPlatforms(
        supportedPlatforms?.map((platform) => platform.key) || [],
      );
      setIsAllSelected(true);
    }
  }, [isAllSelected, supportedPlatforms]);

  return (
    <Modal
      type="edit"
      size="xxl"
      title="同步电商平台铺货资料"
      open={open}
      footer={() => (
        <Flex gap={8} justify="end">
          <Button onClick={handleCancel}>暂不同步</Button>
          <Button type="primary" onClick={handleConfirm}>
            确定
          </Button>
        </Flex>
      )}
      onOk={handleConfirm}
      onCancel={onClose}
    >
      <Alert
        type="warning"
        className="px-base py-xs"
        description={
          <>
            <Flex>
              <Typography.Text className="text-warning">
                以下内容已更新，请选择将内容更新到对应的电商平台资料
              </Typography.Text>
            </Flex>
          </>
        }
      />
      <Flex vertical gap={8} className="w-full">
        <Flex className="mt-base">
          <Typography.Text>
            注意:同步后商品主图和详情图会覆盖原有的主图和详情图，【微信小店】【抖音】主图
            <Typography.Text className="text-error">
              不得少于3张
            </Typography.Text>
            ;不同平台主图和详情图规范不同，如果不满足平台要求会同步失败
          </Typography.Text>
        </Flex>

        <Flex gap={4} className="mt-[20px]">
          <Typography.Text>同步内容：</Typography.Text>
          <Flex gap={8}>
            <Condition visible={showMainImageOption}>
              <Checkbox
                checked={syncMainImages}
                onChange={(e) => setSyncMainImages(e.target.checked)}
              >
                同步主图
              </Checkbox>
            </Condition>

            <Condition visible={showDetailImageOption}>
              <Checkbox
                checked={syncDetailImages}
                onChange={(e) => setSyncDetailImages(e.target.checked)}
              >
                同步详情图
              </Checkbox>
            </Condition>
          </Flex>
        </Flex>
        <Flex gap={4} className="mb-[20px] mt-[20px]">
          <Typography.Text>同步平台：</Typography.Text>
          <Flex gap={8}>
            <Checkbox checked={isAllSelected} onChange={handleSelectAll}>
              全选
            </Checkbox>
          </Flex>
        </Flex>
        <PlatformRadioGroup
          platformOptions={supportedPlatforms}
          value={selectedPlatforms}
          onSelect={handleSelectedPlatform}
          multiple
        />
      </Flex>
    </Modal>
  );
};
