import { defineMessages } from '.';

export const tracking = defineMessages({
  vi: {
    sinceLast: 'Đã qua từ lần gần nhất', none: 'Chưa có', running: 'Đang ghi',
    appointments: 'Lịch hẹn hôm nay', noAppointments: 'Hôm nay không có lịch hẹn',
    stop: 'Dừng', skip: 'Bỏ qua', started: 'Đã bắt đầu', changed: 'Đã đổi',
    notSaved: 'Chưa ghi được, hãy thử lại',
  },
  en: {
    sinceLast: 'Time since last', none: 'None yet', running: 'Running',
    appointments: 'Appointments today', noAppointments: 'No appointments today',
    stop: 'Stop', skip: 'Skip', started: 'Started', changed: 'Changed',
    notSaved: 'Not saved, please try again',
  },
  de: {
    sinceLast: 'Zeit seit dem letzten Mal', none: 'Noch nichts', running: 'Läuft',
    appointments: 'Termine heute', noAppointments: 'Heute keine Termine',
    stop: 'Stopp', skip: 'Weiter', started: 'Gestartet', changed: 'Geändert',
    notSaved: 'Nicht gespeichert, bitte erneut versuchen',
  },
});
