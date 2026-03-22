import {
  ConfirmButton,
  Flex,
  Image,
  TableOperationGroup,
  Tag,
  Typography,
  type FormItemConfigDTO,
  type TableColumnType,
} from '@slt/base-ui';
import {
  defaultDateFormat,
  enumTransformArray,
  enumTransformMap,
  type CommonRecord,
} from '@slt/base-utils';
import {
  batchOperationConfirm,
  TableDeleteConfirm,
  type QueryFormListItem,
} from '@slt/biz-ui';
import type { NetQueryDataType } from '@slt/net-query';
import type {
  BatchOperationResultVO,
  BmsBannerBossDeleteParams,
  BmsBannerBossEnableParams,
  BmsBannerBossPageDTO,
  CategoryItem,
  MarketBannerZoneType,
} from '@slt/services';
import {
  bmsBannerSelectInputMore,
  bmsDistributionMallSelectList,
  contentZoneBossSelectInput,
  MarketBannerDisplayType,
  MarketBannerHookContentSystemPage,
  MarketBannerHookType,
  MarketBannerType,
} from '@slt/services';
import { PLACEHOLDER } from '@slt/utils';
import type { ReactElement } from 'react';
import { bannerImageUploadProps } from '../constants';
import { TableRowMove } from '../TableRowMove';

export const enableBannerContent: ReactElement = (
  <Flex vertical gap={4}>
    <Typography.Text>确认启用所选banner吗？</Typography.Text>
    <Typography.Text className="text-description">
      启用后，banner将在对应展示端显示
    </Typography.Text>
  </Flex>
);

export const disableBannerContent: ReactElement = (
  <Flex vertical gap={4}>
    <Typography.Text>确认停用所选banner吗？</Typography.Text>
    <Typography.Text className="text-description">
      停用后，banner将不再展示
    </Typography.Text>
  </Flex>
);

export const deleteBannerContent: ReactElement = (
  <Flex vertical gap={4}>
    <Typography.Text>确认删除所选banner吗？</Typography.Text>
    <Typography.Text className="text-description">
      删除后，banner将不再展示
    </Typography.Text>
  </Flex>
);

const suggestSizeContent: ReactElement = (
  <div className="pt-xs">
    <Typography.Text type="secondary">
      建议尺寸&nbsp;
      <Typography.Text className="text-error">1280*400px</Typography.Text>
    </Typography.Text>
  </div>
);

/** banner专区条件查询 */
export const bannerZoneSearchColumns: Array<QueryFormListItem> = [
  { type: 'input', formItemProps: { label: 'banner名称', name: 'name' } },
  {
    type: 'select',
    formItemProps: { label: 'banner类型', name: 'bannerTypes' },
    fieldProps: {
      options: enumTransformArray(MarketBannerType),
      mode: 'multiple',
      maxTagCount: 'responsive',
    },
  },
  {
    type: 'select',
    formItemProps: { label: '展示用户端', name: 'displays' },
    fieldProps: {
      options: enumTransformArray(MarketBannerDisplayType),
      mode: 'multiple',
      maxTagCount: 'responsive',
    },
  },
  {
    type: 'rangePicker',
    formItemProps: { label: '生效时间', name: 'startTimeRange' },
    fieldProps: {
      format: defaultDateFormat.time,
      allowClear: true,
      showTime: true,
      fieldNames: {
        start: 'startTimeStart',
        end: 'startTimeEnd',
      },
    },
  },
  {
    type: 'select',
    formItemProps: { label: '跳转地址', name: 'hookTypes' },
    fieldProps: {
      options: enumTransformArray(MarketBannerHookType),
      mode: 'multiple',
      maxTagCount: 'responsive',
    },
  },
  { type: 'input', formItemProps: { label: '备注', name: 'remark' } },
  { type: 'input', formItemProps: { label: '创建人', name: 'createUserName' } },
  {
    type: 'rangePicker',
    formItemProps: { label: '创建时间', name: 'createTimeRange' },
    fieldProps: {
      format: defaultDateFormat.time,
      allowClear: true,
      showTime: true,
      fieldNames: {
        start: 'createTimeStart',
        end: 'createTimeEnd',
      },
    },
  },
  {
    type: 'input',
    formItemProps: { label: '最近修改人', name: 'modifyUserName' },
  },
  {
    type: 'rangePicker',
    formItemProps: { label: '最近修改时间', name: 'modifiedTimeRange' },
    fieldProps: {
      format: defaultDateFormat.time,
      allowClear: true,
      showTime: true,
      fieldNames: {
        start: 'modifiedTimeStart',
        end: 'modifiedTimeEnd',
      },
    },
  },
];

