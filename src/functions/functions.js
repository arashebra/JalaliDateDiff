
import { toGregorian, isValidJalaaliDate } from 'jalaali-js';

/**
 * محاسبه اختلاف یک تاریخ شمسی تا امروز (به روز).
 *
 * @customfunction
 * @param {string} jalaliDate تاریخ شمسی به فرمت YYYY/MM/DD
 * @returns {number} تعداد روزهای سپری‌شده از تاریخ ورودی تا امروز.
 */
function JALALI_DIFF(jalaliDate) {
    // 1. بررسی نوع ورودی
    if (typeof jalaliDate !== 'string') {
        throw new Error('ورودی باید یک رشته تاریخ شمسی باشد.');
    }

    // 2. استخراج اجزای تاریخ با فرمت مشخص
    const match = jalaliDate.trim().match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/);

    if (!match) {
        throw new Error('فرمت تاریخ نامعتبر است. از قالب YYYY/MM/DD استفاده کنید.');
    }

    const jy = Number(match[1]);
    const jm = Number(match[2]);
    const jd = Number(match[3]);

    // 3. اعتبارسنجی واقعی تاریخ شمسی
    if (!isValidJalaaliDate(jy, jm, jd)) {
        throw new Error('تاریخ شمسی واردشده معتبر نیست.');
    }

    // 4. تبدیل تاریخ شمسی به میلادی
    const gregorian = toGregorian(jy, jm, jd);

    // 5. تبدیل هر دو تاریخ به نیمه‌شب UTC
    // این روش از خطاهای ناشی از تغییر ساعت تابستانی جلوگیری می‌کند.
    const inputDate = Date.UTC(
        gregorian.gy,
        gregorian.gm - 1,
        gregorian.gd
    );

    const now = new Date();

    const today = Date.UTC(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
    );

    // 6. محاسبه اختلاف روزهای تقویمی
    return Math.round((today - inputDate) / 86400000);
}
