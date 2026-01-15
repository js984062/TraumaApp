// src/screens/ServiciosScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { database } from '../config/firebase';
import { collection, getDocs } from 'firebase/firestore';

export default function ServiciosScreen({ navigation }) {
  
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  // Lista de respaldo por si la base de datos está vacía (Datos del PDF)
  const defaultServices = [
    { id: 'd1', name: "Estudio Pediátrico", description: "Evaluación de peso, estatura y reflejos.", price: "450" },
    { id: 'd2', name: "Trauma Específico", description: "Rehabilitación y tiempo estimado de recuperación.", price: "550" },
    { id: 'd3', name: "Lesiones por Trauma", description: "Grados de lesión, fractura y luxación.", price: "500" }
  ];

  // Cargar servicios reales desde Firebase
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const querySnapshot = await getDocs(collection(database, "services"));
        const list = [];
        querySnapshot.forEach((doc) => {
          // Normalizamos los datos (algunos pueden tener 'title' o 'name')
          const data = doc.data();
          list.push({ 
            id: doc.id, 
            name: data.name || data.title, 
            price: data.price,
            description: data.description || "Consulte detalles con el especialista." 
          });
        });

        if (list.length > 0) {
            setServices(list);
        } else {
            setServices(defaultServices); // Usar defaults si no hay nada
        }
      } catch (error) {
        console.log("Error cargando servicios:", error);
        setServices(defaultServices);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  // Función para asignar íconos y colores aleatorios visuales
  const getVisuals = (index) => {
    const styles = [
        { icon: "human-baby-changing-table", color: "#3B82F6" }, // Azul
        { icon: "bone", color: "#EF4444" }, // Rojo
        { icon: "arm-flex", color: "#F59E0B" }, // Naranja
        { icon: "medical-bag", color: "#10B981" }, // Verde
    ];
    return styles[index % styles.length]; // Ciclar estilos
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Servicios Disponibles</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.intro}>
            Ofrecemos análisis especializados para el diagnóstico y tratamiento de traumatismos.
        </Text>

        {loading ? (
            <ActivityIndicator size="large" color="#D97706" style={{marginTop: 50}} />
        ) : (
            services.map((item, index) => {
                const visual = getVisuals(index);
                return (
                    <View key={item.id} style={styles.card}>
                        <View style={[styles.iconBox, { backgroundColor: visual.color + '20' }]}>
                            <MaterialCommunityIcons name={visual.icon} size={32} color={visual.color} />
                        </View>
                        
                        <View style={styles.cardContent}>
                            <Text style={styles.cardTitle}>{item.name}</Text>
                            <Text style={styles.cardDesc}>{item.description}</Text>
                            <View style={styles.priceTag}>
                                <Text style={styles.priceText}>Costo aprox: ${item.price}</Text>
                            </View>
                        </View>
                    </View>
                );
            })
        )}

        {/* Banner Informativo */}
        <View style={styles.infoBox}>
            <MaterialCommunityIcons name="information-outline" size={24} color="#064E3B" />
            <Text style={styles.infoText}>
                ¿Necesitas uno de estos estudios? Agenda una cita con nuestros especialistas.
            </Text>
        </View>

        <TouchableOpacity 
            style={styles.ctaButton}
            onPress={() => navigation.navigate('Citas')}
        >
            <Text style={styles.ctaText}>Agendar Estudio Ahora</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    backgroundColor: '#D97706', // Naranja Branding
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: { marginRight: 15 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  content: { padding: 20 },
  
  intro: { fontSize: 16, color: '#64748B', marginBottom: 20, lineHeight: 22 },

  // Tarjetas (Estilo Android Mejorado)
  card: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    elevation: 4, // Sombra más fuerte
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    flexDirection: 'row',
    alignItems: 'flex-start'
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
  cardTitle: { fontSize: 17, fontWeight: 'bold', color: '#1E293B', marginBottom: 5 },
  cardDesc: { fontSize: 14, color: '#475569', lineHeight: 20, marginBottom: 10 },
  
  priceTag: { 
    backgroundColor: '#F1F5F9', 
    alignSelf: 'flex-start', 
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  priceText: { fontSize: 13, fontWeight: 'bold', color: '#0F172A' },

  // Info Box
  infoBox: {
    backgroundColor: '#ECFDF5',
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#10B981'
  },
  infoText: { flex: 1, marginLeft: 10, color: '#065F46', fontSize: 13, fontWeight: '500' },

  // Botón final
  ctaButton: {
    backgroundColor: '#059669',
    padding: 18,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 30,
    elevation: 4
  },
  ctaText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});