import {
  Typography,
  Modal,
  msgError,
  Flex,
  msgWarn,
  GoodsImage,
  TypographyV2,
  Alert,
  EditableTable,
  type EditableTableRef,
  getSpecialCounts,
  msgInfo,
  Tag,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  basicUpdateOnlineSkuCode,
  type BasicItemMatchingDTO,
} from '@slt/services';
import { useState, type RefObject, useMemo, useRef, useCallback } from 'react';
import type { BizTableRef } from '@slt/biz-ui';

import { PlatformTypeEnum } from '@slt/utils';
import { DeleteFlag } from '../../enum';
import type { ProgressModalRef } from './ProgressModal';
import type { CommonRecord } from '@slt/base-utils';
import { ProgressModal } from './ProgressModal';

const supportedPlatforms = [
  PlatformTypeEnum.淘宝,
  PlatformTypeEnum.天猫,
  PlatformTypeEnum.抖音,
  PlatformTypeEnum.快手,
  PlatformTypeEnum.拼多多,
  PlatformTypeEnum.小红书,
];

interface Props {
  tableRef: RefObject<BizTableRef<BasicItemMatchingDTO>>;
}

const platformSpecCodeLimits = {
  [PlatformTypeEnum.淘宝]: { maxChars: 64, maxBytes: '' },
  [PlatformTypeEnum.天猫]: { maxChars: 64, maxBytes: '' },
  [PlatformTypeEnum.抖音]: { maxChars: 64, maxBytes: 128 },
  [PlatformTypeEnum.快手]: { maxChars: 64, maxBytes: 128 },
  [PlatformTypeEnum.拼多多]: { maxChars: 100, maxBytes: '' },
  [PlatformTypeEnum.小红书]: { maxChars: 30, maxBytes: 60 },
};

