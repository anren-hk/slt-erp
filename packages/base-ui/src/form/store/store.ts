import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

/**
 * 页面ID: {formID: {}}
 */
type StoreState = {
  pages: {
    [key: string | number]: Record<
      string,
      {
        initialValues: Record<string, any>;
        getFieldsValue: () => Record<string, any>;
      }
    >;
  };
};

type StoreAction = {
  addForm: (
    pageId: string | number,
    formId: string,
    initialValues: Record<string, any>,
    getFieldsValue: () => Record<string, any>,
  ) => void;
  removePage: (pageId: string | number) => void;
  setFormValueToLatestByPage: (pageId: string | number) => void;
};

type Store = StoreState & {
  actions: StoreAction;
};

export const formManagementStore = create<Store>()(
  immer(
    devtools(
      (set) =>
        ({
          pages: {},
          actions: {
            addForm: (
              pageId: string,
              formId: string,
              initialValues: Record<string, any>,
              getFieldsValue: () => Record<string, any>,
            ) => {
              set((state) => {
                if (!state.pages[pageId]) {
                  state.pages[pageId] = {};
                }

                state.pages[pageId][formId] = { initialValues, getFieldsValue };
              });
            },
            removePage: (pageId: string) => {
              set((state) => {
                delete state.pages[pageId];
              });
            },
            setFormValueToLatestByPage: (pageId: string) => {
              set((state) => {
                const target = state.pages[pageId];

                if (target) {
                  Object.keys(target).forEach((formId) => {
                    target[formId].initialValues =
                      target[formId].getFieldsValue();
                  });
                }
              });
            },
          },
        }) as Store,
    ),
  ),
);

export const useFormManagementStore = formManagementStore;
