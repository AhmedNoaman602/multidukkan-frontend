// A receipt is money handed over once, by a customer or to a supplier, whatever invoices it paid.

export const RECEIPT_METHODS = ['cash', 'bank_transfer', 'instapay', 'vodafone_cash', 'orange_cash', 'check']

// The reference belongs to the method, and cash has none. Supplier payments don't keep one at all.
export const editBody = ({ amount, method, reference }, hasReference = true) => ({
    amount: Number(amount),
    method,
    ...(hasReference && { payment_reference: method === 'cash' ? null : reference.trim() || null }),
})

export const isUnchanged = (receipt, body) =>
    Number(receipt.amount) === body.amount
    && receipt.method === body.method
    && (receipt.payment_reference ?? null) === (body.payment_reference ?? null)

// Supplier payments used to be cancelled one purchase at a time, so one can be cancelled in part.
export const isCancelled = receipt => Number(receipt.reversed_amount) >= Number(receipt.amount)

export const notCancelled = receipt => Number(receipt.amount) - Number(receipt.reversed_amount)

// What the last correction changed. A new method makes the old reference meaningless, so it is left out.
export function lastChanges(receipt) {
    const old = receipt.edited
    if (!old) return []

    const changes = []
    if (Number(old.amount) !== Number(receipt.amount)) {
        changes.push({ field: 'amount', from: old.amount, to: receipt.amount })
    }
    if (old.method !== receipt.method) {
        changes.push({ field: 'method', from: old.method, to: receipt.method })
    } else if ((old.payment_reference ?? null) !== (receipt.payment_reference ?? null)) {
        changes.push({ field: 'reference', from: old.payment_reference, to: receipt.payment_reference })
    }
    return changes
}

// "2 invoices" needs the language's own plural form: فاتورتان, ٣ فواتير, ١١ فاتورة.
export const pluralForm = (count, lang) => new Intl.PluralRules(lang).select(count)
