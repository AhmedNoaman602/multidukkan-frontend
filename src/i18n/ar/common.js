// المفردات المشتركة في الواجهة. أي نص يُستخدم في أكثر من شاشة يعيش هنا —
// ممنوع تكرار نفس النص داخل ملف خاص بميزة معينة.

export default {
    // الأزرار والإجراءات — مصادر، مش أفعال أمر
    save: 'حفظ',
    saving: 'جاري الحفظ...',
    cancel: 'إلغاء',
    edit: 'تعديل',
    delete: 'حذف',
    deleting: 'جاري الحذف...',
    add: 'إضافة',
    close: 'إغلاق',
    clearFilters: 'مسح الفلاتر',

    // مودال تأكيد الحذف (شوف components/DeleteModal.jsx)
    deleteItem: 'حذف العنصر',
    confirmDelete: 'متأكد إنك عايز تحذف {name}؟ الخطوة دي مش هتقدر ترجع فيها.',
    yesDelete: 'أيوة، احذف',
    clickToConfirm: 'للتأكيد، انقر على زر «{button}».',

    back: 'رجوع',
    from: 'من',
    search: 'بحث...',
    invoice: 'الفاتورة',
    items: 'الأصناف',
    quickSale: 'بيع سريع',
    paymentsCount: 'الدفعات: {count}',

    // الفلاتر
    to: 'إلى',
    allStores: 'كل المتاجر',

    // الجداول والقوائم
    actions: 'إجراءات',
    date: 'التاريخ',
    time: 'الوقت',
    store: 'المتجر',
    amount: 'المبلغ',
    total: 'الإجمالي',
    remaining: 'المتبقي',
    status: 'الحالة',
    customer: 'العميل',
    supplier: 'المورد',
    createdBy: 'بواسطة',
    description: 'الوصف',
    notes: 'ملاحظات',
    optional: 'اختياري',
    all: 'الكل',
    viewAll: 'عرض الكل',
    quantity: 'الكمية',
    product: 'المنتج',
    unit: 'الوحدة',
    warehouse: 'المخزن',
    shelf: 'الرف',
    name: 'الاسم',
    code: 'الكود',
    phone: 'التليفون',
    address: 'العنوان',
    area: 'المنطقة',
    type: 'النوع',
    payments: 'الدفعات',
    transactionHistory: 'سجل المعاملات',
    historyLoadFailed: 'تعذّر تحميل سجل المعاملات.',
    searchInvoiceOrAmount: 'رقم الفاتورة أو المبلغ',
    noResultsFor: 'لا توجد نتائج لـ "{query}"',
    refunded: 'المسترد',
    net: 'الصافي',
    reference: 'المرجع',
    closeWindow: '✕ إغلاق',
    printOrSavePdf: '🖨️ طباعة / حفظ PDF',
    loadingData: 'جاري تحميل البيانات',
    pleaseWaitMoment: 'استنى لحظة من فضلك',

    // ترقيم الصفحات
    previous: 'السابق',
    next: 'التالي',
    pageOf: 'صفحة {page} من {total}',

    // أسماء الشهور، مرتبة من 0 لـ11 (Date().getMonth())
    months: [
        'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
        'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
    ],

    showList: 'عرض',
    hideList: 'إخفاء',

    // حقول الأرقام
    enterAmount: 'أدخل المبلغ',
    numberInput: {
        comma: 'استخدم النقطة (.) أو الفاصلة العشرية (٫) للكسور، وبدون فاصل للآلاف',
        thousands: 'لا حاجة لفاصل الآلاف — اكتب الرقم بدونه',
        spaces: 'احذف المسافات من الرقم',
        invalid: 'أدخل أرقامًا فقط',
        incomplete: 'أكمل كتابة الرقم',
        integer: 'أدخل رقمًا صحيحًا بدون كسور',
        decimals: 'بحد أقصى {count} رقم عشري',
        min: 'يجب ألا تقل القيمة عن {min}',
        max: 'يجب ألا تزيد القيمة عن {max}',
    },

    // التنسيق
    currency: 'ج.م',

    // بيظهر طول ما مفيش إنترنت (components/OfflineBanner.jsx)
    offline: 'مفيش اتصال بالإنترنت. إنت لسه مسجل دخول، استنى لما النت يرجع قبل ما تحفظ.',
    offlineSignedOut: 'مفيش اتصال بالإنترنت. سجل دخول لما النت يرجع.',
    backOnline: 'النت رجع. تقدر تحفظ تاني.',

    // دفعة لم يصل ردها بوضوح (الضغط مرة أخرى آمن)، أو 409 (محاولة سابقة حُفظت)
    paymentUncertain: 'لم نتأكد من حفظ الدفعة. اضغط مرة أخرى، ولن تُسجَّل مرتين.',
    paymentAlreadySaved: 'هذه الدفعة سُجّلت بالفعل. راجع الحساب.',

    // اليوم الذي تُسجَّل فيه الدفعة: اليوم افتراضيًا، ويوم سابق للمدير فقط (components/PaymentDateField.jsx)
    paymentDate: {
        label: 'تاريخ الدفعة',
        recordedOn: 'ستُسجَّل بتاريخ {date}',
        confirmTitle: 'هل أنت متأكد؟',
        confirmBody: 'التاريخ المختار هو {date}، أي قبل {days} يومًا من اليوم.',
        confirm: 'نعم، سجّل بهذا التاريخ',
        back: 'تعديل التاريخ',
    },

    // فاتورة جديدة أو أمر شراء جديد فتح ومعاه مسودة مش محفوظة (components/DraftBar.jsx)
    draftBar: {
        items: 'الأصناف: {count}',
        continue: 'كمّل',
        startOver: 'ابدأ من جديد',
        restored: 'البيانات التي أدخلتها من قبل ما زالت هنا.',
    },

    // "جديد" — بيظهر مرة واحدة على كل جهاز وبيشاور على مكان الميزة (components/Spotlight.jsx)
    announcements: {
        greyTheme: {
            badge: 'جديد',
            title: 'مظهر جديد للون الرمادي',
            body: 'رمادي فاتح بنص داكن، أوضح وأكثر راحة للعين. يمكنك اختياره من الإعدادات، ثم المظهر.',
            bodyMobile: 'رمادي فاتح بنص داكن، أوضح وأكثر راحة للعين. يمكنك اختياره من القائمة، ثم الإعدادات، ثم المظهر.',
            show: 'جرّبه الآن',
            later: 'ليس الآن',
        },
    },
}
