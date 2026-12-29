import { isCancelled } from '../../lib/receipts.js'

// Where the customers' sheets and the suppliers' differ. `of` is 'customers' or 'suppliers'.
// readLine gives both the same shape. A paid invoice without `to` no longer has a page to open.
export const SHEET_KINDS = {
    customers: {
        path: '/cash-sheets',
        queryKey: 'cash-sheets',
        idField: 'customer_id',
        newTitle: 'cashSheet.title',
        hint: 'cashSheet.hint',
        noParty: 'cashSheet.problem.customer',
        party: 'common.customer',
        credit: 'cashSheet.saved.credit',
        printTitle: 'cashSheet.print.title',
        readLine: line => ({
            id: line.id,
            position: line.position,
            name: line.customer.name,
            amount: line.amount,
            method: line.method,
            receipt: line.receipt,
            cancelled: false,
            credit: Number(line.credit_amount),
            paid: (line.invoices ?? []).map(invoice => ({
                id: invoice.payment_id,
                number: invoice.invoice_number,
                amount: invoice.amount,
                cancelled: invoice.invoice_cancelled,
                refunded: Number(invoice.refunded_amount),
                to: invoice.invoice_cancelled ? null : `/orders/${invoice.order_id}`,
            })),
        }),
    },
    suppliers: {
        path: '/supplier-sheets',
        queryKey: 'supplier-sheets',
        idField: 'supplier_id',
        newTitle: 'cashSheet.supplierTitle',
        hint: 'cashSheet.supplierHint',
        noParty: 'cashSheet.problem.supplier',
        party: 'common.supplier',
        credit: 'cashSheet.saved.supplierCredit',
        printTitle: 'cashSheet.print.supplierTitle',
        readLine: line => ({
            id: line.id,
            position: line.position,
            name: line.supplier.name,
            amount: line.receipt.amount,
            method: line.receipt.method,
            receipt: line.receipt,
            cancelled: isCancelled(line.receipt),
            credit: Number(line.receipt.credit?.amount ?? 0),
            paid: line.receipt.purchases.map(purchase => ({
                id: purchase.payment_id,
                number: purchase.invoice_number,
                amount: purchase.amount,
                cancelled: purchase.cancelled,
                refunded: 0,
                to: purchase.cancelled ? null : `/purchase-orders/${purchase.purchase_order_id}`,
            })),
        }),
    },
}

// A cancelled payment keeps its line, but its money is not part of the sheet any more.
export const countedLines = lines => lines.filter(line => !line.cancelled)