/** banner专区columns */
export const getBannerZoneTableColumns = (p: {
  zoneType: MarketBannerZoneType;
  totalCount: number;
  canEditBanner: boolean;
  canEnableBanner: boolean;
  canDisableBanner: boolean;
  canDeleteBanner: boolean;
  canSortBanner: boolean;
  reload: () => Promise<void>;
  handleMove: (p: {
    record: BmsBannerBossPageDTO;
    index: number;
    opt: 'up' | 'down' | 'top';
  }) => Promise<void>;
  renderEditActionNode: (record: BmsBannerBossPageDTO) => ReactElement;
  mutateBannerBossEnable: (
    data: BmsBannerBossEnableParams,
  ) => Promise<NetQueryDataType<BatchOperationResultVO>>;
  mutateBannerBossDelete: (
    data: BmsBannerBossDeleteParams,
  ) => Promise<NetQueryDataType<boolean>>;
}): Array<TableColumnType<BmsBannerBossPageDTO>> => {
  const {
    zoneType,
    totalCount,
    canEditBanner,
    canEnableBanner,
    canDisableBanner,
    canDeleteBanner,
    canSortBanner,
    reload,
    handleMove,
    renderEditActionNode,
    mutateBannerBossEnable,
    mutateBannerBossDelete,
  } = p;

  return [
    { title: 'banner名称', key: 'name' },
    {
      title: 'banner类型',
      key: 'bannerType',
      render: (bannerType: MarketBannerType) => {
        return bannerType
          ? enumTransformMap(MarketBannerType)[bannerType]
          : PLACEHOLDER;
      },
    },
    {
      title: '展示用户端',
      key: 'display',
      render: (display) => {
        return display
          ? enumTransformMap(MarketBannerDisplayType)[display]
          : PLACEHOLDER;
      },
    },
    {
      title: 'PC端图片',
      key: 'pcImg',
      render: (pcImg) => {
        return pcImg ? (
          <Image src={pcImg} width={64} height={64} />
        ) : (
          PLACEHOLDER
        );
      },
    },
    {
      title: '小程序图片',
      key: 'wxMicroAppImg',
      render: (wxMicroAppImg) => {
        return wxMicroAppImg ? (
          <Image src={wxMicroAppImg} width={64} height={64} />
        ) : (
          PLACEHOLDER
        );
      },
    },
    {
      title: 'banner状态',
      key: 'enable',
      render: (enable) => {
        return enable ? (
          <Tag color="green">启用</Tag>
        ) : (
          <Tag color="default">停用</Tag>
        );
      },
    },
    { title: '生效状态', key: 'effectiveStatus' },
    {
      title: '生效时间',
      key: 'effectiveTimeRange',
      width: 300,
      render: (_, record) => {
        const { startTime, endTime, noExpiration = false } = record;

        if (noExpiration) {
          return <Typography.Text>长期有效</Typography.Text>;
        }

        return (
          <Typography.Text>
            {startTime}&nbsp;~&nbsp;{endTime}
          </Typography.Text>
        );
      },
    },
    {
      title: '跳转地址',
      key: 'hookType',
      render: (hookType) => {
        return hookType
          ? enumTransformMap(MarketBannerHookType)[hookType]
          : PLACEHOLDER;
      },
    },
    { title: '备注', key: 'remark' },
    // { title: '点击用户数', key: '' },
    // { title: '点击总次数', key: '' },
    { title: '创建人', key: 'createUserName' },
    { title: '创建时间', key: 'gmtCreate', width: 'time' },
    { title: '最近修改人', key: 'modifiedUserName' },
    { title: '最近修改时间', key: 'gmtModified', width: 'time' },
    {
      title: '操作',
      key: 'opts',
      width: 'action',
      fixed: 'right',
      render: (_, record, index) => {
        const { id, preset, enable } = record;
        const isPreset = preset === 1;
        const isFirst = index === 0;
        const isLast = index === totalCount - 1;

        return (
          <TableOperationGroup
            actionColWidth={240}
            operationList={[
              {
                label: (
                  <TableRowMove
                    opt="top"
                    canMove={!isFirst}
                    onClick={() => {
                      handleMove({ record, index, opt: 'top' });
                    }}
                  />
                ),
                key: '置顶',
                show: !isPreset && canSortBanner,
              },
              {
                label: (
                  <TableRowMove
                    opt="up"
                    canMove={!isFirst}
                    onClick={() => {
                      handleMove({ record, index, opt: 'up' });
                    }}
                  />
                ),
                key: '上移',
                show: !isPreset && canSortBanner,
              },
              {
                label: (
                  <TableRowMove
                    opt="down"
                    canMove={!isLast}
                    onClick={() => {
                      handleMove({ record, index, opt: 'down' });
                    }}
                  />
                ),
                key: '下移',
                show: !isPreset && canSortBanner,
              },
              {
                label: renderEditActionNode(record),
                key: '编辑',
                show: canEditBanner,
              },
              enable
                ? {
                    label: (
                      <ConfirmButton
                        modalProps={{
                          title: '温馨提示',
                          content: disableBannerContent,
                          onOk: async () => {
                            const response = await mutateBannerBossEnable({
                              enable: false,
                              ids: [id],
                              type: zoneType,
                            });
                            if (response.data) {
                              batchOperationConfirm({
                                response,
                                tableId: '1733993824',
                              });
                              reload();
                            }
                          },
                        }}
                      >
                        {(onClick) => {
                          return (
                            <Typography.Link onClick={onClick}>
                              停用
                            </Typography.Link>
                          );
                        }}
                      </ConfirmButton>
                    ),
                    key: '停用',
                    show: !isPreset && canDisableBanner,
                  }
                : {
                    label: (
                      <ConfirmButton
                        modalProps={{
                          title: '温馨提示',
                          content: enableBannerContent,
                          onOk: async () => {
                            const response = await mutateBannerBossEnable({
                              enable: true,
                              ids: [id],
                              type: zoneType,
                            });
                            if (response.data) {
                              batchOperationConfirm({
                                response,
                                tableId: '1733993824',
                              });
                              reload();
                            }
                          },
                        }}
                      >
                        {(onClick) => {
                          return (
                            <Typography.Link onClick={onClick}>
                              启用
                            </Typography.Link>
                          );
                        }}
                      </ConfirmButton>
                    ),
                    key: '启用',
                    show: !isPreset && canEnableBanner,
                  },
              {
                label: (
                  <TableDeleteConfirm
                    batchResult={false}
                    content={deleteBannerContent}
                    onConfirm={() => {
                      return mutateBannerBossDelete({ ids: [id] });
                    }}
                    reload={reload}
                  />
                ),
                key: '删除',
                show: !isPreset && canDeleteBanner,
              },
            ]}
          />
        );
      },
    },
  ];
};

