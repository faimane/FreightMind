import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  Modal,
  ScrollView,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { apiService } from '../services/api';

const DOCUMENT_TEMPLATES = [
  {
    id: 'bill_of_lading',
    name: 'Bill of Lading',
    icon: 'document-text',
    description: 'Transport document and receipt',
    fields: [
      { name: 'shipperName', label: 'Shipper Name', type: 'text', required: true },
      { name: 'shipperAddress', label: 'Shipper Address', type: 'textarea', required: true },
      { name: 'consigneeName', label: 'Consignee Name', type: 'text', required: true },
      { name: 'consigneeAddress', label: 'Consignee Address', type: 'textarea', required: true },
      { name: 'cargoDescription', label: 'Cargo Description', type: 'textarea', required: true },
      { name: 'cargoWeight', label: 'Weight (kg)', type: 'number', required: true },
    ]
  },
  {
    id: 'commercial_invoice',
    name: 'Commercial Invoice',
    icon: 'receipt',
    description: 'Commercial transaction record',
    fields: [
      { name: 'invoiceNumber', label: 'Invoice Number', type: 'text', required: true },
      { name: 'sellerName', label: 'Seller Name', type: 'text', required: true },
      { name: 'buyerName', label: 'Buyer Name', type: 'text', required: true },
      { name: 'totalAmount', label: 'Total Amount', type: 'number', required: true },
      { name: 'currency', label: 'Currency', type: 'text', required: true },
    ]
  },
  {
    id: 'packing_list',
    name: 'Packing List',
    icon: 'list',
    description: 'Detailed cargo inventory',
    fields: [
      { name: 'packageCount', label: 'Number of Packages', type: 'number', required: true },
      { name: 'totalWeight', label: 'Total Weight (kg)', type: 'number', required: true },
      { name: 'packageDetails', label: 'Package Details', type: 'textarea', required: true },
    ]
  },
];

