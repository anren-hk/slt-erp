import {
  Button,
  Flex,
  Form,
  LinkButton,
  Table,
  TableOperationGroup,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { useStyles } from '../style';
import { formatRegionName } from '@/components/biz/fareCalculate/utils';
import type { RegionItem } from '@slt/services';
import { produce } from 'immer';
import { useMemo } from 'react';
import { DesignateRegionModal } from '@/components/biz/designateRegionModal/DesignateRegionModal';
import type { RegionTreeOption } from '@slt/biz-ui';

interface Props {
  disabled?: boolean;
}

export const FareLimitRegion = ({ disabled }: Props) => {
  const form = Form.useFormInstance();
  const { styles } = useStyles();

  const limitRegionList = Form.useWatch('limitRegionList', form);
  const fareCalculate = Form.useWatch('fareCalculate', form);
  const fareFreeShip = Form.useWatch('fareFreeShip', form);

  /** 限售区域和满足条件包邮、运费指定区域互斥 */
  const regionKeys = useMemo(() => {
    const keys: string[] = [];

    [
      ...(limitRegionList || []),
      ...(fareCalculate || []),
      ...(fareFreeShip || []),
    ]?.forEach((item: any) => {
      const regionKeys =
        item.regionList?.map(
          (region: RegionItem) =>
            region.districtId || region.cityId || region.provinceId,
        ) || [];

      keys.push(...regionKeys);
    });

    return keys;
  }, [limitRegionList, fareCalculate, fareFreeShip]);

  const handleAddRegion = (value: RegionItem[]) => {
    const limitRegionList = form.getFieldValue('limitRegionList') || [];
    const newValue = produce(limitRegionList, (draft: any) => {
      draft.push({
        regionList: value,
      });
    });

    form.setFieldValue('limitRegionList', newValue);
  };

  const handleDeleteRegion = () => {
    form.setFieldValue('limitRegionList', []);
  };

  const handleEditRegion = (index: number, value: RegionItem[]) => {
    const limitRegionList = form.getFieldValue('limitRegionList');
    const newValue = produce(limitRegionList, (draft: any) => {
      draft[index].regionList = value;
    });

    form.setFieldValue('limitRegionList', newValue);
  };

  const columns: TableColumnType<any>[] = [
    {
      title: '限售地区',
      key: 'regionList',
      render: (_: any, _record: any, index: number) => {
        const value: RegionItem[] = form.getFieldValue([
          'limitRegionList',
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
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: any, __: any, index: number) => {
        const regionList = form.getFieldValue([
          'limitRegionList',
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
                  <Typography.Link onClick={() => handleDeleteRegion()}>
                    删除
                  </Typography.Link>
                ),
                key: 'delete',
                show: !disabled,
              },
              {
                label: (
                  <DesignateRegionModal
                    trigger={<Typography.Link>修改地区</Typography.Link>}
                    title="限售地区设置"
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
          收货地址在限售区域内的买家将无法完成下单
        </Typography.Text>
        {!disabled && !limitRegionList?.length ? (
          <DesignateRegionModal
            trigger={<LinkButton sceneType="add">添加地区</LinkButton>}
            disabledValue={regionKeys}
            title="限售地区设置"
            onChange={handleAddRegion}
          />
        ) : null}
      </Flex>
      <Form.List name="limitRegionList">
        {(fields) => (
          <Table
            id="1733218582072"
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
