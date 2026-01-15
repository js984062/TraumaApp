// src/screens/DoctorAgendaScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { database } from '../config/firebase';
import { collection, query, where, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';

export default function DoctorAgendaScreen({ navigation }) {
  const [citas, setCitas] = useState([]);
  const [loading, setLoading] = useState(true);

  // Escuchar citas en tiempo real
  useEffect(() => {
    const q = query(
        collection(database, "appointments"), 
        where("status", "==", "pendiente")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const listaCitas = [];
      snapshot.forEach((doc) => {
        listaCitas.push({ id: doc.id, ...doc.data() });
      });
      setCitas(listaCitas);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const handleAccept = async (id) => {
    try {
      const citaRef = doc(database, "appointments", id);
      await updateDoc(citaRef, { status: "aceptada" });
      Alert.alert("Éxito", "Cita aceptada. El paciente será notificado.");
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  const handleReject = async (id) => {
    Alert.alert(
        "Confirmar",
        "¿Deseas rechazar y eliminar esta solicitud?",
        [
            { text: "Cancelar", style: "cancel" },
            { 
                text: "Eliminar", 
                style: "destructive",
                onPress: async () => {
                    try {
                        await deleteDoc(doc(database, "appointments", id));
                    } catch (error) {
                        Alert.alert("Error", error.message);
                    }
                }
            }
        ]
    );
  };

  const renderItem = ({ item }) => {
    const fecha = new Date(item.date);
    const fechaStr = fecha.toLocaleDateString();
    const horaStr = fecha.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

    return (
      <View style={styles.card}>
        {/* Encabezado de la Tarjeta */}
        <View style={styles.cardHeader}>
            {/* Contenedor flexible para el nombre (evita que empuje la fecha) */}
            <View style={{flex: 1, marginRight: 10}}>
                <Text style={styles.patientName} numberOfLines={1}>{item.patientEmail}</Text>
                <Text style={styles.specialtyLabel}>{item.specialty}</Text>
            </View>
            <View style={styles.dateBadge}>
                <Text style={styles.dateText}>{fechaStr}</Text>
                <Text style={styles.timeText}>{horaStr}</Text>
            </View>
        </View>

        {/* Motivo */}
        <Text style={styles.reasonLabel}>Motivo:</Text>
        <Text style={styles.reasonText}>{item.reason}</Text>

        {/* Botones de Acción */}
        <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.rejectBtn} onPress={() => handleReject(item.id)}>
                <MaterialCommunityIcons name="close" size={20} color="#EF4444" />
                <Text style={styles.rejectText}>Rechazar</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.acceptBtn} onPress={() => handleAccept(item.id)}>
                <MaterialCommunityIcons name="check" size={20} color="#fff" />
                <Text style={styles.acceptText}>Aceptar</Text>
            </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Solicitudes Pendientes</Text>
      </View>

      <View style={styles.content}>
        {loading ? (
            <ActivityIndicator size="large" color="#1E40AF" style={{marginTop: 50}} />
        ) : citas.length === 0 ? (
            <View style={styles.emptyState}>
                <MaterialCommunityIcons name="calendar-check" size={60} color="#CBD5E1" />
                <Text style={styles.emptyText}>No hay solicitudes pendientes.</Text>
                <Text style={styles.emptySub}>¡Todo está al día, doctor!</Text>
            </View>
        ) : (
            <FlatList 
                data={citas}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                contentContainerStyle={{paddingBottom: 20}}
            />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  header: {
    backgroundColor: '#1E3A8A', 
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: { marginRight: 15 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  content: { flex: 1, padding: 20 },
  
  // ESTILOS MEJORADOS
  card: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    elevation: 4, // Sombra más fuerte para Android
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginHorizontal: 2 // Evita que la sombra se corte en los lados
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 10,
  },
  patientName: { fontSize: 16, fontWeight: 'bold', color: '#1E293B' },
  specialtyLabel: { fontSize: 13, color: '#64748B', fontWeight: '500' },
  
  dateBadge: { alignItems: 'flex-end', minWidth: 80 }, // Ancho mínimo para que no baile
  dateText: { fontSize: 14, fontWeight: 'bold', color: '#1E40AF' },
  timeText: { fontSize: 12, color: '#64748B' },
  
  reasonLabel: { fontSize: 12, fontWeight: 'bold', color: '#334155', marginBottom: 2 },
  reasonText: { fontSize: 14, color: '#475569', marginBottom: 20, lineHeight: 20 }, // Más espacio abajo
  
  actionsRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  rejectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    borderWidth: 1.5, // Borde más grueso
    borderColor: '#EF4444',
  },
  rejectText: { color: '#EF4444', fontWeight: 'bold', marginLeft: 5 },
  
  acceptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    backgroundColor: '#1E40AF',
    elevation: 2 // Sombra en el botón
  },
  acceptText: { color: '#fff', fontWeight: 'bold', marginLeft: 5 },

  // Empty State
  emptyState: { alignItems: 'center', justifyContent: 'center', marginTop: 100 },
  emptyText: { fontSize: 18, fontWeight: 'bold', color: '#475569', marginTop: 20 },
  emptySub: { fontSize: 14, color: '#94A3B8', marginTop: 10 },
});