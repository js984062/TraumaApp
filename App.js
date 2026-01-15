// App.js
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Importamos TODAS las pantallas
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import CitasScreen from './src/screens/CitasScreen'; 
import AnalisisScreen from './src/screens/AnalisisScreen';
import DoctorHomeScreen from './src/screens/DoctorHomeScreen';
import DoctorAgendaScreen from './src/screens/DoctorAgendaScreen';
import DoctorResultadosScreen from './src/screens/DoctorResultadosScreen';
import DoctoresScreen from './src/screens/DoctoresScreen';
import ServiciosScreen from './src/screens/ServiciosScreen';
import MapaScreen from './src/screens/MapaScreen';
import AdminGananciasScreen from './src/screens/AdminGananciasScreen';
import SoporteScreen from './src/screens/SoporteScreen';
const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        
        {/* Pantalla de Acceso */}
        <Stack.Screen 
          name="Login" 
          component={LoginScreen} 
          options={{ headerShown: false }} 
        />

        {/* Pantalla Principal */}
        <Stack.Screen 
          name="Home" 
          component={HomeScreen} 
          options={{ headerShown: false }} 
        />

        {/* Pantalla de Citas (Agregada recientemente) */}
        <Stack.Screen 
          name="Citas" 
          component={CitasScreen} 
          options={{ headerShown: false }} 
        />
        <Stack.Screen 
  name="Analisis" 
  component={AnalisisScreen} 
  options={{ headerShown: false }} 
/>
<Stack.Screen 
  name="DoctorHome" 
  component={DoctorHomeScreen} 
  options={{ headerShown: false }} 
/>
<Stack.Screen 
  name="DoctorAgenda" 
  component={DoctorAgendaScreen} 
  options={{ headerShown: false }} 
/>
<Stack.Screen 
  name="DoctorResultados" 
  component={DoctorResultadosScreen} 
  options={{ headerShown: false }} 
/>
<Stack.Screen 
  name="Doctores" 
  component={DoctoresScreen} 
  options={{ headerShown: false }} 
/>
<Stack.Screen 
  name="Servicios" 
  component={ServiciosScreen} 
  options={{ headerShown: false }} 
/>
<Stack.Screen 
  name="Mapa" 
  component={MapaScreen} 
  options={{ headerShown: false }} 
/>
<Stack.Screen 
  name="AdminGanancias" 
  component={AdminGananciasScreen} 
  options={{ headerShown: false }} 
/>
<Stack.Screen 
  name="Soporte" 
  component={SoporteScreen} 
  options={{ headerShown: false }} 
/>

      </Stack.Navigator>
    </NavigationContainer>
  );
}