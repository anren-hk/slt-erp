import { net } from '@slt/net';
import { useBoolean, useDebounceFn, useRequest, useSetState } from 'ahooks';
import { Divider, Flex, Spin } from 'antd';
import type { DefaultOptionType } from 'antd/lib/select';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { Empty } from '../../empty/Empty';
import { Form } from '../../form/baseForm/BaseForm';
import { useAuthProps } from '../../hooks/useAuthProps';
import useStyles from './ApiSelect.style';
import type {
  ApiSelectProps,
  IOption,
  PaginationParams,
} from './ApiSelect.types';
import {
  defaultEmptyText,
  defaultFieldNames,
  defaultPageNo,
  fullPageSize,
} from './constants';
import { get } from 'lodash-es';
import { webEnv } from '@slt/utils';
import type { CommonRecord } from '@slt/base-utils';
import { Select } from '../Select';

const { Option } = Select;

/**
 * 全量查询 select 下拉数据源，支持按 searchKey 搜索
 * 每次打开下拉框都会重新请求数据
 */
export const ApiSelect = (props: ApiSelectProps) => {
  const {
    manual = false,
    emptyText = defaultEmptyText,
    fieldNames,
    params: extraParams,
    searchKey: searchKeyProps,
    value,
    style,
    id,
    fieldProps,
    customizeOptions,
    request,
    onChange,
    extraNode,
    optionRender,
    onClear,
    dependenceFields = [],
    showAllCheck = false,
    allCheckText = '全部',
    authId,
    responsePath,
    getOptions,
    transformData,
    ...restFieldProps
  } = props;
  const {
    label: labelName = defaultFieldNames.label,
    value: valueName = defaultFieldNames.value,
    key: keyName = defaultFieldNames.key,
    searchKey: searchKeyName = defaultFieldNames.searchKey,
    currentPage: currentPageName = defaultFieldNames.currentPage,
  } = fieldNames ?? {};
  const form = Form.useFormInstance();

  const [open, setOpen] = useState(false);
  // 请求的数据列表
  const [requestList, setRequestList] = useState<IOption[]>([]);

  const { styles } = useStyles();

  const { hasAuth, tip } = useAuthProps({
    authId,
  });

  const searchKey = useMemo(
    () => searchKeyProps ?? searchKeyName,
    [searchKeyName, searchKeyProps],
  );

  // 默认分页参数
  const [requestParams, setRequestParams] = useSetState<PaginationParams>({
    [currentPageName]: defaultPageNo,
    pageSize: fullPageSize,
    [searchKey]: '',
  });

  // 是否还有更多数据
  const [
    isEmptyData,
    { setTrue: setEmptyDataTrue, setFalse: setEmptyDataFalse },
  ] = useBoolean(false);

  const extraParamsStr = useMemo(() => {
    return JSON.stringify(extraParams);
  }, [extraParams]);
  const { loading: requestLoading, runAsync: runAsyncRequestList } = useRequest(
    (params) => net.fetch(request(params)),
    {
      manual: !hasAuth || manual,
      refreshDeps: [extraParamsStr],
      defaultParams: [{ ...requestParams, ...extraParams }],
      onSuccess: (result, params) => {
        const { data } = result;
        const newData = transformData ? transformData(data) : data;
        if (newData) {
          let arrList: IOption[] = [];
          if (Array.isArray(newData)) {
            arrList = newData as IOption[];
          } else {
            const { list, tableList } = newData as {
              list: IOption[];
              tableList: IOption[];
            };

            arrList = list ?? tableList;

            if (!Array.isArray(arrList) && responsePath) {
              // 支持自定义获取属性值

              arrList = get(newData, responsePath, []);
            }
          }

          setRequestList([...requestList, ...arrList]);
          getOptions?.([...requestList, ...arrList]);
          // 当返回条数小于分页条数，或者没有返回数据就代表没有更多数据
          if (arrList?.length < requestParams.pageSize) {
            setEmptyDataTrue();
          }
        }
      },
    },
  );

  // 重新请求
  const initRequest = async (newValue: string) => {
    // 没有权限时，不请求
    if (!hasAuth) {
      return;
    }

    // 搜索重置分页
    setRequestParams({
      [currentPageName]: 1,
      [searchKey]: newValue,
    });
    setEmptyDataFalse();
    // 重置数据列表
    setRequestList([]);
    if (manual && dependenceFields.length > 0) {
      // 手动模式下，依赖字段有值时，才请求，需要区分是否是labelvalue模式
      const values = form.getFieldsValue(dependenceFields) as CommonRecord;
      if (props?.labelInValue) {
        Object.keys(values).map((el) => {
          values[el] = (values[el] as IOption)?.value;
        });
      }

      const hasValue = Object.values(values).some((v) => !!v);
      if (hasValue) {
        await runAsyncRequestList({
          ...requestParams,
          ...extraParams,
          ...values,
          [currentPageName]: 1,
          [searchKey]: newValue,
        });
      }
    } else {
      await runAsyncRequestList({
        ...requestParams,
        ...extraParams,
        [currentPageName]: 1,
        [searchKey]: newValue,
      });
    }
  };

  // 搜索回调
  const { run: handleSearch } = useDebounceFn(
    (newValue: string) => {
      // 重置参数，重新请求
      initRequest(newValue.trim());
    },
    { wait: 500 },
  );

  // 清除内容时的回调
  const handlerClear = () => {
    // 当数据不足一页时，重新加载
    if (requestList.length < requestParams[currentPageName]) {
      initRequest('');
    }

    onClear?.();
  };

  const handleDropdownVisibleChange = (open: boolean) => {
    setOpen(open);
    open && initRequest('');
  };

  // 添加全选状态
  const [isAllSelected, setIsAllSelected] = useState(false);

  // 更新选项渲染逻辑
  const handleSelect = (
    selectedValue: IOption | IOption[],
    option: DefaultOptionType | DefaultOptionType[],
  ) => {
    const value =
      props?.labelInValue && selectedValue?.length
        ? (selectedValue as IOption[]).map((el: IOption) => el.value)
        : [selectedValue];
    if (
      (value as string[]).includes('all') &&
      props?.mode === 'multiple' &&
      showAllCheck
    ) {
      setIsAllSelected(true);
      onChange?.(
        props?.labelInValue
          ? [{ label: allCheckText, value: 'all', key: 'all' }]
          : ['all'],
        option,
      );
    } else {
      setIsAllSelected(false);
      onChange?.(selectedValue, option);
    }
  };

  useEffect(() => {
    // 检测selectOptions是否有相同value数据
    // 非生产环境才提示
    if (webEnv.isProduction()) {
      return;
    }

    let curIndex = 0;
    while (curIndex < requestList.length) {
      if (
        requestList
          .slice(curIndex + 1)
          .some((item) => item[valueName] === requestList[curIndex][valueName])
      ) {
        // 如果有相等的
        console.error(
          `当前Select下拉存在相同的value，导致下拉列表渲染问题，请检查并处理，接口为${request({}).url}`,
        );
        return;
      }

      curIndex++;
    }
  }, [request, requestList, valueName]);

  return (
    <Select
      placeholder="请选择"
      allowClear
      showSearch
      notFoundContent={
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={tip} />
      }
      {...restFieldProps}
      {...fieldProps}
      open={open}
      id={id}
      value={value}
      onChange={handleSelect}
      style={style}
      loading={requestLoading}
      filterOption={false}
      maxTagCount="responsive"
      onSearch={(value: string) => handleSearch(value)}
      onDropdownVisibleChange={handleDropdownVisibleChange}
      onClear={handlerClear}
      optionRender={optionRender}
      dropdownRender={(menu) => (
        <>
          {menu}
          {extraNode && hasAuth ? (
            <>
              <Divider style={{ margin: '8px 0' }} />
              <Flex
                align="center"
                justify="center"
                onClick={() => setOpen(false)}
              >
                {extraNode}
              </Flex>
            </>
          ) : null}
        </>
      )}
    >
      {requestList?.length > 0 && props?.mode === 'multiple' && showAllCheck ? (
        <Option value="all" key="all">
          {allCheckText}
        </Option>
      ) : null}
      {customizeOptions
        ? customizeOptions(requestList, requestParams)
        : requestList?.map((item) => {
            return (
              <Option
                {...item}
                disabled={isAllSelected || !!item.disabled}
                value={item[valueName]}
                key={item[keyName] || item[valueName]}
              >
                {item[labelName]}
              </Option>
            );
          })}

      {!optionRender ? (
        <Fragment>
          {/* 没有更多数据 */}
          {isEmptyData ? (
            <Option disabled value="empty">
              <div className={styles.empty_text}>{emptyText}</div>
            </Option>
          ) : null}
          {/* 下拉加载按钮 */}
          {requestLoading ? (
            <Option disabled value="loading">
              <div className={styles.loading_icon}>
                <Spin size="small" />
              </div>
            </Option>
          ) : null}
        </Fragment>
      ) : null}
    </Select>
  );
};
