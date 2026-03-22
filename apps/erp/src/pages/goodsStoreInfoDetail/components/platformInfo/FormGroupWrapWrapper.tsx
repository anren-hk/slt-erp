import { useMemo, type PropsWithChildren } from 'react';
import { FormGroupWrap, type FormGroupWrapProps } from '@/components/biz';
import { useGoodsStoreInfoContext } from '../../context';

export const FormGroupWrapWrapper = (
  props: PropsWithChildren<FormGroupWrapProps>,
) => {
  const { platformInfo } = useGoodsStoreInfoContext();

  const id = useMemo(() => {
    if (props?.id && platformInfo?.id) {
      return `${props.id}-${platformInfo.id}`;
    }

    return props?.id;
  }, [props?.id, platformInfo?.id]);

  return <FormGroupWrap {...props} id={id} />;
};
