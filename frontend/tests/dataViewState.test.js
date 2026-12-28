import test from 'node:test'
import assert from 'node:assert/strict'
import { getDataViewState } from '../src/utils/dataViewState.js'

test('data view distinguishes loading, error, successful empty, and ready states', () => {
  assert.equal(getDataViewState({ loading: true, error: '', hasData: false }), 'loading')
  assert.equal(getDataViewState({ loading: false, error: 'offline', hasData: false }), 'error')
  assert.equal(getDataViewState({ loading: false, error: '', hasData: false }), 'empty')
  assert.equal(getDataViewState({ loading: false, error: '', hasData: true }), 'ready')
  assert.equal(getDataViewState({ loading: false, error: 'refresh failed', hasData: true }), 'ready')
})