const getHookContentItems = (p: {
  type: 'add' | 'edit';
  hookType: MarketBannerHookType;
  goodsCategoryData: Array<CategoryItem> | undefined;
}): Array<FormItemConfigDTO> => {
  const { type, hookType, goodsCategoryData } = p;
  const isEdit = type === 'edit';

  const items = ([] as Array<FormItemConfigDTO>)
    .concat(
      hookType === MarketBannerHookType['系统页面']
        ? [
            {
              type: 'select',
              formItemProps: {
                label: '系统页面',
                name: 'hookContent',
                rules: [{ required: true, message: '请选择' }],
              },
              fieldProps: {
                placeholder: '请选择页面',
                options: enumTransformArray(MarketBannerHookContentSystemPage),
              },
            },
          ]
        : [],
    )
    .concat(
      hookType === MarketBannerHookType['平台专区']
        ? [
            {
              type: 'apiSelect',
              formItemProps: {
                label: '平台专区',
                name: 'hookContent',
                rules: [{ required: true, message: '请选择专区' }],
              },
              fieldProps: {
                placeholder: '请选择专区',
                request: contentZoneBossSelectInput,
              },
            },
          ]
        : [],
    )
    .concat(
      hookType === MarketBannerHookType['平台活动']
        ? [
            {
              type: 'apiSelect',
              formItemProps: {
                label: '平台活动',
                name: 'hookContent',
                rules: [{ required: true, message: '请选择活动' }],
              },
              fieldProps: {
                placeholder: '请选择活动',
              },
            },
          ]
        : [],
    )
    .concat(
      hookType === MarketBannerHookType['商品详情']
        ? [
            {
              type: 'apiSelect',
              formItemProps: {
                label: '商品详情',
                name: 'hookContent',
                rules: [{ required: true, message: '请选择商品' }],
              },
              fieldProps: {
                labelInValue: true,
                request: bmsBannerSelectInputMore,
                placeholder: '请选择商品',
                fieldNames: { label: 'label', value: 'value' },
                optionRender: (option: CommonRecord) => {
                  const {
                    platformDistributionSpuName,
                    isbn,
                    merchantCustomName,
                  } = option.data;

                  return (
                    <Typography.Text>
                      {platformDistributionSpuName}
                      {isbn ? ` / ${isbn}` : ''}
                      {merchantCustomName ? ` / ${merchantCustomName}` : ''}
                    </Typography.Text>
                  );
                },
              },
            },
          ]
        : [],
    )
    .concat(
      hookType === MarketBannerHookType['供应商分销商城']
        ? [
            {
              type: 'apiSelect',
              formItemProps: {
                label: '供应商分销商城',
                name: 'hookContent',
                rules: [{ required: true, message: '请选择供应商' }],
              },
              fieldProps: {
                labelInValue: true,
                placeholder: '请选择供应商',
                searchKey: 'companyName',
                request: bmsDistributionMallSelectList,
              },
            },
          ]
        : [],
    )
    .concat(
      hookType === MarketBannerHookType['商品分类']
        ? [
            {
              type: 'cascader',
              formItemProps: {
                label: '商品分类',
                name: 'hookContent',
                rules: [{ required: true, message: '请选择商品分类' }],
              },
              fieldProps: {
                placeholder: '请选择商品分类',
                options: goodsCategoryData,
                fieldNames: { label: 'title', value: 'key' },
                changeOnSelect: true,
              },
            },
          ]
        : [],
    )
    .concat(
      hookType === MarketBannerHookType['平台公告']
        ? [
            {
              type: 'apiSelect',
              formItemProps: {
                label: '平台公告',
                name: 'hookContent',
                rules: [{ required: true, message: '请选择平台公告' }],
              },
              fieldProps: {
                placeholder: '请选择平台公告',
              },
            },
          ]
        : [],
    )
    .concat(
      hookType === MarketBannerHookType['自定义链接']
        ? [
            {
              type: 'input',
              formItemProps: {
                label: '自定义链接',
                name: 'hookContent',
                rules: [{ required: true, message: '请输入自定义链接' }],
              },
            },
          ]
        : [],
    );

  return items.map((item): FormItemConfigDTO => {
    const fieldProps = item.fieldProps ?? {};
    return { ...item, fieldProps: { ...fieldProps, disabled: isEdit } };
  });
};

