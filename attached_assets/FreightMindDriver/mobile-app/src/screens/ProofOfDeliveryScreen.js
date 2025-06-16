import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  TextInput,
  Image,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Camera } from 'expo-camera';
import { useLocation } from '../context/LocationContext';
import { apiService } from '../services/api';

const { width } = Dimensions.get('window');

export default function ProofOfDeliveryScreen({ navigation, route }) {
  const [shipments, setShipments] = useState([]);
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [recipientName, setRecipientName] = useState('');
  const [recipientTitle, setRecipientTitle] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [capturedImage, setCapturedImage] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState(null);
  const { location, getCurrentLocation } = useLocation();

  useEffect(() => {
    loadShipments();
    requestCameraPermission();
    if (route.params?.shipmentId) {
      const shipmentId = route.params.shipmentId;
      setSelectedShipment(shipments.find(s => s.id === shipmentId));
    }
  }, [route.params]);

  const requestCameraPermission = async () => {
    const { status } = await Camera.requestCameraPermissionsAsync();
    setHasCameraPermission(status === 'granted');
  };

  const loadShipments = async () => {
    try {
      const data = await apiService.getShipments();
      const deliverableShipments = data.filter(s => 
        s.status === 'in_transit' || s.status === 'assigned'
      );
      setShipments(deliverableShipments);
      
      if (deliverableShipments.length > 0 && !selectedShipment) {
        setSelectedShipment(deliverableShipments[0]);
      }
    } catch (error) {
      console.error('Failed to load shipments:', error);
      Alert.alert('Error', 'Failed to load shipments.');
    }
  };

  const handleTakePhoto = async () => {
    if (!hasCameraPermission) {
      Alert.alert(
        'Camera Permission Required',
        'This app needs camera access to capture proof of delivery photos.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Grant Permission', onPress: requestCameraPermission }
        ]
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setCapturedImage(result.assets[0]);
    }
  };

  const handleChooseFromLibrary = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setCapturedImage(result.assets[0]);
    }
  };

  const handleSubmit = async () => {
    if (!selectedShipment) {
      Alert.alert('No Shipment Selected', 'Please select a shipment for proof of delivery.');
      return;
    }

    if (!recipientName.trim()) {
      Alert.alert('Recipient Name Required', 'Please enter the recipient name.');
      return;
    }

    if (!capturedImage) {
      Alert.alert('Photo Required', 'Please capture a proof of delivery photo.');
      return;
    }

    try {
      setIsUploading(true);

      // Get current location for delivery confirmation
      const currentLocation = await getCurrentLocation();

      // Prepare form data
      const formData = new FormData();
      formData.append('shipmentId', selectedShipment.id.toString());
      formData.append('recipientName', recipientName);
      formData.append('recipientTitle', recipientTitle);
      formData.append('deliveryNotes', deliveryNotes);
      formData.append('deliveredAt', new Date().toISOString());
      
      if (currentLocation) {
        formData.append('deliveryLatitude', currentLocation.coords.latitude.toString());
        formData.append('deliveryLongitude', currentLocation.coords.longitude.toString());
      }

      // Add image
      formData.append('image', {
        uri: capturedImage.uri,
        type: 'image/jpeg',
        name: `pod_${selectedShipment.id}_${Date.now()}.jpg`,
      });

      await apiService.uploadProofOfDelivery(formData);

      // Update shipment status to delivered
      await apiService.updateShipmentStatus(selectedShipment.id, 'delivered');

      Alert.alert(
        'Success',
        'Proof of delivery uploaded successfully!',
        [
          {
            text: 'OK',
            onPress: () => {
              // Reset form
              setRecipientName('');
              setRecipientTitle('');
              setDeliveryNotes('');
              setCapturedImage(null);
              setSelectedShipment(null);
              
              // Navigate back to dashboard
              navigation.navigate('Dashboard');
            }
          }
        ]
      );
    } catch (error) {
      console.error('Failed to upload proof of delivery:', error);
      Alert.alert('Upload Failed', 'Failed to upload proof of delivery. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const renderShipmentSelector = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Select Shipment</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.shipmentScroll}>
        {shipments.map((shipment) => (
          <TouchableOpacity
            key={shipment.id}
            style={[
              styles.shipmentCard,
              selectedShipment?.id === shipment.id && styles.shipmentCardSelected
            ]}
            onPress={() => setSelectedShipment(shipment)}
          >
            <Text style={[
              styles.shipmentId,
              selectedShipment?.id === shipment.id && styles.shipmentIdSelected
            ]}>
              {shipment.shipmentId}
            </Text>
            <Text style={[
              styles.shipmentDestination,
              selectedShipment?.id === shipment.id && styles.shipmentDestinationSelected
            ]}>
              {shipment.destination}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderPhotoSection = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Delivery Photo</Text>
      
      {capturedImage ? (
        <View style={styles.imageContainer}>
          <Image source={{ uri: capturedImage.uri }} style={styles.capturedImage} />
          <TouchableOpacity
            style={styles.removeImageButton}
            onPress={() => setCapturedImage(null)}
          >
            <Ionicons name="close-circle" size={24} color="#EF4444" />
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.photoPlaceholder}>
          <Ionicons name="camera-outline" size={48} color="#9CA3AF" />
          <Text style={styles.photoPlaceholderText}>No photo captured</Text>
        </View>
      )}

      <View style={styles.photoButtons}>
        <TouchableOpacity style={styles.photoButton} onPress={handleTakePhoto}>
          <Ionicons name="camera" size={20} color="#FFFFFF" />
          <Text style={styles.photoButtonText}>Take Photo</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.photoButtonSecondary} onPress={handleChooseFromLibrary}>
          <Ionicons name="images" size={20} color="#1E40AF" />
          <Text style={styles.photoButtonSecondaryText}>Choose from Library</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.title}>Proof of Delivery</Text>
          <Text style={styles.subtitle}>
            Capture delivery confirmation and recipient information
          </Text>
        </View>

        {renderShipmentSelector()}

        {selectedShipment && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Shipment Details</Text>
            <View style={styles.shipmentDetails}>
              <Text style={styles.detailLabel}>Shipment ID:</Text>
              <Text style={styles.detailValue}>{selectedShipment.shipmentId}</Text>
            </View>
            <View style={styles.shipmentDetails}>
              <Text style={styles.detailLabel}>Destination:</Text>
              <Text style={styles.detailValue}>{selectedShipment.destination}</Text>
            </View>
            {selectedShipment.deliveryAddress && (
              <View style={styles.shipmentDetails}>
                <Text style={styles.detailLabel}>Delivery Address:</Text>
                <Text style={styles.detailValue}>{selectedShipment.deliveryAddress}</Text>
              </View>
            )}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recipient Information</Text>
          
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Recipient Name *</Text>
            <TextInput
              style={styles.textInput}
              value={recipientName}
              onChangeText={setRecipientName}
              placeholder="Enter recipient's full name"
              autoCapitalize="words"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Recipient Title/Position</Text>
            <TextInput
              style={styles.textInput}
              value={recipientTitle}
              onChangeText={setRecipientTitle}
              placeholder="e.g., Manager, Supervisor (optional)"
              autoCapitalize="words"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Delivery Notes</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              value={deliveryNotes}
              onChangeText={setDeliveryNotes}
              placeholder="Additional notes about the delivery (optional)"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>
        </View>

        {renderPhotoSection()}

        <View style={styles.submitSection}>
          <TouchableOpacity
            style={[
              styles.submitButton,
              (!selectedShipment || !recipientName.trim() || !capturedImage || isUploading) && styles.submitButtonDisabled
            ]}
            onPress={handleSubmit}
            disabled={!selectedShipment || !recipientName.trim() || !capturedImage || isUploading}
          >
            <Text style={styles.submitButtonText}>
              {isUploading ? 'Uploading...' : 'Submit Proof of Delivery'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginTop: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  shipmentScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  shipmentCard: {
    backgroundColor: '#F3F4F6',
    padding: 16,
    borderRadius: 12,
    marginRight: 12,
    minWidth: 150,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  shipmentCardSelected: {
    backgroundColor: '#EFF6FF',
    borderColor: '#1E40AF',
  },
  shipmentId: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  shipmentIdSelected: {
    color: '#1E40AF',
  },
  shipmentDestination: {
    fontSize: 12,
    color: '#6B7280',
  },
  shipmentDestinationSelected: {
    color: '#1E40AF',
  },
  shipmentDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#6B7280',
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
    flex: 2,
    textAlign: 'right',
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#111827',
    backgroundColor: '#FFFFFF',
  },
  textArea: {
    height: 80,
    paddingTop: 12,
  },
  imageContainer: {
    position: 'relative',
    alignSelf: 'center',
    marginBottom: 16,
  },
  capturedImage: {
    width: width - 80,
    height: (width - 80) * 0.75,
    borderRadius: 12,
  },
  removeImageButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },
  photoPlaceholder: {
    height: 200,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
  },
  photoPlaceholderText: {
    fontSize: 16,
    color: '#9CA3AF',
    marginTop: 8,
  },
  photoButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  photoButton: {
    flex: 1,
    backgroundColor: '#1E40AF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  photoButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  photoButtonSecondary: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#1E40AF',
  },
  photoButtonSecondaryText: {
    color: '#1E40AF',
    fontSize: 16,
    fontWeight: '600',
  },
  submitSection: {
    padding: 20,
  },
  submitButton: {
    backgroundColor: '#10B981',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});