export async function runValidatedSubmission({ validate, onInvalid, request }) {
  if (!validate()) {
    onInvalid()
    return { ok: false, reason: 'validation' }
  }
  return request()
}
