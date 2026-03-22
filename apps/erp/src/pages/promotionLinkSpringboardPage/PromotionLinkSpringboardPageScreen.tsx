import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { useMutation } from '@slt/net-query';
import { channelQueryLongLink } from '@slt/services';
import { useNavigateRoute } from '@/hooks/useNavigateRoute';

import { routerMap } from '@/router/routerMap';

const PromotionLinkSpringboardPageScreen = () => {
  const { mutate: channelQueryLongLinkMutate } =
    useMutation(channelQueryLongLink);

  const { shortCode } = useParams<{ shortCode: string }>();
  const navigate = useNavigate();
  const { navigateRoute } = useNavigateRoute();

  useEffect(() => {
    const fetchLongLink = async () => {
      try {
        channelQueryLongLinkMutate(shortCode as string)
          .then(async (response) => {
            if (response && response.success && response.data) {
              if (document.cookie) {
                navigate(`/${response.data}`, { replace: true });
              } else {
                const { search } = window.location;
                const locationSearch = new URLSearchParams(search);
                locationSearch.set('redirectUrl', `/${response.data}`);
                const params = response.data.slice(response.data.indexOf('?'));
                navigate(`/register${params}&${locationSearch.toString()}`, {
                  replace: true,
                });
              }
            } else {
              navigateRoute(routerMap.notFound.route);
            }
          })
          .catch(() => {
            navigateRoute(routerMap.notFound.route);
          });
      } catch (error) {
        navigateRoute(routerMap.notFound.route);
      }
    };

    fetchLongLink();
  }, [shortCode, navigate]);

  return (
    <div>
      {/* <Typography.Text>正在跳转...</Typography.Text> */}
      {/* <Button type="primary" onClick={() => navigateRoute(`/register`)}>
        跳转
      </Button> */}
    </div>
  );
};

export default PromotionLinkSpringboardPageScreen;
