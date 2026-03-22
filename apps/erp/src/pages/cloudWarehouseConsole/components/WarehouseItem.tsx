import {
  Button,
  EditOutlined,
  FileTextOutlined,
  Flex,
  IconFont,
  message,
  Switch,
  Tag,
  Tooltip,
  Typography,
} from '@slt/base-ui';
import {
  cloudWarehouseDockingEnable,
  type CloudWarehouseDockingDTO,
} from '@slt/services';
import { twMerge } from 'tailwind-merge';
import { CloudWarehouseSetting } from './cloudWarehouseSetting/CloudWarehouseSetting';
import { useMutation } from '@slt/net-query';
import { AppKeyConfigTypeEnum } from '../utils';
import { useEffect, useRef, useState } from 'react';
import { useCloudWarehouseConsoleContext } from '../context/store';
import { OperationLogModal, type OperationLogModalRef } from '@slt/biz-ui';
import { routerMap } from '@/router/routerMap';
import { SystemLogType } from '@slt/utils';

interface Props {
  isActive?: boolean;
  data: CloudWarehouseDockingDTO;
  onChange?: (data: CloudWarehouseDockingDTO) => void;
}

export const WarehouseItem = (props: Props) => {
  const { isActive, data, onChange } = props;
  const {
    id,
    warehouseName,
    ownerNo,
    dockingWarehouseNo,
    appKeyConfigName,
    enable: propsEnable,
    success,
  } = data;

  const [enable, setEnable] = useState(propsEnable);
  const logModalRef = useRef<OperationLogModalRef>(null);
  const { reload } = useCloudWarehouseConsoleContext();

  useEffect(() => {
    setEnable(propsEnable);
  }, [propsEnable]);

  const { mutate: enableMutate, isMutating } = useMutation(
    cloudWarehouseDockingEnable,
  );

  const handleEnableChange = async (checked: boolean) => {
    const { success, data: resData } = await enableMutate({
      configType: AppKeyConfigTypeEnum.WMS,
      id,
      enable: checked,
    });

    if (success && resData) {
      message.success('操作成功');
      setEnable(checked);
      reload();
    }
  };

  return (
    <Flex
      vertical
      gap={8}
      className={twMerge(
        'cursor-pointer rounded border border-solid border-border px-sm py-xs',
        isActive && 'border-blue-6',
      )}
      onClick={() => onChange?.(data)}
    >
      <Flex gap={8} align="center" className="w-full">
        <Flex gap={8} align="center" flex={1} className="w-0">
          <Typography.Text ellipsis className="text-base font-strong">
            {warehouseName}
          </Typography.Text>
          <CloudWarehouseSetting
            id={id}
            trigger={<EditOutlined size={16} className="cursor-pointer" />}
          />
          <Tooltip title="日志">
            <Button
              icon={<FileTextOutlined />}
              size="small"
              type="text"
              className="hover:!text-primary"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                logModalRef.current?.showModal();
              }}
            />
          </Tooltip>
        </Flex>
        <Switch
          size="small"
          checked={enable}
          loading={isMutating}
          onChange={handleEnableChange}
        />
      </Flex>
      <Flex justify="space-between" align="flex-end">
        <Flex vertical gap={8} className={!success ? 'w-[80%]' : 'w-full'}>
          <Flex>
            <Typography.Text className="flex-none">货主编码：</Typography.Text>
            <Typography.Text ellipsis={{ tooltip: true }}>
              {ownerNo || '-'}
            </Typography.Text>
          </Flex>
          <Flex>
            <Typography.Text className="flex-none">云仓系统：</Typography.Text>
            <Flex className="w-0 flex-1">
              <Tag color="processing" className="max-w-full">
                <Flex align="center">
                  <Typography.Text
                    className="text-[unset]"
                    ellipsis={{ tooltip: true }}
                  >
                    {appKeyConfigName || '-'}
                  </Typography.Text>
                </Flex>
              </Tag>
            </Flex>
          </Flex>
          <Flex>
            <Typography.Text className="flex-none">仓库编码：</Typography.Text>
            <Typography.Text ellipsis={{ tooltip: true }}>
              {dockingWarehouseNo || '-'}
            </Typography.Text>
          </Flex>
        </Flex>
        {!success ? (
          <Flex flex="none" vertical align="center">
            <IconFont type="icon-jingshi" className="text-[36px]" />
            <Typography.Text className="text-gold-6">调用失败</Typography.Text>
          </Flex>
        ) : null}
      </Flex>
      <OperationLogModal
        hideBtn
        ref={logModalRef}
        id={id}
        operateModule={routerMap.cloudWarehouseConsole.name}
        searchSource={SystemLogType.ERP}
        tableId="1742378668"
      />
    </Flex>
  );
};