export const getAddOrEditFormList = (p: {
  type: 'add' | 'edit';
  isPreset: boolean;
  display: MarketBannerDisplayType;
  hookType: MarketBannerHookType;
  goodsCategoryData: Array<CategoryItem> | undefined;
}): Array<FormItemConfigDTO> => {
  const { type, isPreset, display, hookType, goodsCategoryData } = p;
  const isEdit = type === 'edit';

  /** 展示PC端图片上传 */
  const shouldShowPCUpload = [
    MarketBannerDisplayType['PC端'],
    MarketBannerDisplayType['PC端和小程序'],
  ].includes(display);

  /** 展示小程序图片上传 */
  const shouldShowWxUpload = [
    MarketBannerDisplayType['小程序'],
    MarketBannerDisplayType['PC端和小程序'],
  ].includes(display);

  return [
    {
      type: 'input',
      formItemProps: {
        label: 'banner名称',
        name: 'name',
        rules: [{ required: true, message: '请输入banner名称' }],
      },
      fieldProps: {
        maxLength: 20,
        showCount: true,
        disabled: isPreset,
      },
    },
    {
      type: 'radio',
      formItemProps: {
        label: 'banner类型',
        name: 'bannerType',
        initialValue: MarketBannerType['图片'],
        rules: [{ required: true, message: '请选择banner类型' }],
      },
      fieldProps: {
        disabled: isEdit,
        options: enumTransformArray(MarketBannerType).map((r) => {
          if (r.value === MarketBannerType['视频']) {
            return { ...r, disabled: true };
          }
          return r;
        }),
      },
    },
    {
      type: 'radio',
      formItemProps: {
        label: '展示用户端',
        name: 'display',
        initialValue: MarketBannerDisplayType['PC端'],
        rules: [{ required: true, message: '请选择展示用户端' }],
      },
      fieldProps: {
        options: enumTransformArray(MarketBannerDisplayType).map((r) => {
          if (
            [
              MarketBannerDisplayType['小程序'],
              MarketBannerDisplayType['PC端和小程序'],
            ].includes(r.value)
          ) {
            return { ...r, disabled: true };
          }
          return r;
        }),
        disabled: isPreset,
      },
    },
    ...(shouldShowPCUpload
      ? ([
          {
            type: 'mediaUpload',
            formItemProps: {
              label: 'PC端图片上传',
              name: 'pcImg',
              rules: [{ required: true, message: '请上传PC端图片' }],
              extra: suggestSizeContent,
            },
            fieldProps: bannerImageUploadProps,
          },
        ] as Array<FormItemConfigDTO>)
      : []),
    ...(shouldShowWxUpload
      ? ([
          {
            type: 'mediaUpload',
            formItemProps: {
              label: '小程序图片上传',
              name: 'wxMicroAppImg',
              rules: [{ required: true, message: '请上传小程序图片' }],
              extra: suggestSizeContent,
            },
            fieldProps: bannerImageUploadProps,
          },
        ] as Array<FormItemConfigDTO>)
      : []),
    {
      type: 'lifespanRangePicker',
      formItemProps: {
        label: '生效时间',
        name: 'effectiveTimeRange',
        rules: [{ required: true, message: '请选择生效时间' }],
      },
      fieldProps: {
        disabled: isPreset,
      },
    },
    {
      type: 'select',
      formItemProps: {
        label: '跳转地址',
        name: 'hookType',
        initialValue: MarketBannerHookType['无'],
        rules: [{ required: true, message: '请选择跳转地址' }],
      },
      fieldProps: {
        disabled: isEdit,
        options: enumTransformArray(MarketBannerHookType),
        allowClear: false,
      },
    },
    ...getHookContentItems({ type, hookType, goodsCategoryData }),
    {
      type: 'textarea',
      formItemProps: { label: '备注', name: 'remark' },
      fieldProps: {
        maxLength: 200,
        showCount: true,
      },
    },
  ];
};
