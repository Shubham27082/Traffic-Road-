import React from 'react'
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'

const TRAFFIC_COLORS = { Low: '#4ade80', Medium: '#facc15', High: '#f87171' }

export default function RouteCard({ route, rank, onSelect }) {
  const tc = TRAFFIC_COLORS[route.traffic] || '#94a3b8'
  return (
    <TouchableOpacity
      onPress={() => onSelect?.(route)}
      activeOpacity={0.8}
      style={[styles.card, rank === 1 && styles.cardTop]}
    >
      {rank === 1 && (
        <View style={styles.topBadge}>
          <Text style={styles.topBadgeText}>⭐ Best Route</Text>
        </View>
      )}
      <View style={styles.row}>
        <Text style={styles.rank}>#{rank}</Text>
        <View style={[styles.trafficBadge, { backgroundColor: tc + '22', borderColor: tc + '55' }]}>
          <Text style={[styles.trafficText, { color: tc }]}>{route.traffic}</Text>
        </View>
      </View>

      {/* Path */}
      <View style={styles.pathRow}>
        {route.path.map((node, i) => (
          <React.Fragment key={i}>
            <Text style={styles.node}>{node}</Text>
            {i < route.path.length - 1 && <Text style={styles.arrow}>→</Text>}
          </React.Fragment>
        ))}
      </View>

      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statVal}>{route.distance} km</Text>
          <Text style={styles.statLbl}>Distance</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.stat}>
          <Text style={styles.statVal}>{route.time} min</Text>
          <Text style={styles.statLbl}>Est. Time</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.stat}>
          <Text style={styles.statVal}>{route.hops}</Text>
          <Text style={styles.statLbl}>Stops</Text>
        </View>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card:         { backgroundColor: '#0f172a', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#1e293b' },
  cardTop:      { borderColor: '#22d3ee44' },
  topBadge:     { backgroundColor: 'rgba(34,211,238,0.1)', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start', marginBottom: 10, borderWidth: 1, borderColor: 'rgba(34,211,238,0.3)' },
  topBadgeText: { color: '#22d3ee', fontSize: 11, fontWeight: '700' },
  row:          { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  rank:         { color: '#475569', fontSize: 13, fontWeight: '700' },
  trafficBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20, borderWidth: 1 },
  trafficText:  { fontSize: 11, fontWeight: '700' },
  pathRow:      { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4, marginBottom: 14 },
  node:         { color: '#e2e8f0', fontSize: 12, fontWeight: '600', backgroundColor: '#1e293b', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  arrow:        { color: '#334155', fontSize: 12 },
  statsRow:     { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#1e293b', paddingTop: 12 },
  stat:         { flex: 1, alignItems: 'center' },
  statVal:      { color: '#22d3ee', fontSize: 16, fontWeight: '800' },
  statLbl:      { color: '#475569', fontSize: 10, marginTop: 2 },
  divider:      { width: 1, backgroundColor: '#1e293b' },
})
