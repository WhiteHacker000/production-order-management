export function contextualErrorA11yProps(globalNotificationsEnabled) {
  return globalNotificationsEnabled
    ? { role: 'group', 'aria-live': 'off' }
    : { role: 'alert', 'aria-live': 'assertive' }
}
