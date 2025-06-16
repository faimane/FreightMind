import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { billOfLadingTemplate } from '../templates/billOfLading';
import { commercialInvoiceTemplate } from '../templates/commercialInvoice';
import { packingListTemplate } from '../templates/packingList';
import { freightInvoiceTemplate } from '../templates/freightInvoice';
import { deliveryOrderTemplate } from '../templates/deliveryOrder';
import { proofOfDeliveryTemplate } from '../templates/proofOfDelivery';
import { airWaybillTemplate } from '../templates/airWaybill';
import { cmrTransportTemplate } from '../templates/cmrTransport';

class DocumentService {
  private documentsDir: string;
  private logFile: string;

  constructor() {
    this.documentsDir = path.join(process.cwd(), 'generated-documents');
    this.logFile = path.join(process.cwd(), 'logs', 'documents.log');
    
    // Ensure directories exist
    [this.documentsDir, path.dirname(this.logFile)].forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });
  }

  private log(message: string) {
    const timestamp = new Date().toISOString();
    const logEntry = `${timestamp}: ${message}\n`;
    fs.appendFileSync(this.logFile, logEntry);
    console.log(`[DocumentService] ${message}`);
  }

  private generateFileName(documentType: string): string {
    const timestamp = Date.now();
    const random = Math.round(Math.random() * 1000);
    return `${documentType}_${timestamp}_${random}.pdf`;
  }

  async generateBillOfLading(data: any): Promise<string> {
    const fileName = this.generateFileName('bill_of_lading');
    const filePath = path.join(this.documentsDir, fileName);
    
    try {
      await billOfLadingTemplate.generate(data, filePath);
      this.log(`Bill of Lading generated: ${fileName}`);
      return filePath;
    } catch (error) {
      this.log(`Error generating Bill of Lading: ${error}`);
      throw error;
    }
  }

  async generateCommercialInvoice(data: any): Promise<string> {
    const fileName = this.generateFileName('commercial_invoice');
    const filePath = path.join(this.documentsDir, fileName);
    
    try {
      await commercialInvoiceTemplate.generate(data, filePath);
      this.log(`Commercial Invoice generated: ${fileName}`);
      return filePath;
    } catch (error) {
      this.log(`Error generating Commercial Invoice: ${error}`);
      throw error;
    }
  }

  async generatePackingList(data: any): Promise<string> {
    const fileName = this.generateFileName('packing_list');
    const filePath = path.join(this.documentsDir, fileName);
    
    try {
      await packingListTemplate.generate(data, filePath);
      this.log(`Packing List generated: ${fileName}`);
      return filePath;
    } catch (error) {
      this.log(`Error generating Packing List: ${error}`);
      throw error;
    }
  }

  async generateFreightInvoice(data: any): Promise<string> {
    const fileName = this.generateFileName('freight_invoice');
    const filePath = path.join(this.documentsDir, fileName);
    
    try {
      await freightInvoiceTemplate.generate(data, filePath);
      this.log(`Freight Invoice generated: ${fileName}`);
      return filePath;
    } catch (error) {
      this.log(`Error generating Freight Invoice: ${error}`);
      throw error;
    }
  }

  async generateDeliveryOrder(data: any): Promise<string> {
    const fileName = this.generateFileName('delivery_order');
    const filePath = path.join(this.documentsDir, fileName);
    
    try {
      await deliveryOrderTemplate.generate(data, filePath);
      this.log(`Delivery Order generated: ${fileName}`);
      return filePath;
    } catch (error) {
      this.log(`Error generating Delivery Order: ${error}`);
      throw error;
    }
  }

  async generateProofOfDelivery(data: any): Promise<string> {
    const fileName = this.generateFileName('proof_of_delivery');
    const filePath = path.join(this.documentsDir, fileName);
    
    try {
      await proofOfDeliveryTemplate.generate(data, filePath);
      this.log(`Proof of Delivery generated: ${fileName}`);
      return filePath;
    } catch (error) {
      this.log(`Error generating Proof of Delivery: ${error}`);
      throw error;
    }
  }

  async generateAirWaybill(data: any): Promise<string> {
    const fileName = this.generateFileName('air_waybill');
    const filePath = path.join(this.documentsDir, fileName);
    
    try {
      await airWaybillTemplate.generate(data, filePath);
      this.log(`Air Waybill generated: ${fileName}`);
      return filePath;
    } catch (error) {
      this.log(`Error generating Air Waybill: ${error}`);
      throw error;
    }
  }

  async generateCMRTransport(data: any): Promise<string> {
    const fileName = this.generateFileName('cmr_transport');
    const filePath = path.join(this.documentsDir, fileName);
    
    try {
      await cmrTransportTemplate.generate(data, filePath);
      this.log(`CMR Transport document generated: ${fileName}`);
      return filePath;
    } catch (error) {
      this.log(`Error generating CMR Transport document: ${error}`);
      throw error;
    }
  }
}

export const documentService = new DocumentService();
