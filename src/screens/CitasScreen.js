// src/screens/CitasScreen.js
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  Alert, 
  Platform,
  KeyboardAvoidingView,
  Modal,
  ActivityIndicator
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { auth, database } from '../config/firebase';
import { collection, addDoc, query, where, getDocs } from 'firebase/firestore';

export default function CitasScreen({ navigation }) {
  const [specialty, setSpecialty] = useState('');
  const [doctor, setDoctor] = useState(''); 
  const [reason, setReason] = useState('');
  
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [mode, setMode] = useState('date'); 

  const [iosPickerVisible, setIosPickerVisible] = useState(false);
  const [activePicker, setActivePicker] = useState('specialty');

  const [doctorsList, setDoctorsList] = useState([]); 
  const [specialtiesList, setSpecialtiesList] = useState([]); 
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const qDocs = query(collection(database, "users"), where("role", "==", "doctor"));
        const docsSnap = await getDocs(qDocs);
        const dList = [];
        docsSnap.forEach((doc) => {
          const data = doc.data();
          dList.push(`Dr. ${data.name} ${data.lastName}`);
        });

        const qServices = collection(database, "services");
        const servSnap = await getDocs(qServices);
        const sList = [];
        servSnap.forEach((doc) => {
            sList.push(doc.data().name || doc.data().title); 
        });

        if (dList.length > 0) {
            setDoctorsList(dList);
            setDoctor(dList[0]);
        } else {
            setDoctorsList(["No hay doctores disponibles"]);
            setDoctor("No hay doctores disponibles");
        }

        if (sList.length > 0) {
            setSpecialtiesList(sList);
            setSpecialty(sList[0]);
        } else {
            const defaults = ["Traumatología", "Ortopedia", "Trauma Pediátrico", "Trauma Deportivo", "Rehabilitación"];
            setSpecialtiesList(defaults);
            setSpecialty(defaults[0]);
        }

      } catch (error) {
        console.log("Error cargando datos:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSave = async () => {
    if (!reason.trim()) {
      Alert.alert("Falta información", "Por favor describe el motivo de la consulta.");
      return;
    }
    
    try {
      const user = auth.currentUser;
      await addDoc(collection(database, "appointments"), {
        patientId: user.uid,
        patientEmail: user.email,
        specialty: specialty,
        doctor: doctor,
        reason: reason,
        date: date.toISOString(),
        status: 'pendiente',
        createdAt: new Date(),
      });

      Alert.alert("¡Cita Solicitada!", "El doctor revisará tu solicitud.", [
        { text: "Entendido", onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  const showMode = (currentMode) => {
    setShowDatePicker(true);
    setMode(currentMode);
  };

  const onChangeDate = (event, selectedDate) => {
    const currentDate = selectedDate || date;
    setShowDatePicker(Platform.OS === 'ios'); 
    setDate(currentDate);
  };

  const openIosPicker = (type) => {
    setActivePicker(type);
    setIosPickerVisible(true);
  };

  const renderLabel = (text) => (
    <Text style={styles.label}>{text}</Text>
  );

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
        <Text style={styles.headerTitle}>Nueva Consulta</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        
        {loading ? (
            <ActivityIndicator size="large" color="#059669" style={{marginBottom: 20}} />
        ) : (
            <>
                {/* 1. SELECTOR DE ESPECIALIDAD */}
                {renderLabel("Especialidad o Servicio")}
                {Platform.OS === 'ios' ? (
                    <TouchableOpacity style={styles.inputBox} onPress={() => openIosPicker('specialty')}>
                        <Text style={styles.inputText}>{specialty}</Text>
                        <MaterialCommunityIcons name="chevron-down" size={24} color="#334155" />
                    </TouchableOpacity>
                ) : (
                    // ANDROID: Contenedor con borde fuerte
                    <View style={styles.inputBoxAndroid}>
                        <Picker
                            selectedValue={specialty}
                            onValueChange={(val) => setSpecialty(val)}
                            style={styles.pickerAndroid}
                            dropdownIconColor="#000" // Icono negro
                            mode="dropdown" // Menú desplegable más bonito en Android
                        >
                            {specialtiesList.map((s, index) => <Picker.Item key={index} label={s} value={s} color="black" />)}
                        </Picker>
                    </View>
                )}

                {/* 2. SELECTOR DE DOCTOR */}
                {renderLabel("Selecciona al Doctor")}
                {Platform.OS === 'ios' ? (
                    <TouchableOpacity style={styles.inputBox} onPress={() => openIosPicker('doctor')}>
                        <Text style={styles.inputText}>{doctor}</Text>
                        <MaterialCommunityIcons name="chevron-down" size={24} color="#334155" />
                    </TouchableOpacity>
                ) : (
                    // ANDROID
                    <View style={styles.inputBoxAndroid}>
                        <Picker
                            selectedValue={doctor}
                            onValueChange={(val) => setDoctor(val)}
                            style={styles.pickerAndroid}
                            dropdownIconColor="#000"
                            mode="dropdown"
                        >
                            {doctorsList.map((d, index) => <Picker.Item key={index} label={d} value={d} color="black" />)}
                        </Picker>
                    </View>
                )}
            </>
        )}

        {/* 3. FECHA Y HORA */}
        {renderLabel("¿Cuándo deseas la cita?")}
        <View style={styles.dateDisplay}>
            <View>
                <Text style={styles.dateLabel}>Fecha seleccionada:</Text>
                <Text style={styles.dateDisplayText}>
                    {date.toLocaleDateString()}
                </Text>
            </View>
            <View style={styles.dividerVertical} />
            <View>
                <Text style={styles.dateLabel}>Hora:</Text>
                <Text style={styles.timeDisplayText}>
                    {date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </Text>
            </View>
        </View>

        <View style={styles.dateButtonsRow}>
            <TouchableOpacity style={styles.actionBtn} onPress={() => showMode('date')}>
                <MaterialCommunityIcons name="calendar" size={20} color="#fff" />
                <Text style={styles.actionBtnText}>Fecha</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionBtn} onPress={() => showMode('time')}>
                <MaterialCommunityIcons name="clock-outline" size={20} color="#fff" />
                <Text style={styles.actionBtnText}>Hora</Text>
            </TouchableOpacity>
        </View>
        
        {showDatePicker && (
            <DateTimePicker
                testID="dateTimePicker"
                value={date}
                mode={mode} 
                is24Hour={true}
                display="default"
                onChange={onChangeDate}
                minimumDate={new Date()}
            />
        )}

        {/* 4. MOTIVO - Estilo mejorado */}
        {renderLabel("Descripción del Problema")}
        <TextInput 
            style={styles.textArea}
            placeholder="Describe tus síntomas aquí..."
            placeholderTextColor="#64748B" // Gris visible
            multiline={true}
            numberOfLines={4}
            value={reason}
            onChangeText={setReason}
            textAlignVertical="top" 
        />

        <TouchableOpacity style={styles.confirmBtn} onPress={handleSave}>
            <Text style={styles.confirmText}>Confirmar Solicitud</Text>
        </TouchableOpacity>

        <View style={{height: 50}} /> 

      </ScrollView>

      {/* MODAL IOS (Fondo blanco forzado) */}
      <Modal visible={iosPickerVisible} transparent={true} animationType="slide">
        <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>
                        {activePicker === 'specialty' ? "Elige Especialidad" : "Elige Doctor"}
                    </Text>
                    <TouchableOpacity onPress={() => setIosPickerVisible(false)}>
                        <Text style={styles.modalDoneBtn}>Listo</Text>
                    </TouchableOpacity>
                </View>
                <View style={{ height: 250, width: '100%', justifyContent: 'center', backgroundColor: 'white' }}>
                    <Picker
                        selectedValue={activePicker === 'specialty' ? specialty : doctor}
                        onValueChange={(val) => activePicker === 'specialty' ? setSpecialty(val) : setDoctor(val)}
                        itemStyle={{ color: 'black', fontSize: 20, height: 250 }}
                    >
                        {activePicker === 'specialty' 
                            ? specialtiesList.map((s, index) => <Picker.Item key={index} label={s} value={s} color="black" />)
                            : doctorsList.map((d, index) => <Picker.Item key={index} label={d} value={d} color="black" />)
                        }
                    </Picker>
                </View>
            </View>
        </View>
      </Modal>

    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { backgroundColor: '#064E3B', paddingTop: 50, paddingBottom: 20, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center' },
  backBtn: { marginRight: 15 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  content: { padding: 20 },
  label: { fontSize: 16, fontWeight: '700', color: '#1E293B', marginBottom: 8, marginTop: 15 },
  
  // ESTILOS MEJORADOS PARA ANDROID
  inputBoxAndroid: { 
    backgroundColor: '#F1F5F9', // Fondo Gris Claro (Visible)
    borderWidth: 1.5, 
    borderColor: '#64748B', // Borde Gris Oscuro (Visible)
    borderRadius: 12, 
    marginBottom: 5, 
    justifyContent: 'center',
    height: 60
  },
  pickerAndroid: { 
    height: 60, 
    width: '100%', 
    color: '#000000' // Texto negro fuerte
  },

  // Estilos iOS
  inputBox: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#64748B', borderRadius: 12, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
  inputText: { fontSize: 16, fontWeight: '600', color: '#0F172A' },

  // Fecha
  dateDisplay: { 
    backgroundColor: '#fff', 
    padding: 15, 
    borderRadius: 12, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 15, 
    borderWidth: 1.5, 
    borderColor: '#64748B', // Borde visible
    borderLeftWidth: 5, 
    borderLeftColor: '#059669', 
    elevation: 2 
  },
  dateLabel: { fontSize: 12, color: '#64748B', marginBottom: 2 },
  dateDisplayText: { fontSize: 16, color: '#1E293B', fontWeight: 'bold' },
  timeDisplayText: { fontSize: 18, color: '#059669', fontWeight: 'bold' },
  dividerVertical: { width: 1, height: '100%', backgroundColor: '#E2E8F0' },
  
  dateButtonsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  actionBtn: { backgroundColor: '#334155', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 12, borderRadius: 10, width: '48%' },
  actionBtnText: { marginLeft: 8, color: '#fff', fontWeight: '600' },

  // TextArea Mejorado
  textArea: { 
    backgroundColor: '#F1F5F9', // Fondo Gris Claro
    borderRadius: 12, 
    borderWidth: 1.5, 
    borderColor: '#64748B', // Borde Oscuro
    padding: 15, 
    height: 120, 
    fontSize: 16, 
    color: '#0F172A', // Texto negro
    marginBottom: 25 
  },
  
  confirmBtn: { backgroundColor: '#059669', padding: 18, borderRadius: 15, alignItems: 'center', shadowColor: "#059669", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 5, marginBottom: 30 },
  confirmText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },

  // Modal
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingBottom: 40 },
  modalHeader: { padding: 15, borderBottomWidth: 1, borderBottomColor: '#eee', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F1F5F9', borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  modalTitle: { fontSize: 16, fontWeight: '600', color: '#64748B' },
  modalDoneBtn: { fontSize: 16, fontWeight: 'bold', color: '#2563EB' },
});