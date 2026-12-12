export default {
    title: 'الإعدادات',
    loadFailed: 'حصلت مشكلة في تحميل البيانات',

    tabs: {
        stores: 'المتاجر',
        users: 'المستخدمين والصلاحيات',
        warehouses: 'المخازن',
        units: 'الوحدات',
        security: 'الأمان',
        appearance: 'المظهر',
    },

    appearance: {
        theme: 'لون البرنامج',
        themeDescription: 'بيتحفظ على الجهاز ده بس، فكل جهاز ممكن يبقى له لون مختلف.',
        themes: { dark: 'غامق', grey: 'رمادي', light: 'فاتح' },
        language: 'اللغة',
    },

    security: {
        signOutAll: 'تسجيل الخروج من كل الأجهزة',
        signOutAllDescription: 'ينهي كل الجلسات المفتوحة بحسابك على أي تليفون أو كمبيوتر، بما فيهم الجهاز ده. استخدمها لو ضاع منك جهاز أو اتسرق.',
        signOutAllConfirm: 'تسجيل الخروج من كل الأجهزة؟',
        signingOut: 'جاري تسجيل الخروج…',
        signedOut: 'تم تسجيل الخروج من {count} جلسة',
        signOutFailed: 'حصلت مشكلة في تسجيل الخروج من كل الأجهزة',
    },

    users: {
        teamMembers: 'أعضاء الفريق',
        addUser: '+ إضافة مستخدم',
        newTeamMember: 'عضو فريق جديد',
        role: 'الصلاحية',
        createUser: 'إنشاء المستخدم',
        empty: 'مفيش أعضاء فريق لسه.',
        deleteUser: 'حذف المستخدم',
        deleteWarning: 'المستخدم ده هيفقد الدخول للنظام على طول.',
        created: 'تم إنشاء المستخدم بنجاح',
        createFailed: 'حصلت مشكلة في إنشاء المستخدم',
        deleted: 'تم حذف المستخدم بنجاح',
        deleteFailed: 'حصلت مشكلة في حذف المستخدم',
    },

    staffPermissions: {
        title: 'صلاحيات الموظفين',
        description: 'اللي موظفين المتاجر يقدروا يعملوه. أنت ومديرين المتاجر تقدروا تعملوا ده دايمًا.',
    },

    staffCashRefunds: {
        title: 'ردّ الفلوس بواسطة الموظفين',
        onDescription: 'الموظفين يقدروا يردّوا مدفوعات ويدّوا فلوس كاش للمرتجعات.',
        offDescription: 'أنت ومديرين المتاجر بس اللي تقدروا تردّوا مدفوعات أو تدّوا كاش للمرتجعات. الموظفين لسه يقدروا يحطّوا المرتجع رصيد للعميل.',
        turnedOn: 'الموظفين يقدروا يردّوا فلوس تاني.',
        turnedOff: 'ردّ الفلوس بواسطة الموظفين اتقفل.',
        saveFailed: 'حصلت مشكلة في حفظ الإعداد',
    },

    stores: {
        addStore: '+ إضافة متجر',
        newStore: 'متجر جديد',
        storeNameRequired: 'اسم المتجر *',
        createStore: 'إنشاء المتجر',
        empty: 'مفيش متاجر لسه.',
        deleteStore: 'حذف المتجر',
        deleteWarning: 'كل المخازن والمعاملات المرتبطة بالمتجر ده هتتأثر.',
        created: 'تم إنشاء المتجر بنجاح.',
        createFailed: 'حصلت مشكلة في إنشاء المتجر',
        deleted: 'تم حذف المتجر بنجاح.',
        deleteFailed: 'حصلت مشكلة في حذف المتجر',
    },

    warehouses: {
        addWarehouse: '+ إضافة مخزن تخزين',
        newWarehouse: 'مخزن تخزين جديد',
        warehouseName: 'اسم المخزن',
        yourStore: 'متجرك',
        createWarehouse: 'إنشاء المخزن',
        empty: 'مفيش مخازن لسه.',
        deleteWarehouse: 'حذف المخزن',
        deleteWarning: 'كل المخزون في المخزن ده هيتأثر.',
        created: 'تم إنشاء المخزن بنجاح',
        createFailed: 'حصلت مشكلة في إنشاء المخزن',
        deleted: 'تم حذف المخزن بنجاح',
        deleteFailed: 'حصلت مشكلة في حذف المخزن',
    },

    units: {
        addUnit: '+ إضافة وحدة',
        newUnit: 'وحدة جديدة',
        unitName: 'اسم الوحدة',
        unitNamePlaceholder: 'مثال: متر، كيلو، علبة',
        addUnitSubmit: 'إضافة الوحدة',
        empty: 'مفيش وحدات لسه.',
        deleteUnit: 'حذف الوحدة',
        createFailed: 'حصلت مشكلة في إنشاء الوحدة',
        deleted: 'تم حذف الوحدة بنجاح',
        deleteFailed: 'حصلت مشكلة في حذف الوحدة',
    },
}
