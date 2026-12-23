import { defineMessages } from '.';

export const history = defineMessages({
  vi: {
    backfill: 'Ghi bù', edit: 'Sửa', kind: 'Hoạt động', start: 'Bắt đầu', end: 'Kết thúc',
    previousDay: 'Ngày trước', nextDay: 'Ngày sau', empty: 'Ngày này chưa ghi gì',
    running: 'đang ghi', runningHint: 'Để trống giờ kết thúc nếu vẫn đang tiếp tục.',
    badTime: 'Giờ chưa đúng hoặc chưa tới', tooLong: 'Dài hơn 16 giờ, hãy xem lại giờ',
    badAmount: 'Lượng sữa phải là số nguyên lớn hơn 0',
  },
  en: {
    backfill: 'Add past entry', edit: 'Edit', kind: 'Activity', start: 'Start', end: 'End',
    previousDay: 'Previous day', nextDay: 'Next day', empty: 'Nothing recorded this day',
    running: 'in progress', runningHint: 'Leave the end empty if it is still going on.',
    badTime: 'Time is wrong or still to come', tooLong: 'Longer than 16 hours, please check the times',
    badAmount: 'Milk amount must be a whole number above 0',
  },
  de: {
    backfill: 'Nachtragen', edit: 'Bearbeiten', kind: 'Aktivität', start: 'Beginn', end: 'Ende',
    previousDay: 'Voriger Tag', nextDay: 'Nächster Tag', empty: 'An diesem Tag nichts eingetragen',
    running: 'läuft', runningHint: 'Ende leer lassen, wenn es noch andauert.',
    badTime: 'Zeit stimmt nicht oder liegt in der Zukunft', tooLong: 'Länger als 16 Stunden, bitte Zeiten prüfen',
    badAmount: 'Milchmenge muss eine ganze Zahl über 0 sein',
  },
});
