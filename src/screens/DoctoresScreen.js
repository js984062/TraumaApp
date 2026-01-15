// src/screens/DoctoresScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { database } from '../config/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

export default function DoctoresScreen({ navigation }) {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const q = query(collection(database, "users"), where("role", "==", "doctor"));
        const querySnapshot = await getDocs(q);
        const list = [];
        querySnapshot.forEach((doc) => {
          list.push({ id: doc.id, ...doc.data() });
        });
        setDoctors(list);
      } catch (error) {
        console.log("Error cargando doctores:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.avatarContainer}>
        {/* Usamos una imagen genérica médica */}
        <Image 
            source={{ uri: 'https://cdn-icons-png.flaticon.com/512/3774/3774299.png' }} 
            style={styles.avatar} 
        />
      </View>
      
      <View style={styles.infoContainer}>
        <Text style={styles.name}>Dr. {item.name} {item.lastName}</Text>
        <View style={styles.badge}>
            <Text style={styles.specialty}>{item.specialty || 'Especialista General'}</Text>
        </View>
        <Text style={styles.desc}>
            Especialista certificado. Disponible para consultas y seguimiento de tratamientos.
        </Text>
        
        <View style={styles.actions}>
            <TouchableOpacity 
                style={styles.btnAgendar}
                onPress={() => navigation.navigate('Citas')}
            >
                <Text style={styles.btnText}>Agendar Cita</Text>
            </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nuestros Especialistas</Text>
      </View>

      <View style={styles.content}>
        {loading ? (
            <ActivityIndicator size="large" color="#059669" style={{marginTop: 50}} />
        ) : doctors.length === 0 ? (
             // CORRECCIÓN: Estilo 'empty' agregado abajo
             <View style={styles.empty}>
                <MaterialCommunityIcons name="doctor" size={50} color="#CBD5E1" />
                <Text style={styles.emptyText}>No hay doctores registrados aún.</Text>
             </View>
        ) : (
            <FlatList 
                data={doctors}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                contentContainerStyle={{paddingBottom: 40}} // Más espacio al final
                showsVerticalScrollIndicator={false}
            />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    backgroundColor: '#064E3B', 
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: { marginRight: 15 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  
  content: { flex: 1, padding: 20 }, // flex: 1 para ocupar pantalla completa
  
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 15,
    marginBottom: 20,
    flexDirection: 'row',
    elevation: 3, // Sombra Android
    shadowColor: '#000', // Sombra iOS
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  avatarContainer: { marginRight: 15 },
  avatar: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#F1F5F9' },
  
  infoContainer: { flex: 1 },
  name: { fontSize: 16, fontWeight: 'bold', color: '#1E293B', marginBottom: 5 },
  badge: { 
    backgroundColor: '#DCFCE7', 
    alignSelf: 'flex-start', 
    paddingHorizontal: 8, 
    paddingVertical: 4, 
    borderRadius: 8,
    marginBottom: 8
  },
  specialty: { color: '#166534', fontSize: 12, fontWeight: 'bold' },
  desc: { fontSize: 12, color: '#64748B', marginBottom: 10, lineHeight: 18 },
  
  actions: { flexDirection: 'row', justifyContent: 'flex-end' },
  btnAgendar: {
    backgroundColor: '#2563EB',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 10,
  },
  btnText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },

  // ESTILOS NUEVOS PARA ESTADO VACÍO
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50
  },
  emptyText: {
    marginTop: 10,
    fontSize: 16,
    color: '#64748B',
    fontWeight: '500'
  }
});