// مشتركة بين ProductSearchInput وCustomerSearchInput — مكونات بحث قابلة
// لإعادة الاستخدام، متركبة في صفحات لسه ماتترجمتش (SupplierBalance،
// CreatePurchaseOrder، QuickSaleModal)، فتصليح النص جوه
// المكونات دي آمن بغض النظر عن حالة ترجمة الصفحة اللي بتستخدمها.
export default {
    browse: 'تصفح',
    addNew: 'إضافة جديد',
    searching: 'جاري البحث...',
    showMore: 'عرض المزيد',
    failed: 'حصلت مشكلة في البحث، جرب تاني',

    product: {
        placeholder: 'ابحث بالاسم أو رمز المنتج...',
        browseTitle: 'تصفح المنتجات',
        skuLabel: 'رمز المنتج: {sku}',
        countLabel: 'المنتجات: {count}',
        noResults: 'مفيش منتجات بـ "{query}"',
        noResultsBrowse: 'مفيش منتجات.',
        addNamed: '+ إضافة "{name}" كمنتج جديد',
    },

    customer: {
        placeholder: 'ابحث بالاسم أو التليفون أو الكود أو المنطقة...',
        browseTitle: 'تصفح العملاء',
        countLabel: 'العملاء: {count}',
        noResults: 'مفيش عملاء بـ "{query}"',
        noResultsBrowse: 'مفيش عملاء.',
        addNamed: '+ إضافة "{name}" كعميل جديد',
    },

    supplier: {
        placeholder: 'ابحث بالاسم أو التليفون أو الكود أو المنطقة...',
        browseTitle: 'تصفح الموردين',
        countLabel: 'الموردين: {count}',
        noResults: 'مفيش موردين بـ "{query}"',
        noResultsBrowse: 'مفيش موردين.',
        addNamed: '+ إضافة "{name}" كمورد جديد',
    },

    order: {
        placeholder: 'ابحث برقم الفاتورة...',
        browseTitle: 'تصفح الطلبات',
        countLabel: 'الطلبات: {count}',
        noResults: 'مفيش طلبات بـ "{query}"',
        noResultsBrowse: 'مفيش طلبات.',
    },

    global: {
        placeholder: 'ابحث في العملاء والمنتجات والطلبات والموردين...',
        searching: 'جاري البحث...',
        emptyHint: 'اكتب للبحث في العملاء والمنتجات والطلبات والموردين...',
        navigateHint: '↑↓ للتنقل',
        selectHint: 'Enter للاختيار',
        closeHint: 'Esc للإغلاق',
        noResultsFor: 'مفيش نتائج بـ "{query}"',
    },
}
