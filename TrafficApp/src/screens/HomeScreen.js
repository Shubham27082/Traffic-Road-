import React, { useState, useEffect } from 'react'
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, StatusBar, Animated,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { getTraffic } from '../services/api'

const QUICK_ROUTES = [
  { src: 'BTM',          dst: 'Whitefield',    icon: '🏢' },
  { src: 'Koramangala',  dst: 'ElectronicCity', icon: '💻' },
  { src: 'Indiranagar',  dst: 'Marathahalli',  icon: '🛣️'  },
  { src: 'SilkBoard',    dst: 'MGRoad',        icon: '🏙️'  },
]

const TRAFFIC_COLORS = { Low: '#4ade80', Medium: '#facc15', High: '#f87171' }

export default function HomeScreen({ navigation }) {
  const insets = useSafeAreaInsets()
  const [traffic, setTraffic] = useState(null)
  const pulse = new Animated.Value(1)

  useEffect(() => {
    getTraffic().then(r => setTraffic(r.data.data)).catch(() => {})
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.15, duration: 800, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1,    duration: 800, useNativeDriver: true }),
      ])
    ).start()
  }, [])

  const tc = traffic ? TRAFFIC_COLORS[traffic.level] : '#22d3ee'

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0f1e" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good {getGreeting()} 👋</Text>
            <Text style={styles.title}>Smart Traffic{'\n'}Routing</Text>
          </View>
          <View style={styles.logoBox}>
            <Text style={styles.logoEmoji}>🚦</Text>
          </View>
        </View>

        {/* Live traffic banner */}
        {traffic && (
          <View style={[styles.trafficBanner, { borderColor: tc + '44', backgroundColor: tc + '11' }]}>
            <Animated.View style={[styles.dot, { backgroundColor: tc, transform: [{ scale: pulse }] }]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerTitle}>Current Traffic</Text>
              <Text style={[styles.bannerLevel, { color: tc }]}>{traffic.level} — {traffic.speedKmh} km/h avg</Text>
            </View>
            <Text style={styles.bannerTime}>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
          </View>
        )}

        {/* Find Route CTA */}
        <TouchableOpacity
          style={styles.ctaBtn}
          onPress={() => navigation.navigate('Map')}
          activeOpacity={0.85}
        >
          <Text style={styles.ctaIcon}>🗺️</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.ctaTitle}>Find Best Route</Text>
            <Text style={styles.ctaSub}>Dijkstra-powered routing</Text>
          </View>
          <Text style={styles.ctaArrow}>→</Text>
        </TouchableOpacity>

        {/* Quick routes */}
        <Text style={styles.sectionTitle}>Quick Routes</Text>
        <View style={styles.quickGrid}>
          {QUICK_ROUTES.map((r, i) => (
            <TouchableOpacity
              key={i}
              style={styles.quickCard}
              onPress={() => navigation.navigate('Map', { src: r.src, dst: r.dst })}
              activeOpacity={0.8}
            >
              <Text style={styles.quickIcon}>{r.icon}</Text>
              <Text style={styles.quickSrc}>{r.src}</Text>
              <Text style={styles.quickArrow}>↓</Text>
              <Text style={styles.quickDst}>{r.dst}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Stats row */}
        <Text style={styles.sectionTitle}>Network Info</Text>
        <View style={styles.statsRow}>
          {[
            { icon: '📍', label: 'Locations', value: '13' },
            { icon: '🛣️',  label: 'Routes',    value: '24+' },
            { icon: '⚡', label: 'Algorithm',  value: 'Dijkstra' },
          ].map((s, i) => (
            <View key={i} style={styles.statBox}>
              <Text style={styles.statIcon}>{s.icon}</Text>
              <Text style={styles.statVal}>{s.value}</Text>
              <Text style={styles.statLbl}>{s.label}</Text>
            </View>
          ))}
        </View>

      </ScrollView>
    </View>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Morning'
  if (h < 17) return 'Afternoon'
  return 'Evening'
}

const styles = StyleSheet.create({
  root:         { flex: 1, backgroundColor: '#0a0f1e' },
  scroll:       { padding: 20, paddingBottom: 40 },
  header:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  greeting:     { color: '#64748b', fontSize: 14, marginBottom: 4 },
  title:        { color: '#f1f5f9', fontSize: 28, fontWeight: '800', lineHeight: 34 },
  logoBox:      { width: 56, height: 56, borderRadius: 16, backgroundColor: '#0f172a', borderWidth: 1, borderColor: '#1e293b', alignItems: 'center', justifyContent: 'center' },
  logoEmoji:    { fontSize: 28 },
  trafficBanner:{ flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 16 },
  dot:          { width: 10, height: 10, borderRadius: 5 },
  bannerTitle:  { color: '#94a3b8', fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  bannerLevel:  { fontSize: 15, fontWeight: '700', marginTop: 2 },
  bannerTime:   { color: '#475569', fontSize: 12 },
  ctaBtn:       { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#0f172a', borderRadius: 20, padding: 20, borderWidth: 1, borderColor: 'rgba(34,211,238,0.3)', marginBottom: 28 },
  ctaIcon:      { fontSize: 32 },
  ctaTitle:     { color: '#f1f5f9', fontSize: 17, fontWeight: '700' },
  ctaSub:       { color: '#64748b', fontSize: 12, marginTop: 2 },
  ctaArrow:     { color: '#22d3ee', fontSize: 22, fontWeight: '700' },
  sectionTitle: { color: '#94a3b8', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 },
  quickGrid:    { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 28 },
  quickCard:    { width: '47%', backgroundColor: '#0f172a', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#1e293b', alignItems: 'center', gap: 4 },
  quickIcon:    { fontSize: 24, marginBottom: 4 },
  quickSrc:     { color: '#22d3ee', fontSize: 12, fontWeight: '700' },
  quickArrow:   { color: '#334155', fontSize: 14 },
  quickDst:     { color: '#94a3b8', fontSize: 12, fontWeight: '600' },
  statsRow:     { flexDirection: 'row', gap: 10 },
  statBox:      { flex: 1, backgroundColor: '#0f172a', borderRadius: 16, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: '#1e293b', gap: 4 },
  statIcon:     { fontSize: 22 },
  statVal:      { color: '#22d3ee', fontSize: 16, fontWeight: '800' },
  statLbl:      { color: '#475569', fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
})
