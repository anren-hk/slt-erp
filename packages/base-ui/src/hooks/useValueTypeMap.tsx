import type { ReactElement } from 'react';
import { useMemo } from 'react';
import { Collection } from '../collection/Collection';
import type {
  FormItemConfigDTO,
  FormItemConfigType,
} from '../form/configForm/ConfigForm.types';
import { useBasicValueTypeMap } from './useBasicValueTypeMap';
import type { CollectionNameOptionConfigDTO } from '../collection/Collection.types';

/**
 * ConfigForm表单项类型映射，支持配置collection类型
 */
export const useValueTypeMap = () => {
  const basicValueTypeMap = useBasicValueTypeMap();

  const valueTypeMap = useMemo<
    Record<FormItemConfigType, (config: FormItemConfigDTO) => ReactElement>
  >(() => {
    return {
      ...basicValueTypeMap,
      collection: ({ fieldProps, formItemProps }) => {
        const { nameOptions = [], ...restProps } = fieldProps ?? {};
        return (
          <Collection
            formItemProps={formItemProps}
            nameOptions={nameOptions as CollectionNameOptionConfigDTO[]}
            basicValueTypeMap={basicValueTypeMap}
            {...restProps}
          />
        );
      },
    };
  }, [basicValueTypeMap]);

  return valueTypeMap;
};
