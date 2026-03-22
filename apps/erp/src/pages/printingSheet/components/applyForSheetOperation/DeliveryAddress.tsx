import {
  ColumnWidth,
  DeleteOutlined,
  EditableTable,
  Flex,
  msgWarn,
  Partition,
  PlusOutlined,
  Typography,
  type RcTableReference,
} from '@slt/base-ui';
import { v4 as uuidv4 } from 'uuid';
import {
  addressStreetTreeData,
  basicWarehouseQueryWarehouseLogisticsInfo,
  type PrintingBillReceiveAddressDetailRequest,
} from '@slt/services';
import { debounce } from 'lodash-es';
import { useMemo, useState, type LegacyRef } from 'react';
import { getAddressTableColumns } from './utils/constants';
import type { DeliveryAddressProps } from './types';
import type { CommonRecord } from '@slt/base-utils';
import { useMutation, useQuery } from '@slt/net-query';

const { Link } = Typography;

/** 收货地址 */
export const DeliveryAddress = (props: DeliveryAddressProps) => {
  const { id, value = [], onChange, deliveryAddressRef, type } = props;

  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const { mutate: mutateQueryWarehouseLogisticsInfo } = useMutation(
    basicWarehouseQueryWarehouseLogisticsInfo,
  );
  const { data: addressStreetData } = useQuery(addressStreetTreeData(), {
    noExpiration: true,
  });

  const addressData = useMemo(() => {
    if (!addressStreetData) {
      return [];
    }
    return addressStreetData[0].children ?? [];
  }, [addressStreetData]);

  const onRowDataChange = debounce(
    (
      row?: CommonRecord,
      list?: PrintingBillReceiveAddressDetailRequest[],
      changed?: PrintingBillReceiveAddressDetailRequest,
    ) => {
      if (!list) {
        return;
      }

      if (row?.receiveMethod === 1 && changed?.warehouseId?.value) {
        mutateQueryWarehouseLogisticsInfo({
          id: changed.warehouseId.value,
          type: 2,
        })
          .then((res) => {
            if (res.success && res.data) {
              const { contactName, mobile, cascadeNodeList, detailAddress } =
                res.data;
              const { id } = row;
              const newTableValue = list?.map((item) => {
                if (item.id === id) {
                  const newItem = { ...item };
                  if (contactName) {
                    newItem.contact = contactName;
                  }
                  if (mobile) {
                    newItem.mobile = mobile;
                  }
                  if (cascadeNodeList?.length) {
                    newItem.address = cascadeNodeList;
                  }
                  if (detailAddress) {
                    newItem.detailAddress = detailAddress;
                  }
                  return newItem;
                }
                return item;
              });
              onChange?.(newTableValue);
            }
          })
          .catch(() => {
            //
          });
      } else {
        list && onChange?.(list);
      }
    },
    200,
  );

  const handleAddRow = () => {
    onChange?.([
      ...value,
      {
        id: uuidv4(),
        receiveMethod: 1,
      },
    ]);
  };

  const handleDeleteRow = () => {
    if (!selectedKeys.length) {
      msgWarn('请选择要删除的行');
      return;
    }

    const filteredValue = value?.filter((item) => {
      return !selectedKeys.includes(item.id);
    });

    if (filteredValue?.length === 0) {
      msgWarn('至少保留一行数据');
      return;
    }

    onChange?.(filteredValue);
    setSelectedKeys([]);
  };

  return (
    <Partition title="收货地址" id={id}>
      {type !== 3 ? (
        <Flex gap={8}>
          <Link onClick={handleAddRow}>
            <PlusOutlined />
            添加行
          </Link>
          <Link onClick={handleDeleteRow}>
            <DeleteOutlined />
            删除行
          </Link>
        </Flex>
      ) : null}
      <EditableTable
        id="1745387554443"
        rowKey="id"
        ref={deliveryAddressRef as unknown as LegacyRef<RcTableReference>}
        resizableHeader
        pagination={false}
        columns={getAddressTableColumns({
          addressData,
        })}
        dataSource={value}
        handleSave={onRowDataChange}
        rowSelection={
          type !== 3
            ? {
                type: 'checkbox',
                columnWidth: ColumnWidth.Checkbox,
                selectedRowKeys: selectedKeys,
                onChange: (selectedRowKeys) => {
                  setSelectedKeys(selectedRowKeys as string[]);
                },
              }
            : undefined
        }
        virtual
        scroll={{ y: 300 }}
        showIndex
      />
    </Partition>
  );
};
