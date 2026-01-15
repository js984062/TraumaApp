// src/screens/MapaScreen.js
import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Linking, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function MapaScreen({ navigation }) {

  // Coordenadas de FIME UANL
  const lat = 25.7255;
  const lng = -100.3152;
  const label = "Clínica TraumaCare";

  const openMap = () => {
    const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
    const latLng = `${lat},${lng}`;
    const url = Platform.select({
      ios: `${scheme}${label}@${latLng}`,
      android: `${scheme}${latLng}(${label})`
    });

    Linking.openURL(url);
  };

  const makeCall = () => {
    Linking.openURL('tel:+528183294020');
  };

  return (
    <View style={styles.container}>
      {/* Header - Unificado en Verde para consistencia */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ubicación y Contacto</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        
        {/* Imagen del Local */}
        <Image 
            source={{ uri: 'https://maps.googleapis.com/maps/api/staticmap?center=25.7255,-100.3152&zoom=15&size=600x300&maptype=roadmap&markers=color:red%7Clabel:C%7C25.7255,-100.3152&key=YOUR_API_KEY' }} 
            // Nota: Si no tienes API Key, usa una imagen genérica como antes:
            // source={{ uri: 'https://lh5.googleusercontent.com/p/AF1QipNQP-FfX4ZqHhQWz2c1l6Xj_lCq-l4c_lCq-l4c=w408-h306-k-no' }}
            style={styles.mapImage}
        />
        {/* Usamos un overlay oscuro sutil para que el texto blanco del header (si scroll) se lea bien */}
        <View style={styles.imageOverlay} />

        <View style={styles.infoCard}>
            <Text style={styles.sectionTitle}>Clínica TraumaCare</Text>
            <Text style={styles.address}>
                Av. Universidad s/n, Ciudad Universitaria, San Nicolás de los Garza, N.L. (FIME)
            </Text>

            <View style={styles.divider} />

            {/* Horarios */}
            <View style={styles.row}>
                <View style={[styles.iconCircle, {backgroundColor: '#FEF2F2'}]}>
                    <MaterialCommunityIcons name="clock-outline" size={24} color="#DC2626" />
                </View>
                <View style={styles.textBlock}>
                    <Text style={styles.label}>Horarios de Atención:</Text>
                    <Text style={styles.value}>Lunes a Viernes: 8:00 AM - 8:00 PM</Text>
                    <Text style={styles.value}>Sábados: 9:00 AM - 2:00 PM</Text>
                </View>
            </View>

            <View style={styles.divider} />

            {/* Teléfono */}
            <View style={styles.row}>
                <View style={[styles.iconCircle, {backgroundColor: '#EFF6FF'}]}>
                    <MaterialCommunityIcons name="phone" size={24} color="#2563EB" />
                </View>
                <View style={styles.textBlock}>
                    <Text style={styles.label}>Teléfono (Dudas):</Text>
                    <Text style={styles.value}>81 8329 4020</Text>
                </View>
            </View>
            
            {/* Botón de Llamar - Ahora es un botón real */}
            <TouchableOpacity style={styles.callButton} onPress={makeCall}>
                <Text style={styles.callButtonText}>Llamar Ahora</Text>
            </TouchableOpacity>
        </View>

        {/* Botón de Mapa - Principal */}
        <TouchableOpacity style={styles.mapButton} onPress={openMap}>
            <MaterialCommunityIcons name="map-marker-radius" size={24} color="#fff" style={{marginRight: 10}} />
            <Text style={styles.mapButtonText}>Abrir en Google Maps</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    backgroundColor: '#064E3B', // Verde Consistente
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: { marginRight: 15 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  
  mapImage: {
    width: '100%',
    height: 220,
    resizeMode: 'cover',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.1)', // Sombra sutil sobre la imagen
    height: 220
  },
  content: { paddingBottom: 40 },
  
  infoCard: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: -40, // Solapamiento
    borderRadius: 20,
    padding: 25,
    elevation: 6, // Sombra fuerte Android
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    marginBottom: 25
  },
  sectionTitle: { fontSize: 22, fontWeight: 'bold', color: '#1E293B', marginBottom: 10 },
  address: { fontSize: 15, color: '#64748B', lineHeight: 22, marginBottom: 10 },
  
  divider: { height: 1, backgroundColor: '#E2E8F0', marginVertical: 20 },
  
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  iconCircle: { width: 45, height: 45, borderRadius: 22.5, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  
  textBlock: { flex: 1, justifyContent: 'center' },
  label: { fontSize: 14, fontWeight: 'bold', color: '#334155', marginBottom: 2 },
  value: { fontSize: 15, color: '#475569' },

  // Botones
  callButton: {
    marginTop: 20,
    borderWidth: 1.5,
    borderColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  callButtonText: { color: '#2563EB', fontWeight: 'bold', fontSize: 16 },

  mapButton: {
    backgroundColor: '#DC2626', // Rojo para diferenciar acción de mapa
    marginHorizontal: 20,
    padding: 18,
    borderRadius: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#DC2626',
    shadowOpacity: 0.4,
    shadowOffset: {width: 0, height: 4}
  },
  mapButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});