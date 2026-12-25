import {audit} from './repairs.js'

const byId = id => document.getElementById(id)
const feedback = byId('feedback')
for (const id of ['amount','cause']) {
  byId(id).addEventListener('change', () => { feedback.textContent = '' })
}
byId('check-cost').addEventListener('click', () => {
  const amount = Number(byId('amount').value) === 2761 - 2371
  const cause = byId('cause').value === 'unproven'
  feedback.textContent = `${Number(amount) + Number(cause)} of 2 correct. ` +
    (amount ? 'The increase is $390M. ' : 'Subtract Q2 from Q3 to get +$390M. ') +
    (cause ? 'You separated the change from its cause.' :
      'The totals alone cannot establish a link to aluminum prices.')
})

function renderAudit() {
  const depth = Number(byId('depth').value)
  const result = audit(byId('pattern').value, Number(byId('samples').value), depth)
  const {lower, upper, counts, means, predictions, gain} = result
  byId('decision').textContent = result.decision
  const explanation = upper <= .03 ? 'The upper bound rules out gains above 0.03 for this menu.' :
    lower > .03 ? 'The lower bound exceeds 0.03. At least one allowed rule clears the threshold.' :
    'The interval leaves gains above 0.03 possible. The audit cannot settle the question.'
  byId('reason').textContent = `Audit interval [${lower.toFixed(4)}, ${upper.toFixed(4)}]. ${explanation}`
  byId('interval').style.left = lower*200 + '%'
  byId('interval').style.width = (upper-lower)*200 + '%'
  byId('cells').replaceChildren(...['−−','−+','+−','++'].map((pair,i) => {
    const row = document.createElement('tr')
    for (const value of [pair, means[i].toFixed(2), counts[i], predictions[i].toFixed(2)]) {
      row.insertCell().textContent = value
    }
    return row
  }))
  const rule = depth === 0 ? 'Each sign alone hides the pattern. Keeping 0.5 is optimal.' :
    gain > 0 ? 'Split on x and use z to predict 0.9 for matching signs and 0.1 otherwise.' :
    'The weak signal puts both means closer to 0.5 than to 0.1 or 0.9. Keeping 0.5 wins.'
  byId('rule').textContent = `Exact best gain ${gain.toFixed(4)}. ${rule}`
}
for (const id of ['depth','samples','pattern']) {
  byId(id).addEventListener('change', renderAudit)
}
renderAudit()
