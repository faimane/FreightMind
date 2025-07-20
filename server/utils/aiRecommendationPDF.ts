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
          top: 60,
          bottom: 60,
          left: 60,
          right: 60
        }
      });

      const chunks: Buffer[] = [];
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));

      let yPosition = 60;
      const pageWidth = 535; // A4 width minus margins
      const lineHeight = 20;

      // Helper to add new page if needed
      const checkPageSpace = (requiredSpace: number) => {
        if (yPosition + requiredSpace > 700) {
          doc.addPage();
          yPosition = 60;
        }
      };

      // HEADER SECTION - Exact HTML match
      doc.fontSize(24).fillColor('#1f2937').text('FreightMind | AI Insights Recommendations Report', 60, yPosition, { align: 'center' });
      yPosition += 35;
      doc.fontSize(16).fillColor('#6b7280').text('Optimizing route efficiency using elevation, weather & traffic analysis', 60, yPosition, { align: 'center' });
      yPosition += 50;

      // ROUTE INFORMATION SECTION - Exact HTML match
      doc.fontSize(18).fillColor('#1f2937').text('🛣️ Route Information', 60, yPosition);
      yPosition += 30;
      
      // Route details in two columns like HTML
      doc.fontSize(12).fillColor('#374151').text('Origin:', 60, yPosition);
      doc.fontSize(14).fillColor('#1f2937').text(data.routeData.origin, 120, yPosition);
      doc.fontSize(12).fillColor('#374151').text('Distance:', 300, yPosition);
      doc.fontSize(14).fillColor('#1f2937').text(data.routeData.distance, 360, yPosition);
      yPosition += 25;
      
      doc.fontSize(12).fillColor('#374151').text('Destination:', 60, yPosition);
      doc.fontSize(14).fillColor('#1f2937').text(data.routeData.destination, 120, yPosition);
      doc.fontSize(12).fillColor('#374151').text('Transport Mode:', 300, yPosition);
      doc.fontSize(14).fillColor('#1f2937').text(data.routeData.transportMode.charAt(0).toUpperCase() + data.routeData.transportMode.slice(1), 400, yPosition);
      yPosition += 40;

      // USER INFORMATION SECTION - Exact HTML match (if user exists)
      if (data.user) {
        checkPageSpace(60);
        doc.fontSize(18).fillColor('#1f2937').text('👤 User Information', 60, yPosition);
        yPosition += 30;
        doc.fontSize(14).fillColor('#374151').text(data.user.name || 'Unknown User', 60, yPosition);
        yPosition += 20;
        if (data.user.email) {
          doc.fontSize(12).fillColor('#6b7280').text(data.user.email, 60, yPosition);
          yPosition += 30;
        }
      }

      // ROUTE SEGMENTS SECTION - Exact HTML match (if segments exist)
      if (data.routeData.segments && data.routeData.segments.length > 0) {
        checkPageSpace(80);
        doc.fontSize(18).fillColor('#1f2937').text('🛣️ Route Segments', 60, yPosition);
        yPosition += 30;
        const primaryRoute = data.routeData.segments.slice(0, 3).map(s => s.nearestLocation).join(' → ');
        doc.fontSize(12).fillColor('#374151').text('Primary Route: ', 60, yPosition);
        doc.fontSize(12).fillColor('#1f2937').text(primaryRoute, 150, yPosition);
        yPosition += 20;
        doc.fontSize(10).fillColor('#6b7280').text(`(${data.routeData.segments.length} segments)`, 60, yPosition);
        yPosition += 40;
      }

      // EXECUTIVE SUMMARY SECTION - Exact HTML match
      checkPageSpace(100);
      doc.fontSize(18).fillColor('#1f2937').text('📊 Executive Summary', 60, yPosition);
      yPosition += 30;
      
      const criticalCount = data.recommendations.filter(r => r.severity === 'critical').length;
      const warningCount = data.recommendations.filter(r => r.severity === 'warning').length;
      const optimizationCount = data.recommendations.filter(r => r.severity === 'info' || r.severity === 'optimization').length;
      
      // Summary stats in grid like HTML
      doc.fontSize(20).fillColor('#2563eb').text(data.recommendations.length.toString(), 60, yPosition);
      doc.fontSize(10).fillColor('#6b7280').text('Total Recommendations', 60, yPosition + 25);
      
      doc.fontSize(20).fillColor('#dc2626').text(criticalCount.toString(), 160, yPosition);
      doc.fontSize(10).fillColor('#6b7280').text('🔴 Critical Alerts', 160, yPosition + 25);
      
      doc.fontSize(20).fillColor('#d97706').text(warningCount.toString(), 280, yPosition);
      doc.fontSize(10).fillColor('#6b7280').text('🟠 Warnings', 280, yPosition + 25);
      
      doc.fontSize(20).fillColor('#059669').text(optimizationCount.toString(), 400, yPosition);
      doc.fontSize(10).fillColor('#6b7280').text('✅ Optimizations', 400, yPosition + 25);
      yPosition += 60;

      // AI RECOMMENDATIONS SECTION - Exact HTML match
      checkPageSpace(80);
      doc.fontSize(18).fillColor('#1f2937').text('💡 AI Recommendations', 60, yPosition);
      yPosition += 40;

      // Process each recommendation exactly like HTML
      data.recommendations.forEach((rec, index) => {
        checkPageSpace(120);
        
        // Severity color and icon like HTML
        let severityColor = '#059669'; // green for default
        let severityIcon = '📦';
        if (rec.severity === 'critical') {
          severityColor = '#dc2626';
          severityIcon = '🔴';
        } else if (rec.severity === 'warning') {
          severityColor = '#d97706';
          severityIcon = '🟠';
        }
        
        // Category icon like HTML
        let categoryIcon = '📦';
        if (rec.category?.includes('weather')) categoryIcon = '⛅';
        else if (rec.category?.includes('traffic')) categoryIcon = '🚦';
        else if (rec.category?.includes('route')) categoryIcon = '📍';
        
        // Title with icon like HTML
        doc.fontSize(16).fillColor('#1f2937').text(`${categoryIcon} ${rec.title}`, 60, yPosition);
        
        // Severity badge like HTML
        doc.fontSize(10).fillColor(severityColor).text(`${rec.severity?.toUpperCase() || 'INFO'} • ${rec.confidence}%`, 400, yPosition + 2);
        yPosition += 25;
        
        // Description like HTML
        doc.fontSize(11).fillColor('#374151').text(rec.description, 60, yPosition, { width: 470 });
        yPosition += 20;
        
        // Recommendation like HTML
        if (rec.recommendation) {
          doc.fontSize(11).fillColor('#1f2937').text(`💡 ${rec.recommendation}`, 60, yPosition, { width: 470 });
          yPosition += 25;
        }
        
        yPosition += 15; // Space between recommendations
      });

      // FOOTER SECTION - Exact HTML match
      yPosition += 30;
      checkPageSpace(40);
      doc.fontSize(10).fillColor('#6b7280').text(
        `Generated by FreightMind AI | Report ID: FM-AI-${new Date().toISOString().replace(/[:.]/g, '').slice(0, -1)} | © 2025 FreightMind Logistics`,
        60, yPosition, { align: 'center', width: pageWidth }
      );

      doc.end();

    } catch (error) {
      reject(error);
    }
  });
}
        }

        // Add line separator
        doc.strokeColor(colors.primary)
           .lineWidth(2)
           .moveTo(60, currentY + 58)
           .lineTo(535, currentY + 58)
           .stroke();

        currentY += 85;
      }

      // Document information section
      function addDocumentInfo() {
        // Route Information Section
        doc.font('Helvetica-Bold')
           .fontSize(16)
           .fillColor(colors.dark);
           
        const routeInfoTitle = t('route_information', 'Route Information');
        if (isRTL) {
          renderText(routeInfoTitle, 60, currentY, { align: 'right', width: 475 });
        } else {
          renderText(routeInfoTitle, 60, currentY, { align: 'left' });
        }
        
        currentY += 25;

        // Single column layout to prevent overlapping
        const startY = currentY;

        // Basic Route Info with proper spacing
        const basicRouteInfo = [
          [t('origin', 'Origin'), data.routeData.origin || 'Not specified'],
          [t('destination', 'Destination'), data.routeData.destination || 'Not specified'],
          [t('distance', 'Distance'), data.routeData.distance || 'Not calculated'],
          [t('transport_mode', 'Transport Mode'), data.routeData.transportMode || 'ground']
        ];

        basicRouteInfo.forEach(([label, value], index) => {
          const yPos = startY + (index * 22);
          
          // Ensure we don't exceed page bounds
          if (yPos > 720) {
            doc.addPage();
            currentY = 80;
            return;
          }
          
          // Label
          doc.font('Helvetica-Bold')
             .fontSize(11)
             .fillColor(colors.secondary);
          
          if (isRTL) {
            renderText(`${label}:`, 60, yPos, { align: 'right', width: 150 });
          } else {
            renderText(`${label}:`, 60, yPos, { align: 'left', width: 150 });
          }
          
          // Value with proper spacing
          doc.font('Helvetica')
             .fontSize(10)
             .fillColor(colors.dark);
          
          if (isRTL) {
            renderText(String(value), 220, yPos, { align: 'right', width: 315 });
          } else {
            renderText(String(value), 220, yPos, { align: 'left', width: 315 });
          }
        });

        // Continue with additional info in single column after route info
        currentY = startY + (basicRouteInfo.length * 22) + 15;
        
        // Additional information section
        const additionalInfo = [
          [t('generated_at', 'Generated At'), data.generatedAt.toLocaleString()],
          [t('report_language', 'Report Language'), data.language.toUpperCase()]
        ];

        // Add elevation data if available
        if (data.routeData.elevationData) {
          const elevation = data.routeData.elevationData;
          additionalInfo.push(
            [t('max_elevation', 'Max Elevation'), `${elevation.maxElevation || 0}m`],
            [t('elevation_gain', 'Elevation Gain'), `${elevation.totalGain || 0}m`]
          );
        }

        additionalInfo.forEach(([label, value], index) => {
          const yPos = currentY + (index * 22);
          
          // Ensure we don't exceed page bounds
          if (yPos > 720) {
            doc.addPage();
            currentY = 80;
            return;
          }
          
          // Label
          doc.font('Helvetica-Bold')
             .fontSize(11)
             .fillColor(colors.secondary);
          
          if (isRTL) {
            renderText(`${label}:`, 60, yPos, { align: 'right', width: 150 });
          } else {
            renderText(`${label}:`, 60, yPos, { align: 'left', width: 150 });
          }
          
          // Value
          doc.font('Helvetica')
             .fontSize(10)
             .fillColor(colors.dark);
          
          if (isRTL) {
            renderText(String(value), 220, yPos, { align: 'right', width: 315 });
          } else {
            renderText(String(value), 220, yPos, { align: 'left', width: 315 });
          }
        });

        // Update currentY properly
        currentY = currentY + (additionalInfo.length * 22) + 20;

        // Weather and Traffic data if available with proper spacing
        if (data.routeData.weatherData || data.routeData.trafficData) {
          // Check page boundaries before adding section
          if (currentY > 650) {
            doc.addPage();
            currentY = 80;
          }
          
          doc.fontSize(14)
             .fillColor(colors.dark);
          
          const routeConditionsTitle = t('route_conditions', 'Route Conditions');
          if (isRTL) {
            renderText(routeConditionsTitle, 60, currentY, { align: 'right', width: 475 });
          } else {
            renderText(routeConditionsTitle, 60, currentY, { align: 'left' });
          }
          
          currentY += 25;

          if (data.routeData.weatherData) {
            const weather = data.routeData.weatherData;
            
            doc.fontSize(11)
               .fillColor(colors.secondary);
            
            const weatherLabel = t('weather', 'Weather');
            if (isRTL) {
              renderText(`${weatherLabel}:`, 60, currentY, { align: 'right', width: 150 });
            } else {
              renderText(`${weatherLabel}:`, 60, currentY, { align: 'left', width: 150 });
            }
            
            doc.fontSize(10)
               .fillColor(colors.dark);
            
            const weatherText = `${weather.conditions || weather.description || 'Clear'} - ${weather.temperature || 'N/A'}`;
            if (isRTL) {
              renderText(weatherText, 220, currentY, { align: 'right', width: 315 });
            } else {
              renderText(weatherText, 220, currentY, { align: 'left', width: 315 });
            }
            
            currentY += 22;
          }

          if (data.routeData.trafficData) {
            const traffic = data.routeData.trafficData;
            
            doc.fontSize(11)
               .fillColor(colors.secondary);
            
            const trafficLabel = t('traffic', 'Traffic');
            if (isRTL) {
              renderText(`${trafficLabel}:`, 60, currentY, { align: 'right', width: 150 });
            } else {
              renderText(`${trafficLabel}:`, 60, currentY, { align: 'left', width: 150 });
            }
            
            doc.fontSize(10)
               .fillColor(colors.dark);
            
            const trafficText = `${traffic.congestion || 'Normal'} - ${traffic.delays || 'No delays'}`;
            if (isRTL) {
              renderText(trafficText, 220, currentY, { align: 'right', width: 315 });
            } else {
              renderText(trafficText, 220, currentY, { align: 'left', width: 315 });
            }
            
            currentY += 22;
          }
          
          currentY += 15;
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

        doc.font('Helvetica-Bold')
           .fontSize(16)
           .fillColor(colors.dark);
           
        const recommendationsTitle = t('recommendations', 'AI Recommendations');
        if (isRTL) {
          renderText(recommendationsTitle, 60, currentY, { align: 'right', width: 475 });
        } else {
          renderText(recommendationsTitle, 60, currentY, { align: 'left' });
        }
        
        currentY += 20;

        // Show all recommendations in order
        data.recommendations.forEach((rec, index) => {
          // Consistent card height for all calculations
          const actualCardHeight = 100; // Fixed height used throughout
          
          // Very conservative page break check - prevent blank pages
          if (currentY + actualCardHeight + 20 > 680) { // Check total space needed including margin
            // Only add page if we have meaningful content already on current page
            if (currentY > 200) {
              doc.addPage();
              currentY = 80; // Start new page with proper margin
            }
          }

          const severityColor = rec.severity === 'critical' ? colors.critical : 
                               rec.severity === 'warning' ? colors.warning : colors.info;
          
          // Draw card background - use actual height needed
          doc.fillColor('#f8fafc')
             .rect(60, currentY, 475, actualCardHeight)
             .fill();
          
          // Draw severity indicator border
          doc.fillColor(severityColor)
             .rect(60, currentY, 4, actualCardHeight)
             .fill();

          // Title with proper truncation and spacing
          let title = rec.title || `Recommendation ${index + 1}`;
          if (title.length > 50) {
            title = title.substring(0, 50) + '...';
          }
          
          doc.font('Helvetica-Bold')
             .fontSize(11)
             .fillColor(colors.dark);
             
          if (isRTL) {
            renderText(title, 70, currentY + 12, { align: 'right', width: 350 });
          } else {
            renderText(title, 70, currentY + 12, { align: 'left', width: 350 });
          }

          // Severity and confidence badges (right side)
          const badgeText = `${rec.severity.toUpperCase()} • ${rec.confidence || 80}%`;
          doc.fontSize(9)
             .fillColor(severityColor);
          
          if (isRTL) {
            renderText(badgeText, 430, currentY + 14, { align: 'left', width: 90 });
          } else {
            renderText(badgeText, 430, currentY + 14, { align: 'right', width: 90 });
          }

          // Description with proper line spacing
          let description = rec.description || '';
          if (description.length > 110) { // More conservative length
            description = description.substring(0, 110) + '...';
          }
          
          doc.font('Helvetica')
             .fontSize(10)
             .fillColor(colors.dark);
          
          if (isRTL) {
            renderText(description, 70, currentY + 35, { align: 'right', width: 450 });
          } else {
            renderText(description, 70, currentY + 35, { align: 'left', width: 450 });
          }

          // Recommendation with arrow symbol and proper spacing 
          let recommendation = rec.recommendation || rec.impact || '';
          if (recommendation.length > 120) { // Conservative length
            recommendation = recommendation.substring(0, 120) + '...';
          }
          
          doc.fontSize(10)
             .fillColor(severityColor);
             
          const arrowSymbol = isRTL ? '← ' : '→ ';
          const recommendationText = `${arrowSymbol}${recommendation}`;
          
          if (isRTL) {
            renderText(recommendationText, 70, currentY + 65, { align: 'right', width: 450 });
          } else {
            renderText(recommendationText, 70, currentY + 65, { align: 'left', width: 450 });
          }

          currentY += actualCardHeight + 20; // Use actual card height for proper spacing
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

      // Generate the document - avoid blank pages
      addHeader();
      addDocumentInfo();
      
      // Only add sections if they have content
      if (data.recommendations && data.recommendations.length > 0) {
        addExecutiveSummary();
        addRecommendations();
      } else {
        doc.fontSize(14)
           .fillColor(colors.secondary)
           .text('No AI recommendations available for this route analysis.', 60, currentY + 20);
      }
      
      // Add footer to existing pages only - never creates new pages
      addFooter();

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}