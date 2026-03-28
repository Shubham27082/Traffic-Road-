import React from 'react'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { Text } from 'react-native'
import HomeScreen      from '../screens/HomeScreen'
import MapScreen       from '../screens/MapScreen'
import DashboardScreen from '../screens/DashboardScreen'

const Tab = createBottomTabNavigator()

const TABS = [
  { name: 'Home',      component: HomeScreen,      icon: '🏠', label: 'Home'      },
  { name: 'Map',       component: MapScreen,        icon: '🗺️',  label: 'Routes'    },
  { name: 'Dashboard', component: DashboardScreen,  icon: '📊', label: 'Dashboard' },
]

export default function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => {
        const tab = TABS.find(t => t.name === route.name)
        return {
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.4 }}>{tab?.icon}</Text>
          ),
          tabBarLabel: tab?.label,
          tabBarActiveTintColor:   '#22d3ee',
          tabBarInactiveTintColor: '#475569',
          tabBarStyle: {
            backgroundColor: '#0f172a',
            borderTopColor:  '#1e293b',
            borderTopWidth:  1,
            height: 64,
            paddingBottom: 8,
            paddingTop: 6,
          },
          tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        }
      }}
    >
      {TABS.map(({ name, component }) => (
        <Tab.Screen key={name} name={name} component={component} />
      ))}
    </Tab.Navigator>
  )
}
