// src/screens/DoctorHomeScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, StatusBar, Image, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { auth, database } from '../config/firebase';
import { signOut } from 'firebase/auth';
import { collection, query, where, getCountFromServer } from 'firebase/firestore';

const logoImg = require('../../assets/logo.png');

export default function DoctorHomeScreen({ navigation }) {
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const q = query(collection(database, "appointments"), where("status", "==", "pendiente"));
        const snapshot = await getCountFromServer(q);
        setPendingCount(snapshot.data().count);
      } catch (error) {
        console.log("Error stats:", error);
      }
    };
    
    fetchStats();
    const unsubscribe = navigation.addListener('focus', fetchStats);
    return unsubscribe;
  }, [navigation]);

  const handleLogout = () => {
    signOut(auth).then(() => navigation.replace('Login'));
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1E40AF" />
      
      {/* HEADER */}
      <View style={styles.headerBackground}>
        <View style={styles.topRow}>
            <View style={styles.brandContainer}>
                <Image source={logoImg} style={{ width: 40, height: 40, marginRight: 10, resizeMode: 'contain' }} />
                <Text style={styles.brandName}>MED<Text style={{fontWeight:'300'}}>PANEL</Text></Text>
            </View>
            <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
                <MaterialCommunityIcons name="power" size={20} color="#fff" />
            </TouchableOpacity>
        </View>
        <Text style={styles.greetingTitle}>Hola, Dr. {auth.currentUser?.displayName || 'Especialista'}</Text>
        <Text style={styles.greetingSub}>Panel de Administración Médica</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} style={{marginTop: -40}}>
        
        {/* RESUMEN (Stats) */}
        <View style={styles.statsContainer}>
            <View style={styles.statCard}>
                <Text style={styles.statNumber}>{pendingCount}</Text>
                <Text style={styles.statLabel}>Citas Pendientes</Text>
                <MaterialCommunityIcons name="bell-ring" size={24} color="#F59E0B" style={styles.statIcon} />
            </View>
            <View style={styles.statCard}>
                <Text style={styles.statNumber}>--</Text>
                <Text style={styles.statLabel}>Pacientes Totales</Text>
                <MaterialCommunityIcons name="account-group" size={24} color="#3B82F6" style={styles.statIcon} />
            </View>
        </View>

        <Text style={styles.sectionHeader}>Gestión</Text>

        {/* MENÚ DE ACCIONES */}
        <View style={styles.grid}>
            
            {/* Botón 1: Gestionar Citas */}
            <TouchableOpacity 
                style={styles.card} 
                onPress={() => navigation.navigate('DoctorAgenda')}
            >
                <View style={[styles.iconBox, {backgroundColor: '#DBEAFE'}]}>
                    <MaterialCommunityIcons name="calendar-check" size={32} color="#1E40AF" />
                </View>
                
                <View style={styles.textContainer}>
                    <Text style={styles.cardTitle}>Agenda de Citas</Text>
                    <Text style={styles.cardSub}>Aceptar solicitudes</Text>
                </View>

                <MaterialCommunityIcons name="chevron-right" size={24} color="#CBD5E1" />
            </TouchableOpacity>

            {/* Botón 2: Subir Resultados */}
            <TouchableOpacity 
                style={styles.card}
                onPress={() => navigation.navigate('DoctorResultados')}
            >
                <View style={[styles.iconBox, {backgroundColor: '#DCFCE7'}]}>
                    <MaterialCommunityIcons name="file-upload" size={32} color="#15803D" />
                </View>
                
                <View style={styles.textContainer}>
                    <Text style={styles.cardTitle}>Subir Resultados</Text>
                    <Text style={styles.cardSub}>Crear análisis clínico</Text>
                </View>

                <MaterialCommunityIcons name="chevron-right" size={24} color="#CBD5E1" />
            </TouchableOpacity>

            {/* Botón 3: Reporte Financiero */}
            <TouchableOpacity 
                style={styles.card}
                onPress={() => navigation.navigate('AdminGanancias')}
            >
                <View style={[styles.iconBox, {backgroundColor: '#FEF3C7'}]}>
                    <MaterialCommunityIcons name="finance" size={32} color="#D97706" />
                </View>
                
                <View style={styles.textContainer}>
                    <Text style={styles.cardTitle}>Reporte de Ingresos</Text>
                    <Text style={styles.cardSub}>Ver gráficas y ganancias</Text>
                </View>

                <MaterialCommunityIcons name="chevron-right" size={24} color="#CBD5E1" />
            </TouchableOpacity>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  headerBackground: { backgroundColor: '#1E3A8A', paddingTop: 60, paddingHorizontal: 25, paddingBottom: 70, borderBottomRightRadius: 50 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
  brandContainer: { flexDirection: 'row', alignItems: 'center' },
  brandName: { color: '#fff', fontSize: 20, fontWeight: 'bold', letterSpacing: 1 },
  logoutBtn: { padding: 8, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20 },
  greetingTitle: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  greetingSub: { color: '#BFDBFE', fontSize: 14, marginTop: 5 },
  content: { paddingHorizontal: 20 },
  
  // Stats
  statsContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 25 },
  statCard: { 
    backgroundColor: '#fff', 
    width: '48%', 
    padding: 20, 
    borderRadius: 20, 
    elevation: 4, // Sombra mejorada
    position: 'relative' 
  },
  statNumber: { fontSize: 32, fontWeight: 'bold', color: '#1E293B' },
  statLabel: { fontSize: 12, color: '#64748B', marginTop: 5 },
  statIcon: { position: 'absolute', top: 15, right: 15, opacity: 0.5 },

  sectionHeader: { fontSize: 18, fontWeight: '700', color: '#334155', marginBottom: 15, marginLeft: 5 },
  
  // Grid
  grid: { gap: 15, paddingBottom: 30 },
  card: { 
    backgroundColor: '#fff', 
    padding: 20, 
    borderRadius: 20, 
    flexDirection: 'row', 
    alignItems: 'center', 
    elevation: 3, // Sombra Android más visible
    marginBottom: 5
  },
  iconBox: { width: 50, height: 50, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  
  // Text Container Mejorado
  textContainer: { 
    flex: 1, 
    flexDirection: 'column', 
    justifyContent: 'center',
    paddingRight: 10 // Espacio extra antes de la flecha
  },
  
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#1E293B', marginBottom: 4 }, // Más margen abajo del título
  cardSub: { fontSize: 13, color: '#64748B', lineHeight: 18 }, // Line height para mejor lectura
});