export default function DocumentsScreen() {
  const [shipments, setShipments] = useState([]);
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [formData, setFormData] = useState({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadShipments();
  }, []);

  useEffect(() => {
    if (selectedShipment) {
      loadDocuments(selectedShipment.id);
    }
  }, [selectedShipment]);

  const loadShipments = async () => {
    try {
      setIsLoading(true);
      const data = await apiService.getShipments();
      setShipments(data);
      if (data.length > 0 && !selectedShipment) {
        setSelectedShipment(data[0]);
      }
    } catch (error) {
      console.error('Failed to load shipments:', error);
      Alert.alert('Error', 'Failed to load shipments.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadDocuments = async (shipmentId) => {
    try {
      const data = await apiService.getDocuments(shipmentId);
      setDocuments(data || []);
    } catch (error) {
      console.error('Failed to load documents:', error);
    }
  };

  const handleGenerateDocument = () => {
    if (!selectedShipment) {
      Alert.alert('No Shipment Selected', 'Please select a shipment first.');
      return;
    }
    setShowGenerateModal(true);
  };

  const handleTemplateSelect = (template) => {
    setSelectedTemplate(template);
    
    // Initialize form data with default values
    const initialData = {};
    template.fields.forEach(field => {
      initialData[field.name] = '';
    });
    
    // Pre-fill with shipment data where possible
    if (selectedShipment) {
      initialData.shipperName = selectedShipment.origin || '';
      initialData.consigneeName = selectedShipment.destination || '';
      initialData.cargoDescription = selectedShipment.cargo?.description || '';
    }
    
    setFormData(initialData);
  };

  const handleFormSubmit = async () => {
    if (!selectedTemplate || !selectedShipment) return;

    // Validate required fields
    const missingFields = selectedTemplate.fields
      .filter(field => field.required && !formData[field.name]?.trim())
      .map(field => field.label);

    if (missingFields.length > 0) {
      Alert.alert(
        'Missing Required Fields',
        `Please fill in: ${missingFields.join(', ')}`
      );
      return;
    }

    try {
      setIsGenerating(true);
      
      const documentData = {
        shipmentId: selectedShipment.id,
        ...formData,
        generatedAt: new Date().toISOString(),
      };

      await apiService.generateDocument(selectedTemplate.id, documentData);
      
      Alert.alert(
        'Success',
        'Document generated successfully!',
        [
          {
            text: 'OK',
            onPress: () => {
              setShowGenerateModal(false);
              setSelectedTemplate(null);
              setFormData({});
              loadDocuments(selectedShipment.id);
            }
          }
        ]
      );
    } catch (error) {
      console.error('Failed to generate document:', error);
      Alert.alert('Error', 'Failed to generate document. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadDocument = async (document) => {
    try {
      const response = await apiService.downloadDocument(document.id);
      
      if (response.url) {
        // For generated documents with download URLs
        await Sharing.shareAsync(response.url);
      } else {
        // For direct file downloads
        const fileUri = `${FileSystem.documentDirectory}${document.fileName}`;
        const downloadResult = await FileSystem.downloadAsync(response.url, fileUri);
        
        if (downloadResult.status === 200) {
          await Sharing.shareAsync(downloadResult.uri);
        }
      }
    } catch (error) {
      console.error('Failed to download document:', error);
      Alert.alert('Error', 'Failed to download document.');
    }
  };

  const renderShipmentSelector = () => (
    <View style={styles.shipmentSelector}>
      <Text style={styles.selectorTitle}>Select Shipment:</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {shipments.map((shipment) => (
          <TouchableOpacity
            key={shipment.id}
            style={[
              styles.shipmentButton,
              selectedShipment?.id === shipment.id && styles.shipmentButtonSelected
            ]}
            onPress={() => setSelectedShipment(shipment)}
          >
            <Text style={[
              styles.shipmentButtonText,
              selectedShipment?.id === shipment.id && styles.shipmentButtonTextSelected
            ]}>
              {shipment.shipmentId}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderDocumentItem = ({ item: document }) => (
    <TouchableOpacity
      style={styles.documentItem}
      onPress={() => handleDownloadDocument(document)}
    >
      <View style={styles.documentInfo}>
        <View style={styles.documentHeader}>
          <Ionicons name="document-text" size={24} color="#1E40AF" />
          <View style={styles.documentDetails}>
            <Text style={styles.documentName}>{document.type}</Text>
            <Text style={styles.documentDate}>
              Generated: {new Date(document.createdAt).toLocaleDateString()}
            </Text>
          </View>
        </View>
        <Ionicons name="download-outline" size={20} color="#6B7280" />
      </View>
    </TouchableOpacity>
  );

  const renderFormField = (field) => {
    const value = formData[field.name] || '';
    
    return (
      <View key={field.name} style={styles.formField}>
        <Text style={styles.fieldLabel}>
          {field.label}
          {field.required && <Text style={styles.required}> *</Text>}
        </Text>
        
        {field.type === 'textarea' ? (
          <TextInput
            style={[styles.textInput, styles.textArea]}
            value={value}
            onChangeText={(text) => setFormData({ ...formData, [field.name]: text })}
            placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        ) : (
          <TextInput
            style={styles.textInput}
            value={value}
            onChangeText={(text) => setFormData({ ...formData, [field.name]: text })}
            placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
            keyboardType={field.type === 'number' ? 'numeric' : 'default'}
          />
        )}
      </View>
    );
  };

  const renderGenerateModal = () => (
    <Modal
      visible={showGenerateModal}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity
            onPress={() => {
              setShowGenerateModal(false);
              setSelectedTemplate(null);
              setFormData({});
            }}
          >
            <Ionicons name="close" size={24} color="#6B7280" />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Generate Document</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView style={styles.modalContent}>
          {!selectedTemplate ? (
            <View>
              <Text style={styles.templateSectionTitle}>Select Document Type:</Text>
              {DOCUMENT_TEMPLATES.map((template) => (
                <TouchableOpacity
                  key={template.id}
                  style={styles.templateCard}
                  onPress={() => handleTemplateSelect(template)}
                >
                  <Ionicons name={template.icon} size={32} color="#1E40AF" />
                  <View style={styles.templateInfo}>
                    <Text style={styles.templateName}>{template.name}</Text>
                    <Text style={styles.templateDescription}>{template.description}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#6B7280" />
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View>
              <View style={styles.selectedTemplate}>
                <TouchableOpacity
                  style={styles.backButton}
                  onPress={() => setSelectedTemplate(null)}
                >
                  <Ionicons name="arrow-back" size={20} color="#1E40AF" />
                  <Text style={styles.backButtonText}>Back</Text>
                </TouchableOpacity>
                <Text style={styles.selectedTemplateName}>{selectedTemplate.name}</Text>
              </View>

              {selectedTemplate.fields.map(renderFormField)}

              <TouchableOpacity
                style={[
                  styles.generateButton,
                  isGenerating && styles.generateButtonDisabled
                ]}
                onPress={handleFormSubmit}
                disabled={isGenerating}
              >
                <Text style={styles.generateButtonText}>
                  {isGenerating ? 'Generating...' : 'Generate Document'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      {renderShipmentSelector()}

      <View style={styles.header}>
        <Text style={styles.title}>Documents</Text>
        <TouchableOpacity
          style={styles.generateDocumentButton}
          onPress={handleGenerateDocument}
        >
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.generateButtonText}>Generate</Text>
        </TouchableOpacity>
      </View>

      {selectedShipment && (
        <View style={styles.shipmentInfo}>
          <Text style={styles.shipmentTitle}>{selectedShipment.shipmentId}</Text>
          <Text style={styles.shipmentRoute}>
            {selectedShipment.origin} → {selectedShipment.destination}
          </Text>
        </View>
      )}

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading documents...</Text>
        </View>
      ) : documents.length > 0 ? (
        <FlatList
          data={documents}
          renderItem={renderDocumentItem}
          keyExtractor={(item) => item.id.toString()}
          style={styles.documentsList}
          contentContainerStyle={styles.documentsContent}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Ionicons name="document-outline" size={64} color="#9CA3AF" />
          <Text style={styles.emptyTitle}>No Documents</Text>
          <Text style={styles.emptyText}>
            No documents have been generated for this shipment yet.
          </Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={handleGenerateDocument}
          >
            <Text style={styles.emptyButtonText}>Generate First Document</Text>
          </TouchableOpacity>
        </View>
      )}

      {renderGenerateModal()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  shipmentSelector: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  selectorTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  shipmentButton: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  shipmentButtonSelected: {
    backgroundColor: '#1E40AF',
    borderColor: '#1E40AF',
  },
  shipmentButtonText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  shipmentButtonTextSelected: {
    color: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  generateDocumentButton: {
    backgroundColor: '#1E40AF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  generateButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  shipmentInfo: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  shipmentTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  shipmentRoute: {
    fontSize: 14,
    color: '#6B7280',
  },
  documentsList: {
    flex: 1,
  },
  documentsContent: {
    padding: 20,
  },
  documentItem: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  documentInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  documentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  documentDetails: {
    marginLeft: 12,
    flex: 1,
  },
  documentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  documentDate: {
    fontSize: 12,
    color: '#6B7280',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#9CA3AF',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  emptyButton: {
    backgroundColor: '#1E40AF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  templateSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  templateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  templateInfo: {
    flex: 1,
    marginLeft: 12,
  },
  templateName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  templateDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
  selectedTemplate: {
    marginBottom: 24,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 4,
  },
  backButtonText: {
    fontSize: 16,
    color: '#1E40AF',
    fontWeight: '500',
  },
  selectedTemplateName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  formField: {
    marginBottom: 20,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  required: {
    color: '#EF4444',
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
    textAlignVertical: 'top',
  },
  generateButton: {
    backgroundColor: '#10B981',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  generateButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
});