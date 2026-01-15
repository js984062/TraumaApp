// src/screens/LoginScreen.js
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView, 
  Alert, 
  Image, 
  KeyboardAvoidingView, 
  Platform
} from 'react-native';
import { auth, database } from '../config/firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

const logoImg = require('../../assets/logo.png');

export default function LoginScreen({ navigation }) {
  const [isLogin, setIsLogin] = useState(true);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [lastName, setLastName] = useState('');
  
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');

  const [secretCode, setSecretCode] = useState(''); 
  const [specialty, setSpecialty] = useState('');   

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const userDoc = await getDoc(doc(database, "users", user.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            if (userData.role === 'doctor' || userData.role === 'admin') {
              navigation.replace('DoctorHome');
            } else {
              navigation.replace('Home');
            }
          }
        } catch (error) {
          console.log("Error verificando rol:", error);
        }
      }
    });
    return unsubscribe;
  }, []);

  const handleAuth = async () => {
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        let assignedRole = 'paciente';
        if (secretCode === 'SOYDOC') assignedRole = 'doctor';
        if (secretCode === 'ADMIN123') assignedRole = 'admin';

        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        const userData = {
          email: user.email,
          name: name,
          lastName: lastName,
          role: assignedRole,
          createdAt: new Date(),
        };

        if (assignedRole === 'paciente') {
            userData.age = age;
            userData.weight = weight;
            userData.height = height;
        } else if (assignedRole === 'doctor') {
            userData.specialty = specialty || 'General';
        }

        await setDoc(doc(database, "users", user.uid), userData);
        Alert.alert("Bienvenido", `Cuenta de ${assignedRole} creada.`);
      }
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <ScrollView 
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        
        <View style={styles.headerContainer}>
          <Image source={logoImg} style={styles.logo} />
          <Text style={styles.appName}>TRAUMA<Text style={{fontWeight:'300'}}>CARE</Text></Text>
        </View>

        <Text style={styles.title}>{isLogin ? 'ACCESO' : 'CREA TU CUENTA'}</Text>

        <View style={styles.form}>
          
          {!isLogin && (
            <>
              <TextInput 
                placeholder="Nombre" 
                placeholderTextColor="#64748B" // Color gris oscuro para el placeholder
                style={styles.input} 
                value={name} 
                onChangeText={setName} 
              />
              <TextInput 
                placeholder="Apellidos" 
                placeholderTextColor="#64748B"
                style={styles.input} 
                value={lastName} 
                onChangeText={setLastName} 
              />
              
              {secretCode !== 'SOYDOC' && secretCode !== 'ADMIN123' && (
                  <>
                      <View style={styles.row}>
                          <TextInput 
                            placeholder="Edad" 
                            placeholderTextColor="#64748B"
                            style={[styles.input, styles.halfInput]} 
                            keyboardType="numeric" 
                            value={age} 
                            onChangeText={setAge} 
                          />
                          <TextInput 
                            placeholder="Peso (kg)" 
                            placeholderTextColor="#64748B"
                            style={[styles.input, styles.halfInput]} 
                            keyboardType="numeric" 
                            value={weight} 
                            onChangeText={setWeight} 
                          />
                      </View>
                      <TextInput 
                        placeholder="Estatura (cm)" 
                        placeholderTextColor="#64748B"
                        style={styles.input} 
                        keyboardType="numeric" 
                        value={height} 
                        onChangeText={setHeight} 
                      />
                  </>
              )}
              
              {secretCode === 'SOYDOC' && (
                  <TextInput 
                      placeholder="Especialidad (Ej. Traumatólogo)" 
                      placeholderTextColor="#64748B"
                      style={[styles.input, {borderColor: '#059669', borderWidth: 2}]} 
                      value={specialty} 
                      onChangeText={setSpecialty} 
                  />
              )}
            </>
          )}

          <TextInput 
            placeholder="Correo Electrónico" 
            placeholderTextColor="#64748B"
            style={styles.input} 
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
          <TextInput 
            placeholder="Contraseña" 
            placeholderTextColor="#64748B"
            style={styles.input} 
            secureTextEntry 
            value={password}
            onChangeText={setPassword}
          />

          {!isLogin && (
              <TextInput 
                  placeholder="Código de Acceso (Solo Personal)" 
                  placeholderTextColor="#64748B"
                  style={styles.secretInput} 
                  secureTextEntry={false}
                  value={secretCode}
                  onChangeText={setSecretCode}
                  autoCapitalize="characters"
              />
          )}

          <TouchableOpacity style={styles.button} onPress={handleAuth}>
            <Text style={styles.buttonText}>{isLogin ? 'Iniciar Sesión' : 'Registrarme'}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setIsLogin(!isLogin)}>
            <Text style={styles.switchText}>
              {isLogin ? '¿No tienes cuenta? Regístrate' : '¿Ya tienes cuenta? Inicia Sesión'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 20, backgroundColor: '#F8FAFC' },
  headerContainer: { alignItems: 'center', marginBottom: 30, marginTop: 40 },
  logo: { width: 100, height: 100, resizeMode: 'contain', marginBottom: 10 },
  appName: { fontSize: 28, fontWeight: 'bold', color: '#064E3B', letterSpacing: 2 },
  title: { fontSize: 20, fontWeight: '600', textAlign: 'center', marginBottom: 20, color: '#334155' },
  
  // TARJETA PRINCIPAL (Con sombra fuerte para Android)
  form: { 
    backgroundColor: 'white', 
    padding: 20, 
    borderRadius: 20, 
    elevation: 8, // Sombra más fuerte
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 10, 
    marginBottom: 20 
  },
  
  // INPUTS VISIBLES (Borde oscuro + Fondo Gris)
  input: { 
    height: 55, 
    borderColor: '#94A3B8', // Borde Gris Oscuro (Visible)
    borderWidth: 1.5,       // Borde más grueso
    borderRadius: 12, 
    paddingHorizontal: 15, 
    marginBottom: 15, 
    backgroundColor: '#F1F5F9', // Fondo Gris Claro para diferenciar del blanco
    color: '#0F172A',       // Texto Negro
    fontSize: 16
  },
  
  secretInput: { 
    height: 55, 
    borderColor: '#CBD5E1', 
    borderWidth: 2, // Borde más grueso
    borderStyle: 'dashed', 
    borderRadius: 12, 
    paddingHorizontal: 15, 
    marginBottom: 15, 
    backgroundColor: '#F8FAFC', 
    color: '#333', 
    textAlign: 'center' 
  },
  
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  halfInput: { width: '48%' },
  button: { backgroundColor: '#059669', padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 10, elevation: 4 },
  buttonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  switchText: { marginTop: 20, textAlign: 'center', color: '#059669', fontWeight: '600' },
});