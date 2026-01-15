// src/screens/SoporteScreen.js
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  TextInput, 
  Alert, 
  KeyboardAvoidingView, 
  Platform,
  Linking 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { auth, database } from '../config/firebase';
import { collection, addDoc } from 'firebase/firestore';

export default function SoporteScreen({ navigation }) {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [expandedFaq, setExpandedFaq] = useState(null); 

  // Preguntas Frecuentes
  const faqs = [
    { id: 1, question: "¿Cómo agendo una cita?", answer: "Ve a la pantalla de Inicio y selecciona 'Agendar Cita'. Elige la especialidad, el doctor y la fecha disponible." },
    { id: 2, question: "¿Dónde veo mis resultados?", answer: "Tus resultados aparecerán en la sección 'Mis Análisis' una vez que el doctor los haya cargado al sistema." },
    { id: 3, question: "¿Puedo cancelar una cita?", answer: "Por el momento, debes llamar a la clínica para cancelar o reprogramar tu cita." },
    { id: 4, question: "¿Cuáles son los horarios?", answer: "Lunes a Viernes de 8:00 AM a 8:00 PM, y Sábados de 9:00 AM a 2:00 PM." },
  ];

  const handleSendSupport = async () => {
    if (!subject.trim() || !message.trim()) {
      Alert.alert("Campos vacíos", "Por favor escribe un asunto y un mensaje.");
      return;
    }

    try {
      const user = auth.currentUser;
      await addDoc(collection(database, "support_tickets"), {
        userId: user.uid,
        userEmail: user.email,
        subject: subject,
        message: message,
        date: new Date(),
        status: 'open'
      });

      Alert.alert("Mensaje Enviado", "El equipo de soporte te contactará pronto.");
      setSubject('');
      setMessage('');
    } catch (error) {
      Alert.alert("Error", "No se pudo enviar el mensaje.");
    }
  };

  const handleCall = () => {
    Linking.openURL('tel:+528183294020');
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
        <Text style={styles.headerTitle}>Ayuda y Soporte</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        
        {/* Contacto Rápido */}
        <View style={styles.contactRow}>
            <TouchableOpacity style={styles.contactBtn} onPress={handleCall}>
                <MaterialCommunityIcons name="phone" size={24} color="#fff" />
                <Text style={styles.contactBtnText}>Llamar a Clínica</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.contactBtn, {backgroundColor: '#3B82F6'}]} onPress={() => Linking.openURL('mailto:soporte@traumacare.com')}>
                <MaterialCommunityIcons name="email" size={24} color="#fff" />
                <Text style={styles.contactBtnText}>Enviar Correo</Text>
            </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Preguntas Frecuentes</Text>
        
        {/* FAQs */}
        <View style={styles.faqContainer}>
            {faqs.map((item) => (
                <View key={item.id} style={styles.faqItem}>
                    <TouchableOpacity 
                        style={styles.faqHeader} 
                        onPress={() => setExpandedFaq(expandedFaq === item.id ? null : item.id)}
                    >
                        <Text style={styles.faqQuestion}>{item.question}</Text>
                        <MaterialCommunityIcons 
                            name={expandedFaq === item.id ? "chevron-up" : "chevron-down"} 
                            size={20} 
                            color="#64748B" 
                        />
                    </TouchableOpacity>
                    {expandedFaq === item.id && (
                        <View style={styles.faqBody}>
                            <Text style={styles.faqAnswer}>{item.answer}</Text>
                        </View>
                    )}
                </View>
            ))}
        </View>

        <Text style={styles.sectionTitle}>Envíanos un Mensaje</Text>
        <View style={styles.formCard}>
            <Text style={styles.label}>Asunto</Text>
            <TextInput 
                style={styles.input} 
                placeholder="Ej. Problema con mi cuenta" 
                placeholderTextColor="#64748B"
                value={subject}
                onChangeText={setSubject}
            />
            
            <Text style={styles.label}>Mensaje</Text>
            <TextInput 
                style={[styles.input, styles.textArea]} 
                placeholder="Describe tu problema..." 
                placeholderTextColor="#64748B"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                value={message}
                onChangeText={setMessage}
            />

            <TouchableOpacity style={styles.sendBtn} onPress={handleSendSupport}>
                <Text style={styles.sendBtnText}>Enviar Ticket</Text>
                <MaterialCommunityIcons name="send" size={20} color="#fff" style={{marginLeft: 10}} />
            </TouchableOpacity>
        </View>

        <View style={{height: 50}} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    backgroundColor: '#064E3B', // Verde (Consistente con modo paciente)
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: { marginRight: 15 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  content: { padding: 20, paddingBottom: 40 },

  contactRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 25 },
  contactBtn: {
    backgroundColor: '#10B981',
    flex: 0.48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 12,
    elevation: 3
  },
  contactBtnText: { color: '#fff', fontWeight: 'bold', marginLeft: 8, fontSize: 13 },

  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#334155', marginBottom: 15, marginLeft: 5 },

  // FAQ Styles Mejorados
  faqContainer: { marginBottom: 25 },
  faqItem: { 
    backgroundColor: '#fff', 
    marginBottom: 10, 
    borderRadius: 10, 
    overflow: 'hidden', 
    elevation: 2, // Sombra Android
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5
  },
  faqHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15 },
  faqQuestion: { fontSize: 15, fontWeight: '600', color: '#1E293B', flex: 1 },
  faqBody: { padding: 15, paddingTop: 0, backgroundColor: '#F8FAFC' },
  faqAnswer: { fontSize: 14, color: '#475569', lineHeight: 20 },

  // Form Styles Mejorados
  formCard: { 
    backgroundColor: '#fff', 
    padding: 20, 
    borderRadius: 15, 
    elevation: 4, // Sombra más fuerte
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5
  },
  label: { fontSize: 14, fontWeight: 'bold', color: '#64748B', marginBottom: 5 },
  
  // Inputs de Alto Contraste
  input: { 
    backgroundColor: '#F1F5F9', // Fondo Gris
    borderWidth: 1.5, 
    borderColor: '#64748B', // Borde Visible
    borderRadius: 12, 
    padding: 12, 
    marginBottom: 15,
    fontSize: 16,
    color: '#0F172A' // Texto negro
  },
  textArea: { height: 100 },
  
  sendBtn: { 
    backgroundColor: '#0F172A', 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    padding: 15, 
    borderRadius: 12,
    elevation: 3
  },
  sendBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});