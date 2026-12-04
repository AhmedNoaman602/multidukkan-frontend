export default {
    title: 'Returns to suppliers',
    howToAdd: 'A return to a supplier is made from its purchase order.',
    loadFailed: 'Something went wrong loading the supplier returns.',
    searchPlaceholder: 'Return number, purchase order, supplier or product',
    empty: 'No returns to suppliers yet.',
    emptyFiltered: 'No supplier returns match these filters.',

    columns: {
        purchaseOrder: 'Purchase order',
        takenFrom: 'Taken from',
    },

    totals: {
        count: 'Returns',
        value: 'Total value',
        offset: 'Taken off purchases',
        cash: 'Cash from supplier',
        credit: 'Kept as credit',
    },

    slip: {
        title: 'Purchase return',
        button: 'Return invoice',
        loadFailed: 'Something went wrong loading the return.',
        total: 'Returned value',
        settledAs: 'How it was settled',
        offPurchase: 'Taken off purchase {number}',
    },
}
