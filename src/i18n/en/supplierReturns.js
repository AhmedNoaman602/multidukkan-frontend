export default {
    title: 'Returns to suppliers',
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

    picker: {
        title: 'Which purchase order is the return from?',
        placeholder: 'Purchase order number or supplier name',
        hint: 'Type a purchase order number or a supplier name, or pick the returned product or a date range.',
        productPlaceholder: 'Returned product (if you don\'t know the purchase order)',
        bought: 'Bought on this order: {quantity}',
        searchFailed: 'Something went wrong searching the purchase orders.',
        empty: 'No purchase orders match.',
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
