import test from 'node:test'
import assert from 'node:assert/strict'
import { budgets, getCopyText, getRecommendation, tasks } from '../src/data/recommendations.ts'

const expected = {
  computer: ['astra', 'astra', null],
  audiovisual: ['opus', 'fable', 'sol'],
  architecture: ['sol', 'fable', 'sol'],
  coding: ['sol', 'fable', 'haiku'],
  routine: ['haiku', 'sonnet', 'haiku'],
} as const

for (const task of tasks) {
  budgets.forEach((budget, index) => {
    test(`${task.id}: ${budget.id} returns the configured recommendation`, () => {
      const recommendation = getRecommendation(task.id, budget.id)
      assert.equal(recommendation.id, expected[task.id][index])
      assert.ok(recommendation.name)
      if (recommendation.id === 'haiku' || recommendation.id === 'sonnet') {
        assert.equal(recommendation.name, recommendation.id === 'haiku' ? 'Haiku 5.5' : 'Sonnet 5.6')
        assert.equal(recommendation.provider, 'Anthropic')
        assert.equal(recommendation.effort, undefined)
      }
    })
  })
}

test('missing cheap architecture choice explicitly falls back to Sol', () => {
  assert.equal(getRecommendation('architecture', 'cheap').usesFallback, true)
  assert.equal(getRecommendation('coding', 'cheap').usesFallback, false)
})

test('copy text names Haiku and preserves the selected budget', () => {
  const text = getCopyText('coding', 'cheap')
  assert.ok(text.includes('Modelo: Haiku 5.5'))
  assert.ok(!text.includes('MAX effort'))
  assert.ok(text.includes('Modo ahorro'))
})
