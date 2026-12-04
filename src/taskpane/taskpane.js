
/*
 * JalaliDateDiff - Excel Add-in
 * Task Pane initialization
 */

/* global Office, document */

// Initialize the task pane when Office is ready.
Office.onReady((info) => {
    const statusElement = document.getElementById("office-status");

    if (!statusElement) {
        return;
    }

    if (info.host === Office.HostType.Excel) {
        statusElement.textContent = "افزونه با موفقیت در Excel آماده است.";
    } else {
        statusElement.textContent = "برای استفاده، افزونه را در Excel باز کنید.";
    }
});
