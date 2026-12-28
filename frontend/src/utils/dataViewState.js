export function getDataViewState({ loading, error, hasData }) {
  if (loading && !hasData) return 'loading'
  if (error && !hasData) return 'error'
  if (!loading && !error && !hasData) return 'empty'
  return 'ready'
}
