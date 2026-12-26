import { defineMessages } from '.';

// Texts used by more than one feature. Locked while features are built in parallel.
export const common = defineMessages({
  vi: {
    today: 'Hôm nay', calendar: 'Lịch', history: 'Lịch sử', settings: 'Cài đặt',
    feed: 'Bú', sleep: 'Ngủ', diaper: 'Tã', other: 'Khác',
    left: 'Trái', right: 'Phải', bottle: 'Bình', wet: 'Ướt', dirty: 'Bẩn', both: 'Cả hai',
    feedType: 'Cữ bú', diaperType: 'Loại tã', amount: 'Lượng sữa, ml (không bắt buộc)',
    save: 'Lưu', cancel: 'Hủy', delete: 'Xóa', undo: 'Hoàn tác', done: 'Xong',
    saved: 'Đã ghi', deleted: 'Đã xóa', date: 'Ngày', time: 'Giờ', note: 'Ghi chú',
    needNote: 'Hãy chọn loại hoặc nhập ghi chú', badTime: 'Giờ chưa đúng hoặc chưa tới',
    comingSoon: 'Màn hình này đang được làm',
    errorTitle: 'Có lỗi xảy ra', errorBody: 'Dữ liệu đã ghi vẫn còn trên máy.', reload: 'Mở lại app',
  },
  en: {
    today: 'Today', calendar: 'Calendar', history: 'History', settings: 'Settings',
    feed: 'Feed', sleep: 'Sleep', diaper: 'Nappy', other: 'Other',
    left: 'Left', right: 'Right', bottle: 'Bottle', wet: 'Wet', dirty: 'Dirty', both: 'Both',
    feedType: 'Feeding', diaperType: 'Nappy type', amount: 'Milk amount, ml (optional)',
    save: 'Save', cancel: 'Cancel', delete: 'Delete', undo: 'Undo', done: 'Done',
    saved: 'Saved', deleted: 'Deleted', date: 'Date', time: 'Time', note: 'Note',
    needNote: 'Choose a type or enter a note', badTime: 'Time is wrong or still to come',
    comingSoon: 'This screen is being built',
    errorTitle: 'Something went wrong', errorBody: 'Your saved records are still on this phone.', reload: 'Reopen the app',
  },
  de: {
    today: 'Heute', calendar: 'Kalender', history: 'Verlauf', settings: 'Einstellungen',
    feed: 'Füttern', sleep: 'Schlaf', diaper: 'Windel', other: 'Anderes',
    left: 'Links', right: 'Rechts', bottle: 'Flasche', wet: 'Nass', dirty: 'Voll', both: 'Beides',
    feedType: 'Mahlzeit', diaperType: 'Art der Windel', amount: 'Milchmenge, ml (freiwillig)',
    save: 'Speichern', cancel: 'Abbrechen', delete: 'Löschen', undo: 'Rückgängig', done: 'Fertig',
    saved: 'Gespeichert', deleted: 'Gelöscht', date: 'Datum', time: 'Uhrzeit', note: 'Notiz',
    needNote: 'Bitte Art wählen oder Notiz eingeben', badTime: 'Zeit stimmt nicht oder liegt in der Zukunft',
    comingSoon: 'Dieser Bildschirm entsteht gerade',
    errorTitle: 'Etwas ist schiefgelaufen', errorBody: 'Die Einträge sind noch auf dem Handy.', reload: 'App neu öffnen',
  },
});
