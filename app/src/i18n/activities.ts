import { defineMessages } from '.';

export const activities = defineMessages({
  vi: {
    activity: 'Loại (không bắt buộc)', add: '+ Loại mới', edit: 'Sửa loại', newActivity: 'Loại hoạt động mới',
    name: 'Tên loại, ví dụ Tắm', hide: 'Ẩn', hidden: 'Đã ẩn loại này', hideHint: 'Ẩn hoặc đổi tên thì các mục đã ghi vẫn còn.',
    needName: 'Hãy nhập tên loại', nameTaken: 'Đã có loại tên này', notSaved: 'Chưa lưu được, hãy thử lại',
    noteOptional: 'Ghi chú (không bắt buộc)',
  },
  en: {
    activity: 'Type (optional)', add: '+ New type', edit: 'Edit type', newActivity: 'New activity type',
    name: 'Name, e.g. Bath', hide: 'Hide', hidden: 'Type hidden', hideHint: 'Saved entries stay when you hide or rename it.',
    needName: 'Enter a name first', nameTaken: 'This type already exists', notSaved: 'Not saved, please try again',
    noteOptional: 'Note (optional)',
  },
  de: {
    activity: 'Art (freiwillig)', add: '+ Neue Art', edit: 'Art ändern', newActivity: 'Neue Aktivität',
    name: 'Name, z. B. Baden', hide: 'Ausblenden', hidden: 'Art ausgeblendet', hideHint: 'Einträge bleiben beim Ausblenden oder Umbenennen erhalten.',
    needName: 'Bitte Namen eingeben', nameTaken: 'Diese Art gibt es schon', notSaved: 'Nicht gespeichert, bitte erneut versuchen',
    noteOptional: 'Notiz (freiwillig)',
  },
});
