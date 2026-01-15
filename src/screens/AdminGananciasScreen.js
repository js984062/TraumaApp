// src/screens/AdminGananciasScreen.js
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Dimensions, 
  TextInput, 
  Alert, 
  KeyboardAvoidingView, 
  Platform,
  ActivityIndicator
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { PieChart } from 'react-native-chart-kit';
import { database } from '../config/firebase';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';

const screenWidth = Dimensions.get("window").width;

export default function AdminGananciasScreen({ navigation }) {

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Estados para nuevo servicio
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');

  // 1. CARGAR SERVICIOS
  const fetchServices = async () => {
    try {
      const querySnapshot = await getDocs(collection(database, "services"));
      const list = [];
      querySnapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data(), isEditing: false });
      });
      setServices(list);
    } catch (error) {
      console.log("Error cargando servicios:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  // 2. AGREGAR SERVICIO
  const handleAddService = async () => {
    if (!newName.trim() || !newPrice.trim()) {
        Alert.alert("Error", "Escribe nombre y precio.");
        return;
    }
    try {
        await addDoc(collection(database, "services"), {
            name: newName,
            price: newPrice
        });
        Alert.alert("Éxito", "Servicio agregado.");
        setNewName('');
        setNewPrice('');
        fetchServices(); 
    } catch (error) {
        Alert.alert("Error", error.message);
    }
  };

  // 3. EDITAR / GUARDAR PRECIO
  const toggleEdit = async (id, currentIsEditing, newPriceValue) => {
    if (currentIsEditing) {
        try {
            const serviceRef = doc(database, "services", id);
            await updateDoc(serviceRef, { price: newPriceValue });
            Alert.alert("Actualizado", "Precio guardado en el sistema.");
        } catch (error) {
            Alert.alert("Error", "No se pudo actualizar.");
            return;
        }
    }
    const updatedServices = services.map(item => 
      item.id === id ? { ...item, isEditing: !item.isEditing } : item
    );
    setServices(updatedServices);
  };

  const handleChangePrice = (id, text) => {
    const updatedServices = services.map(item => 
      item.id === id ? { ...item, price: text } : item
    );
    setServices(updatedServices);
  };

  // 4. ELIMINAR
  const handleDelete = (id) => {
    Alert.alert("Eliminar", "¿Borrar este servicio del sistema?", [
        { text: "Cancelar", style: "cancel" },
        { 
            text: "Eliminar", 
            style: "destructive", 
            onPress: async () => {
                try {
                    await deleteDoc(doc(database, "services", id));
                    fetchServices();
                } catch (error) {
                    Alert.alert("Error", error.message);
                }
            }
        }
    ]);
  };

  // Datos Gráficas
  const dataPastel = [
    { name: "Estudios", population: 45, color: "#3B82F6", legendFontColor: "#7F7F7F", legendFontSize: 12 },
    { name: "Trauma", population: 30, color: "#EF4444", legendFontColor: "#7F7F7F", legendFontSize: 12 },
    { name: "Lesiones", population: 25, color: "#F59E0B", legendFontColor: "#7F7F7F", legendFontSize: 12 }
  ];
  const chartConfig = {
    backgroundGradientFrom: "#fff",
    backgroundGradientTo: "#fff",
    color: (opacity = 1) => `rgba(30, 64, 175, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
  };

  return (
    <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Gestión de Ingresos</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        
        {/* --- 1. AGREGAR NUEVO (AHORA ES LO PRIMERO) --- */}
        <Text style={styles.sectionTitle}>Agregar Nuevo Servicio</Text>
        <View style={styles.addCard}>
            <View style={styles.addInputContainer}>
                <View style={{flex: 2, marginRight: 10}}>
                    <Text style={styles.inputLabel}>Nombre del Servicio</Text>
                    <TextInput 
                        placeholder="Ej. Radiografía" 
                        style={styles.addInput} 
                        value={newName}
                        onChangeText={setNewName}
                    />
                </View>
                <View style={{flex: 1}}>
                    <Text style={styles.inputLabel}>Costo ($)</Text>
                    <TextInput 
                        placeholder="0.00" 
                        style={styles.addInput} 
                        keyboardType="numeric"
                        value={newPrice}
                        onChangeText={setNewPrice}
                    />
                </View>
            </View>
            <TouchableOpacity style={styles.fullWidthAddBtn} onPress={handleAddService}>
                <MaterialCommunityIcons name="plus-circle" size={20} color="#fff" style={{marginRight: 5}} />
                <Text style={styles.addBtnText}>Agregar al Catálogo</Text>
            </TouchableOpacity>
        </View>

        {/* --- 2. RESUMEN Y GRÁFICAS (AHORA EN MEDIO) --- */}
        <Text style={styles.sectionTitle}>Resumen Financiero</Text>
        <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Ingreso Total Estimado</Text>
            <Text style={styles.summaryValue}>$12,500.00 MXN</Text>
        </View>

        <View style={styles.chartCard}>
            <PieChart
                data={dataPastel}
                width={screenWidth - 60}
                height={200}
                chartConfig={chartConfig}
                accessor={"population"}
                backgroundColor={"transparent"}
                paddingLeft={"15"}
                absolute
            />
        </View>

        {/* --- 3. LISTA/CATÁLOGO (AL FINAL) --- */}
        <Text style={styles.sectionTitle}>Catálogo Vigente</Text>
        <View style={styles.tableCard}>
            <View style={styles.tableRowHeader}>
                <Text style={[styles.th, {flex: 2}]}>Servicio</Text>
                <Text style={styles.th}>Precio</Text>
                <Text style={styles.th}>Acciones</Text>
            </View>
            
            {loading ? (
                <ActivityIndicator color="#1E40AF" style={{marginVertical: 20}} />
            ) : (
                services.map((item) => (
                    <View key={item.id} style={styles.tableRow}>
                        <Text style={[styles.td, {flex: 2}]}>{item.name}</Text>
                        
                        {item.isEditing ? (
                            <TextInput 
                                style={styles.inputEdit}
                                value={item.price}
                                onChangeText={(text) => handleChangePrice(item.id, text)}
                                keyboardType="numeric"
                                autoFocus
                            />
                        ) : (
                            <Text style={styles.tdPrice}>${item.price}</Text>
                        )}

                        <View style={styles.actionsContainer}>
                            <TouchableOpacity 
                                onPress={() => toggleEdit(item.id, item.isEditing, item.price)} 
                                style={styles.actionBtn}
                            >
                                <MaterialCommunityIcons 
                                    name={item.isEditing ? "check" : "pencil"} 
                                    size={22} 
                                    color={item.isEditing ? "#10B981" : "#64748B"} 
                                />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.actionBtn}>
                                <MaterialCommunityIcons name="trash-can-outline" size={22} color="#EF4444" />
                            </TouchableOpacity>
                        </View>
                    </View>
                ))
            )}
            
            {services.length === 0 && !loading && (
                <Text style={{textAlign: 'center', color: '#94A3B8', padding: 20}}>
                    No hay servicios registrados.
                </Text>
            )}
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  header: { backgroundColor: '#0F172A', paddingTop: 50, paddingBottom: 20, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center' },
  backBtn: { marginRight: 15 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  content: { padding: 20, paddingBottom: 60 },

  // Add Card
  addCard: { backgroundColor: '#fff', borderRadius: 15, padding: 15, elevation: 3, marginBottom: 25 },
  addInputContainer: { flexDirection: 'row', marginBottom: 15 },
  inputLabel: { fontSize: 12, fontWeight: 'bold', color: '#64748B', marginBottom: 5 },
  addInput: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, paddingHorizontal: 10, height: 45, fontSize: 14, color: '#334155' },
  fullWidthAddBtn: { backgroundColor: '#10B981', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 12, borderRadius: 10 },
  addBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

  summaryCard: { backgroundColor: '#fff', borderRadius: 15, padding: 20, alignItems: 'center', marginBottom: 25, borderLeftWidth: 5, borderLeftColor: '#10B981', elevation: 3 },
  summaryLabel: { fontSize: 14, color: '#64748B', marginBottom: 5 },
  summaryValue: { fontSize: 32, fontWeight: 'bold', color: '#1E293B' },

  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#334155', marginBottom: 15, marginLeft: 5 },
  chartCard: { backgroundColor: '#fff', borderRadius: 20, padding: 10, marginBottom: 25, alignItems: 'center', elevation: 2 },

  // Table
  tableCard: { backgroundColor: '#fff', borderRadius: 15, padding: 15, elevation: 2, marginBottom: 50 },
  tableRowHeader: { flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#E2E8F0', paddingBottom: 10, marginBottom: 10 },
  th: { fontWeight: 'bold', color: '#64748B', flex: 1, textAlign: 'center' },
  tableRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  td: { color: '#334155', fontSize: 14, fontWeight: '500' },
  tdPrice: { fontWeight: 'bold', color: '#10B981', flex: 1, textAlign: 'center' },
  inputEdit: { flex: 1, borderWidth: 1, borderColor: '#3B82F6', borderRadius: 5, textAlign: 'center', paddingVertical: 4, marginHorizontal: 5, color: '#1E293B', fontWeight: 'bold' },
  actionsContainer: { flex: 1, flexDirection: 'row', justifyContent: 'space-around' },
  actionBtn: { padding: 5 },
});