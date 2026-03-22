import { Flex, Typography } from '@slt/base-ui';
import { useMemo } from 'react';
import SalesAttributeDescModal from '../SalesAttributeDescModal';
export const TBaoTMaoSalesAttributeDescModal = () => {
  const columns = useMemo(() => {
    return [
      {
        title: '平台销售属性',
        key: 'attribute',
        width: '15%',
        dataIndex: 'attribute',
        onCell: (_, index: number) => {
          return {
            rowSpan: index % 2 === 0 ? 2 : 0,
          };
        },
      },
      {
        width: '10%',
        title: '平台铺货资料',
        dataIndex: 'platformData',
        key: 'platformData',
      },
      {
        title: '系统处理规则',
        key: 'rule',
        width: '75%',
        dataIndex: 'rule',
        render: (text: string) => (
          <div
            dangerouslySetInnerHTML={{
              __html: text.replace(/\n/g, '<br>'),
            }}
          />
        ),
      },
    ];
  }, []);

  const dataSource = useMemo(() => {
    return [
      {
        attribute: '分类没有返回销售属性',
        platformData: '一个规格',
        rule: '该情况平台仅支持发布单品，系统会默认带出平台铺货资料的规格填充到铺货资料中',
      },
      {
        attribute: '分类没有返回销售属性',
        platformData: '多个规格',
        rule: '该情况平台仅支持发布单品，由于平台铺货资料存在多个规格，需要手动选择1个规格维护铺货资料',
      },
      {
        attribute: '分类返回一个销售属性',
        platformData: '一个规格',
        rule: '该情况平台支持发布多规格商品：\n1、由于平台铺货资料只有1个规格，系统不会默认勾选销售属性，默认为发布单品模式\n2、当勾选销售属性后，支持添加其他商品规格一起铺货到平台',
      },
      {
        attribute: '分类返回一个销售属性',
        platformData: '多个规格',
        rule: '该情况平台支持发布多规格商品：\n1、系统会默认勾选销售属性，并将平台铺货资料中的所有规格自动添加到铺货资料中\n2、支持添加其他商品规格一起铺货到平台',
      },
      {
        attribute: '分类返回多个销售属性',
        platformData: '一个规格',
        rule: '该情况平台支持发布多规格商品：\n1、由于平台铺货资料只有1个规格，系统不会默认勾选销售属性，默认为发布单品模式\n2、当勾选一个销售属性后，支持添加其他商品规格一起铺货到平台\n3、当勾选多个销售属性后，需要先维护好平台每个销售属性下的规格值，再选择书链通商品规格和平台资料规格进行对应',
      },
      {
        attribute: '分类返回多个销售属性',
        platformData: '多个规格',
        rule: '该情况平台支持发布多规格商品：\n1、系统会默认勾选支持上传图片的销售属性，并且将平台铺货资料中的所有规格添加到铺货资料中\n2、当勾选多个销售属性后，需要先维护好平台每个销售属性下的规格值，再选择书链通商品规格和平台资料规格进行对应',
      },
    ];
  }, []);

  const customInstructions = useMemo(() => {
    return (
      <>
        <Flex vertical className="mb-[15px]">
          <Flex>
            <Typography.Text>
              由于淘宝/天猫维护铺货资料时，在选择商品类目后，平台会根据分类返回对应的销售属性，系统会根据不同的情况进行自动处理，如下示例:
            </Typography.Text>
          </Flex>
          <Flex>
            <Typography.Text>
              1、平台【字帖/练字帖】类目没有返回销售属性，此时平台仅支持发布单品，不支持添加商品规格明细
            </Typography.Text>
          </Flex>
          <Flex>
            <Typography.Text>
              2、平台【儿童文学】类目返回了1个销售属性【分册名】，此时支持添加规格明细
            </Typography.Text>
          </Flex>
          <Flex>
            <Typography.Text>
              3、平台【小学教辅】类目返回了2个销售属性【适用学龄段】【科目】，此时支持添加规格明细
            </Typography.Text>
          </Flex>
        </Flex>
        <Flex className="mb-[10px]">
          <Typography.Text>系统处理规则如下：</Typography.Text>
        </Flex>
      </>
    );
  }, []);

  return (
    <SalesAttributeDescModal
      modalTitle="淘宝/天猫销售属性说明"
      customInstructions={customInstructions}
      tableRulesDataSource={dataSource}
      tableRulesColumns={columns}
    />
  );
};
