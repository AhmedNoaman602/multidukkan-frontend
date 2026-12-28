import { isCancelled } from '../../lib/receipts.js'

// Where a customer's payments and a supplier's differ. `of` is 'customers' or 'suppliers'.
export const KINDS = {
    customers: {
        editUrl: '/receipts',
        hasReference: true,
        searchPlaceholder: 'customers.receipts.searchPlaceholder',
        editHint: 'customers.receipts.editHint',
        fromSheet: 'customers.receipts.fromSheet',
        // Every page that shows this money.
        refresh: ['customers', 'orders', 'cash-sheets', 'dashboard', 'reports', 'audit-log'],
        paid: receipt => receipt.invoices,
        credit: receipt => Number(receipt.credit_amount),
        blocked: receipt => `customers.receipts.blocked.${receipt.edit_blocked}`,
    },
    suppliers: {
        editUrl: '/supplier-receipts',
        hasReference: false,
        searchPlaceholder: 'common.searchInvoiceOrAmount',
        editHint: 'suppliers.receipts.editHint',
        fromSheet: 'suppliers.receipts.fromSheet',
        refresh: ['suppliers', 'purchase-orders', 'dashboard', 'reports', 'audit-log'],
        paid: receipt => receipt.purchases,
        // credit_amount leaves cancelled credit out, and the row must still show it.
        credit: receipt => Number(receipt.credit?.amount ?? 0),
        blocked: receipt => `suppliers.receipts.blocked.${isCancelled(receipt) ? 'cancelled' : 'partlyCancelled'}`,
    },
}
