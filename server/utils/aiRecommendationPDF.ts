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
        // Route Information Section
        doc.fontSize(16)
           .fillColor(colors.dark)
           .text(t('route_information', 'Route Information'), 60, currentY);
        
        currentY += 25;

        // Create two columns for better layout
        const leftColumnX = 60;
        const rightColumnX = 300;
        const startY = currentY;

        // Left column - Basic Route Info
        const basicRouteInfo = [
          [t('origin', 'Origin'), data.routeData.origin || 'Not specified'],
          [t('destination', 'Destination'), data.routeData.destination || 'Not specified'],
          [t('distance', 'Distance'), data.routeData.distance || 'Not calculated'],
          [t('transport_mode', 'Transport Mode'), data.routeData.transportMode || 'ground']
        ];

        basicRouteInfo.forEach(([label, value], index) => {
          const yPos = startY + (index * 18);
          doc.fontSize(10)
             .fillColor(colors.secondary)
             .text(`${label}:`, leftColumnX, yPos, { width: 100 });
          
          doc.fontSize(10)
             .fillColor(colors.dark)
             .text(String(value), leftColumnX + 100, yPos, { width: 135 });
        });

        // Right column - Additional Data
        const rightY = startY;
        const additionalInfo = [
          [t('generated_at', 'Generated At'), data.generatedAt.toLocaleString()],
          [t('report_language', 'Report Language'), data.language.toUpperCase()]
        ];

        // Add elevation data if available
        if (data.routeData.elevationData) {
          const elevation = data.routeData.elevationData;
          additionalInfo.push(
            ['Max Elevation', `${elevation.maxElevation || 0}m`],
            ['Elevation Gain', `${elevation.totalGain || 0}m`]
          );
        }

        additionalInfo.forEach(([label, value], index) => {
          const yPos = rightY + (index * 18);
          doc.fontSize(10)
             .fillColor(colors.secondary)
             .text(`${label}:`, rightColumnX, yPos, { width: 80 });
          
          doc.fontSize(10)
             .fillColor(colors.dark)
             .text(String(value), rightColumnX + 80, yPos, { width: 155 });
        });

        // Update currentY to the bottom of both columns
        const leftColumnHeight = basicRouteInfo.length * 18;
        const rightColumnHeight = additionalInfo.length * 18;
        currentY = startY + Math.max(leftColumnHeight, rightColumnHeight) + 15;

        // Weather and Traffic data if available
        if (data.routeData.weatherData || data.routeData.trafficData) {
          doc.fontSize(14)
             .fillColor(colors.dark)
             .text(t('route_conditions', 'Route Conditions'), 60, currentY);
          
          currentY += 20;

          if (data.routeData.weatherData) {
            const weather = data.routeData.weatherData;
            doc.fontSize(10)
               .fillColor(colors.secondary)
               .text('Weather:', 60, currentY);
            
            doc.fontSize(10)
               .fillColor(colors.dark)
               .text(`${weather.conditions || weather.description || 'Clear'} - ${weather.temperature || 'N/A'}`, 120, currentY);
            
            currentY += 16;
          }

          if (data.routeData.trafficData) {
            const traffic = data.routeData.trafficData;
            doc.fontSize(10)
               .fillColor(colors.secondary)
               .text('Traffic:', 60, currentY);
            
            doc.fontSize(10)
               .fillColor(colors.dark)
               .text(`${traffic.congestion || 'Normal'} - ${traffic.delays || 'No delays'}`, 120, currentY);
            
            currentY += 16;
          }
          
          currentY += 10;
        }

        // User information if available (only show if data exists)
        if (data.user && (data.user.name || data.user.company || data.user.email)) {
          doc.fontSize(14)
             .fillColor(colors.dark)
             .text(t('user_information', 'User Information'), 60, currentY);
          
          currentY += 20;

          const userInfo = [];
          if (data.user.name) userInfo.push(['Name', data.user.name]);
          if (data.user.company) userInfo.push(['Company', data.user.company]);
          if (data.user.email) userInfo.push(['Email', data.user.email]);

          userInfo.forEach(([label, value]) => {
            doc.fontSize(10)
               .fillColor(colors.secondary)
               .text(`${label}:`, 60, currentY, { width: 80 });
            
            doc.fontSize(10)
               .fillColor(colors.dark)
               .text(value, 140, currentY, { width: 395 });
            
            currentY += 16;
          });
          
          currentY += 10;
        }

        // Route segments if available
        if (data.routeData.segments && data.routeData.segments.length > 0) {
          doc.fontSize(14)
             .fillColor(colors.dark)
             .text(t('route_segments', 'Route Segments'), 60, currentY);
          
          currentY += 20;

          const segments = data.routeData.segments.slice(0, 8); // Limit to first 8 segments to save space
          segments.forEach((segment, index) => {
            if (currentY > 700) {
              doc.addPage();
              currentY = 80;
            }

            const kmMarker = segment.kmMarker || (index * 50);
            const location = segment.nearestLocation || segment.location || `Segment ${index + 1}`;
            
            doc.fontSize(9)
               .fillColor(colors.secondary)
               .text(`${kmMarker}km:`, 60, currentY, { width: 50 });
            
            doc.fontSize(9)
               .fillColor(colors.dark)
               .text(location, 110, currentY, { width: 425 });
            
            currentY += 14;
          });

          if (data.routeData.segments.length > 8) {
            doc.fontSize(9)
               .fillColor(colors.secondary)
               .text(`... and ${data.routeData.segments.length - 8} more segments`, 60, currentY);
            currentY += 14;
          }
          
          currentY += 15;
        }
      }

      // Executive summary section (only if recommendations exist)
      function addExecutiveSummary() {
        if (!data.recommendations || data.recommendations.length === 0) {
          return; // Skip if no recommendations
        }

        doc.fontSize(16)
           .fillColor(colors.dark)
           .text(t('executive_summary', 'Executive Summary'), 60, currentY);
        
        currentY += 20;

        const criticalCount = data.recommendations.filter(r => r.severity === 'critical').length;
        const warningCount = data.recommendations.filter(r => r.severity === 'warning').length;
        const infoCount = data.recommendations.filter(r => r.severity === 'info').length;

        const summaryText = `This AI-powered logistics analysis identified ${data.recommendations.length} recommendations for optimizing your route. Analysis breakdown: ${criticalCount} critical alerts, ${warningCount} warnings, and ${infoCount} optimization suggestions.`;

        doc.fontSize(11)
           .fillColor(colors.dark)
           .text(summaryText, 60, currentY, { width: 475, align: 'justify' });

        currentY += doc.heightOfString(summaryText, { width: 475 }) + 20;
      }

      // Recommendations section
      function addRecommendations() {
        if (!data.recommendations || data.recommendations.length === 0) {
          doc.fontSize(16)
             .fillColor(colors.dark)
             .text('No AI Recommendations Available', 60, currentY);
          
          doc.fontSize(11)
             .fillColor(colors.secondary)
             .text('No specific recommendations were generated for this route analysis.', 60, currentY + 25);
          
          return;
        }

        doc.fontSize(16)
           .fillColor(colors.dark)
           .text(t('recommendations', 'AI Recommendations'), 60, currentY);
        
        currentY += 20;

        // Show all recommendations in order
        data.recommendations.forEach((rec, index) => {
          // Check if we need a new page for this recommendation
          if (currentY > 650) {
            doc.addPage();
            currentY = 80;
          }

          const severityColor = rec.severity === 'critical' ? colors.critical : 
                               rec.severity === 'warning' ? colors.warning : colors.info;

          // Recommendation card with severity-based border
          const cardHeight = 85;
          doc.rect(60, currentY - 2, 475, cardHeight)
             .fillAndStroke('#fafafa', severityColor)
             .lineWidth(2);

          // Recommendation number and title
          doc.fontSize(12)
             .fillColor(colors.dark)
             .text(`${index + 1}. ${rec.title}`, 70, currentY + 8, { width: 400 });

          // Severity badge
          doc.fontSize(9)
             .fillColor(severityColor)
             .text(`[${rec.severity.toUpperCase()}]`, 470, currentY + 8);

          // Confidence score
          if (rec.confidence) {
            doc.fontSize(9)
               .fillColor(colors.secondary)
               .text(`${rec.confidence}%`, 470, currentY + 20);
          }

          // Description (truncate if too long)
          let description = rec.description || '';
          if (description.length > 180) {
            description = description.substring(0, 180) + '...';
          }
          
          doc.fontSize(10)
             .fillColor(colors.dark)
             .text(description, 70, currentY + 26, { width: 390 });

          // Recommendation text
          let recommendation = rec.recommendation || rec.impact || '';
          if (recommendation.length > 160) {
            recommendation = recommendation.substring(0, 160) + '...';
          }
          
          doc.fontSize(10)
             .fillColor(severityColor)
             .text(`→ ${recommendation}`, 70, currentY + 50, { width: 390 });

          currentY += cardHeight + 8;
        });

        currentY += 10;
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