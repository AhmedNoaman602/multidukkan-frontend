// A ref for the highlighted row of a dropdown: React calls it each time another row gets it.
export function keepInView(row) {
    row?.scrollIntoView({ block: 'nearest' })
}
