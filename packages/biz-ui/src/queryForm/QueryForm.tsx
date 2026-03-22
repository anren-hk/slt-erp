import type { FormItemConfigDTO } from '@slt/base-ui';
import {
  Button,
  Col,
  ConfigForm,
  DownOutlined,
  Flex,
  Form,
  RANGE_FORM_ITEM_TYPE,
  Space,
  UpOutlined,
  getLayoutConfigById,
  SettingOutlined,
} from '@slt/base-ui';
import { createStyles } from 'antd-style';
import type { MouseEventHandler } from 'react';
import {
  forwardRef,
  Fragment,
  useCallback,
  useImperativeHandle,
  useMemo,
  useState,
} from 'react';
import {
  DEFAULT_GUTTER,
  DEFAULT_PROPORTION,
  DEFAULT_PROPORTION_WITH_TREE,
  ONE_COLUMNS_LENGTH,
  ONE_COLUMNS_LENGTH_WITH_TREE,
} from './constants';
import type { QueryFormProps, QueryFormRef } from './QueryForm.types';
import { useQueryFormSettings } from './hooks/useQueryFormSettings';
import { QueryFormSettingsModal } from './components/QueryFormSettingsModal';
import { useQueryFormAnchorPoint } from './hooks/useQueryFormAnchorPoint';
import { QueryFormAnchorPoint } from './components/QueryFormAnchorPoint';

const decimalToPercentage = (decimal: number) => {
  return `${decimal * 100}%`;
};

/**
 * 用 JSON 的形式配置查询表单
 * @description 已配置好 查询/重置/展开/收起 功能的组件 基于 ConfigForm 封装
 * @param list 必传，配置 form 表单的数组 类型搜索：QueryFormProps
 * @param onReset 非必传，重置方法
 * @param proportion 非必传 一列展示多少 fromItem 默认 5 个
 * @param gutter 非必传 <Row /> 的 gutter。默认 8
 */
