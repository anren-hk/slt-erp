import {
  ConfigForm,
  Empty,
  Flex,
  Form,
  Table,
  Typography,
  type FormItemConfigDTO,
} from '@slt/base-ui';
import { QuickSearch } from '@/components/biz';
import { useColumns } from './useColumns';
import { useShareInfoDetail } from './useShareInfoDetail';
import type { ShareInfoDetailProps } from './type';
import {
  ApportionDetailTypeEnum,
  ApportionTypeEnum,
} from '@/components/biz/baseBillDetail/BaseBillDetail.types';
import { createStyles } from 'antd-style';

const tableId = 'expenseSheetShareInfoDetail';

const shareInfoDetailFormList: FormItemConfigDTO[] = [
  {
    key: 'timeRange',
    type: 'plainText',
    formItemProps: {
      label: '时间范围',
      name: 'timeRange',
    },
  },
  {
    key: 'shopName',
    type: 'plainText',
    formItemProps: {
      label: '店铺',
      name: 'shopName',
    },
    // fieldProps: {
    //   className: 'block pt-[6px]',
    // },
  },
  {
    key: 'billTypeDesc',
    type: 'plainText',
    formItemProps: {
      label: '单据类型',
      name: 'billTypeDesc',
    },
  },
  {
    key: 'businessTypeDesc',
    type: 'plainText',
    formItemProps: {
      label: '业务类型',
      name: 'businessTypeDesc',
    },
  },
];

/**单据明细 */
export const ShareInfoDetail = (props: ShareInfoDetailProps) => {
  const {
    shareType,
    shareMode,
    inputVal,
    filteredDataSource,
    form,
    onInputChange,
    handleQuery,
    handleReset,
    handleToSaleDetailStatistics,
  } = useShareInfoDetail(props);
  const { styles } = useStyles();

  const { columns } = useColumns({ shareType });

  const isShop = shareType === ApportionTypeEnum.按店铺分摊;

  if (!shareMode || !shareType) {
    return (
      <Flex className="h-full w-full" justify="center" align="center">
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
      </Flex>
    );
  }
  return (
    <Flex className="mx-xs flex-1 overflow-hidden" vertical>
      {shareMode === ApportionDetailTypeEnum.自动分摊 ? (
        <Flex vertical className="px-xs">
          <Typography.Link onClick={handleToSaleDetailStatistics}>
            查看分摊明细
          </Typography.Link>
          <Form
            className={styles.detail_form}
            enableUnsavedWarning={false}
            form={form}
          >
            <ConfigForm list={shareInfoDetailFormList} proportion={4} />
          </Form>
        </Flex>
      ) : (
        <>
          <QuickSearch
            inputVal={inputVal}
            placeholder={`请输入${isShop ? '店铺名称' : '单据编号'}，回车键查询`}
            onInputChange={onInputChange}
            handleQuery={handleQuery}
            handleReset={handleReset}
          />
          <Table
            rowKey="id"
            id={tableId}
            columns={columns}
            dataSource={filteredDataSource}
            pagination={false}
            showIndex
            summary={{
              summaryData: [
                {
                  key: 'apportionAmount',
                  needDecimals: 2,
                },
              ],
            }}
            virtual
            scroll={{ y: 200 }}
          />
        </>
      )}
    </Flex>
  );
};

const useStyles = createStyles(({ css, prefixCls }) => {
  return {
    detail_form: css`
      margin-top: 12px;
      overflow-x: clip;
      .${prefixCls}-form-item {
        .${prefixCls}-row {
          align-items: baseline;
        }
      }
    `,
  };
});
