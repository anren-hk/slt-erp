import { useCallback, useEffect, useRef, useState } from 'react';
import { isEmpty, isNil } from 'lodash-es';
import dayjs from 'dayjs';
import { Modal, msgSuccess, type FormItemConfigType } from '@slt/base-ui';
import { parseJSON, type CommonRecord } from '@slt/base-utils';
import { type QuerySchemeListDTO } from '@slt/services';
import type { DragEndEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { useQuerySchemeApi } from './useQuerySchemeApi';
import {
  OperateType,
  ConfirmTipsData,
  QuerySchemeType,
  TabTypeEnum,
} from '../constants';
import type {
  CreateSchemeFormValues,
  CreateSchemeRef,
  QuerySchemeProps,
} from '../types';
import type { QueryFormListItem } from '../../queryForm/QueryForm.types';

/**查询方案 */
export const useQueryScheme = <FromParams, DTO extends CommonRecord>(
  props: QuerySchemeProps<FromParams, DTO>,
) => {
  const { type, form, tableRef, searchColumns, initialValues } = props;
  /**我的查询方案列表(系统查询方案、自定义查询方案) */
  const [mySchemeList, setMySchemeList] = useState<QuerySchemeListDTO[]>([]);
  /**共享查询方案列表 */
  const [shareSchemeList, setShareSchemeList] = useState<QuerySchemeListDTO[]>(
    [],
  );
  /**当前选中查询方案 */
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [dropdownActiveKey, setDropdownActiveKey] = useState<string | null>(
    null,
  );
  const [currentCount, setCurrentCount] = useState<
    | {
        [id: string]: number;
      }
    | undefined
  >();

  const createSchemeRef = useRef<CreateSchemeRef>(null);

  const {
    isMyQuerySchemeLoading,
    isShareQuerySchemeLoading,
    queryMyQuerySchemeList,
    queryShareQuerySchemeList,
    createQueryScheme,
    copyQueryScheme,
    deleteQueryScheme,
    shareQueryScheme,
    unShareQueryScheme,
    sortQueryScheme,
    showQueryScheme,
    refreshQuerySchemeCount,
  } = useQuerySchemeApi({ type });

  /**重置选中的查询方案 */
  const onClearActiveScheme = useCallback(() => {
    setActiveKey(null);
    setDropdownActiveKey(null);
  }, []);

  /**获取我的查询方案list */
  const getMyQuerySchemeList = useCallback(async () => {
    const res = await queryMyQuerySchemeList();
    if (res.success && res.data) {
      setMySchemeList(res.data);
    }
  }, [queryMyQuerySchemeList]);

  /**获取共享查询方案list */
  const getShareQuerySchemeList = useCallback(async () => {
    const res = await queryShareQuerySchemeList();
    if (res.success && res.data) {
      setShareSchemeList(res.data);
    }
  }, [queryShareQuerySchemeList]);

  useEffect(() => {
    if (type) {
      void getMyQuerySchemeList();
      void getShareQuerySchemeList();
    }
  }, [getMyQuerySchemeList, getShareQuerySchemeList, type]);

  /**收集指定类型表单项name*/
  const collectFormItemNames = useCallback(
    (typeList: FormItemConfigType[]) => {
      const result: { type: string; name: string }[] = [];
      if (searchColumns?.length) {
        searchColumns.forEach((item) => {
          const { type, formItemProps, fieldProps } = item;
          if (
            type &&
            typeList.includes(type as FormItemConfigType) &&
            formItemProps?.name
          ) {
            result.push({
              type,
              name: formItemProps?.name as string,
            });
          } else if (
            type === 'collection' &&
            Array.isArray(fieldProps?.nameOptions) &&
            fieldProps?.nameOptions?.length
          ) {
            fieldProps?.nameOptions?.forEach((item2: QueryFormListItem) => {
              const { type, formItemProps } = item2;
              if (
                type &&
                typeList.includes(type as FormItemConfigType) &&
                formItemProps?.name
              ) {
                result.push({
                  type,
                  name: formItemProps?.name as string,
                });
              }
            });
          }
        });
      }
      return result;
    },
    [searchColumns],
  );

  /**表单值回显处理
   * datePicker、rangePicker
   */
  const echoFormValues = useCallback(
    (formValues: CommonRecord) => {
      const formItemNameList = collectFormItemNames([
        'datePicker',
        'rangePicker',
      ]);
      if (formItemNameList?.length) {
        formItemNameList.forEach((item) => {
          switch (item.type) {
            case 'datePicker': {
              const value = formValues?.[item.name] as string;
              if (!isNil(value)) {
                formValues[item.name] = dayjs(value);
              }

              break;
            }
            case 'rangePicker': {
              const dateList = formValues?.[item.name] as Date[];
              if (Array.isArray(dateList) && dateList?.length) {
                formValues[item.name] = [
                  dayjs(dateList?.[0]),
                  dayjs(dateList?.[1]),
                ];
              }

              break;
            }
            default:
              break;
          }
        });
      }
      return formValues;
    },
    [collectFormItemNames],
  );

  const handleQuery = useCallback(
    (query: CommonRecord) => {
      if (query) {
        const { formValues, ...rest } = query || {};
        const values = {
          ...rest,
          ...parseJSON<CommonRecord>(formValues, 'object'),
        };
        const newFormValues = echoFormValues(values);
        form?.resetFields();
        form?.setFieldsValue(newFormValues);
        setTimeout(() => {
          form?.submit();
        });
      }
    },
    [echoFormValues, form],
  );

  /**刷新查询方案的数量 */
  const handleRefreshQuerySchemeCount = useCallback(
    async (id: string, query: CommonRecord) => {
      const res = await refreshQuerySchemeCount(query);
      if (res.success) {
        setCurrentCount({
          [id]: res.data || 0,
        });
      }
    },
    [refreshQuerySchemeCount],
  );

  const onDropdownChange = useCallback(
    (selectedKey: string, item: QuerySchemeListDTO) => {
      const { id, query, customTab } = item || {};
      setActiveKey(id);
      setDropdownActiveKey(selectedKey);
      const newFormValues = {
        ...(query || {}),
        [customTab?.name]: Number(selectedKey),
      };
      handleQuery(newFormValues);
      void handleRefreshQuerySchemeCount(id, newFormValues);
    },
    [handleQuery, handleRefreshQuerySchemeCount],
  );

  const onTabChange = useCallback(
    (activeKey: string, item: QuerySchemeListDTO) => {
      const { id, query, tabType, customTab } = item || {};
      setDropdownActiveKey(null);
      setActiveKey(activeKey);

      switch (tabType as TabTypeEnum) {
        case TabTypeEnum.button:
          /**tab为普通按钮类型 */
          handleQuery(query);
          void handleRefreshQuerySchemeCount(id, query);
          break;
        case TabTypeEnum.dropdown:
          /**tab为dropdown类型时，默认选中项为customTab?.defaultSelectedKey */
          customTab && onDropdownChange(customTab?.defaultSelectedKey, item);
          break;
        default:
          break;
      }
    },
    [handleQuery, handleRefreshQuerySchemeCount, onDropdownChange],
  );

  /**生成查询方案前校验是否设置有查询条件,表单初始值除外 */
  const onCheckFormValues = useCallback(() => {
    const values = form?.getFieldsValue() as CommonRecord;
    const idx = Object.keys(values)?.findIndex((item) => {
      const initVal = initialValues?.[item] as unknown;
      const val = values?.[item] as unknown;
      return (
        !isNil(val) &&
        val !== '' &&
        !(Array.isArray(val) && isEmpty(val)) &&
        val !== initVal
      );
    });
    return idx !== -1;
  }, [form, initialValues]);

  /**校验查询方案名称是否重复 */
  const checkQueryScheme = useCallback(
    (obj: {
      operateType: OperateType;
      schemeName: string;
      querySchemeList: QuerySchemeListDTO[];
      /**是否覆盖同名查询方案coverFlag-1:是、0:否 */
      callback: (coverFlag: number) => Promise<void>;
    }) => {
      const { operateType, schemeName, querySchemeList, callback } = obj;
      const result = !!querySchemeList.find(
        (item) => item.schemeName === schemeName,
      );
      if (result) {
        const { title, content } = ConfirmTipsData[operateType];
        Modal.confirm({
          title,
          content,
          onOk: () => callback(1),
        });
      } else {
        void callback(0);
      }
    },
    [],
  );

  /**生成查询方案 */
  const onCreateQueryScheme = useCallback(
    (values: CreateSchemeFormValues) => {
      const { schemeName } = values;
      /**过滤系统查询方案 */
      const querySchemeList = mySchemeList?.filter(
        (item) =>
          (item.systemFlag as QuerySchemeType) !== QuerySchemeType.系统查询方案,
      );
      checkQueryScheme({
        operateType: OperateType.create,
        schemeName,
        querySchemeList,
        callback: async (coverFlag: number) => {
          const values = form?.getFieldsValue() as CommonRecord;
          const formateValues = tableRef?.current?.getRequestParams();
          const params = {
            schemeName,
            query: {
              ...formateValues,
              formValues: JSON.stringify(values), //用于做查询表单回显
            },
            module: type as number,
            coverFlag,
          };
          const res = await createQueryScheme(params);
          if (res.success && res?.data?.allSuccess) {
            msgSuccess('创建成功');
            void getMyQuerySchemeList();
            createSchemeRef?.current?.onclose();
          }
        },
      });
    },
    [
      mySchemeList,
      checkQueryScheme,
      form,
      tableRef,
      type,
      createQueryScheme,
      getMyQuerySchemeList,
    ],
  );

  /*复制方案 */
  const onCopyQueryScheme = useCallback(
    (item: QuerySchemeListDTO) => {
      const { id, schemeName } = item || {};
      if (id) {
        checkQueryScheme({
          operateType: OperateType.copy,
          schemeName,
          querySchemeList: mySchemeList,
          callback: async (coverFlag: number) => {
            const res = await copyQueryScheme({
              id: item.id,
              coverFlag,
            });
            if (res.success) {
              msgSuccess('复制成功');
              void getMyQuerySchemeList();
            }
          },
        });
      }
    },
    [checkQueryScheme, copyQueryScheme, getMyQuerySchemeList, mySchemeList],
  );

  /**共享给他人 */
  const onShareQueryScheme = useCallback(
    (item: QuerySchemeListDTO) => {
      const { id, schemeName } = item || {};
      if (id) {
        checkQueryScheme({
          operateType: OperateType.share,
          schemeName,
          querySchemeList: shareSchemeList,
          callback: async (coverFlag: number) => {
            const res = await shareQueryScheme({
              id: item.id,
              coverFlag,
            });
            if (res.success) {
              msgSuccess('共享成功');
              void getShareQuerySchemeList();
            }
          },
        });
      }
    },
    [
      checkQueryScheme,
      getShareQuerySchemeList,
      shareQueryScheme,
      shareSchemeList,
    ],
  );

  /**取消共享 */
  const onUnshareQueryScheme = useCallback(
    async (item: QuerySchemeListDTO) => {
      if (item.id) {
        const res = await unShareQueryScheme(item?.id);
        if (res.success) {
          msgSuccess('取消成功');
          void getShareQuerySchemeList();
        }
      }
    },
    [getShareQuerySchemeList, unShareQueryScheme],
  );

  /**我的查询方案显示/隐藏 */
  const onShowQueryScheme = useCallback(
    async (id: string, showFlag: number) => {
      if (id) {
        const params = {
          querySchemeIdList: [id],
          showFlag,
        };
        const res = await showQueryScheme(params);
        if (res.success) {
          msgSuccess('操作成功');
          void getMyQuerySchemeList();
        }
      }
    },
    [getMyQuerySchemeList, showQueryScheme],
  );

  /**删除方案 */
  const onDelQueryScheme = useCallback(
    (id: string) => {
      if (id) {
        Modal.confirm({
          title: '删除查询方案',
          content: '是否确认删除此查询方案',
          onOk: async () => {
            const res = await deleteQueryScheme(id);
            if (res.success) {
              msgSuccess('删除成功');
              void getMyQuerySchemeList();
            }
          },
        });
      }
    },
    [deleteQueryScheme, getMyQuerySchemeList],
  );

  /**拖动排序 */
  const onSortQueryScheme = useCallback(
    async (obj: DragEndEvent) => {
      const { active, over } = obj;
      if (active && over && active.id !== over?.id) {
        setMySchemeList((prevState) => {
          const activeIndex = prevState.findIndex(
            (record) => record.id === active?.id,
          );
          const overIndex = prevState.findIndex(
            (record) => record.id === over?.id,
          );
          return arrayMove(prevState, activeIndex, overIndex);
        });
        const overIndex = mySchemeList.findIndex(
          (record) => record.id === over?.id,
        );
        const params = {
          changeSortDetailList: [
            { id: active.id as string, afterSort: overIndex + 1 },
          ],
        };
        const res = await sortQueryScheme(params);
        if (res.success) {
          msgSuccess('排序成功');
          void getMyQuerySchemeList();
        }
      }
    },
    [getMyQuerySchemeList, mySchemeList, sortQueryScheme],
  );

  /**刷新我的查询方案列表 */
  const onRefreshMyScheme = useCallback(() => {
    void getMyQuerySchemeList();
  }, [getMyQuerySchemeList]);

  /**刷新共享查询方案列表 */
  const onRefreshShareScheme = useCallback(() => {
    void getShareQuerySchemeList();
  }, [getShareQuerySchemeList]);

  return {
    mySchemeList,
    shareSchemeList,
    createSchemeRef,
    activeKey,
    dropdownActiveKey,
    isMyQuerySchemeLoading,
    isShareQuerySchemeLoading,
    currentCount,
    onTabChange,
    onDropdownChange,
    onCheckFormValues,
    onCreateQueryScheme,
    onSortQueryScheme,
    onShowQueryScheme,
    onDelQueryScheme,
    onCopyQueryScheme,
    onShareQueryScheme,
    onUnshareQueryScheme,
    onRefreshMyScheme,
    onRefreshShareScheme,
    onClearActiveScheme,
  };
};
