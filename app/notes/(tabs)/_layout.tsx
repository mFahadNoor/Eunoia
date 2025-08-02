import { Tabs } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const NOTES_ACCENT = '#ff9a9e';

export default function NotesLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
        tabBarIcon: ({ focused }) => {
          let iconName;
          
          if (route.name === 'index') {
            iconName = focused ? 'document-text' : 'document-text-outline';
          } else if (route.name === 'favourites') {
            iconName = focused ? 'star' : 'star-outline';
          }

          return (
            <View style={[styles.iconContainer, focused && styles.focusedIcon]}>
              <Ionicons 
                name={iconName as any} 
                size={26} 
                color={focused ? NOTES_ACCENT : '#8e8e93'} 
              />
            </View>
          );
        },
      })}
    >
      <Tabs.Screen name="index" options={{ title: 'All Notes' }} />
      <Tabs.Screen name="favourites" options={{ title: 'Favourites' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#1E1E1E',
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    borderTopWidth: 1,
    height: 90, 
    paddingTop: 15,
  },
  iconContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: 60,
    height: 40,
    borderRadius: 15,
  },
  focusedIcon: {
    backgroundColor: 'rgba(255, 154, 158, 0.1)',
  },
});
