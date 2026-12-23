import { defineMessages } from '.';

export const history = defineMessages({
  vi: {
    backfill: 'Ghi bù', edit: 'Sửa', kind: 'Hoạt động', start: 'Bắt đầu', end: 'Kết thúc',
    previousDay: 'Ngày trước', nextDay: 'Ngày sau', pickDay: 'Chọn ngày', empty: 'Ngày này chưa ghi gì',
    dayTotal: 'Tổng trong ngày', week: '7 ngày qua', thisDay: 'trong ngày này',
    running: 'đang ghi', runningHint: 'Để trống giờ kết thúc nếu vẫn đang tiếp tục.',
    tooLong: 'Dài hơn 16 giờ, hãy xem lại giờ',
    badAmount: 'Lượng sữa phải là số nguyên lớn hơn 0',
  },
  en: {
    backfill: 'Add past entry', edit: 'Edit', kind: 'Activity', start: 'Start', end: 'End',
    previousDay: 'Previous day', nextDay: 'Next day', pickDay: 'Choose a day', empty: 'Nothing recorded this day',
    dayTotal: 'Day total', week: 'Last 7 days', thisDay: 'on this day',
    running: 'in progress', runningHint: 'Leave the end empty if it is still going on.',
    tooLong: 'Longer than 16 hours, please check the times',
    badAmount: 'Milk amount must be a whole number above 0',
  },
  de: {
    backfill: 'Nachtragen', edit: 'Bearbeiten', kind: 'Aktivität', start: 'Beginn', end: 'Ende',
    previousDay: 'Voriger Tag', nextDay: 'Nächster Tag', pickDay: 'Tag wählen', empty: 'An diesem Tag nichts eingetragen',
    dayTotal: 'Summe des Tages', week: 'Letzte 7 Tage', thisDay: 'an diesem Tag',
    running: 'läuft', runningHint: 'Ende leer lassen, wenn es noch andauert.',
    tooLong: 'Länger als 16 Stunden, bitte Zeiten prüfen',
    badAmount: 'Milchmenge muss eine ganze Zahl über 0 sein',
  },
});
