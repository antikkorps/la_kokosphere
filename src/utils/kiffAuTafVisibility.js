/**
 * What happens to each listed date, given the visitor's clock. The site is
 * only rebuilt on Sanity publishes, so the browser removes sessions that
 * ended since. An unreadable end is removed: we cannot tell if it is past.
 *
 * @returns {("remove" | "show" | "hide")[]}
 */
export function visibleDates(ends, now, visibles) {
  let shown = 0
  return ends.map((end) => {
    const time = Date.parse(end)
    if (!(time > now)) return "remove"
    return shown++ < visibles ? "show" : "hide"
  })
}
