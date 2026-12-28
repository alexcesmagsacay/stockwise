import { useEffect, useState } from 'react';
import { ActivityIndicator, View, Text, Pressable } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebaseConfig';
import LoginScreen from './screens/LoginScreen';
import SignUpScreen from './screens/SignUpScreen';
import InventoryScreen from './screens/InventoryScreen';
import ProductScreen from './screens/ProductScreen';
import SellScreen from './screens/SellScreen';
import HomeScreen from './screens/HomeScreen';
import ReportsScreen from './screens/ReportsScreen';
import { s, green } from './theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const icons = { Home: '🏠', Inventory: '📦', Sell: '➕', Reports: '📊', Menu: '☰' };

// Placeholder until we build these screens
function Soon({ route }) {
  return (
    <View style={s.center}>
      <Text style={s.title}>{route.name}</Text>
      <Text style={s.sub}>Coming next</Text>
    </View>
  );
}

function Menu() {
  return (
    <View style={s.center}>
      <Text style={s.sub}>{auth.currentUser?.email}</Text>
      <Pressable style={[s.button, { alignSelf: 'stretch' }]} onPress={() => signOut(auth)}>
        <Text style={s.buttonText}>Log out</Text>
      </Pressable>
    </View>
  );
}

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: green,
        tabBarIcon: () => <Text>{icons[route.name]}</Text>,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Inventory" component={InventoryScreen} />
      <Tab.Screen name="Sell" component={SellScreen} />
      <Tab.Screen name="Reports" component={ReportsScreen} />
      <Tab.Screen name="Menu" component={Menu} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [user, setUser] = useState(undefined);

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  if (user === undefined) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color={green} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <>
            <Stack.Screen name="Tabs" component={Tabs} />
            <Stack.Screen name="Product" component={ProductScreen} options={{ headerShown: true, title: 'Add / Edit Product' }} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="SignUp" component={SignUpScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}