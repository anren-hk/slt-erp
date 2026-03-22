import { pageContainerMinWidth } from '@/constants/common';
import { PageContextProvider, Spin } from '@slt/base-ui';
import { useIsRefresh } from '@/store/system';
import type { PropsWithChildren } from 'react';
import { memo, useMemo } from 'react';
import { genTabContainerId } from '@slt/utils';
import { useStyles } from './MainLayout.style';
import { CostAuthContextProvider } from '@/components/context/CostAuthContextProvider';

const ChildWithSpin = (props: PropsWithChildren<{ loading: boolean }>) => {
  const { loading, children } = props;
  const { styles } = useStyles();

  return loading ? (
    <div className={styles.page_loading}>
      <Spin spinning />
    </div>
  ) : (
    <>{children}</>
  );
};

interface Props {
  id: TabId;
  isActive: boolean;
  isLoading?: boolean;
}

const PageWrapper = (props: PropsWithChildren<Props>) => {
  const { id, isActive, children, isLoading: parentLoading = false } = props;
  const { styles } = useStyles();

  const ctxValue = useMemo(() => ({ id }), [id]);
  const loading = useIsRefresh(id);

  return (
    <div
      key={id}
      id={genTabContainerId(id)}
      className={styles.page_wrapper}
      style={{
        display: isActive ? 'flex' : 'none',
        minWidth: pageContainerMinWidth,
      }}
    >
      <PageContextProvider value={ctxValue}>
        <CostAuthContextProvider>
          <ChildWithSpin loading={loading || parentLoading}>
            {children}
          </ChildWithSpin>
        </CostAuthContextProvider>
      </PageContextProvider>
    </div>
  );
};

export default memo(PageWrapper);
