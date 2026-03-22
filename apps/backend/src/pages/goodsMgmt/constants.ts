import dayjs from 'dayjs';

export enum TabsEnum {
  '已上架商品' = '1',
  '商品信息' = '2',
}

export const createTimePresets = [
  {
    label: '今天',
    value: [dayjs().startOf('d'), dayjs().endOf('day')],
  },
  {
    label: '昨天',
    value: [
      dayjs().subtract(1, 'days').startOf('day'),
      dayjs().subtract(1, 'days').endOf('day'),
    ],
  },
  {
    label: '本周',
    value: [
      dayjs(
        new Date(
          new Date().setDate(
            new Date().getDate() -
            (new Date().getDay() === 0 ? 6 : new Date().getDay() - 1),
          ),
        ),
      ).startOf('day'),
      dayjs().endOf('day'),
    ],
  },
  {
    label: '本月',
    value: [dayjs().startOf('month'), dayjs().endOf('month')],
  },
  {
    label: '近7天',
    value: [dayjs().subtract(6, 'days').startOf('day'), dayjs().endOf('day')],
  },
  {
    label: '近30天',
    value: [dayjs().subtract(29, 'day').startOf('day'), dayjs().endOf('day')],
  },
];
