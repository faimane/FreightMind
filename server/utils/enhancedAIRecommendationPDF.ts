import PDFDocument from 'pdfkit';

interface RouteData {
  origin: string;
  destination: string;
  distance: string;
  transportMode?: string;
  elevationData?: {
    maxElevation?: number;
    totalGain?: number;
    points?: number;
  };
  weatherData?: {
    temperature?: number;
    description?: string;
    conditions?: string;
    riskLevel?: string;
    windSpeed?: number;
    humidity?: number;
  };
  trafficData?: {
    congestionLevel?: string;
    estimatedDelay?: number;
    travelTime?: number;
    speedReduction?: number;
  };
  airQualityData?: {
    aqi?: number;
    category?: string;
    healthAdvice?: string;
    pm25?: number;
    pm10?: number;
  };
  segments?: Array<{
    kmMarker?: number;
    nearestLocation?: string;
    location?: string;
  }>;
}

interface User {
  name?: string;
  company?: string;
  email?: string;
  fullName?: string;
  username?: string;
}

interface Recommendation {
  id: string;
  title: string;
  description: string;
  severity: 'critical' | 'warning' | 'info';
  confidence?: number;
  impact?: string;
  recommendation?: string;
  category?: string;
}

interface EnhancedPDFData {
  routeData: RouteData;
  recommendations: Recommendation[];
  generatedAt: Date;
  language: string;
  user?: User;
  contextualInsights?: any;
  weatherData?: any;
  trafficData?: any;
  airQualityData?: any;
  elevationData?: any;
}

function t(key: string, fallback: string): string {
  return fallback; // Enhanced fallback system can be added later
}

// Strip emoji and non-latin-extended characters that pdfkit cannot render
function sanitizeText(text: string): string {
  if (!text) return '';
  return text
    .replace(/[\u{1F000}-\u{1FFFF}]/gu, '')   // Emoji block
    .replace(/[\u{2600}-\u{26FF}]/gu, '')       // Misc symbols
    .replace(/[\u{2700}-\u{27BF}]/gu, '')       // Dingbats
    .replace(/→/g, '->')
    .replace(/⚠️/g, '[WARNING]')
    .replace(/✓/g, '[OK]')
    .replace(/[^\x00-\x7F\u00C0-\u024F]/g, '') // Keep latin extended, drop rest
    .replace(/\s+/g, ' ')
    .trim();
}

