import PDFDocument from 'pdfkit';
import { getLocalizedFallback } from './translation';

interface AIRecommendation {
  id: string;
  title: string;
  description: string;
  severity: 'critical' | 'warning' | 'info';
  confidence: number;
  impact: string;
  recommendation: string;
  category: string;
}

interface RouteData {
  origin: string;
  destination: string;
  distance: string;
  transportMode: string;
  segments?: any[];
  elevationData?: any;
  weatherData?: any;
  trafficData?: any;
}

interface AIRecommendationPDFData {
  routeData: RouteData;
  recommendations: AIRecommendation[];
  generatedAt: Date;
  language: string;
  user?: {
    name?: string;
    company?: string;
    email?: string;
  };
}

export function generateAIRecommendationPDF(data: AIRecommendationPDFData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margins: {
          top: 80,
          bottom: 80,
          left: 60,
          right: 60
        },
        bufferPages: true
      });

      const chunks: Buffer[] = [];
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));

      // Helper function for translations
      const t = (key: string, fallback: string) => getLocalizedFallback(key, data.language, fallback);

      // Colors
      const colors = {
        primary: '#2563eb',
        secondary: '#64748b',
        critical: '#dc2626',
        warning: '#f59e0b',
        info: '#059669',
        light: '#f8fafc',
        dark: '#1e293b'
      };

      let currentY = 80;

      // Header with FreightMind branding
      function addHeader() {
        doc.fontSize(24)
           .fillColor(colors.primary)
           .text('FreightMind', 60, currentY, { align: 'left' });
        
        doc.fontSize(14)
           .fillColor(colors.secondary)
           .text(t('ai_insights_report', 'AI Insights & Recommendations Report'), 60, currentY + 30);

        // Add line separator
        doc.strokeColor(colors.primary)
           .lineWidth(2)
           .moveTo(60, currentY + 55)
           .lineTo(535, currentY + 55)
           .stroke();

        currentY += 80;
      }

      // Document information section
      function addDocumentInfo() {
        const startY = currentY;
        
        doc.fontSize(16)
           .fillColor(colors.dark)
           .text(t('route_information', 'Route Information'), 60, currentY);
        
        currentY += 25;

        // Route details in a structured format
        const routeInfo = [
          [t('origin', 'Origin'), data.routeData.origin],
          [t('destination', 'Destination'), data.routeData.destination],
          [t('distance', 'Distance'), data.routeData.distance],
          [t('transport_mode', 'Transport Mode'), data.routeData.transportMode],
          [t('generated_at', 'Generated At'), data.generatedAt.toLocaleString()],
          [t('report_language', 'Report Language'), data.language.toUpperCase()]
        ];

        routeInfo.forEach(([label, value]) => {
          doc.fontSize(11)
             .fillColor(colors.secondary)
             .text(`${label}:`, 60, currentY, { width: 120, align: 'left' });
          
          doc.fontSize(11)
             .fillColor(colors.dark)
             .text(value, 180, currentY, { width: 355 });
          
          currentY += 18;
        });

        // Add user information if available
        if (data.user?.name || data.user?.company) {
          currentY += 10;
          doc.fontSize(16)
             .fillColor(colors.dark)
             .text(t('generated_for', 'Generated For'), 60, currentY);
          
          currentY += 25;

          if (data.user.name) {
            doc.fontSize(11)
               .fillColor(colors.secondary)
               .text(`${t('contact_person', 'Contact Person')}:`, 60, currentY, { width: 120 });
            
            doc.fontSize(11)
               .fillColor(colors.dark)
               .text(data.user.name, 180, currentY, { width: 355 });
            
            currentY += 18;
          }

          if (data.user.company) {
            doc.fontSize(11)
               .fillColor(colors.secondary)
               .text(`${t('company', 'Company')}:`, 60, currentY, { width: 120 });
            
            doc.fontSize(11)
               .fillColor(colors.dark)
               .text(data.user.company, 180, currentY, { width: 355 });
            
            currentY += 18;
          }

          if (data.user.email) {
            doc.fontSize(11)
               .fillColor(colors.secondary)
               .text(`${t('email', 'Email')}:`, 60, currentY, { width: 120 });
            
            doc.fontSize(11)
               .fillColor(colors.dark)
               .text(data.user.email, 180, currentY, { width: 355 });
            
            currentY += 18;
          }
        }

        currentY += 20;
      }

      // Executive summary section
      function addExecutiveSummary() {
        doc.fontSize(16)
           .fillColor(colors.dark)
           .text(t('executive_summary', 'Executive Summary'), 60, currentY);
        
        currentY += 25;

        const criticalCount = data.recommendations.filter(r => r.severity === 'critical').length;
        const warningCount = data.recommendations.filter(r => r.severity === 'warning').length;
        const infoCount = data.recommendations.filter(r => r.severity === 'info').length;

        const summaryText = t('executive_summary_text', 
          `This AI-powered logistics analysis has identified ${data.recommendations.length} recommendations for optimizing your route from ${data.routeData.origin} to ${data.routeData.destination}. The analysis includes ${criticalCount} critical alerts, ${warningCount} warnings, and ${infoCount} optimization suggestions.`
        );

        doc.fontSize(11)
           .fillColor(colors.dark)
           .text(summaryText, 60, currentY, { width: 475, align: 'justify' });

        currentY += doc.heightOfString(summaryText, { width: 475 }) + 20;
      }

      // Recommendations section
      function addRecommendations() {
        doc.fontSize(16)
           .fillColor(colors.dark)
           .text(t('ai_recommendations', 'AI Recommendations'), 60, currentY);
        
        currentY += 25;

        // Group recommendations by severity
        const groupedRecommendations = {
          critical: data.recommendations.filter(r => r.severity === 'critical'),
          warning: data.recommendations.filter(r => r.severity === 'warning'),
          info: data.recommendations.filter(r => r.severity === 'info')
        };

        // Process each severity group
        ['critical', 'warning', 'info'].forEach(severity => {
          const recs = groupedRecommendations[severity as keyof typeof groupedRecommendations];
          if (recs.length === 0) return;

          // Check if we need a new page
          if (currentY > 650) {
            doc.addPage();
            currentY = 80;
          }

          const severityTitle = t(`severity_${severity}`, severity.charAt(0).toUpperCase() + severity.slice(1));
          const severityColor = colors[severity as keyof typeof colors];

          doc.fontSize(14)
             .fillColor(severityColor)
             .text(`${severityTitle} (${recs.length})`, 60, currentY);
          
          currentY += 25;

          recs.forEach((rec, index) => {
            // Check if we need a new page for this recommendation
            if (currentY > 600) {
              doc.addPage();
              currentY = 80;
            }

            // Recommendation card background
            doc.rect(60, currentY - 5, 475, 120)
               .fillAndStroke(colors.light, '#e2e8f0')
               .lineWidth(1);

            // Recommendation title
            doc.fontSize(12)
               .fillColor(colors.dark)
               .text(`${index + 1}. ${rec.title}`, 70, currentY + 5, { width: 455 });

            // Category and confidence
            doc.fontSize(10)
               .fillColor(colors.secondary)
               .text(`${t('category', 'Category')}: ${rec.category} | ${t('confidence', 'Confidence')}: ${rec.confidence}%`, 70, currentY + 25);

            // Description
            doc.fontSize(10)
               .fillColor(colors.dark)
               .text(`${t('description', 'Description')}: ${rec.description}`, 70, currentY + 40, { width: 455 });

            // Impact
            doc.fontSize(10)
               .fillColor(colors.dark)
               .text(`${t('impact', 'Impact')}: ${rec.impact}`, 70, currentY + 60, { width: 455 });

            // Recommendation
            doc.fontSize(10)
               .fillColor(severityColor)
               .text(`${t('recommendation', 'Recommendation')}: ${rec.recommendation}`, 70, currentY + 80, { width: 455 });

            currentY += 130;
          });

          currentY += 10;
        });
      }

      // Footer function
      function addFooter() {
        const pageCount = doc.bufferedPageRange().count;
        for (let i = 0; i < pageCount; i++) {
          doc.switchToPage(i);
          
          // Footer line
          doc.strokeColor(colors.secondary)
             .lineWidth(1)
             .moveTo(60, 750)
             .lineTo(535, 750)
             .stroke();

          // Footer text
          doc.fontSize(8)
             .fillColor(colors.secondary)
             .text(
               `${t('generated_by', 'Generated by')} FreightMind AI | ${t('page', 'Page')} ${i + 1} ${t('of', 'of')} ${pageCount}`,
               60,
               760,
               { width: 475, align: 'center' }
             );

          // Timestamp
          doc.fontSize(8)
             .fillColor(colors.secondary)
             .text(
               data.generatedAt.toLocaleString(),
               60,
               775,
               { width: 475, align: 'center' }
             );
        }
      }

      // Generate the document
      addHeader();
      addDocumentInfo();
      addExecutiveSummary();
      addRecommendations();
      addFooter();

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}