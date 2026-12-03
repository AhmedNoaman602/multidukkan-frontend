// بتعتمد بشكل كبير على common.* وorders.* — أوامر الشراء بتشارك تقريباً كل
// المفردات مع طلبات البيع (أوضاع الفلترة، مودال الدفع، الـ tooltip، الترقيم).
// النصوص الخاصة بأوامر الشراء بس هي اللي عايشة هنا.
export default {
    title: 'أوامر الشراء',
    newOrder: '+ أمر شراء جديد',
    totalOrders: 'إجمالي الأوامر',
    totalSpent: 'إجمالي المصروف',
    itemsCount: 'الأصناف: {count}',
    empty: 'مفيش أوامر شراء لسه.',
    emptyFiltered: 'مفيش أوامر مطابقة للتصفية.',
    loadFailed: 'حصلت مشكلة في تحميل أوامر الشراء',

    create: {
        title: 'إنشاء أمر شراء جديد',
        backToOrders: 'رجوع لأوامر الشراء',
        orderDate: 'تاريخ أمر الشراء',
        selectSupplierFirst: 'اختر المورد أولاً',
        supplierChanged: '⚠️ المورد اتغير — الأسعار تحت ممكن تكون قديمة. امسح المنتج وضيفه تاني عشان السعر يتحدث.',
        creating: 'جاري الإنشاء...',
        submit: 'إنشاء الأمر',
        itemRequired: 'ضيف صنف واحد على الأقل.',
        storeRequired: 'من فضلك اختر المتجر.',
        createFailed: 'حصلت مشكلة في إنشاء الأمر',
        pricePerUnit: 'لكل {unit}',
        priceReview: 'السعر دلوقتي لكل {unit} — راجعه',
        keepPrice: 'سيبه {price} لكل {unit}',
        convertPrice: 'حوّله ← {price} لكل {unit}',
        reviewPricesFirst: 'راجع الأسعار المعلّمة بالأصفر قبل ما تنشئ الأمر.',
    },

    detail: {
        cancelOrder: 'إلغاء الأمر',
        loadFailed: 'حصلت مشكلة في تحميل أمر الشراء',
        cancelFailed: 'حصلت مشكلة في إلغاء أمر الشراء',
        orderItems: 'أصناف الأمر',
        cancelConfirmTitle: 'إلغاء أمر الشراء؟',
        cancelConfirmWarning: 'ده هيعكس القيد في حساب المورد ويخصم من المخزون. مش هتقدر ترجع في الخطوة دي.',
        keepOrder: 'سيب الأمر',
        cancelling: 'جاري الإلغاء...',
        yesCancel: 'أيوة، الغِ',
    },

    // components/SupplierReturnModal.jsx
    returnModal: {
        open: 'مرتجع للمورد',
        title: 'مرتجع للمورد — {invoice}',
        pickItems: 'اكتب كام قطعة من كل صنف هترجع للمورد.',
        loadFailed: 'حصلت مشكلة في تحميل الأصناف.',
        lineStatus: 'اتشرى {bought} · المتاح للإرجاع {left} · سعر الشراء {price} للوحدة',
        allReturned: 'الصنف ده اترجع كله قبل كده.',
        quantityFor: 'الكمية المرتجعة من {product}',
        from: 'هتطلع من',
        locationOption: '{name} — موجود {stock} {unit}',
        amount: 'قيمة المرتجع (جنيه)',
        aboveCost: 'أكتر من سعر الشراء ({value}). اتأكد إن المورد موافق على السعر ده.',
        errors: {
            whole: 'اكتب رقم صحيح.',
            tooMany: 'المتاح للإرجاع من الصنف ده {count} بس.',
            noStock: 'الموجود في المكان ده {stock} {unit} بس.',
            amount: 'القيمة لازم تكون أكبر من صفر.',
        },
        calculating: 'جاري الحساب...',
        previewFailed: 'مقدرناش نحسب المرتجع ده.',
        value: 'قيمة المرتجع',
        pays: 'بيسدد فاتورة الشراء {invoice}',
        leftover: 'الباقي',
        howToTake: 'الباقي {amount} هتاخده إزاي؟',
        options: {
            credit: { label: 'يفضل رصيد عند المورد', hint: '{amount} يفضل رصيد لينا ويتخصم من أول فاتورة شراء جاية.' },
            cash: { label: 'المورد يرجعه كاش دلوقتي', hint: 'المورد يدفعلك {amount} النهارده.' },
        },
        noUndo: 'المرتجع مينفعش يتلغي أو يتعدل بعد الحفظ.',
        confirm: 'تأكيد المرتجع',
        failed: 'حصلت مشكلة في حفظ المرتجع.',
        done: 'تم حفظ المرتجع {number}.',
    },

    invoice: {
        loadFailed: 'حصلت مشكلة في تحميل أمر الشراء',
        notFound: 'أمر الشراء غير موجود',
        heading: 'أمر شراء',
    },
}