export function generateEnhancedAIRecommendationPDF(data: EnhancedPDFData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 50,
        bufferPages: true
      });

      const buffers: Buffer[] = [];
      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));

      const colors = {
        primary: '#1e40af',
        secondary: '#6b7280',
        dark: '#1f2937',
        light: '#f8fafc',
        critical: '#dc2626',
        warning: '#f59e0b',
        info: '#3b82f6',
        success: '#059669'
      };

      let currentY = 50;
      const pageWidth = 545;
      const marginX = 50;

      // Helper function to check page space and add new page if needed - Fixed pagination
      const checkPageSpace = (requiredHeight: number) => {
        if (currentY + requiredHeight > 720) {
          doc.addPage();
          currentY = 50;
        }
      };

      // Enhanced Header Section
      const addHeader = () => {
        // Background header bar
        doc.fillColor(colors.primary)
           .rect(0, 0, 595, 120)
           .fill();

        // Brand logo: "Freight" in sky-blue + "Mind" in white, bold
        const logoX = marginX;
        const logoY = 22;
        doc.fillColor('#0EA5E9')
           .fontSize(26)
           .font('Helvetica-Bold')
           .text('Freight', logoX, logoY, { continued: true })
           .fillColor('#ffffff')
           .text('Mind');

        // Accent gradient bar under logo (simulated with two rects)
        doc.fillColor('#0EA5E9')
           .rect(logoX, logoY + 32, 60, 3)
           .fill();
        doc.fillColor('#F97316')
           .rect(logoX + 60, logoY + 32, 60, 3)
           .fill();

        // Website URL in header
        doc.fillColor('#bfdbfe')
           .fontSize(9)
           .font('Helvetica')
           .text('freightmind.co', logoX, logoY + 40);

        // Report title (right-aligned area)
        doc.fillColor('#ffffff')
           .fontSize(20)
           .font('Helvetica-Bold')
           .text('AI Insights Report', marginX, 30, {
             align: 'right',
             width: pageWidth
           });
        
        doc.fontSize(13)
           .font('Helvetica')
           .text('Recommendations & Route Analysis', marginX, 56, {
             align: 'right',
             width: pageWidth
           });

        // Subtitle
        doc.fontSize(10)
           .fillColor('#bfdbfe')
           .text('Optimizing route efficiency using elevation, weather & traffic analysis', marginX, 85, {
             align: 'center',
             width: pageWidth
           });

        currentY = 130;
      }

      // Route Information Section (matching HTML grid layout)
      const addRouteInformation = () => {
        checkPageSpace(120);
        
        // Section header
        doc.fillColor(colors.dark)
           .fontSize(18)
           .font('Helvetica-Bold')
           .text('Route Information', marginX, currentY);
        
        currentY += 30;

        // White background box
        doc.fillColor(colors.light)
           .rect(marginX, currentY, pageWidth, 80)
           .fill()
           .strokeColor('#e5e7eb')
           .rect(marginX, currentY, pageWidth, 80)
           .stroke();

        // Left column
        const leftX = marginX + 20;
        const rightX = marginX + 280;
        let itemY = currentY + 15;

        // Format distance to show both km and miles
        const formatDistance = (distance: string) => {
          if (!distance || distance === 'N/A' || distance === 'undefined' || distance === 'null') {
            return 'N/A';
          }
          
          // Extract numeric value from distance string (e.g., "633km" -> 633)
          const kmMatch = distance.match(/(\d+(?:\.\d+)?)\s*km/i);
          if (kmMatch) {
            const km = parseFloat(kmMatch[1]);
            const miles = Math.round(km * 0.621371);
            return `${km.toLocaleString()}km (${miles.toLocaleString()} mi)`;
          }
          
          // If no km found, return as-is but try to add miles if it's a pure number
          const numMatch = distance.match(/^(\d+(?:\.\d+)?)/);
          if (numMatch) {
            const km = parseFloat(numMatch[1]);
            const miles = Math.round(km * 0.621371);
            return `${km.toLocaleString()}km (${miles.toLocaleString()} mi)`;
          }
          
          return distance;
        };
        
        const leftItems = [
          ['Origin:', data.routeData.origin],
          ['Destination:', data.routeData.destination],
          ['Distance:', formatDistance(data.routeData.distance)]
        ];

        // Fix transport mode display
        const getTransportModeDisplay = (mode: string) => {
          switch(mode) {
            case 'auto': return 'Road (Optimized)';
            case 'ground': return 'Road';
            case 'air': return 'Air';
            case 'sea': return 'Sea';
            case 'multi-modal': return 'Multi-modal';
            default: return 'Road';
          }
        };
        
        const rightItems = [
          ['Mode:', getTransportModeDisplay(data.routeData.transportMode || 'ground')],
          ['Generated At:', data.generatedAt.toLocaleString()],
          ['Language:', data.language === 'en' ? 'English' : data.language.toUpperCase()]
        ];

        // Render left column
        leftItems.forEach(([label, value]) => {
          doc.fillColor(colors.secondary)
             .fontSize(11)
             .font('Helvetica-Bold')
             .text(label, leftX, itemY);
          
          doc.fillColor(colors.dark)
             .fontSize(11)
             .font('Helvetica')
             .text(String(value), leftX + 80, itemY, { width: 160 });
          
          itemY += 18;
        });

        // Render right column
        itemY = currentY + 15;
        rightItems.forEach(([label, value]) => {
          doc.fillColor(colors.secondary)
             .fontSize(11)
             .font('Helvetica-Bold')
             .text(label, rightX, itemY);
          
          doc.fillColor(colors.dark)
             .fontSize(11)
             .font('Helvetica')
             .text(String(value), rightX + 80, itemY, { width: 160 });
          
          itemY += 18;
        });

        currentY += 100;
      };

      // User Information Section (matching HTML)
      const addUserInformation = () => {
        if (!data.user || (!data.user.name && !data.user.fullName && !data.user.username)) {
          return;
        }

        checkPageSpace(80);

        doc.fillColor(colors.dark)
           .fontSize(16)
           .font('Helvetica-Bold')
           .text('User Information', marginX, currentY);
        
        currentY += 25;

        // White background box
        doc.fillColor(colors.light)
           .rect(marginX, currentY, pageWidth, 50)
           .fill()
           .strokeColor('#e5e7eb')
           .rect(marginX, currentY, pageWidth, 50)
           .stroke();

        const userName = data.user.fullName || data.user.name || data.user.username || 'Unknown User';
        
        doc.fillColor(colors.dark)
           .fontSize(12)
           .font('Helvetica-Bold')
           .text(userName, marginX + 20, currentY + 15);
        
        if (data.user.email) {
          doc.fillColor(colors.secondary)
             .fontSize(11)
             .font('Helvetica')
             .text(data.user.email, marginX + 20, currentY + 30);
        }

        currentY += 70;
      }

      // Route Segments Section (matching HTML)
      const addRouteSegments = () => {
        if (!data.routeData.segments || data.routeData.segments.length === 0) {
          return;
        }

        checkPageSpace(120);

        doc.fillColor(colors.dark)
           .fontSize(16)
           .font('Helvetica-Bold')
           .text('Route Segments', marginX, currentY);
        
        currentY += 25;

        // Background box
        doc.fillColor('#f0f9ff')
           .rect(marginX, currentY, pageWidth, 60)
           .fill()
           .strokeColor('#e0f2fe')
           .rect(marginX, currentY, pageWidth, 60)
           .stroke();

        const segments = data.routeData.segments.slice(0, 3);
        const routeText = segments.map(s => sanitizeText(s.nearestLocation || s.location || '')).join(' -> ');
        
        doc.fillColor(colors.dark)
           .fontSize(12)
           .font('Helvetica-Bold')
           .text('Primary Route:', marginX + 15, currentY + 15);
        
        doc.fillColor(colors.dark)
           .fontSize(11)
           .font('Helvetica')
           .text(routeText, marginX + 15, currentY + 30, { width: pageWidth - 30 });
        
        doc.fillColor(colors.secondary)
           .fontSize(10)
           .text(`(${data.routeData.segments.length} segments)`, marginX + 15, currentY + 45);

        currentY += 80;
      }

      // Executive Summary Dashboard (matching HTML metrics)
      const addExecutiveSummary = () => {
        checkPageSpace(120);

        doc.fillColor(colors.dark)
           .fontSize(16)
           .font('Helvetica-Bold')
           .text('Executive Summary', marginX, currentY);
        
        currentY += 30;

        // Helper function for deduplication - defined here to avoid duplication
        const deduplicateRecommendations = (recs: Recommendation[]) => {
          const seen = new Set<string>();
          return recs.filter(rec => {
            // Filter out elevation analysis recommendations (should only appear in elevation section)
            if (rec.title.toLowerCase().includes('elevation') || 
                rec.category === 'elevation' || 
                rec.title.toLowerCase().includes('altitude') ||
                rec.description.toLowerCase().includes('elevation analysis')) {
              return false;
            }
            
            // Create normalized key for deduplication
            const normalizedTitle = rec.title.toLowerCase().replace(/[^a-z0-9]/g, '');
            const normalizedDesc = rec.description.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 50);
            const key = `${normalizedTitle}-${normalizedDesc}`;
            
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          });
        };
        
        // Use deduplicated recommendations for accurate counts
        const deduplicatedRecs = deduplicateRecommendations(data.recommendations);
        const totalRecs = deduplicatedRecs.length;
        const criticalCount = deduplicatedRecs.filter((r: Recommendation) => r.severity === 'critical').length;
        const warningCount = deduplicatedRecs.filter((r: Recommendation) => r.severity === 'warning').length;
        const infoCount = deduplicatedRecs.filter((r: Recommendation) => r.severity === 'info').length;

        // Create 4-card layout
        const cardWidth = (pageWidth - 60) / 4;
        const cardHeight = 70;

        const metrics = [
          { value: totalRecs, label: 'Total Recommendations', color: colors.primary, bg: '#eff6ff' },
          { value: criticalCount, label: 'Critical Alerts', color: colors.critical, bg: '#fef2f2' },
          { value: warningCount, label: 'Warnings', color: colors.warning, bg: '#fffbeb' },
          { value: infoCount, label: 'Optimizations', color: colors.success, bg: '#f0fdf4' }
        ];

        metrics.forEach((metric, index) => {
          const cardX = marginX + (index * (cardWidth + 15));
          
          // Card background
          doc.fillColor(metric.bg)
             .rect(cardX, currentY, cardWidth, cardHeight)
             .fill()
             .strokeColor('#e5e7eb')
             .rect(cardX, currentY, cardWidth, cardHeight)
             .stroke();

          // Large number
          doc.fillColor(metric.color)
             .fontSize(24)
             .font('Helvetica-Bold')
             .text(String(metric.value), cardX, currentY + 15, {
               align: 'center',
               width: cardWidth
             });

          // Label
          doc.fillColor(colors.secondary)
             .fontSize(9)
             .font('Helvetica')
             .text(metric.label, cardX + 5, currentY + 45, {
               align: 'center',
               width: cardWidth - 10
             });
        });

        currentY += 90;
      }

      // Environmental Data Section (weather, traffic, air quality, elevation)
      const addEnvironmentalData = () => {
        const hasWeather = data.weatherData || data.routeData.weatherData;
        const hasTraffic = data.trafficData || data.routeData.trafficData;
        const hasAirQuality = data.airQualityData || data.routeData.airQualityData;
        const hasElevation = data.elevationData || data.routeData.elevationData;
        
        if (!hasWeather && !hasTraffic && !hasAirQuality && !hasElevation) {
          return;
        }

        checkPageSpace(150);

        doc.fillColor(colors.dark)
           .fontSize(16)
           .font('Helvetica-Bold')
           .text('Environmental Factors', marginX, currentY);
        
        currentY += 30;

        // Weather data
        if (hasWeather) {
          const weather = data.weatherData || data.routeData.weatherData;
          
          doc.fillColor('#dbeafe')
             .rect(marginX, currentY, pageWidth, 40)
             .fill()
             .strokeColor('#bfdbfe')
             .rect(marginX, currentY, pageWidth, 40)
             .stroke();

          doc.fillColor(colors.primary)
             .fontSize(12)
             .font('Helvetica-Bold')
             .text('Weather Conditions', marginX + 15, currentY + 10);
          
          const weatherText = `${weather.temperature || 'N/A'}°C - ${weather.description || weather.conditions || 'Clear'}`;
          doc.fillColor(colors.dark)
             .fontSize(11)
             .font('Helvetica')
             .text(weatherText, marginX + 15, currentY + 25);

          currentY += 50;
        }

        // Traffic data
        if (hasTraffic) {
          const traffic = data.trafficData || data.routeData.trafficData;
          
          doc.fillColor('#fef3c7')
             .rect(marginX, currentY, pageWidth, 40)
             .fill()
             .strokeColor('#fde68a')
             .rect(marginX, currentY, pageWidth, 40)
             .stroke();

          doc.fillColor(colors.warning)
             .fontSize(12)
             .font('Helvetica-Bold')
             .text('Traffic Analysis', marginX + 15, currentY + 10);
          
          const trafficText = `${traffic.congestionLevel || 'Normal'} congestion - +${traffic.estimatedDelay || 0} min delay`;
          doc.fillColor(colors.dark)
             .fontSize(11)
             .font('Helvetica')
             .text(trafficText, marginX + 15, currentY + 25);

          currentY += 50;
        }

        // Air quality data
        if (hasAirQuality) {
          const airQuality = data.airQualityData || data.routeData.airQualityData;
          
          doc.fillColor('#f3e8ff')
             .rect(marginX, currentY, pageWidth, 40)
             .fill()
             .strokeColor('#e9d5ff')
             .rect(marginX, currentY, pageWidth, 40)
             .stroke();

          doc.fillColor('#7c3aed')
             .fontSize(12)
             .font('Helvetica-Bold')
             .text('Air Quality Index', marginX + 15, currentY + 10);
          
          const aqiText = `AQI: ${airQuality.aqi || 'N/A'} - ${airQuality.category || 'Unknown'}`;
          doc.fillColor(colors.dark)
             .fontSize(11)
             .font('Helvetica')
             .text(aqiText, marginX + 15, currentY + 25);

          currentY += 50;
        }

        // Enhanced Elevation Analysis Data
        if (hasElevation) {
          const elevation = data.elevationData || data.routeData.elevationData;
          const hasFuel = !!elevation.fuelEfficiencyMessage;
          const boxHeight = hasFuel ? 140 : 100;

          checkPageSpace(boxHeight + 20);
          
          // Background box — sized to fit all content
          doc.fillColor('#f0fdf4')
             .rect(marginX, currentY, pageWidth, boxHeight)
             .fill()
             .strokeColor('#bbf7d0')
             .rect(marginX, currentY, pageWidth, boxHeight)
             .stroke();

          // Section header
          doc.fillColor('#059669')
             .fontSize(12)
             .font('Helvetica-Bold')
             .text('Elevation Analysis', marginX + 15, currentY + 10);

          // Elevation metrics — 2-column grid, 2 rows
          const elevationMetrics = [
            { label: 'Total Gain',    value: `${elevation.totalElevationGain || elevation.totalGain || elevation.elevationGain || 0}m` },
            { label: 'Total Loss',    value: `${elevation.totalElevationLoss || elevation.elevationLoss || 0}m` },
            { label: 'Max Elevation', value: `${elevation.maxElevation || elevation.maxAltitude || elevation.maxHeight || 0}m` },
            { label: 'Route Profile', value: sanitizeText(elevation.routeProfile || elevation.profile || 'balanced') }
          ];

          const row1Y = currentY + 32;
          const row2Y = currentY + 57;

          elevationMetrics.forEach((metric, index) => {
            const metricX = marginX + 15 + (index % 2) * 260;
            const metricY = index < 2 ? row1Y : row2Y;

            doc.fillColor(colors.dark)
               .fontSize(10)
               .font('Helvetica-Bold')
               .text(`• ${metric.label}:`, metricX, metricY);
            
            doc.fillColor('#059669')
               .fontSize(10)
               .font('Helvetica')
               .text(metric.value, metricX + 95, metricY);
          });

          // Fuel Efficiency Impact — rendered BELOW the second metric row
          if (hasFuel) {
            const fuelY = row2Y + 22;
            doc.fillColor(colors.dark)
               .fontSize(9)
               .font('Helvetica-Bold')
               .text('Fuel Impact:', marginX + 15, fuelY);
            
            doc.fillColor(colors.dark)
               .fontSize(9)
               .font('Helvetica')
               .text(sanitizeText(elevation.fuelEfficiencyMessage), marginX + 90, fuelY, { 
                 width: pageWidth - 110,
                 lineGap: 1
               });
          }

          currentY += boxHeight + 15;
        }
      };

      // Enhanced AI Recommendations Section (matching HTML structure)
      const addAIRecommendations = () => {
        if (!data.recommendations || data.recommendations.length === 0) {
          checkPageSpace(60);
          doc.fillColor(colors.dark)
             .fontSize(16)
             .font('Helvetica-Bold')
             .text('AI Recommendations', marginX, currentY);
          
          currentY += 30;
          doc.fillColor(colors.secondary)
             .fontSize(12)
             .text('No AI recommendations available for this route analysis.', marginX, currentY);
          return;
        }

        checkPageSpace(80);

        doc.fillColor(colors.dark)
           .fontSize(16)
           .font('Helvetica-Bold')
           .text('AI Recommendations', marginX, currentY);
        
        currentY += 30;

        // Apply deduplication to recommendations - inline implementation
        const deduplicatedRecs = (() => {
          const seen = new Set<string>();
          return data.recommendations.filter(rec => {
            // Filter out elevation analysis recommendations (should only appear in elevation section)
            if (rec.title.toLowerCase().includes('elevation') || 
                rec.category === 'elevation' || 
                rec.title.toLowerCase().includes('altitude') ||
                rec.description.toLowerCase().includes('elevation analysis')) {
              return false;
            }
            
            // Create normalized key for deduplication
            const normalizedTitle = rec.title.toLowerCase().replace(/[^a-z0-9]/g, '');
            const normalizedDesc = rec.description.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 50);
            const key = `${normalizedTitle}-${normalizedDesc}`;
            
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          });
        })();
        
        const allRecs = deduplicatedRecs;
        
        // Group recommendations by severity
        const critical = allRecs.filter((r: Recommendation) => r.severity === 'critical');
        const warnings = allRecs.filter((r: Recommendation) => r.severity === 'warning');
        const info = allRecs.filter((r: Recommendation) => r.severity === 'info');

        // Render each group
        [
          { items: critical, title: 'Critical Alerts', color: colors.critical },
          { items: warnings, title: 'Warnings', color: colors.warning },
          { items: info, title: 'Optimizations', color: colors.info }
        ].forEach(group => {
          if (group.items.length === 0) return;

          checkPageSpace(40);
          
          doc.fillColor(group.color)
             .fontSize(14)
             .font('Helvetica-Bold')
             .text(group.title, marginX, currentY);
          
          currentY += 25;

          group.items.forEach((rec: Recommendation) => {
            checkPageSpace(90);

            // Card background
            doc.fillColor(colors.light)
               .rect(marginX, currentY, pageWidth, 80)
               .fill()
               .strokeColor('#e5e7eb')
               .rect(marginX, currentY, pageWidth, 80)
               .stroke();

            // Severity indicator stripe
            doc.fillColor(group.color)
               .rect(marginX, currentY, 4, 80)
               .fill();

            // Title
            doc.fillColor(colors.dark)
               .fontSize(12)
               .font('Helvetica-Bold')
               .text(sanitizeText(rec.title), marginX + 15, currentY + 10, { width: pageWidth - 120 });

            // Confidence badge — convert 0-1 decimal to percentage if needed
            if (rec.confidence && rec.confidence > 0) {
              const pct = rec.confidence <= 1 ? Math.round(rec.confidence * 100) : Math.round(rec.confidence);
              if (pct >= 5) {
                doc.fillColor(group.color)
                   .fontSize(9)
                   .font('Helvetica-Bold')
                   .text(`${pct}%`, marginX + pageWidth - 80, currentY + 12);
              }
            }

            // Description
            doc.fillColor(colors.secondary)
               .fontSize(10)
               .font('Helvetica')
               .text(sanitizeText(rec.description), marginX + 15, currentY + 30, { width: pageWidth - 30 });

            // Recommendation
            if (rec.recommendation) {
              doc.fillColor(group.color)
                 .fontSize(10)
                 .text(`>> ${sanitizeText(rec.recommendation)}`, marginX + 15, currentY + 55, { width: pageWidth - 30 });
            }

            currentY += 90;
          });

          currentY += 10;
        });
      }

      // Footer function
      const addFooter = () => {
        const pageCount = doc.bufferedPageRange().count;
        for (let i = 0; i < pageCount; i++) {
          doc.switchToPage(i);
          
          // Footer line - Fixed positioning to prevent blank pages
          doc.strokeColor(colors.secondary)
             .lineWidth(1)
             .moveTo(marginX, 750)
             .lineTo(marginX + pageWidth, 750)
             .stroke();

          // Footer text
          doc.fontSize(9)
             .fillColor(colors.secondary)
             .text(
               `Generated by FreightMind AI | freightmind.co | Page ${i + 1} of ${pageCount} | Report ID: FM-AI-${data.generatedAt.toISOString().replace(/[:.]/g, '').slice(0, -1)}`,
               marginX,
               760,
               { width: pageWidth, align: 'center' }
             );

          // Copyright — dynamic year
          doc.fontSize(8)
             .text(`\u00A9 ${new Date().getFullYear()} FreightMind Logistics`, marginX, 775, { width: pageWidth, align: 'center' });
        }
      }

      // Generate the complete document
      addHeader();
      addRouteInformation();
      addUserInformation();
      addRouteSegments();
      addExecutiveSummary();
      addEnvironmentalData();
      addAIRecommendations();
      addFooter();

      doc.end();

    } catch (error) {
      reject(error);
    }
  });
}