import React from 'react'
import { View, Text, StyleSheet } from 'react-native'

const ACCENTS = {
  cyan:   { bg: 'rgba(34,211,238,0.1)',  border: 'rgba(34,211,238,0.25)',  text: '#22d3ee' },
  green:  { bg: 'rgba(74,222,128,0.1)',  border: 'rgba(74,222,128,0.25)',  text: '#4ade80' },
  yellow: { bg: 'rgba(250,204,21,0.1)',  border: 'rgba(250,204,21,0.25)',  text: '#facc15' },
  red:    { bg: 'rgba(248,113,113,0.1)', border: 'rgba(248,113,113,0.25)', text: '#f87171' },
  blue:   { bg: 'rgba(96,165,250,0.1)',  border: 'rgba(96,165,250,0.25)',  text: '#60a5fa' },
}

export default function StatCard({ icon, label, value, sub, accent = 'cyan' }) {
  const a = ACCENTS[accent] || ACCENTS.cyan
  return (
    <View style={[styles.card, { backgroundColor: a.bg, borderColor: a.border }]}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={[styles.value, { color: a.text }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
      {sub ? <Text style={styles.sub}>{sub}</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  card:  { flex: 1, borderRadius: 16, borderWidth: 1, padding: 16, alignItems: 'center', gap: 4 },
  icon:  { fontSize: 24, marginBottom: 4 },
  value: { fontSize: 22, fontWeight: '800' },
  label: { fontSize: 11, color: '#64748b', fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  sub:   { fontSize: 10, color: '#475569', textAlign: 'center', marginTop: 2 },
})
