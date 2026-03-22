import {
  Button,
  Flex,
  Form,
  InputNumber,
  LinkButton,
  PopoverFormItem,
  Table,
  TableOperationGroup,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { useStyles } from '../style';
import { inputNumberProps, priceInputNumberWidth } from '@/constants/fare';
import { formatRegionName } from '@/components/biz/fareCalculate/utils';
import type { RegionItem } from '@slt/services';
import { produce } from 'immer';
import { useMemo } from 'react';
import { DesignateRegionModal } from '@/components/biz/designateRegionModal/DesignateRegionModal';
import type { RegionTreeOption } from '@slt/biz-ui';

interface Props {
  disabled?: boolean;
}

export const FareFreeShip = ({ disabled }: Props) => {
  const form = Form.useFormInstance();
  const { styles } = useStyles();

  const fareFreeShip = Form.useWatch('fareFreeShip', form);
  const limitRegionList = Form.useWatch('limitRegionList', form);

  /** 满足条件包邮和限售区域互斥 */
  const regionKeys = useMemo(() => {
    const keys: string[] = [];

    [...(limitRegionList || []), ...(fareFreeShip || [])]?.forEach(
      (item: any) => {
        const regionKeys =
          item.regionList?.map(
            (region: RegionItem) =>
              region.districtId || region.cityId || region.provinceId,
          ) || [];

        keys.push(...regionKeys);
      },
    );

    return keys;
  }, [fareFreeShip, limitRegionList]);

  const handleAddRegion = (value: RegionItem[]) => {
    const fareFreeShip = form.getFieldValue('fareFreeShip') || [];
    const newValue = produce(fareFreeShip, (draft: any) => {
      draft.push({
        regionList: value,
      });
    });

    form.setFieldValue('fareFreeShip', newValue);
  };

  const handleEditRegion = (index: number, value: RegionItem[]) => {
    const fareFreeShip = form.getFieldValue('fareFreeShip');
    const newValue = produce(fareFreeShip, (draft: any) => {
      draft[index].regionList = value;
    });

    form.setFieldValue('fareFreeShip', newValue);
  };

  const handleDeleteRegion = (index: number) => {
    const fareFreeShip = form.getFieldValue('fareFreeShip');
    const value = produce(fareFreeShip, (draft: any) => {
      draft.splice(index, 1);
    });

    form.setFieldValue('fareFreeShip', value);
  };

  const columns: TableColumnType<any>[] = [
    {
      title: '包邮地区',
      key: 'regionList',
      width: 400,
      render: (_: any, _record: any, index: number) => {
        const value: RegionItem[] = form.getFieldValue([
          'fareFreeShip',
          index,
          'regionList',
        ]);

        const regionName = formatRegionName(value);

        return (
          <Typography.Paragraph
            className="!mb-0 w-full"
            ellipsis={{ rows: 2, tooltip: true }}
          >
            {regionName}
          </Typography.Paragraph>
        );
      },
    },
    {
      title: '包邮条件',
      key: 'freeShipCondition',
      render: (_: any, __: any, index: number) => {
        return (
          <Flex gap={4} align="center">
            <Typography.Text>满</Typography.Text>
            <PopoverFormItem
              name={[index, 'freeShipCondition']}
              rules={[{ required: true, message: '请输入包邮条件' }]}
            >
              <InputNumber
                placeholder="请输入"
                {...inputNumberProps.price}
                style={{ width: priceInputNumberWidth }}
              />
            </PopoverFormItem>
            <Typography.Text>元，包邮</Typography.Text>
          </Flex>
        );
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: any, __: any, index: number) => {
        const regionList = form.getFieldValue([
          'fareFreeShip',
          index,
          'regionList',
        ]);

        const currentRegionKeys: string[] =
          regionList?.map(
            (region: RegionItem) =>
              region.districtId || region.cityId || region.provinceId,
          ) ?? [];

        const disabledValue = regionKeys?.filter(
          (key) => !currentRegionKeys?.includes(key),
        );

        const defaultValue = regionList?.map((item: RegionItem) => {
          const value: RegionTreeOption[] = [
            {
              value: item.provinceId,
              label: item.province,
            },
          ];

          if (item.cityId && item.city) {
            value.push({
              value: item.cityId,
              label: item.city,
            });

            if (item.districtId && item.district) {
              value.push({
                value: item.districtId,
                label: item.district,
              });
            }
          }

          return value;
        });

        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <Typography.Link onClick={() => handleDeleteRegion(index)}>
                    删除
                  </Typography.Link>
                ),
                key: 'delete',
                show: !disabled,
              },
              {
                label: (
                  <DesignateRegionModal
                    title="包邮地区设置"
                    trigger={<Typography.Link>修改地区</Typography.Link>}
                    defaultValue={defaultValue}
                    disabledValue={disabledValue}
                    onChange={(value) => handleEditRegion(index, value)}
                  />
                ),
                key: 'update',
                show: !disabled,
              },
            ]}
          />
        );
      },
    },
  ];

  return (
    <Flex vertical>
      <Flex gap={24} align="center" className="pb-xs pt-xxs">
        <Typography.Text className="text-description">
          指定区域设置满X元包邮，满足包邮条件优先按照包邮计算不满足时按照阶梯价格计算
        </Typography.Text>
        {!disabled ? (
          <DesignateRegionModal
            trigger={<LinkButton sceneType="add">添加地区</LinkButton>}
            title="包邮地区设置"
            disabledValue={regionKeys}
            onChange={handleAddRegion}
          />
        ) : null}
      </Flex>
      <Form.List name="fareFreeShip">
        {(fields) => (
          <Table
            id="1733217924099"
            className={styles.fareFormList}
            resizableHeader={false}
            columnsSetting={false}
            dataSource={fields}
            columns={columns}
            pagination={false}
            rowKey={(field) => field.key}
          />
        )}
      </Form.List>
    </Flex>
  );
};
