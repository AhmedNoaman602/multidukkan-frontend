// Shared UI vocabulary. Anything used by more than one feature lives here —
// never duplicate a string into a feature namespace.

export default {
    // Buttons / actions
    save: 'Save',
    saving: 'Saving…',
    cancel: 'Cancel',
    edit: 'Edit',
    delete: 'Delete',
    deleting: 'Deleting…',
    add: 'Add',
    close: 'Close',
    clearFilters: 'Clear filters',

    // Delete confirmation modal (see components/DeleteModal.jsx)
    deleteItem: 'Delete item',
    confirmDelete: 'Are you sure you want to delete {name}? This action cannot be undone.',
    yesDelete: 'Yes, delete',
    clickToConfirm: 'To confirm, click "{button}".',

    back: 'Back',
    from: 'From',
    search: 'Search…',
    invoice: 'Invoice',
    items: 'Items',
    quickSale: 'Quick sale',
    paymentsCount: 'Payments: {count}',

    // Filters
    to: 'to',
    allStores: 'All stores',

    // Table / list states
    actions: 'Actions',
    date: 'Date',
    time: 'Time',
    store: 'Store',
    amount: 'Amount',
    total: 'Total',
    remaining: 'Remaining',
    status: 'Status',
    customer: 'Customer',
    supplier: 'Supplier',
    createdBy: 'Created by',
    description: 'Description',
    notes: 'Notes',
    optional: 'optional',
    all: 'All',
    viewAll: 'View all',
    quantity: 'Quantity',
    product: 'Product',
    unit: 'Unit',
    warehouse: 'Warehouse',
    shelf: 'Shelf',
    name: 'Name',
    code: 'Code',
    phone: 'Phone',
    address: 'Address',
    area: 'Area',
    type: 'Type',
    payments: 'Payments',
    transactionHistory: 'Transaction History',
    historyLoadFailed: 'Could not load the transaction history.',
    searchInvoiceOrAmount: 'Invoice or amount',
    noResultsFor: 'No results for "{query}"',
    refunded: 'Refunded',
    net: 'Net',
    reference: 'Reference',
    closeWindow: '✕ Close',
    printOrSavePdf: '🖨️ Print / Save PDF',
    loadingData: 'Loading data',
    pleaseWaitMoment: 'Please wait a moment',

    // Pagination
    previous: 'Previous',
    next: 'Next',
    pageOf: 'Page {page} of {total}',

    // Month names, indexed 0-11 (Date().getMonth())
    months: [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December',
    ],

    showList: 'Show',
    hideList: 'Hide',

    // Number inputs
    enterAmount: 'Enter the amount',
    numberInput: {
        comma: 'Use a dot (.) for decimals, and no thousands separators',
        thousands: 'Thousands separators aren’t needed — type the number without them',
        spaces: 'Remove the spaces from the number',
        invalid: 'Enter digits only',
        incomplete: 'Finish typing the number',
        integer: 'Enter a whole number',
        decimals: 'Up to {count} decimal places',
        min: 'Must be at least {min}',
        max: 'Must be at most {max}',
    },

    // Formatting
    currency: 'EGP',

    // Shown while the browser has no internet connection (components/OfflineBanner.jsx)
    offline: 'No internet connection. You are still signed in; wait until it comes back before saving.',
    offlineSignedOut: 'No internet connection. Sign in once it comes back.',
    backOnline: 'The connection is back. You can save again.',

    // A payment got no clear reply (pressing again is safe), or a 409 (an earlier try was saved)
    paymentUncertain: 'Not sure it saved. Press again — it won\'t be paid twice.',
    paymentAlreadySaved: 'This payment was already saved. Check the account.',

    // The day a payment is recorded on: today by default, a past day for owners and managers (components/PaymentDateField.jsx)
    paymentDate: {
        label: 'Payment date',
        recordedOn: 'Will be recorded on {date}',
        confirmTitle: 'Are you sure?',
        confirmBody: 'The chosen date is {date}, {days} days before today.',
        confirm: 'Yes, record on this date',
        back: 'Change the date',
    },

    // A new order or purchase opened with an unsaved draft (components/DraftBar.jsx)
    draftBar: {
        items: 'Items: {count}',
        continue: 'Continue',
        startOver: 'Start over',
        restored: 'What you typed before is still here.',
    },

    // "New" — shown once per device, pointing at where the feature lives (components/Spotlight.jsx)
    announcements: {
        greyTheme: {
            badge: 'New',
            title: 'The grey theme has a new look',
            body: 'Light grey with dark text: clearer and easier on the eyes. Choose it in Settings, then Appearance.',
            bodyMobile: 'Light grey with dark text: clearer and easier on the eyes. Choose it from the menu: Settings, then Appearance.',
            show: 'Show me',
            later: 'Not now',
        },
    },
}
