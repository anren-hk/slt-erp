import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  Button,
  SysTooltip,
  Typography,
  msgSuccess,
  type IUploadFile,
} from '@slt/base-ui';
import { ImportBusinessType, BatchDropdown, ImportButton } from '@slt/biz-ui';

import { useMutation } from '@slt/net-query';
import {
  omsSaleOrderDeliveryImport,
  omsSaleOrderDeliveryReImport,
} from '@slt/services';
import { useCallback } from 'react';

type Props = {
  /** 是否为扫描发货页
   * @default true
   */
  isScanShipment?: boolean;
  /** 导入操作 业务类型 */
  businessType?: ImportBusinessType;
};

/**
 * @name 扫描发货/打单发货-导入发货弹窗
 */
export const ImportShipmentModal = (props: Props) => {
  const { isScanShipment, businessType } = props;
  const { openTab } = useOpenTab();
  const { mutate: importAsync } = useMutation(omsSaleOrderDeliveryImport);
  const { mutate: reImportAsync } = useMutation(omsSaleOrderDeliveryReImport);
  const toImportResultPage = useCallback(() => {
    openTab(routerMap.importResult.route, {
      search: isScanShipment ? { businessType } : {},
    });
  }, [businessType, openTab, isScanShipment]);

  const handleImportOk = useCallback(
    async (
      fileInfo: IUploadFile | undefined,
      cb?: () => void,
      type?: 'import' | 'reImport',
    ) => {
      const { url, size, name = '' } = fileInfo || {};
      if (!url || !size) {
        return;
      }

      const res = await (type === 'import'
        ? importAsync({
            fileName: name,
            fileSize: size,
            fileUrl: url,
          })
        : reImportAsync({ fileName: name, fileSize: size, fileUrl: url }));

      if (res.success) {
        cb?.();
        msgSuccess(
          <Typography.Text>
            操作成功，
            <Typography.Link onClick={toImportResultPage}>
              导入结果查询
            </Typography.Link>
          </Typography.Text>,
        );
      }
    },
    [importAsync, toImportResultPage, reImportAsync],
  );
  const getTooltip = useCallback((type: 'import' | 'reImport') => {
    return type === 'import'
      ? [
          {
            text: '导入模板中内部订单号和线上交易单号必填其一，物流公司和物流单号必填',
          },
          {
            text: '一次导入数据不超过10000行，超出请分多次导入',
          },
        ]
      : [
          {
            text: '所有红色字段必填',
          },
          {
            text: '只能对已发货的订单操作重新发货',
          },
          {
            text: '重新发货可能存在线上失败的情况，请注意和买家沟通清楚',
          },
        ];
  }, []);

  const shipmentButton = useCallback(
    (type: 'import' | 'reImport', businessType: ImportBusinessType) => {
      return (
        <ImportButton
          title={type === 'import' ? '导入发货' : '导入重新发货'}
          importBtnText={{ add: '导入发货' }}
          businessType={businessType}
          importDesc={getTooltip(type)}
          onOk={(fileInfo, cb) => handleImportOk(fileInfo, cb, type)}
          customImportElement={(openModal: () => void) => {
            return (
              <Typography.Link
                onClick={() => {
                  openModal();
                }}
              >
                {type === 'import' ? '导入发货' : '导入重新发货'}
              </Typography.Link>
            );
          }}
        />
      );
    },
    [getTooltip, handleImportOk],
  );

  return (
    <BatchDropdown
      title="导入发货"
      customItems={{
        after: [
          {
            key: '1',
            label: shipmentButton('import', ImportBusinessType.导入发货),
            authId: isScanShipment ? '2123' : '2127',
          },
          ...(!isScanShipment
            ? [
                {
                  key: '2',
                  label: shipmentButton(
                    'reImport',
                    ImportBusinessType.导入重新发货,
                  ),
                  authId: '2247',
                },
              ]
            : []),
          {
            key: '3',
            label: (
              <Typography.Link onClick={toImportResultPage}>
                导入结果查询
              </Typography.Link>
            ),
            authId: '2118',
          },
        ],
      }}
    />
  );
};
