import React, { useEffect, useRef } from 'react'
import { View, Animated, StyleSheet, Text } from 'react-native'

export default function Loader({ label = 'Calculating...' }) {
  const spin = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 800, useNativeDriver: true })
    ).start()
  }, [])

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] })

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.ring, { transform: [{ rotate }] }]} />
      <Text style={styles.label}>{label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap:  { alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  ring:  { width: 44, height: 44, borderRadius: 22, borderWidth: 3, borderColor: '#1e293b', borderTopColor: '#22d3ee' },
  label: { color: '#64748b', fontSize: 13 },
})
