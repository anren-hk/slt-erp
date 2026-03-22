import { ApiTableSelect, type ApiTableSelectProps } from '@slt/base-ui';
import { financeRecordCategoryTreeService } from '@slt/services';
import { ProjectSelectModal } from '../../projectSelectModal/ProjectSelectModal';
import { ArrayFlat } from '@slt/utils';
import type { CommonRecord } from '@slt/base-utils';
import type { YTRequest } from '@slt/net';
import { useRef } from 'react';
import type { ProjectSelectModalRef } from '../../projectSelectModal/ProjectSelectModal.type';
import type { FinanceProjectType } from '../../addFinanceProjectModal/types';

export enum TreeType {
  '收入项目' = 1,
  '费用项目' = 2,
  '全部' = 3,
}

/**
 * 公共项目选择组件
 * @author 安仁
 */
export const ProjectSelect = (
  props: Omit<ApiTableSelectProps, 'selectTableProps'> & {
    tabItemTypes?: Array<FinanceProjectType>;
    params?: CommonRecord;
  },
) => {
  const projectSelectModalRef = useRef<ProjectSelectModalRef>(null);
  return (
    <ApiTableSelect
      {...props}
      request={
        financeRecordCategoryTreeService as (
          params?: CommonRecord,
        ) => YTRequest<CommonRecord>
      }
      beforeData={(data) => {
        return ArrayFlat(data as CommonRecord[]);
      }}
      searchKey="treeSearchKey"
      params={{ treeType: TreeType['全部'], ...props.params }}
      moreIconClick={() => projectSelectModalRef.current?.showModal()}
      onDoubleClick={() => projectSelectModalRef.current?.showModal()}
      moreContent={(displayFunction) => {
        return (
          <ProjectSelectModal
            tabItemTypes={props.tabItemTypes}
            ref={projectSelectModalRef}
            onOk={(value) => {
              displayFunction(value);
            }}
          />
        );
      }}
      selectTableProps={{
        id: '1743415947604',
        selectField: 'name',
        selectValueField: 'code',
        expandable: {
          // 禁用展开
          childrenColumnName: 'Not',
        },
        columns: [
          {
            key: 'code',
            title: '项目编码',
            render: (value: string) => {
              if (!value) {
                return '';
              }
              return value;
            },
          },
          {
            key: 'name',
            title: '项目名称',
          },
        ],
      }}
    />
  );
};