export const QueryForm = forwardRef<QueryFormRef, QueryFormProps>(
  (props, ref) => {
    const {
      list,
      isTableFullScreen,
      gutter = DEFAULT_GUTTER,
      proportion,
      children,
      resetButtonProps,
      queryButtonProps,
      showExpandAction = true,
      defaultExpand = false,
      layout = 'horizontal',
      isInTable = false,
      tableId,
      enableQuerySettings = false,
      extraNode,
      initialValues,
      formAnchorPointConfig,
      onQuery,
      onReset,
      onExpand,
    } = props;

    const { styles, cx } = useStyles();

    const form = Form.useFormInstance();

    /**
     * 集成查询条件配置功能
     */
    const {
      finalList: configuredList,
      settingsModalVisible,
      openSettingsModal,
      closeSettingsModal,
      saveSettings,
    } = useQueryFormSettings(list, enableQuerySettings ? tableId : undefined);

    const {
      visible: queryFormAnchorPointVisible,
      formItemInfoList,
      currentScrollField,
      scrollNodeRef,
      onOpenChange,
      onScroll,
      onScrollToField,
    } = useQueryFormAnchorPoint({
      queryFormList: configuredList,
      form,
      formAnchorPointConfig,
      initialValues,
    });

    // 使用合并后的 finalList 替代原始 list 进行后续计算
    const currentList = configuredList;

    /** 是否展开所有查询项 */
    const [isExpand, setIsExpand] = useState(defaultExpand);

    //不参与查询配置的项
    const notJoinSearchConfigList = useMemo(() => {
      return list.filter((el) => el?.settingsConfig?.ignore);
    }, [list]);

    const logicList = useMemo(() => {
      const rangeList = currentList.filter((item) =>
        RANGE_FORM_ITEM_TYPE.includes(item.type || ''),
      );
      const otherList = rangeList.reduce((pre, cur) => {
        const { fieldProps, formItemProps } = cur as {
          fieldProps: { fieldNames?: { start?: string; end?: string } };
          formItemProps: { label?: string; name?: string };
        };
        const { start = 'start', end = 'end' } = fieldProps?.fieldNames || {};

        return pre.concat([
          {
            formItemProps: {
              label: `${formItemProps?.label}开始`,
              name: start,
              hidden: true,
            },
            key: start,
            type: 'input',
          },
          {
            formItemProps: {
              label: `${formItemProps?.label}结束`,
              name: end,
              hidden: true,
            },
            key: end,
            type: 'input',
          },
        ]);
      }, [] as FormItemConfigDTO[]);

      return otherList;
    }, [currentList]);

    const formatList = useMemo(() => {
      return currentList.map((item) => {
        const { fieldProps, type } = item;
        const formatFieldProps = {
          allowClear: true,
          showConfig: true,
          ...fieldProps,
        };

        if (item.type === 'collection') {
          return {
            ...item,
            fieldProps: { ...fieldProps, layout },
          };
        }

        if (type === 'quickRangePicker') {
          // 带有外置快捷选项的日期范围组件，点击快捷选项时直接触发一次查询
          return {
            ...item,
            fieldProps: {
              ...formatFieldProps,
              onClickOption: () => {
                if (isInTable) {
                  onQuery?.();
                  form.submit();
                }

                (
                  fieldProps as { onClickOption?: () => void }
                )?.onClickOption?.();
              },
            },
          };
        }

        return {
          ...item,
          fieldProps: formatFieldProps,
        };
      });
    }, [currentList, layout, isInTable, onQuery, form]);

    const preFlexList = useMemo(() => {
      return [
        ...notJoinSearchConfigList,
        ...formatList,
        ...logicList,
      ] as FormItemConfigDTO[];
    }, [notJoinSearchConfigList, formatList, logicList]);

    /** 过滤掉隐藏的 form item */
    const visibleList = useMemo(
      () => preFlexList.filter((item) => !item.formItemProps?.hidden),
      [preFlexList],
    );

    const oneColLength = isTableFullScreen
      ? ONE_COLUMNS_LENGTH
      : ONE_COLUMNS_LENGTH_WITH_TREE;
    const defaultProportion = isTableFullScreen
      ? DEFAULT_PROPORTION
      : DEFAULT_PROPORTION_WITH_TREE;

    const calcProportion = proportion ?? defaultProportion;

    const defaultColSpan = oneColLength / calcProportion;
    /** 当 需要渲染的 form item的数量大于等于你 分栏的数量时，展示 展开收起按钮 */
    const showExpandOperation = showExpandAction
      ? visibleList.length >= calcProportion
      : false;

    /** 一列的 flex 值 */
    const oneColFlex = 1 / calcProportion;
    const oneColFlexStr = decimalToPercentage(oneColFlex);

    /** 当展开全部的时候 最后一列有多少个 from item */
    const whenExpandLastColumnNum = visibleList.length % calcProportion;

    const changeExpand = (bo: boolean) => {
      setIsExpand(bo);
    };

    /**展开/收起 */
    const handleExpand = useCallback(() => {
      setIsExpand(!isExpand);
      onExpand?.(!isExpand);
    }, [isExpand, onExpand]);

    /**查询 */
    const handleQuery: MouseEventHandler<HTMLElement> = useCallback(
      (e) => {
        if (queryButtonProps?.preventDefault) {
          e?.stopPropagation();
          e?.preventDefault();
        }

        onQuery?.();
        form.submit();
      },
      [form, onQuery, queryButtonProps?.preventDefault],
    );

    /**重置 */
    const handleReset = useCallback(() => {
      onReset?.();
    }, [onReset]);

    const handleColFlex = useCallback(
      (index: number, flex: string | number = oneColFlexStr) => {
        /** 展示全部的情况下,正常展示每一个 col */
        if (!showExpandAction || isExpand) {
          return flex;
        } else {
          /**
           * 由于 index 是从 0 开始计数的,所以 +1 进行计算
           */
          return calcProportion > index + 1 ? flex : 0;
        }
      },
      [calcProportion, isExpand, oneColFlexStr, showExpandAction],
    );

    useImperativeHandle(ref, () => {
      return {
        changeExpand,
      };
    });

    /** 计算当展开的时候，并且操作没有独占一列的情况下，应该有多少 span */
    const operationSpan = useMemo(() => {
      return (
        oneColLength -
        visibleList.slice(-whenExpandLastColumnNum).reduce((pre, cur) => {
          const { colProps } = cur;
          const { span = defaultColSpan } = colProps || {};
          return pre + Number(span);
        }, 0)
      );
    }, [visibleList, defaultColSpan, whenExpandLastColumnNum, oneColLength]);

    /**
     * 当展开的时候，最后一列的 span 有多少
     * 如果为0查询单独占一列，否则去计算 最后几列的 span 长度之和
     */
    const whenExpandOperationSpan = whenExpandLastColumnNum
      ? operationSpan
      : oneColLength;

    /** 当列表收起的时候，操作栏的span */
    const whenNotExpandOperationFlex =
      visibleList.length >= calcProportion
        ? oneColFlexStr
        : decimalToPercentage(
            (calcProportion - visibleList.length) * oneColFlex,
          );

    const finalList = preFlexList.map((item, index) => {
      const { colProps, formItemProps } = item;
      return {
        ...item,
        colProps: {
          flex: formItemProps?.hidden
            ? 0
            : handleColFlex(index, colProps?.flex),
          ...colProps,
          style: {
            ...colProps?.style,
            ...(!formItemProps?.hidden ? { width: 1 } : {}),
          },
          className: cx(
            colProps?.className,
            formAnchorPointConfig?.enabled &&
              formItemProps?.name === currentScrollField
              ? styles.anchorPointAnimation
              : '',
          ),
        },
      };
    });

    const firstRowVisibleCount = useMemo(() => {
      return finalList
        .slice(0, calcProportion)
        .filter((item) => !item.formItemProps?.hidden).length;
    }, [finalList, calcProportion]);
    const whenNotExpandOperationFlexPrecise = useMemo(() => {
      const count = Math.min(firstRowVisibleCount, calcProportion - 1);
      return decimalToPercentage((calcProportion - count) * oneColFlex);
    }, [calcProportion, firstRowVisibleCount, oneColFlex]);
    const queryBtn = useMemo(() => {
      return (
        <Button
          key="submit"
          type="primary"
          className="w-[64px]"
          onClick={handleQuery}
          {...queryButtonProps}
        >
          查询
        </Button>
      );
    }, [handleQuery, queryButtonProps]);

    const resetBtn = useMemo(() => {
      return (
        <Button
          key="reset"
          color="default"
          onClick={handleReset}
          className="w-[64px]"
          {...resetButtonProps}
        >
          重置
        </Button>
      );
    }, [handleReset, resetButtonProps]);

    const settingsBtn = useMemo(() => {
      if (!tableId || !enableQuerySettings) {
        return null;
      }
      return (
        <Button
          key="settings"
          type="text"
          icon={<SettingOutlined className="text-primary" />}
          onClick={openSettingsModal}
          title="查询条件设置"
        />
      );
    }, [tableId, enableQuerySettings, openSettingsModal]);
    const configFormProps = useMemo(() => {
      return {
        list: finalList,
        gutter,
        gridRowSize: oneColLength,
        isShowAll: !showExpandAction || isExpand,
        proportion: calcProportion,
        className: styles.configForm,
      };
    }, [
      calcProportion,
      finalList,
      gutter,
      isExpand,
      oneColLength,
      showExpandAction,
      styles.configForm,
    ]);
    /**左侧查询布局,表单垂直排列且查询/重置按钮固定底部 */
    if (layout === 'vertical') {
      const queryFormNode = (
        <Flex
          className="h-full w-full overflow-auto px-xs pb-xs"
          vertical
          ref={scrollNodeRef}
          onScroll={onScroll}
        >
          <ConfigForm {...configFormProps} />
        </Flex>
      );

      return (
        <Flex className="h-full w-full overflow-hidden" vertical>
          {formAnchorPointConfig ? (
            <QueryFormAnchorPoint
              visible={queryFormAnchorPointVisible}
              formItemInfoList={formItemInfoList}
              onOpenChange={onOpenChange}
              onScrollToField={onScrollToField}
            >
              {queryFormNode}
            </QueryFormAnchorPoint>
          ) : (
            queryFormNode
          )}
          <Flex
            align="center"
            justify="space-between"
            className="border-t border-border px-xs"
          >
            <span>{settingsBtn}</span>
            <Space className="flex w-auto justify-end p-xs">
              {resetBtn}
              {queryBtn}
              {extraNode}
            </Space>
          </Flex>
          {tableId && enableQuerySettings ? (
            <QueryFormSettingsModal
              visible={settingsModalVisible}
              onCancel={closeSettingsModal}
              id={tableId}
              onSave={saveSettings}
              list={list}
              initialConfig={getLayoutConfigById(tableId)}
            />
          ) : null}
        </Flex>
      );
    }

    return (
      <ConfigForm {...configFormProps}>
        <Col
          flex={
            !showExpandAction || isExpand
              ? whenExpandOperationSpan
              : whenNotExpandOperationFlexPrecise
          }
        >
          <Flex gap={8} className="flex h-xl items-center justify-end">
            {children ? (
              children
            ) : (
              <Fragment>
                {resetBtn}
                <Flex align="center" gap={8}>
                  {queryBtn}
                  {settingsBtn}
                  {showExpandOperation ? (
                    <Button
                      color="primary"
                      variant="link"
                      className="!px-xs !text-base"
                      onClick={handleExpand}
                    >
                      {isExpand ? '收起' : '展开'}
                      {isExpand ? <UpOutlined /> : <DownOutlined />}
                    </Button>
                  ) : null}
                </Flex>
              </Fragment>
            )}
          </Flex>
        </Col>
        {tableId && enableQuerySettings ? (
          <QueryFormSettingsModal
            visible={settingsModalVisible}
            onCancel={closeSettingsModal}
            onSave={saveSettings}
            list={list}
            id={tableId}
            initialConfig={getLayoutConfigById(tableId)}
          />
        ) : null}
      </ConfigForm>
    );
  },
);

const useStyles = createStyles(({ token, css }) => {
  return {
    configForm: css`
      padding-top: ${token.marginXS}px;

      .ant-form-item {
        margin-bottom: ${token.marginXS}px;
      }
    `,
    '@global': {
      '@keyframes flashBg': {
        '0%': {
          // outline: `1px solid ${token.colorError}`,
          backgroundColor: token.colorPrimaryBg,
        },
        '100%': {
          // outline: 'none',
          backgroundColor: 'transparent',
        },
      },
    },
    anchorPointAnimation: css`
      animation: flashBg 3s ease-out forwards;
    `,
  };
});
