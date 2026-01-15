// src/screens/AnalisisScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { auth, database } from '../config/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

export default function AnalisisScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState([]);

  // Cargar los análisis desde Firebase
  useEffect(() => {
    const fetchRecords = async () => {
      try {
        const user = auth.currentUser;
        // Buscamos en la colección 'medical_records' donde el patientId sea igual al mío
        const q = query(
            collection(database, "medical_records"), 
            where("patientId", "==", user.uid)
        );
        
        const querySnapshot = await getDocs(q);
        const recordsList = [];
        querySnapshot.forEach((doc) => {
          recordsList.push({ id: doc.id, ...doc.data() });
        });
        
        setRecords(recordsList);
      } catch (error) {
        console.log("Error cargando análisis:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecords();
  }, []);

  // Función para elegir icono y color según el tipo de análisis
  const getIconInfo = (type) => {
    switch (type?.toLowerCase()) {
        case 'trauma': return { icon: 'bone', color: '#EF4444', label: 'Traumatismo' };
        case 'lesion': return { icon: 'bandage', color: '#F59E0B', label: 'Lesión' };
        case 'estudio': return { icon: 'file-pulse', color: '#3B82F6', label: 'Estudio General' };
        default: return { icon: 'file-document', color: '#6B7280', label: 'Análisis' };
    }
  };

  const renderItem = ({ item }) => {
    const info = getIconInfo(item.type);
    // Formatear fecha (si existe)
    const dateStr = item.date ? new Date(item.date.seconds * 1000).toLocaleDateString() : 'Fecha desconocida';

    return (
      <View style={styles.card}>
        <View style={[styles.iconBox, { backgroundColor: info.color + '15' }]}>
            <MaterialCommunityIcons name={info.icon} size={28} color={info.color} />
        </View>
        <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>{info.label}</Text>
            <Text style={styles.cardDate}>Realizado el: {dateStr}</Text>
            <Text style={styles.cardDoctor}>Dr: {item.doctorName || 'No especificado'}</Text>
            
            {/* Mostrar detalles breves según el tipo (Basado en PDF Pág 14) */}
            {item.type === 'trauma' && (
                <Text style={styles.detailText}>Gravedad: {item.data?.gravedad || 'N/A'}</Text>
            )}
            {item.type === 'lesion' && (
                <Text style={styles.detailText}>Rehabilitación: {item.data?.rehabilitacion || 'Ver detalles'}</Text>
            )}
        </View>
        <TouchableOpacity style={styles.viewBtn} onPress={() => alert("Detalles completos próximamente")}>
            <MaterialCommunityIcons name="eye" size={20} color="#059669" />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mis Resultados</Text>
      </View>

      {/* CONTENIDO */}
      <View style={styles.content}>
        {loading ? (
            <ActivityIndicator size="large" color="#059669" style={{marginTop: 50}} />
        ) : records.length === 0 ? (
            <View style={styles.emptyState}>
                <MaterialCommunityIcons name="folder-open-outline" size={60} color="#CBD5E1" />
                <Text style={styles.emptyText}>No tienes análisis registrados.</Text>
                <Text style={styles.emptySub}>Cuando tu doctor suba un resultado, aparecerá aquí.</Text>
            </View>
        ) : (
            <FlatList 
                data={records}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{paddingBottom: 20}}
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
  content: { flex: 1, padding: 20 },
  
  // Estilos de Tarjeta
  card: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  iconBox: {
    width: 50,
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  cardContent: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#1E293B' },
  cardDate: { fontSize: 12, color: '#64748B', marginBottom: 2 },
  cardDoctor: { fontSize: 13, color: '#334155', fontWeight: '500' },
  detailText: { fontSize: 12, color: '#059669', marginTop: 4, fontStyle: 'italic' },
  viewBtn: {
    padding: 10,
    backgroundColor: '#ECFDF5',
    borderRadius: 10,
  },
  
  // Estado vacío
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#475569',
    marginTop: 20,
  },
  emptySub: {
    fontSize: 14,
    color: '#94A3B8',
    marginTop: 10,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});