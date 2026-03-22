import {
  genWarehouseBaseInfoConfigs,
  warehouseCollectionInfoConfigs,
  warehouseSendInfoConfigs,
  WarehouseSettingsModal,
} from '@/components/biz';
import {
  Button,
  ConfigForm,
  DownOutlined,
  Dropdown,
  Flex,
  Partition,
  PartitionFormPage,
  QuestionCircleOutlined,
  Tooltip,
} from '@slt/base-ui';
import { useWarehouseSaveOrUpdate } from './useWarehouseSaveOrUpdate';
import { useState } from 'react';
import { authIdsMap } from '@/constants/authIds';

type Props = {
  type: 'add' | 'edit';
};

export const WarehouseMgmtForm = (props: Props) => {
  const { type } = props;
  const {
    handleSave,
    handleCancel,
    handleCloseRefresh,
    form,
    isLoading: saveLoading,
    isMutating: echoLoading,
    echoFormValues,
    onWarehouseNameBlur,
  } = useWarehouseSaveOrUpdate({
    onAddSuccess: (id) => {
      setWarehouseId(id);
      setSettingModalOpen(true);
    },
  });

  const [settingModalOpen, setSettingModalOpen] = useState(false);
  const [warehouseType, setWarehouseType] = useState<'oms' | 'wms'>('oms'); // 根据实际业务逻辑判断
  const [warehouseId, setWarehouseId] = useState<string | undefined>();

  const items = [
    {
      key: 'cloud',
      authId: authIdsMap.cloudWarehouseConsole.addWms,
      label: (
        <Flex gap="small">
          <span>保存并绑定云仓</span>
          <Tooltip title="绑定云仓后，该仓库的单据将推送给对应云仓。">
            <QuestionCircleOutlined />
          </Tooltip>
        </Flex>
      ),
      onClick: () => {
        setWarehouseType('wms');
        //  新增成功以后需要后端返回这个仓库的信息
        void handleSave(type);
      },
    },
    {
      key: 'owner',
      authId: authIdsMap.cloudWarehouseConsole.addOms,
      label: (
        <Flex gap="small">
          <span>保存并绑定货主</span>
          <Tooltip title="绑定货主后，外部ERP可通过奇门推送订单及售后单到系统中。">
            <QuestionCircleOutlined />
          </Tooltip>
        </Flex>
      ),
      onClick: () => {
        setWarehouseType('oms');
        void handleSave(type);
      },
    },
  ];

  return (
    <>
      <PartitionFormPage
        formProps={{
          form,
          autoFocusField: true,
          labelWidth: 100,
          id: 'warehouseForm',
          labelAlign: 'right',
          loading: echoLoading,
          initialValues: echoFormValues,
        }}
        footer={
          <Flex justify="end" gap={8} className="w-full">
            <Button size="large" onClick={handleCancel}>
              取消
            </Button>

            {type === 'edit' ? (
              <Button
                size="large"
                type="primary"
                onClick={() => handleSave(type)}
                loading={saveLoading}
              >
                保存
              </Button>
            ) : (
              <div>
                <Dropdown.Button
                  type="primary"
                  icon={<DownOutlined />}
                  onClick={() => handleSave('common')}
                  menu={{
                    items: items,
                  }}
                >
                  保存
                </Dropdown.Button>
              </div>
            )}
          </Flex>
        }
      >
        <Partition title="基础信息">
          <ConfigForm
            proportion={4}
            isShowAll
            list={genWarehouseBaseInfoConfigs({ onWarehouseNameBlur })}
          />
        </Partition>
        <Partition title="寄件信息">
          <ConfigForm
            proportion={4}
            isShowAll
            list={warehouseSendInfoConfigs}
          />
        </Partition>
        <Partition title="收件信息">
          <ConfigForm
            proportion={4}
            isShowAll
            list={warehouseCollectionInfoConfigs}
          />
        </Partition>
      </PartitionFormPage>

      <WarehouseSettingsModal
        type={warehouseType}
        showDefaultWarehouse
        open={settingModalOpen}
        warehouseId={warehouseId}
        onCancel={() => {
          setSettingModalOpen(false);
          setWarehouseId(undefined);
          handleCloseRefresh();
        }}
        onSuccess={() => {
          setSettingModalOpen(false);
          setWarehouseId(undefined);
        }}
      />
    </>
  );
};
