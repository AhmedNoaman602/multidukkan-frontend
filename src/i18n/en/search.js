// Shared by ProductSearchInput and CustomerSearchInput — reusable typeahead
// components mounted on several unmigrated pages (SupplierBalance,
// CreatePurchaseOrder, QuickSaleModal), so fixing the text
// inside these components is safe regardless of the calling page's
// migration status.
export default {
    browse: 'Browse',
    addNew: 'Add new',
    searching: 'Searching…',
    showMore: 'Show more',
    failed: 'Search failed, try again',

    product: {
        placeholder: 'Search by name or product code…',
        browseTitle: 'Browse Products',
        skuLabel: 'SKU: {sku}',
        countLabel: '{count} products',
        noResults: 'No products found for "{query}"',
        noResultsBrowse: 'No products.',
        addNamed: '+ Add "{name}" as a new product',
    },

    customer: {
        placeholder: 'Search by name, phone, code, or area…',
        browseTitle: 'Browse Customers',
        countLabel: '{count} customers',
        noResults: 'No customers found for "{query}"',
        noResultsBrowse: 'No customers.',
        addNamed: '+ Add "{name}" as a new customer',
    },

    supplier: {
        placeholder: 'Search by name, phone, code, or area…',
        browseTitle: 'Browse Suppliers',
        countLabel: '{count} suppliers',
        noResults: 'No suppliers found for "{query}"',
        noResultsBrowse: 'No suppliers.',
        addNamed: '+ Add "{name}" as a new supplier',
    },

    order: {
        placeholder: 'Search by invoice number…',
        browseTitle: 'Browse Orders',
        countLabel: 'Orders: {count}',
        noResults: 'No orders found for "{query}"',
        noResultsBrowse: 'No orders.',
    },

    global: {
        placeholder: 'Search customers, products, orders, and suppliers…',
        searching: 'Searching…',
        emptyHint: 'Type to search customers, products, orders, and suppliers…',
        navigateHint: '↑↓ to navigate',
        selectHint: 'Enter to select',
        closeHint: 'Esc to close',
        noResultsFor: 'No results for "{query}"',
    },
}
