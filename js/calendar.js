/* ==========================================================================
   PFitness — Calendar Integration (Google Calendar URL & RFC 5545 .ics Export)
   Includes 24-hour and 2-hour VALARM reminders
   ========================================================================== */

(function (global) {
  'use strict';

  function formatIcsDateLocal(dateIso, hhmm) {
    // Convert YYYY-MM-DD and HH:MM to YYYYMMDDTHHMMSS
    const dPart = String(dateIso).replace(/-/g, '');
    const tPart = String(hhmm).replace(':', '') + '00';
    return dPart + 'T' + tPart;
  }

  function escapeIcsText(str) {
    return String(str || '')
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\n/g, '\\n');
  }

  function buildGoogleCalendarUrl(booking) {
    const startStr = formatIcsDateLocal(booking.dateIso, booking.start);
    const endStr = formatIcsDateLocal(booking.dateIso, booking.end);
    const trainer = global.PFData.getTrainerById(booking.trainerId);
    const title = '[PFitness] ' + booking.title;
    const details = [
      'Mã đặt lịch: ' + booking.id,
      'Dịch vụ: ' + booking.service,
      'Huấn luyện viên: ' + (trainer ? trainer.name : 'HLV trực sàn PFitness'),
      'Phòng tập: ' + booking.room,
      'Chính sách đổi/hủy: Miễn phí trước giờ tập tối thiểu 4 giờ.',
      'Nhắc lịch tự động PFitness: Trước 24 giờ và trước 2 giờ qua ' + (booking.reminderChannels || ['Email']).join(', ') + '.'
    ].join('\n');

    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: title,
      dates: startStr + '/' + endStr,
      details: details,
      location: 'PFitness — 188 Nguyễn Thị Minh Khai, Quận 3, TP.HCM (' + booking.room + ')',
      ctz: 'Asia/Ho_Chi_Minh'
    });

    return 'https://calendar.google.com/calendar/render?' + params.toString();
  }

  function buildIcsContent(booking) {
    const trainer = global.PFData.getTrainerById(booking.trainerId);
    const dtStart = formatIcsDateLocal(booking.dateIso, booking.start);
    const dtEnd = formatIcsDateLocal(booking.dateIso, booking.end);
    const now = new Date();
    const dtStamp = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//PFitness Vietnam//Booking System 1.0//VI',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:' + booking.id + '@pfitness.vn',
      'DTSTAMP:' + dtStamp,
      'DTSTART;TZID=Asia/Ho_Chi_Minh:' + dtStart,
      'DTEND;TZID=Asia/Ho_Chi_Minh:' + dtEnd,
      'SUMMARY:' + escapeIcsText('[PFitness] ' + booking.title),
      'LOCATION:' + escapeIcsText('PFitness — 188 Nguyễn Thị Minh Khai, Q.3, TP.HCM (' + booking.room + ')'),
      'DESCRIPTION:' + escapeIcsText(
        'Mã đặt lịch: ' + booking.id +
        '\\nHLV: ' + (trainer ? trainer.name : 'HLV trực sàn') +
        '\\nĐổi/hủy miễn phí trước giờ tập tối thiểu 4 giờ.'
      ),
      'BEGIN:VALARM',
      'TRIGGER:-P1D',
      'ACTION:DISPLAY',
      'DESCRIPTION:Nhắc lịch PFitness trước 24 giờ: ' + escapeIcsText(booking.title),
      'END:VALARM',
      'BEGIN:VALARM',
      'TRIGGER:-PT2H',
      'ACTION:DISPLAY',
      'DESCRIPTION:Nhắc lịch PFitness trước 2 giờ: ' + escapeIcsText(booking.title),
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ];
    return lines.join('\r\n');
  }

  function downloadIcsFile(booking) {
    const content = buildIcsContent(booking);
    const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'PFitness-' + booking.id + '.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  global.PFCalendar = {
    buildGoogleCalendarUrl: buildGoogleCalendarUrl,
    buildIcsContent: buildIcsContent,
    downloadIcsFile: downloadIcsFile
  };
})(window);
