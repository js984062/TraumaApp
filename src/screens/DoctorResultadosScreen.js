// src/screens/DoctorResultadosScreen.js
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  Alert, 
  ActivityIndicator,
  KeyboardAvoidingView, // <--- Importante para formularios
  Platform
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker'; 
import { auth, database } from '../config/firebase';
import { collection, query, where, getDocs, addDoc } from 'firebase/firestore';

export default function DoctorResultadosScreen({ navigation }) {
  const [loading, setLoading] = useState(false);
  const [patients, setPatients] = useState([]);
  
  // Datos del Formulario
  const [selectedPatient, setSelectedPatient] = useState('');
  const [type, setType] = useState('estudio'); // estudio | trauma | lesion
  
  const [formData, setFormData] = useState({
    descripcion: '',
    gravedad: '',      
    tiempoReposo: '',  
    rehabilitacion: '',
    ritmoCardiaco: '', 
    observaciones: ''
  });

  // 1. Cargar lista de Pacientes
  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const q = query(collection(database, "users"), where("role", "==", "paciente"));
        const querySnapshot = await getDocs(q);
        const list = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          list.push({ id: doc.id, name: `${data.name} ${data.lastName}` });
        });
        setPatients(list);
        if(list.length > 0) setSelectedPatient(list[0].id); 
      } catch (error) {
        console.log("Error cargando pacientes", error);
      }
    };
    fetchPatients();
  }, []);

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSave = async () => {
    if (!selectedPatient) {
      Alert.alert("Error", "Debes seleccionar un paciente.");
      return;
    }
    if (!formData.descripcion) {
      Alert.alert("Error", "La descripción es obligatoria.");
      return;
    }

    setLoading(true);
    try {
      const patientObj = patients.find(p => p.id === selectedPatient);

      await addDoc(collection(database, "medical_records"), {
        patientId: selectedPatient,
        patientName: patientObj?.name,
        doctorId: auth.currentUser.uid,
        doctorName: auth.currentUser.displayName || "Dr. Especialista",
        type: type,
        date: new Date(),
        data: formData 
      });

      Alert.alert("Éxito", "El resultado ha sido enviado al paciente.", [
        { text: "OK", onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Crear Resultado Médico</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        
        {/* SELECCIÓN DE PACIENTE (Estilo Mejorado) */}
        <Text style={styles.label}>Seleccionar Paciente:</Text>
        <View style={styles.pickerBox}>
            <Picker
                selectedValue={selectedPatient}
                onValueChange={(itemValue) => setSelectedPatient(itemValue)}
                dropdownIconColor="#000" // Flecha negra para Android
                mode="dropdown"
                style={{color: '#0F172A'}} // Texto oscuro
            >
                {patients.map((p) => (
                    <Picker.Item key={p.id} label={p.name} value={p.id} style={{fontSize: 16}} />
                ))}
            </Picker>
        </View>

        {/* TIPO DE ANÁLISIS (Tabs) */}
        <Text style={styles.label}>Tipo de Análisis:</Text>
        <View style={styles.tabsContainer}>
            <TouchableOpacity 
                style={[styles.tab, type === 'estudio' && styles.activeTab, {borderColor: '#3B82F6'}]}
                onPress={() => setType('estudio')}
            >
                <Text style={[styles.tabText, type === 'estudio' && styles.activeTabText]}>Estudio</Text>
            </TouchableOpacity>

            <TouchableOpacity 
                style={[styles.tab, type === 'trauma' && styles.activeTab, {borderColor: '#EF4444'}]}
                onPress={() => setType('trauma')}
            >
                <Text style={[styles.tabText, type === 'trauma' && styles.activeTabText]}>Trauma</Text>
            </TouchableOpacity>

            <TouchableOpacity 
                style={[styles.tab, type === 'lesion' && styles.activeTab, {borderColor: '#F59E0B'}]}
                onPress={() => setType('lesion')}
            >
                <Text style={[styles.tabText, type === 'lesion' && styles.activeTabText]}>Lesión</Text>
            </TouchableOpacity>
        </View>

        {/* CAMPOS DINÁMICOS */}
        <View style={styles.formCard}>
            
            <Text style={styles.inputLabel}>Descripción General / Diagnóstico</Text>
            <TextInput 
                style={styles.textArea} 
                multiline 
                placeholder="Escribe el diagnóstico general..."
                placeholderTextColor="#64748B"
                value={formData.descripcion}
                onChangeText={(text) => handleChange('descripcion', text)}
                textAlignVertical="top"
            />

            {/* CAMPOS SOLO PARA TRAUMA */}
            {type === 'trauma' && (
                <>
                    <Text style={styles.inputLabel}>Gravedad del Trauma</Text>
                    <TextInput 
                        style={styles.input} 
                        placeholder="Ej. Leve, Moderado, Severo"
                        placeholderTextColor="#64748B"
                        value={formData.gravedad}
                        onChangeText={(text) => handleChange('gravedad', text)}
                    />
                    <Text style={styles.inputLabel}>Tiempo de Reposo Estimado</Text>
                    <TextInput 
                        style={styles.input} 
                        placeholder="Ej. 3 semanas"
                        placeholderTextColor="#64748B"
                        value={formData.tiempoReposo}
                        onChangeText={(text) => handleChange('tiempoReposo', text)}
                    />
                </>
            )}

            {/* CAMPOS SOLO PARA LESION */}
            {type === 'lesion' && (
                <>
                    <Text style={styles.inputLabel}>Tipo de Rehabilitación</Text>
                    <TextInput 
                        style={styles.input} 
                        placeholder="Ej. Fisioterapia 2 veces por semana"
                        placeholderTextColor="#64748B"
                        value={formData.rehabilitacion}
                        onChangeText={(text) => handleChange('rehabilitacion', text)}
                    />
                    <Text style={styles.inputLabel}>Observaciones</Text>
                    <TextInput 
                        style={styles.input} 
                        placeholder="Notas adicionales..."
                        placeholderTextColor="#64748B"
                        value={formData.observaciones}
                        onChangeText={(text) => handleChange('observaciones', text)}
                    />
                </>
            )}

            {/* CAMPOS SOLO PARA ESTUDIO */}
            {type === 'estudio' && (
                <>
                    <Text style={styles.inputLabel}>Datos Vitales (Ritmo/Presión)</Text>
                    <TextInput 
                        style={styles.input} 
                        placeholder="Ej. 80bpm - 120/80"
                        placeholderTextColor="#64748B"
                        value={formData.ritmoCardiaco}
                        onChangeText={(text) => handleChange('ritmoCardiaco', text)}
                    />
                    <Text style={styles.inputLabel}>Observaciones de Laboratorio</Text>
                    <TextInput 
                        style={styles.textArea} 
                        multiline
                        placeholder="Resultados de sangre, orina, etc..."
                        placeholderTextColor="#64748B"
                        value={formData.observaciones}
                        onChangeText={(text) => handleChange('observaciones', text)}
                        textAlignVertical="top"
                    />
                </>
            )}

        </View>

        <TouchableOpacity 
            style={[styles.saveBtn, {backgroundColor: type === 'trauma' ? '#EF4444' : type === 'lesion' ? '#F59E0B' : '#3B82F6'}]} 
            onPress={handleSave}
            disabled={loading}
        >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>Guardar Resultado</Text>}
        </TouchableOpacity>

        <View style={{height: 50}} />

      </ScrollView>
    </KeyboardAvoidingView>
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
  content: { padding: 20 },
  label: { fontSize: 16, fontWeight: 'bold', color: '#1E293B', marginBottom: 10, marginTop: 10 },
  
  // Picker con borde visible para Android
  pickerBox: { 
    backgroundColor: '#F1F5F9', // Fondo Gris Claro
    borderRadius: 12, 
    borderWidth: 1.5, 
    borderColor: '#64748B', // Borde Oscuro Visible
    overflow: 'hidden',
    height: 55,
    justifyContent: 'center'
  },
  
  // Tabs
  tabsContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  tab: { 
    flex: 1, 
    padding: 10, 
    borderWidth: 1, 
    borderRadius: 8, 
    alignItems: 'center', 
    marginHorizontal: 4,
    backgroundColor: '#fff',
    borderColor: '#CBD5E1'
  },
  activeTab: { backgroundColor: '#EFF6FF', borderWidth: 2 },
  tabText: { fontWeight: '600', color: '#64748B' },
  activeTabText: { color: '#1E3A8A', fontWeight: 'bold' },

  // Formulario
  formCard: { 
    backgroundColor: '#fff', 
    padding: 20, 
    borderRadius: 15, 
    elevation: 4, // Sombra más fuerte
    marginBottom: 20 
  },
  inputLabel: { fontSize: 14, color: '#475569', marginBottom: 5, marginTop: 10, fontWeight: '700' },
  
  // INPUTS DE ALTO CONTRASTE
  input: {
    backgroundColor: '#F1F5F9', // Fondo gris claro
    borderWidth: 1.5,
    borderColor: '#64748B', // Borde gris oscuro
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 50,
    fontSize: 16,
    color: '#0F172A', // Texto negro
  },
  textArea: {
    backgroundColor: '#F1F5F9',
    borderWidth: 1.5,
    borderColor: '#64748B',
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    height: 100,
    color: '#0F172A',
  },

  saveBtn: {
    padding: 18,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 40,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  saveText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});