export const ModifyStoreSpecificationCode = (props: Props) => {
  const { tableRef } = props;

  const [dataSource, setDataSource] = useState<BasicItemMatchingDTO[]>([]);
  const editableTableRef = useRef<EditableTableRef>(null);
  const [taskId, setTaskId] = useState('');

  const [showFailedModal, setShowFailedModal] = useState(false);

  const { mutate: updateMutate } = useMutation(basicUpdateOnlineSkuCode);

  const progressModalRef = useRef<ProgressModalRef>(null);

  const handleBatchGenerate = () => {
    const selectedRows =
      tableRef.current?.getSelectedRows()?.selectedRows || [];
    if (selectedRows.length === 0) {
      msgWarn('请先勾选店铺商品');
      return;
    }

    //支持操作的平台
    const supportedPlatformRows = selectedRows.filter((row) =>
      supportedPlatforms.includes(row.platformType!),
    );

    // 未删除的规格
    const nonDeletedRows = selectedRows.filter(
      (row) => row.deleteFlag === DeleteFlag.未删除,
    );

    // 支持平台且未删除的规格
    const validRows = selectedRows.filter(
      (row) =>
        supportedPlatforms.includes(row.platformType!) &&
        row.deleteFlag === DeleteFlag.未删除,
    );

    const unsupportedPlatformRows = selectedRows.filter(
      (row) => !supportedPlatforms.includes(row.platformType!),
    );

    const allUnsupportedPlatform = supportedPlatformRows.length === 0;

    const allDeleted = nonDeletedRows.length === 0;

    if (allDeleted) {
      msgError('所选店铺商品规格均已删除，暂不支持操作，请重新选择！');
      return;
    }

    if (allUnsupportedPlatform) {
      msgError('所选店铺商品的平台暂不支持操作，请重新选择！');
      return;
    }

    // 如果存在不支持的平台商品或已删除的商品规格，则过滤并提示
    if (
      unsupportedPlatformRows.length > 0 ||
      (selectedRows.length > 0 && nonDeletedRows.length !== selectedRows.length)
    ) {
      msgInfo('已为您自动过滤暂不支持修改的平台商品和已删除的平台商品规格');
    }

    setDataSource(
      validRows.map((row) => {
        return { ...row, updatePlatformSkuNo: row.platformSkuNo };
      }),
    );

    setShowFailedModal(true);
  };

  const columns = useMemo(() => {
    return [
      {
        width: 60,
        title: '序号',
        dataIndex: 'rowIndex',
        key: 'rowIndex',
        render: (_: any, index: number) => (index ?? 0) + 1,
      },
      {
        title: '店铺名称',
        editable: false,
        dataIndex: 'siteShopName',
        key: 'siteShopName',
        render: (record: { platformLogoUrl: string; siteShopName: string }) => {
          const { platformLogoUrl, siteShopName } = record;

          if (!platformLogoUrl) {
            return siteShopName;
          }

          return (
            <Flex gap={4} align="center">
              <Flex className="flex-none">
                <GoodsImage
                  src={platformLogoUrl}
                  width={18}
                  height={18}
                  className="flex rounded-full object-cover"
                  preview={false}
                />
              </Flex>
              <TypographyV2.Text
                ellipsis
                className="flex-1"
                title={siteShopName}
              >
                {siteShopName}
              </TypographyV2.Text>
            </Flex>
          );
        },
      },
      {
        title: '图片',
        editable: false,
        dataIndex: 'platformItemImage',
        key: 'platformItemImage',
        render: (record: { platformItemImage: string }) => {
          if (!record?.platformItemImage) {
            return '-';
          }

          return <GoodsImage src={record?.platformItemImage} size="small" />;
        },
      },
      {
        title: '店铺商品ID',
        editable: false,
        key: 'platformItemId',
        dataIndex: 'platformItemId',
      },
      {
        title: '店铺商品编码',
        editable: false,
        key: 'platformItemNo',
        dataIndex: 'platformItemNo',
      },
      {
        title: '店铺商品名称',
        editable: false,
        key: 'platformItemName',
        dataIndex: 'platformItemName',
      },
      {
        title: '店铺规格ID',
        editable: false,
        key: 'platformSkuId',
        dataIndex: 'platformSkuId',
      },
      {
        title: '店铺规格名称',
        editable: false,
        key: 'platformSkuName',
        dataIndex: 'platformSkuName',
      },
      {
        title: '原店铺规格编码',
        editable: false,
        key: 'platformSkuNo',
        dataIndex: 'platformSkuNo',
      },

      {
        title: '修改后',
        titleRender: (text: string) => {
          return (
            <Flex gap={4}>
              <Typography.Text type="danger">*</Typography.Text>

              {text}
            </Flex>
          );
        },
        dataIndex: 'updatePlatformSkuNo',
        key: 'updatePlatformSkuNo',
        fixed: 'right',
        valueType: 'input',
        width: 200,

        formItemProps: {
          rulesWithRecord: (record: { platformType: number }) => {
            return [
              {
                validator: (_: any, value: string) => {
                  const len = getSpecialCounts(value || '');

                  if (!len) {
                    return Promise.reject(new Error('请输入店铺规格编码'));
                  }

                  const platformLimit =
                    platformSpecCodeLimits[
                      record.platformType as keyof typeof platformSpecCodeLimits
                    ];
                  if (platformLimit.maxBytes) {
                    if (len > Number(platformLimit.maxBytes)) {
                      return Promise.reject(
                        new Error(
                          `最多填写${platformLimit.maxChars}个字（${platformLimit.maxBytes}个字符）`,
                        ),
                      );
                    }
                  } else {
                    if (value.length > Number(platformLimit.maxChars)) {
                      return Promise.reject(
                        new Error(`最多填写${platformLimit.maxChars}个字`),
                      );
                    }
                  }

                  return Promise.resolve();
                },
              },
            ];
          },

          validateTrigger: 'onChange',
        },
      },
    ];
  }, []);

  const submit = useCallback(async () => {
    const isValid = await editableTableRef.current?.validateFields();
    if (!isValid) {
      msgError('请完善信息');
      return;
    }

    const res = await updateMutate({
      updateOnlineSkuCodeInfoDTOList: dataSource?.map((row) => {
        return {
          shopId: row.shopId,
          platformItemId: row.platformItemId!,
          platformSkuId: row.platformSkuId,
          updatePlatformSkuNo: row.updatePlatformSkuNo!,
        };
      }),
    });
    if (res?.data) {
      setTaskId(res?.data);
      setShowFailedModal(false);
      progressModalRef?.current?.showModal();
    }
  }, [dataSource, updateMutate]);

  const handleSave = useCallback(
    (
      record: CommonRecord | undefined,
      list: BasicItemMatchingDTO[] | undefined,
    ) => {
      setDataSource(list as BasicItemMatchingDTO[]);
    },
    [],
  );

  return (
    <>
      <Typography.Text onClick={handleBatchGenerate}>
        修改店铺商品规格编码
      </Typography.Text>

      <Modal
        title="更新店铺商品规格编码"
        type="edit"
        open={showFailedModal}
        onCancel={() => setShowFailedModal(false)}
        width={1200}
        onOk={submit}
        okText="立即更新"
        cancelText="取消"
      >
        <Alert
          type="info"
          message={
            <Flex vertical>
              <Typography.Text>
                1、支持平台：抖音、快手、拼多多、淘宝、天猫、小红书，修改后请移步至平台查看数据，以平台数据为准
              </Typography.Text>
              <Typography.Text className="text-[#007AFF]">
                2、如果修改店铺规格编码后，不论是手工对应还是自动对应，系统会自动解绑对应关系，按新的规格编码重新执行对应逻辑
              </Typography.Text>
            </Flex>
          }
        />
        <Flex vertical gap={16}>
          <EditableTable
            ref={editableTableRef}
            columnsSetting
            resizableHeader
            id="modifyStoreSpecificationCode"
            scroll={{
              y: 500,
            }}
            rowKey="rowIndex"
            dataSource={dataSource}
            columns={columns}
            pagination={false}
            handleSave={handleSave}
            virtual
            showPopoverFormItem
          />
        </Flex>
      </Modal>
      <ProgressModal
        ref={progressModalRef}
        taskId={taskId}
        taskProgressAllFinishedHandle={() => tableRef?.current?.reload()}
      />
    </>
  );
};

export default ModifyStoreSpecificationCode;
