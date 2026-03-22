import { TextItemEdit } from '@/components/biz';
import { OrderMarkTag } from '@/pages/order/components/orderMarkTag/OrderMarkTag';
import type { TableColumnType } from '@slt/base-ui';
import { ColumnWidth, Tag, TypographyV2 } from '@slt/base-ui';
import {
  omsAfterSalesUpdateLogistics,
  omsAfterSalesUpdateType,
  type AfterSaleOrderDetailDTO,
  type OmsAfterSaleMapListSelectInputVO,
} from '@slt/services';
import { AfterSalesBusinessTypeView, enumToOptions } from '@slt/utils';
import { OrderDetails } from '@/pages/orderDetails/OrderDetails';
import { OrderDetails as AfterSaleDetails } from '@/pages/afterSaleOrderManagement/afterSaleOrderDetail/OrderDetails';
import { ReturnedStatus } from '@/pages/afterSaleOrderManagement/afterSaleOrderDetail/type';
import { AfterSalesBusinessTypeColor } from '@/pages/afterSaleOrderManagement/types';
import { AfterSaleOrderPermission } from '@/pages/afterSaleOrderManagement/permission';
import { OrderStatus } from '@/pages/afterSaleOrderManagement/afterSaleOrderList/constants';

export const getColumns = (props: {
  onReload: () => void;
  dataEnum?: OmsAfterSaleMapListSelectInputVO;
  editAuthAble: boolean;
}): TableColumnType<AfterSaleOrderDetailDTO>[] => {
  const { onReload, dataEnum, editAuthAble } = props;
  return [
    {
      width: ColumnWidth.Action,
      title: '标记',
      dataIndex: 'orderMark',
      key: 'orderMark',
      render: (_, record) => (
        <OrderMarkTag orderMarkList={record.orderMarkList} />
      ),
    },
    {
      width: ColumnWidth.Action,
      title: '售后订单号',
      dataIndex: 'id',
      key: 'id',
      render: (_, record) => {
        return record.id ? (
          <AfterSaleDetails saleOrderId={record.id} text={record.id} copyable />
        ) : null;
      },
      batchCopy: true,
      sort: true,
    },

    {
      width: ColumnWidth.Common,
      title: '售后状态',
      dataIndex: 'afterSaleStatusCaption',
      key: 'afterSaleStatusCaption',
    },
    {
      width: ColumnWidth.Remark,
      title: '系统售后类型',
      dataIndex: 'afterSaleTypeCaption',
      key: 'afterSaleTypeCaption',
      render: (value, record) => {
        const { afterSaleType, afterSaleTypeCaption } = record;

        return (
          <TextItemEdit
            isEditAble={false}
            authId={AfterSaleOrderPermission.编辑}
            request={omsAfterSalesUpdateType}
            value={{
              label: afterSaleTypeCaption,
              value: `${afterSaleType}`,
            }}
            labelInValue
            extraParams={{
              afterSaleOrderIdList: [record?.id],
            }}
            textRender={
              <Tag
                color={AfterSalesBusinessTypeColor[afterSaleType]}
                className="rounded-sm"
              >
                {value}
              </Tag>
            }
            textClassName="text-description"
            onOk={() => {
              onReload();
            }}
            configForm={{
              type: 'select',
              fieldProps: {
                options: enumToOptions(AfterSalesBusinessTypeView),
                fieldNames: {
                  label: 'label',
                  value: 'value',
                },
                searchKey: 'label',
              },
              formItemProps: {
                name: 'afterSaleType',
                rules: [{ required: true, message: '请选择售后类型' }],
              },
            }}
          />
        );
      },
    },

    {
      width: ColumnWidth.Remark,
      title: '退货状态',
      dataIndex: 'returnStatusCaption',
      key: 'returnStatusCaption',
      render: (value) => {
        return (
          <TypographyV2.Text
            className={value === '全部收货' ? 'text-success' : ''}
          >
            {value}
          </TypographyV2.Text>
        );
      },
    },
    {
      width: ColumnWidth.Action,
      title: '退货物流公司',
      dataIndex: 'returnLogisticsName',
      key: 'returnLogisticsName',
      render: (_, record) => {
        const { returnStatus, returnLogisticsName } = record;
        if (returnStatus === ReturnedStatus.SellerNotGoods && editAuthAble) {
          return (
            <TextItemEdit
              value={{
                label: returnLogisticsName!,
                value: returnLogisticsName!,
              }}
              isEditAble={false}
              request={omsAfterSalesUpdateLogistics}
              extraParams={{
                afterSaleOrderIdList: [record?.id],
                returnLogisticsNo: record?.returnLogisticsNo,
              }}
              onOk={() => onReload?.()}
              labelInValue
              isAutoBlur
              textClassName="text-description"
              configForm={{
                type: 'returnLogisticsCompanySelect',
                fieldProps: {
                  labelInValue: true,
                  fieldNames: {
                    label: 'logisticsName',
                    value: 'logisticsName',
                  },
                },
                formItemProps: {
                  name: 'returnLogisticsName',
                },
              }}
            />
          );
        } else {
          return (
            <TypographyV2.Text>{returnLogisticsName || '-'}</TypographyV2.Text>
          );
        }
      },
    },
    {
      width: ColumnWidth.Action,
      title: '退货物流单号',
      dataIndex: 'returnLogisticsNo',
      key: 'returnLogisticsNo',
      render: (_, record) => {
        const { returnStatus, returnLogisticsNo } = record;
        if (returnStatus === ReturnedStatus.SellerNotGoods && editAuthAble) {
          return (
            <TextItemEdit
              value={returnLogisticsNo || ''}
              request={omsAfterSalesUpdateLogistics}
              extraParams={{
                afterSaleOrderIdList: [record?.id],
                returnLogisticsName: record?.returnLogisticsName,
              }}
              isEditAble={false}
              onOk={() => onReload?.()}
              textClassName="text-description"
              configForm={{
                type: 'input',
                formItemProps: {
                  name: 'returnLogisticsNo',
                },
              }}
            />
          );
        } else {
          return (
            <TypographyV2.Text>{returnLogisticsNo || '-'}</TypographyV2.Text>
          );
        }
      },
    },

    {
      width: ColumnWidth.Action,
      title: '换货/补发订单号',
      dataIndex: 'reissueSaleOrderId',
      key: 'reissueSaleOrderId',
      sort: true,
      render: (_, record) => {
        return record?.reissueSaleOrderId ? (
          <OrderDetails
            saleOrderId={record?.reissueSaleOrderId}
            text={record?.reissueSaleOrderId}
            copyable
          />
        ) : null;
      },
      batchCopy: true,
    },

    {
      width: 'time',
      title: '申请时间',
      dataIndex: 'platformApplyTime',
      key: 'platformApplyTime',
      sort: true,
    },
  ];
};
