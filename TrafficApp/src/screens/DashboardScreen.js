import React, { useState, useEffect } from 'react'
import { View, Text, StyleSheet, ScrollView, StatusBar, TouchableOpacity } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { getTraffic } from '../services/api'
import StatCard from '../components/StatCard'

const HISTORY_MOCK = [
  { src: 'BTM',        dst: 'Whitefield',    dist: '35.6 km', time: '35 min', traffic: 'Medium' },
  { src: 'Koramangala',dst: 'ElectronicCity',dist: '18.2 km', time: '22 min', traffic: 'High'   },
  { src: 'Indiranagar',dst: 'Marathahalli',  dist: '8.0 km',  time: '12 min', traffic: 'Low'    },
]

const TRAFFIC_COLORS = { Low: '#4ade80', Medium: '#facc15', High: '#f87171' }
const TRAFFIC_ACCENT = { Low: 'green',   Medium: 'yellow',  High: 'red'     }

const DIST_BARS = [
  { label: 'Low',    pct: 45, color: '#4ade80' },
  { label: 'Medium', pct: 35, color: '#facc15' },
  { label: 'High',   pct: 20, color: '#f87171' },
]

export default function DashboardScreen() {
  const insets  = useSafeAreaInsets()
  const [traffic, setTraffic] = useState(null)
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    getTraffic().then(r => setTraffic(r.data.data)).catch(() => {})
  }, [refresh])

  const tc = traffic ? TRAFFIC_COLORS[traffic.level] : '#22d3ee'
  const ta = traffic ? TRAFFIC_ACCENT[traffic.level] : 'cyan'

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0f1e" />

      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Dashboard</Text>
          <Text style={styles.headerSub}>Traffic Analytics</Text>
        </View>
        <TouchableOpacity onPress={() => setRefresh(r => r + 1)} style={styles.refreshBtn}>
          <Text style={styles.refreshText}>🔄</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Live traffic card */}
        {traffic && (
          <View style={[styles.liveCard, { borderColor: tc + '44', backgroundColor: tc + '0d' }]}>
            <View style={styles.liveLeft}>
              <View style={[styles.liveDot, { backgroundColor: tc }]} />
              <Text style={styles.liveLabel}>LIVE TRAFFIC</Text>
            </View>
            <Text style={[styles.liveLevel, { color: tc }]}>{traffic.level}</Text>
            <Text style={styles.liveSpeed}>{traffic.speedKmh} km/h</Text>
          </View>
        )}

        {/* Stat cards */}
        <View style={styles.cardRow}>
          <StatCard icon="🚦" label="Traffic"  value={traffic?.level || '—'} accent={ta} />
          <StatCard icon="⚡" label="Speed"    value={traffic ? `${traffic.speedKmh}` : '—'} sub="km/h avg" accent="blue" />
        </View>
        <View style={styles.cardRow}>
          <StatCard icon="📍" label="Nodes"    value="13"   sub="Bangalore" accent="cyan"  />
          <StatCard icon="🛣️"  label="Edges"    value="24+"  sub="Roads"     accent="green" />
        </View>

        {/* Traffic distribution */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Traffic Distribution</Text>
          {DIST_BARS.map(({ label, pct, color }) => (
            <View key={label} style={styles.barRow}>
              <Text style={styles.barLabel}>{label}</Text>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} />
              </View>
              <Text style={[styles.barPct, { color }]}>{pct}%</Text>
            </View>
          ))}
        </View>

        {/* Recent routes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Routes</Text>
          {HISTORY_MOCK.map((r, i) => {
            const tc2 = TRAFFIC_COLORS[r.traffic]
            return (
              <View key={i} style={styles.historyRow}>
                <View style={styles.historyLeft}>
                  <Text style={styles.historyRoute}>{r.src} → {r.dst}</Text>
                  <Text style={styles.historyMeta}>{r.dist} · {r.time}</Text>
                </View>
                <View style={[styles.historyBadge, { backgroundColor: tc2 + '22', borderColor: tc2 + '55' }]}>
                  <Text style={[styles.historyBadgeText, { color: tc2 }]}>{r.traffic}</Text>
                </View>
              </View>
            )
          })}
        </View>

        {/* System status */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>System Status</Text>
          <View style={styles.statusGrid}>
            {[
              { icon: '🟢', label: 'API',       value: 'Online'  },
              { icon: '⚡', label: 'Algorithm', value: 'Active'  },
              { icon: '🔄', label: 'Cache',     value: '30s TTL' },
              { icon: '📈', label: 'Uptime',    value: '99.9%'   },
            ].map((s, i) => (
              <View key={i} style={styles.statusBox}>
                <Text style={styles.statusIcon}>{s.icon}</Text>
                <Text style={styles.statusVal}>{s.value}</Text>
                <Text style={styles.statusLbl}>{s.label}</Text>
              </View>
            ))}
          </View>
        </View>

      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  root:            { flex: 1, backgroundColor: '#0a0f1e' },
  header:          { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#0f172a' },
  headerTitle:     { color: '#f1f5f9', fontSize: 20, fontWeight: '800' },
  headerSub:       { color: '#475569', fontSize: 12, marginTop: 2 },
  refreshBtn:      { padding: 8 },
  refreshText:     { fontSize: 20 },
  scroll:          { padding: 20, paddingBottom: 40, gap: 12 },
  liveCard:        { flexDirection: 'row', alignItems: 'center', borderRadius: 16, borderWidth: 1, padding: 16, gap: 12 },
  liveLeft:        { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  liveDot:         { width: 8, height: 8, borderRadius: 4 },
  liveLabel:       { color: '#64748b', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  liveLevel:       { fontSize: 16, fontWeight: '800' },
  liveSpeed:       { color: '#64748b', fontSize: 13 },
  cardRow:         { flexDirection: 'row', gap: 12 },
  section:         { backgroundColor: '#0f172a', borderRadius: 20, padding: 20, borderWidth: 1, borderColor: '#1e293b', gap: 12 },
  sectionTitle:    { color: '#64748b', fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  barRow:          { flexDirection: 'row', alignItems: 'center', gap: 10 },
  barLabel:        { color: '#94a3b8', fontSize: 12, width: 52 },
  barTrack:        { flex: 1, height: 6, backgroundColor: '#1e293b', borderRadius: 3, overflow: 'hidden' },
  barFill:         { height: '100%', borderRadius: 3 },
  barPct:          { fontSize: 12, fontWeight: '700', width: 36, textAlign: 'right' },
  historyRow:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#1e293b' },
  historyLeft:     { gap: 3 },
  historyRoute:    { color: '#e2e8f0', fontSize: 13, fontWeight: '600' },
  historyMeta:     { color: '#475569', fontSize: 11 },
  historyBadge:    { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
  historyBadgeText:{ fontSize: 11, fontWeight: '700' },
  statusGrid:      { flexDirection: 'row', gap: 10 },
  statusBox:       { flex: 1, backgroundColor: '#0a0f1e', borderRadius: 12, padding: 12, alignItems: 'center', gap: 3 },
  statusIcon:      { fontSize: 18 },
  statusVal:       { color: '#22d3ee', fontSize: 12, fontWeight: '700' },
  statusLbl:       { color: '#475569', fontSize: 10 },
})
