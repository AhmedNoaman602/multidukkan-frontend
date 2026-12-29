// أسماء العرض لقيم الـ enums القادمة من الباك إند. المفاتيح هي القيم الخام
// اللي بيبعتها الـ API وجزء من عقد الـ API — ممنوع ترجمة أو تغيير أي مفتاح،
// النص المعروض للمستخدم بس هو اللي بيتترجم.

export default {
    role: {
        tenant_admin: 'صاحب المتجر',
        store_manager: 'مدير المتجر',
        store_staff: 'موظف',
    },

    plan: {
        starter: 'STARTER',
        pro: 'PRO',
        max: 'MAX',
    },

    paymentMethod: {
        cash: 'نقدي',
        bank_transfer: 'تحويل بنكي',
        instapay: 'إنستاباي',
        vodafone_cash: 'فودافون كاش',
        orange_cash: 'أورنج كاش',
        check: 'شيك',
        return_offset: 'خصم مرتجع',
        credit: 'من الرصيد',
    },

    // بيان رقم المرجع المطلوب حسب طريقة الدفع.
    paymentReference: {
        bank_transfer: 'رقم الحوالة',
        instapay: 'رقم العملية',
        vodafone_cash: 'رقم المُرسِل',
        orange_cash: 'رقم المُرسِل',
        check: 'رقم الشيك',
    },

    orderStatus: {
        paid: 'مدفوع',
        unpaid: 'غير مدفوع',
    },

    // فئة سعر العميل. بتتستخدم كـ badge الفئة المختارة للعميل، وكمان كليبل
    // لحقل السعر المطابق في فورم المنتج.
    priceTier: {
        default: 'افتراضي',
        a: 'سعر أ',
        b: 'سعر ب',
        c: 'سعر ج',
        d: 'سعر د',
        e: 'سعر هـ',
    },

    // نوع سجل النشاط بيجمع تلات مصادر (فلوس / مخزون / تعديلات)، فالمفاتيح
    // مطابقة لـ typeStyles في lib/auditLog.js بالظبط.
    auditType: {
        ORDER_CHARGE: 'قيد طلب',
        PAYMENT: 'دفعة',
        REVERSAL: 'عكس قيد',
        CREDIT_APPLY: 'إضافة رصيد',
        CREDIT_CONSUMED: 'استخدام رصيد',
        REFUND: 'استرداد فلوس',
        CREDIT_PAYOUT: 'صرف رصيد',
        PURCHASE_CHARGE: 'قيد شراء',
        PURCHASE_REVERSAL: 'عكس قيد شراء',
        SUPPLIER_PAYMENT: 'دفعة لمورد',
        SUPPLIER_PAYMENT_REVERSAL: 'عكس دفعة مورد',
        SUPPLIER_CREDIT_CONSUMED: 'استخدام رصيد مورد',
        SUPPLIER_CREDIT_RESTORED: 'رجوع رصيد مورد',
        SUPPLIER_OPENING_CREDIT: 'رصيد افتتاحي لنا عند المورد',
        SUPPLIER_RETURN: 'مرتجع للمورد',
        SUPPLIER_REFUND: 'المورد رجّع فلوس',
        SUPPLIER_REFUND_REVERSAL: 'عكس فلوس رجّعها المورد',
        SALE: 'بيع',
        RETURN: 'مرتجع مخزون',
        TRANSFER_IN: 'تحويل وارد',
        TRANSFER_OUT: 'تحويل صادر',
        TRANSFER: 'تحويل مخزون',
        ADJUSTMENT_IN: 'تسوية إضافة',
        ADJUSTMENT_OUT: 'تسوية خصم',
        PURCHASE_IN: 'وارد مشتريات',
        PURCHASE_OUT: 'صادر مشتريات',
        CUSTOMER_RETURN: 'مرتجع عميل',
        created: 'إنشاء',
        updated: 'تعديل',
        deleted: 'حذف',
    },

    // الـ API بيبعت class_basename()، يعني أسماء موديلات مختصرة.
    auditEntity: {
        Product: 'منتج',
        Customer: 'عميل',
        Supplier: 'مورد',
        Store: 'متجر',
        Order: 'طلب',
        Payment: 'دفعة',
        CustomerReceipt: 'دفعة',
        SupplierReceipt: 'دفعة لمورد',
        PurchaseOrder: 'أمر شراء',
        Expense: 'مصروف',
        StockTransfer: 'تحويل مخزون',
        CustomerReturn: 'مرتجع عميل',
    },

    // المفاتيح مطابقة لـ Expense::CATEGORIES في الباك إند بالظبط.
    expenseCategory: {
        SALARIES: 'رواتب',
        RENT: 'إيجار',
        UTILITIES: 'مرافق',
        TRANSPORTATION: 'مواصلات',
        INTERNET: 'إنترنت',
        MAINTENANCE: 'صيانة',
        SUPPLIES: 'مستلزمات',
        MISCELLANEOUS: 'متنوعات',
    },

    // المفاتيح مطابقة لـ StockTransfer::TYPE_* / STATUS_* في الباك إند.
    transferType: {
        manual: 'يدوي',
        replenishment: 'تعبئة تلقائية',
    },

    transferStatus: {
        PENDING: 'قيد الانتظار',
        APPROVED: 'موافق عليه',
        REJECTED: 'مرفوض',
        COMPLETED: 'مكتمل',
    },
}
