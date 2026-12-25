// study.py synthetic() at df908fd. Saved successes from data/synthetic.csv
// in (--, -+, +-, ++) order. No sampling at runtime.
const hits = {
  xor: {32: [28,2,5,29], 512: [457,58,53,452], 8192: [7435,763,808,7393]},
  boundary: {32: [23,15,5,20], 512: [349,140,169,356], 8192: [5566,2641,2578,5598]}
}
const signs = [[-1,-1],[-1,1],[1,-1],[1,1]]
const leaves = signs.map(([x,z]) => [.5,.5+.4*x,.5-.4*x,.5+.4*z,.5-.4*z])

// Stop or combine optimal children. Keep the original cell weights.
function best(scores, ids, depth) {
  let winner = {gain: -Infinity}
  for (let h = 0; h < 5; h++) {
    const gain = ids.reduce((total,i) => total + scores[i][h], 0)
    if (gain > winner.gain) winner = {gain, predictions: ids.map(i => [i, leaves[i][h]])}
  }
  if (depth > 0) {
    for (const j of [0,1]) {
      const left = ids.filter(i => signs[i][j] < 0)
      const right = ids.filter(i => signs[i][j] > 0)
      if (!left.length || !right.length) continue
      const a = best(scores, left, depth-1)
      const b = best(scores, right, depth-1)
      const gain = a.gain + b.gain
      if (gain > winner.gain) winner = {gain, predictions: [...a.predictions,...b.predictions]}
    }
  }
  return winner
}

export function audit(pattern, n, depth) {
  const counts = hits[pattern][n]
  const means = signs.map(([x,z]) => .5 + (pattern === 'xor' ? .4 : .18)*x*z)
  const radius = Math.sqrt(Math.log(2*16/.05)/(2*n))
  function solve(p, margin) {
    const scores = leaves.map((row,i) => row.map(h =>
      ((h-.5)*(2*p[i]-h-.5) + margin*2*radius*Math.abs(h-.5))/4))
    return best(scores,[0,1,2,3],depth)
  }
  const truth = solve(means,0)
  const rates = counts.map(c => c/n)
  const lower = solve(rates,-1).gain
  const upper = solve(rates,1).gain
  const decision = upper <= .03 ? 'Negative certificate' :
    lower > .03 ? 'Gain above threshold' : 'Inconclusive'
  return {counts, means, lower, upper, decision, gain: truth.gain,
    predictions: Object.fromEntries(truth.predictions)}
}
