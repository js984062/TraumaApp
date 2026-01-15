// src/screens/HomeScreen.js
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, StatusBar, Image, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons'; 
import { auth } from '../config/firebase'; 
import { signOut } from 'firebase/auth';

// Cargamos el logo
const logoImg = require('../../assets/logo.png'); 

export default function HomeScreen({ navigation }) {

  const handleLogout = () => {
    signOut(auth).then(() => navigation.replace('Login'));
  };

  const menuItems = [
    { title: "Mis Análisis", subtitle: "Resultados", icon: "file-document", color: "#4F46E5", screen: "Analisis" },
    { title: "Agendar Cita", subtitle: "Consulta", icon: "calendar-clock", color: "#059669", screen: "Citas" },
    { title: "Doctores", subtitle: "Directorio", icon: "doctor", color: "#2563EB", screen: "Doctores" },
    { title: "Tratamientos", subtitle: "Servicios", icon: "medical-bag", color: "#D97706", screen: "Servicios" },
    { title: "Clínica", subtitle: "Ubicación", icon: "hospital-building", color: "#DC2626", screen: "Mapa" },
    { title: "Ayuda", subtitle: "Soporte", icon: "help-circle", color: "#64748B", screen: "Soporte" },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#064E3B" />
      
      {/* --- HEADER --- */}
      <View style={styles.headerBackground}>
        <View style={styles.topRow}>
            <View style={styles.brandContainer}>
                <Image 
                    source={logoImg} 
                    style={{ width: 40, height: 40, marginRight: 10, resizeMode: 'contain' }} 
                />
                <Text style={styles.brandName}>TRAUMA<Text style={{fontWeight:'300'}}>CARE</Text></Text>
            </View>

            <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
                <MaterialCommunityIcons name="power" size={20} color="#fff" />
            </TouchableOpacity>
        </View>

        <Text style={styles.greetingTitle}>Hola, Paciente</Text>
        <Text style={styles.greetingSub}>¿Cómo te sientes hoy?</Text>
      </View>

      {/* --- CONTENIDO --- */}
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} style={{marginTop: -40}}>
        
        {/* BANNER HERO */}
        <View style={styles.heroCard}>
            <View style={styles.heroTextContainer}>
                <Text style={styles.heroTitle}>Consulta Especializada</Text>
                <Text style={styles.heroSub}>Expertos en traumatología listos para atenderte.</Text>
                <TouchableOpacity 
                    style={styles.heroBtn}
                    onPress={() => navigation.navigate('Citas')}
                >
                    <Text style={styles.heroBtnText}>Ver Disponibilidad</Text>
                </TouchableOpacity>
            </View>
            <MaterialCommunityIcons name="bone" size={80} color="rgba(255,255,255,0.2)" style={styles.heroIcon} />
        </View>

        <Text style={styles.sectionHeader}>Accesos Directos</Text>

        {/* LISTA DE TARJETAS */}
        <View style={styles.cardsContainer}>
          {menuItems.map((item, index) => (
            <TouchableOpacity 
              key={index} 
              style={styles.menuItem} 
              onPress={() => {
                if (item.screen) {
                    try {
                        navigation.navigate(item.screen); 
                    } catch (e) {
                        Alert.alert("Aviso", "Esta pantalla aún no está creada.");
                    }
                } else {
                    Alert.alert("Próximamente", `Ir a ${item.title}`);
                }
              }}
              activeOpacity={0.8}
            >
              <View style={[styles.iconContainer, { backgroundColor: item.color + '15' }]}>
                <MaterialCommunityIcons name={item.icon} size={26} color={item.color} />
              </View>
              
              <View style={styles.textContainer}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.itemSub}>{item.subtitle}</Text>
              </View>

              <MaterialCommunityIcons name="chevron-right" size={24} color="#CBD5E1" />
            </TouchableOpacity>
          ))}
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  headerBackground: { backgroundColor: '#064E3B', paddingTop: 60, paddingHorizontal: 25, paddingBottom: 70, borderBottomRightRadius: 50 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
  brandContainer: { flexDirection: 'row', alignItems: 'center' },
  brandName: { color: '#fff', fontSize: 20, fontWeight: 'bold', letterSpacing: 1 },
  logoutBtn: { padding: 8, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20 },
  greetingTitle: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
  greetingSub: { color: '#A7F3D0', fontSize: 16, marginTop: 5 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 30 },
  
  heroCard: { 
    backgroundColor: '#10B981', 
    borderRadius: 25, 
    padding: 25, 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 30, 
    elevation: 6, // Sombra fuerte para el banner principal
    shadowColor: "#059669", 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.3, 
    shadowRadius: 5, 
    overflow: 'hidden' 
  },
  heroTextContainer: { flex: 1 },
  heroTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginBottom: 5 },
  heroSub: { color: '#ECFDF5', fontSize: 13, marginBottom: 15 },
  heroBtn: { backgroundColor: '#fff', paddingVertical: 8, paddingHorizontal: 15, borderRadius: 20, alignSelf: 'flex-start' },
  heroBtnText: { color: '#059669', fontWeight: 'bold', fontSize: 12 },
  heroIcon: { position: 'absolute', right: -10, bottom: -10, transform: [{ rotate: '-15deg' }] },
  
  sectionHeader: { fontSize: 18, fontWeight: '700', color: '#334155', marginBottom: 15, marginLeft: 5 },
  cardsContainer: { gap: 15 },
  
  // TARJETAS MEJORADAS
  menuItem: { 
    backgroundColor: '#fff', 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 15, 
    borderRadius: 20, 
    elevation: 4, // Sombra Android visible
    shadowColor: "#000", 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 4,
    marginBottom: 5 // Pequeña separación extra
  },
  iconContainer: { width: 50, height: 50, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  
  // TEXTO VERTICAL
  textContainer: { 
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'center'
  },
  itemTitle: { fontSize: 16, fontWeight: 'bold', color: '#1E293B', marginBottom: 2 },
  itemSub: { fontSize: 13, color: '#64748B' },
});