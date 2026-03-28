import React, { useState, useEffect, useRef } from 'react'
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, StatusBar, Dimensions,
  Animated,
} from 'react-native'
import { WebView } from 'react-native-webview'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { getLocations, getRoute, getAlternatives } from '../services/api'
import RouteCard from '../components/RouteCard'
import Loader from '../components/Loader'

const { height } = Dimensions.get('window')

const NODE_COORDS = {
  BTM:            [12.9166, 77.6101],
  SilkBoard:      [12.9175, 77.6229],
  ElectronicCity: [12.8399, 77.6770],
  Koramangala:    [12.9352, 77.6245],
  Indiranagar:    [12.9784, 77.6408],
  Marathahalli:   [12.9591, 77.6974],
  Whitefield:     [12.9698, 77.7499],
  HSRLayout:      [12.9116, 77.6389],
  Jayanagar:      [12.9308, 77.5838],
  MGRoad:         [12.9757, 77.6011],
  KRPuram:        [13.0050, 77.6960],
  Shivajinagar:   [12.9855, 77.5994],
  ITPL:           [12.9856, 77.7272],
}

const TRAFFIC_COLORS = { Low: '#4ade80', Medium: '#facc15', High: '#f87171' }

function buildMapHTML(locations, routePath, trafficColor) {
  const markers = locations.map(loc => {
    const c = NODE_COORDS[loc]
    if (!c) return ''
    const isOnRoute = routePath.includes(loc)
    const isFirst   = routePath[0] === loc
    const isLast    = routePath[routePath.length - 1] === loc
    const color = isFirst ? '#22d3ee' : isLast ? '#f87171' : isOnRoute ? '#60a5fa' : '#475569'
    const size  = isOnRoute ? 14 : 10
    return `
      L.circleMarker([${c[0]}, ${c[1]}], {
        radius: ${size}, color: '${color}', fillColor: '${color}',
        fillOpacity: 0.9, weight: 2
      }).addTo(map).bindTooltip('${loc}', { permanent: false, direction: 'top',
        className: 'custom-tooltip' });
    `
  }).join('\n')

  const polyline = routePath.length > 1
    ? `L.polyline([${routePath.map(n => NODE_COORDS[n] ? `[${NODE_COORDS[n]}]` : '').filter(Boolean).join(',')}],
        { color: '${trafficColor}', weight: 5, opacity: 0.9 }).addTo(map);`
    : ''

  const bounds = routePath.length > 1
    ? `map.fitBounds([${routePath.map(n => NODE_COORDS[n] ? `[${NODE_COORDS[n]}]` : '').filter(Boolean).join(',')}], {padding: [40,40]});`
    : ''

  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  html,body,#map { width:100%; height:100%; background:#0a0f1e; }
  .leaflet-tile { filter: brightness(0.7) saturate(0.6); }
  .leaflet-control-zoom a { background:#1e293b!important; color:#94a3b8!important; border-color:#334155!important; }
  .leaflet-control-attribution { display:none!important; }
  .custom-tooltip { background:#0f172a; border:1px solid #334155; color:#e2e8f0;
    font-size:11px; font-weight:600; padding:3px 7px; border-radius:6px; }
  .custom-tooltip::before { display:none; }
</style>
</head>
<body>
<div id="map"></div>
<script>
  var map = L.map('map', { zoomControl: true, attributionControl: false })
    .setView([12.9716, 77.5946], 12);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
  ${markers}
  ${polyline}
  ${bounds}
</script>
</body>
</html>`
}

export default function MapScreen({ route: navRoute }) {
  const insets    = useSafeAreaInsets()
  const panelAnim = useRef(new Animated.Value(0)).current

  const [locations, setLocations] = useState([])
  const [src,       setSrc]       = useState(navRoute?.params?.src || '')
  const [dst,       setDst]       = useState(navRoute?.params?.dst || '')
  const [loading,   setLoading]   = useState(false)
  const [result,    setResult]    = useState(null)
  const [alts,      setAlts]      = useState([])
  const [error,     setError]     = useState('')
  const [mapHtml,   setMapHtml]   = useState(() => buildMapHTML(Object.keys(NODE_COORDS), [], '#22d3ee'))

  useEffect(() => {
    getLocations()
      .then(r => {
        const locs = r.data.data.locations
        setLocations(locs)
        setMapHtml(buildMapHTML(locs, [], '#22d3ee'))
      })
      .catch(() => setError('Cannot connect to server'))
  }, [])

  useEffect(() => {
    if (navRoute?.params?.src) setSrc(navRoute.params.src)
    if (navRoute?.params?.dst) setDst(navRoute.params.dst)
  }, [navRoute?.params])

  useEffect(() => {
    Animated.spring(panelAnim, {
      toValue: result ? 1 : 0,
      useNativeDriver: true, tension: 65, friction: 11,
    }).start()
  }, [result])

  const findRoute = async () => {
    if (!src || !dst) { setError('Select source and destination'); return }
    if (src === dst)  { setError('Source and destination must differ'); return }
    setError(''); setLoading(true); setResult(null)
    try {
      const [routeRes, altRes] = await Promise.all([
        getRoute(src, dst),
        getAlternatives(src, dst),
      ])
      const data = routeRes.data.data
      setResult(data)
      setAlts(altRes.data.data.routes || [])
      const tc = TRAFFIC_COLORS[data.traffic] || '#22d3ee'
      setMapHtml(buildMapHTML(locations, data.path, tc))

      const history = JSON.parse(await AsyncStorage.getItem('history') || '[]')
      history.unshift({ src, dst, ...data, timestamp: Date.now() })
      await AsyncStorage.setItem('history', JSON.stringify(history.slice(0, 20)))
    } catch (e) {
      setError(e.response?.data?.error?.message || 'Server error — is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  const tc = result ? TRAFFIC_COLORS[result.traffic] : '#22d3ee'
  const panelTranslate = panelAnim.interpolate({ inputRange: [0,1], outputRange: [500, 0] })

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0f1e" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Live Map</Text>
        <Text style={styles.headerSub}>Bangalore Road Network</Text>
      </View>

      {/* Route selector bar */}
      <View style={styles.selectorBar}>
        <View style={styles.routeRow}>
          <TouchableOpacity
            style={[styles.chip, src && styles.chipSrc]}
            onPress={() => { setSrc(''); setResult(null); setMapHtml(buildMapHTML(locations, [], '#22d3ee')) }}
          >
            <Text style={styles.chipIcon}>📍</Text>
            <Text style={[styles.chipText, !src && styles.chipPlaceholder]} numberOfLines={1}>
              {src || 'Source'}
            </Text>
          </TouchableOpacity>

          <Text style={styles.arrow}>→</Text>

          <TouchableOpacity
            style={[styles.chip, dst && styles.chipDst]}
            onPress={() => { setDst(''); setResult(null); setMapHtml(buildMapHTML(locations, [], '#22d3ee')) }}
          >
            <Text style={styles.chipIcon}>🏁</Text>
            <Text style={[styles.chipText, !dst && styles.chipPlaceholder]} numberOfLines={1}>
              {dst || 'Destination'}
            </Text>
          </TouchableOpacity>

          {src && dst && (
            <TouchableOpacity style={styles.findBtnSmall} onPress={findRoute} disabled={loading}>
              {loading ? <Loader label="" /> : <Text style={styles.findBtnSmallText}>Go</Text>}
            </TouchableOpacity>
          )}
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>

      {/* Map */}
      <View style={styles.mapWrap}>
        <WebView
          source={{ html: mapHtml }}
          style={styles.map}
          scrollEnabled={false}
          javaScriptEnabled
          domStorageEnabled
          originWhitelist={['*']}
        />

        {/* Traffic legend */}
        <View style={styles.legend}>
          {[['#4ade80','Low'],['#facc15','Med'],['#f87171','High']].map(([c,l]) => (
            <View key={l} style={styles.legendItem}>
              <View style={[styles.legendLine, { backgroundColor: c }]} />
              <Text style={styles.legendText}>{l}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Location picker */}
      <View style={styles.pickerWrap}>
        <Text style={styles.pickerHint}>
          {!src ? '📍 Tap to select source' : !dst ? '🏁 Tap to select destination' : '✅ Ready — tap Go'}
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pickerScroll}>
          {locations.map(loc => {
            const isSrc = loc === src
            const isDst = loc === dst
            return (
              <TouchableOpacity
                key={loc}
                onPress={() => {
                  if (!src || (src && dst)) { setSrc(loc); setDst(''); setResult(null) }
                  else if (loc !== src) setDst(loc)
                }}
                style={[styles.locChip, isSrc && styles.locChipSrc, isDst && styles.locChipDst]}
                activeOpacity={0.7}
              >
                <Text style={[styles.locText, (isSrc || isDst) && styles.locTextActive]}>
                  {isSrc ? '📍 ' : isDst ? '🏁 ' : ''}{loc}
                </Text>
              </TouchableOpacity>
            )
          })}
        </ScrollView>
      </View>

      {/* Sliding result panel */}
      {result && (
        <Animated.View style={[styles.resultPanel, { transform: [{ translateY: panelTranslate }] }]}>
          <View style={styles.handle} />
          <View style={[styles.summaryRow, { borderColor: tc + '44' }]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.summaryRoute}>{result.source} → {result.destination}</Text>
              <View style={styles.summaryStats}>
                <Text style={[styles.sv, { color: '#22d3ee' }]}>{result.distance} km</Text>
                <Text style={styles.sep}>·</Text>
                <Text style={[styles.sv, { color: '#60a5fa' }]}>{result.time} min</Text>
                <Text style={styles.sep}>·</Text>
                <Text style={[styles.sv, { color: tc }]}>{result.traffic}</Text>
              </View>
            </View>
            <TouchableOpacity onPress={() => setResult(null)} style={styles.closeBtn}>
              <Text style={styles.closeTxt}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 200 }}>
            {alts.map((r, i) => <RouteCard key={i} route={r} rank={i + 1} />)}
          </ScrollView>
        </Animated.View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  root:         { flex: 1, backgroundColor: '#0a0f1e' },
  header:       { paddingHorizontal: 20, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#0f172a' },
  headerTitle:  { color: '#f1f5f9', fontSize: 18, fontWeight: '800' },
  headerSub:    { color: '#475569', fontSize: 11, marginTop: 1 },
  selectorBar:  { backgroundColor: '#0f172a', paddingHorizontal: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#1e293b' },
  routeRow:     { flexDirection: 'row', alignItems: 'center', gap: 6 },
  chip:         { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#1e293b', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8, borderWidth: 1, borderColor: '#334155' },
  chipSrc:      { borderColor: '#22d3ee88', backgroundColor: 'rgba(34,211,238,0.08)' },
  chipDst:      { borderColor: '#f8717188', backgroundColor: 'rgba(248,113,113,0.08)' },
  chipIcon:     { fontSize: 12 },
  chipText:     { color: '#f1f5f9', fontSize: 12, fontWeight: '600', flex: 1 },
  chipPlaceholder: { color: '#334155' },
  arrow:        { color: '#334155', fontSize: 14, fontWeight: '700' },
  findBtnSmall: { backgroundColor: '#22d3ee', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 8 },
  findBtnSmallText: { color: '#0a0f1e', fontWeight: '800', fontSize: 14 },
  error:        { color: '#f87171', fontSize: 11, textAlign: 'center', marginTop: 4 },
  mapWrap:      { flex: 1, position: 'relative' },
  map:          { flex: 1, backgroundColor: '#0a0f1e' },
  legend:       { position: 'absolute', bottom: 8, left: 8, backgroundColor: 'rgba(10,15,30,0.9)', borderRadius: 10, padding: 8, borderWidth: 1, borderColor: '#1e293b', flexDirection: 'row', gap: 10 },
  legendItem:   { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendLine:   { width: 14, height: 3, borderRadius: 2 },
  legendText:   { color: '#94a3b8', fontSize: 10, fontWeight: '600' },
  pickerWrap:   { backgroundColor: '#0f172a', paddingVertical: 8, borderTopWidth: 1, borderTopColor: '#1e293b' },
  pickerHint:   { color: '#475569', fontSize: 10, fontWeight: '600', textAlign: 'center', marginBottom: 6 },
  pickerScroll: { paddingHorizontal: 12, gap: 6 },
  locChip:      { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: '#1e293b', borderWidth: 1, borderColor: '#334155' },
  locChipSrc:   { backgroundColor: 'rgba(34,211,238,0.15)', borderColor: '#22d3ee88' },
  locChipDst:   { backgroundColor: 'rgba(248,113,113,0.15)', borderColor: '#f8717188' },
  locText:      { color: '#64748b', fontSize: 12, fontWeight: '600' },
  locTextActive:{ color: '#f1f5f9' },
  resultPanel:  { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#0f172a', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 16, borderTopWidth: 1, borderColor: '#1e293b' },
  handle:       { width: 36, height: 4, backgroundColor: '#334155', borderRadius: 2, alignSelf: 'center', marginBottom: 12 },
  summaryRow:   { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, paddingBottom: 10, marginBottom: 10 },
  summaryRoute: { color: '#f1f5f9', fontSize: 13, fontWeight: '700', marginBottom: 3 },
  summaryStats: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sv:           { fontSize: 12, fontWeight: '700' },
  sep:          { color: '#334155' },
  closeBtn:     { padding: 6 },
  closeTxt:     { color: '#475569', fontSize: 16 },
})
