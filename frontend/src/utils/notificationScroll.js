export function scrollToNewestIfOverflow(element) {
  if (!element || element.scrollHeight <= element.clientHeight) return false
  element.scrollTop = element.scrollHeight - element.clientHeight
  return true
}
