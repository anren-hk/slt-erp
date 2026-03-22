import GlobalLayout from '@/layout/globalLayout/GlobalLayout';
import { Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import MainLayout from '@/layout/mainLayout/MainLayout';
import mainRoutes from './mainRoutes';
import singleRoutes from './singleRoutes';
import withoutLoginRoutes from './withoutLogin';
import LoggedLayout from '@/layout/loggedLayout/LoggedLayout';
import RedirectPage from '@/pages/redirectPage/RedirectPage';

type Router = ReturnType<typeof createBrowserRouter>;

export const router = createBrowserRouter([
  {
    path: '/',
    element: <GlobalLayout />,
    children: [
      {
        path: '',
        element: <LoggedLayout />,
        children: [
          {
            path: '',
            element: <RedirectPage />,
          },
          {
            path: '',
            element: <MainLayout />,
            children: [
              ...mainRoutes.map((route) => {
                const Component = route.component;

                return {
                  path: route.route,
                  caseSensitive: true,
                  element: (
                    <Suspense>
                      <Component />
                    </Suspense>
                  ),
                };
              }),
            ],
          },
          ...singleRoutes.map((route) => {
            const Component = route.component;

            return {
              path: route.route,
              caseSensitive: true,
              element: (
                <Suspense>
                  <Component />
                </Suspense>
              ),
            };
          }),
        ],
      },
      ...withoutLoginRoutes.map((route) => {
        const Component = route.component;

        return {
          path: route.route,
          caseSensitive: true,
          element: (
            <Suspense>
              <Component />
            </Suspense>
          ),
        };
      }),
    ],
  },
]);

export const getRouter = (): Router | undefined => {
  return router;
};
