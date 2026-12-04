import { toGregorian } from 'jalaali-js';

/**
 * محاسبه اختلاف یک تاریخ شمسی تا امروز (به روز).
 * @customfunction
 * @param {string} jalaliDate تاریخ شمسی به فرمت "YYYY/MM/DD" (مثال: "1404/07/10").
 * @returns {number} تعداد روزهای سپری شده از تاریخ ورودی تا امروز.
 */
function JALALI_DIFF(jalaliDate) {
  // ۱. اعتبارسنجی ورودی
  if (typeof jalaliDate !== 'string' || !jalaliDate.includes('/')) {
    throw new Error('ورودی باید یک رشته تاریخ شمسی معتبر به فرمت YYYY/MM/DD باشد.');
  }

  // ۲. تجزیه رشته تاریخ به اجزای سال، ماه و روز
  const parts = jalaliDate.split('/').map(p => parseInt(p.trim(), 10));
  if (parts.length !== 3 || parts.some(isNaN)) {
    throw new Error('فرمت تاریخ نامعتبر است. لطفاً از قالب YYYY/MM/DD استفاده کنید.');
  }
  const [jy, jm, jd] = parts;

  // ۳. تبدیل تاریخ شمسی به میلادی
  const gregorian = toGregorian(jy, jm, jd);

  // ۴. ساخت شیء Date برای تاریخ ورودی (به وقت محلی)
  const inputDate = new Date(gregorian.gy, gregorian.gm - 1, gregorian.gd);

  // ۵. دریافت تاریخ امروز (بدون ساعت، برای محاسبه دقیق روزها)
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // ۶. محاسبه اختلاف (میلی‌ثانیه) و تبدیل به روز
  const diffInMs = today.getTime() - inputDate.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  return diffInDays;
}