export function notifyOrderValidationFailure(notifications, errors) {
  const message = Object.values(errors).filter(Boolean).join(' ')
  return notifications.notify({
    type: 'error',
    title: 'Check the order details',
    message: message || 'Review the order details and try again.',
    dedupeKey: 'order:create:validation',
  })
}
