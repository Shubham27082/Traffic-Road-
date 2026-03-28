'use strict'

/**
 * Priority Queue (min-heap) for Dijkstra
 */
class MinHeap {
  constructor() { this.heap = [] }

  push(node) {
    this.heap.push(node)
    this._bubbleUp(this.heap.length - 1)
  }

  pop() {
    const top  = this.heap[0]
    const last = this.heap.pop()
    if (this.heap.length > 0) {
      this.heap[0] = last
      this._sinkDown(0)
    }
    return top
  }

  get size() { return this.heap.length }

  _bubbleUp(i) {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2)
      if (this.heap[parent].cost <= this.heap[i].cost) break
      ;[this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]]
      i = parent
    }
  }

  _sinkDown(i) {
    const n = this.heap.length
    while (true) {
      let smallest = i
      const l = 2 * i + 1, r = 2 * i + 2
      if (l < n && this.heap[l].cost < this.heap[smallest].cost) smallest = l
      if (r < n && this.heap[r].cost < this.heap[smallest].cost) smallest = r
      if (smallest === i) break
      ;[this.heap[smallest], this.heap[i]] = [this.heap[i], this.heap[smallest]]
      i = smallest
    }
  }
}

/**
 * Dijkstra's shortest path algorithm
 * @param {Object} graph  - adjacency list: { node: [{ to, weight }] }
 * @param {string} source
 * @param {string} destination
 * @returns {{ path: string[], distance: number } | null}
 */
function dijkstra(graph, source, destination) {
  if (!graph[source] || !graph[destination]) return null
  if (source === destination) return { path: [source], distance: 0 }

  const dist = {}
  const prev = {}

  // Init all distances to Infinity
  for (const node of Object.keys(graph)) {
    dist[node] = Infinity
    prev[node] = null
  }
  dist[source] = 0

  const pq = new MinHeap()
  pq.push({ node: source, cost: 0 })

  while (pq.size > 0) {
    const { node, cost } = pq.pop()

    // Skip stale entries
    if (cost > dist[node]) continue

    // Early exit
    if (node === destination) break

    for (const { to, weight } of (graph[node] || [])) {
      const newCost = dist[node] + weight
      if (newCost < dist[to]) {
        dist[to] = newCost
        prev[to] = node
        pq.push({ node: to, cost: newCost })
      }
    }
  }

  if (dist[destination] === Infinity) return null

  // Reconstruct path
  const path = []
  let cur = destination
  while (cur !== null) {
    path.unshift(cur)
    cur = prev[cur]
  }

  return { path, distance: parseFloat(dist[destination].toFixed(2)) }
}

/**
 * Get top-N alternative routes using Yen's k-shortest paths (simplified)
 * Returns up to k paths by temporarily removing edges
 */
function kShortestPaths(graph, source, destination, k = 3) {
  const results = []
  const seen    = new Set()

  // First shortest path
  const first = dijkstra(graph, source, destination)
  if (!first) return results
  results.push(first)
  seen.add(first.path.join('->'))

  // Generate alternatives by penalizing edges on found paths
  for (let i = 0; i < k - 1 && results.length < k; i++) {
    const lastPath = results[results.length - 1].path

    for (let spur = 0; spur < lastPath.length - 1; spur++) {
      const spurNode = lastPath[spur]
      const rootPath = lastPath.slice(0, spur + 1)

      // Build modified graph — remove spur edge used in previous paths
      const modGraph = deepCloneGraph(graph)
      for (const r of results) {
        if (r.path.slice(0, spur + 1).join('->') === rootPath.join('->')) {
          const edgeFrom = r.path[spur]
          const edgeTo   = r.path[spur + 1]
          if (modGraph[edgeFrom]) {
            modGraph[edgeFrom] = modGraph[edgeFrom].filter(e => e.to !== edgeTo)
          }
        }
      }

      const spurResult = dijkstra(modGraph, spurNode, destination)
      if (!spurResult) continue

      const fullPath = [...rootPath.slice(0, -1), ...spurResult.path]
      const key      = fullPath.join('->')
      if (seen.has(key)) continue
      seen.add(key)

      // Recalculate distance on original graph
      const totalDist = calcPathDistance(graph, fullPath)
      if (totalDist !== null) {
        results.push({ path: fullPath, distance: parseFloat(totalDist.toFixed(2)) })
        break
      }
    }
  }

  return results.sort((a, b) => a.distance - b.distance)
}

function deepCloneGraph(graph) {
  const clone = {}
  for (const [node, edges] of Object.entries(graph)) {
    clone[node] = edges.map(e => ({ ...e }))
  }
  return clone
}

function calcPathDistance(graph, path) {
  let total = 0
  for (let i = 0; i < path.length - 1; i++) {
    const edges = graph[path[i]]
    if (!edges) return null
    const edge = edges.find(e => e.to === path[i + 1])
    if (!edge) return null
    total += edge.weight
  }
  return total
}

module.exports = { dijkstra, kShortestPaths }
