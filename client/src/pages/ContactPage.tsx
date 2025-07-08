import { Link } from "wouter";
import { ArrowLeft, Mail, MapPin, Clock, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

export default function ContactPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const faqs = [
    {
      question: "What ROI can I expect from implementing FreightMind?",
      answer: "Companies typically see immediate ROI within the first month. Average results include: 25-40% reduction in shipping costs, 60% faster quote processing, 90% improvement in delivery accuracy, 50% reduction in administrative overhead, and 35% increase in customer satisfaction scores. The platform pays for itself through cost savings and efficiency gains, with most customers saving $50,000+ annually."
    },
    {
      question: "How does FreightMind's AI-powered route optimization drive cost savings?",
      answer: "Our AI analyzes millions of data points including real-time traffic conditions, weather patterns, carrier performance history, and fuel costs to recommend the most efficient routes. The system learns from each shipment to continuously improve recommendations, typically reducing transportation costs by 25-40% while improving delivery times by 30%."
    },
    {
      question: "What competitive advantages does FreightMind provide over traditional TMS systems?",
      answer: "Unlike legacy systems, FreightMind offers real-time AI optimization, predictive analytics, automated decision-making, multi-modal visibility, and instant carrier connectivity. While traditional TMS requires weeks of setup, FreightMind deploys in 24-48 hours with zero disruption. Customers report 5x faster implementation and 3x better performance outcomes."
    },
    {
      question: "How does FreightMind scale with enterprise-level shipping volumes?",
      answer: "FreightMind processes over 10 million shipments monthly across our platform. Whether you're shipping 100 or 100,000 packages daily, our cloud infrastructure auto-scales with unlimited carrier connections, multi-warehouse management, global compliance tracking, and custom workflow automation that grows with your business needs."
    },
    {
      question: "What level of visibility does FreightMind provide across global supply chains?",
      answer: "Complete end-to-end visibility across 200+ countries with real-time tracking for air, ocean, rail, and road transport. Monitor inventory in transit, customs clearance status, warehouse activities, and last-mile delivery with automated alerts for exceptions. Our global network provides 99.8% tracking accuracy with updates every 30 seconds."
    },
    {
      question: "How does FreightMind's automation reduce manual logistics workload?",
      answer: "Automate up to 85% of manual logistics tasks including intelligent carrier selection, rate shopping, booking confirmations, document generation, customs paperwork, exception handling, and performance reporting. This frees up 15-20 hours per week per logistics coordinator, allowing teams to focus on strategic growth initiatives."
    },
    {
      question: "What sustainability benefits does FreightMind deliver for ESG goals?",
      answer: "FreightMind helps achieve ESG objectives by optimizing routes to reduce carbon emissions by 20-35%, providing detailed carbon footprint tracking and reporting, recommending eco-friendly carriers and transport modes, consolidating shipments for maximum efficiency, and generating comprehensive sustainability reports for stakeholder communication."
    },

    {
      question: "What implementation support does FreightMind provide for enterprise customers?",
      answer: "Comprehensive enterprise onboarding includes dedicated implementation specialists, automated data migration from legacy systems, custom workflow configuration, advanced integration setup, team training programs, 24/7 technical support, and ongoing success management. Most enterprise customers are fully operational within 48 hours with zero disruption."
    },
    {
      question: "How does FreightMind's carrier network compare to competitors?",
      answer: "FreightMind connects to over 5,000 pre-qualified carriers globally including all major shipping lines, airlines, trucking companies, and regional specialists. Our dynamic carrier scoring system ensures optimal rates and service levels. Customers typically see 20-30% better rates compared to previous carrier relationships through our negotiated volume discounts."
    },
    {
      question: "What predictive analytics capabilities does FreightMind offer?",
      answer: "Our AI monitors 500+ risk factors including weather patterns, port congestion, carrier capacity, and geopolitical events to predict disruptions up to 14 days in advance. This proactive approach reduces emergency shipping costs by 70% and helps maintain 99.5% on-time delivery performance even during supply chain challenges."
    },
    {
      question: "How does FreightMind handle international shipping and customs compliance?",
      answer: "Complete international shipping support includes automated customs documentation, duty and tax calculations, compliance checking for 200+ countries, restricted goods screening, real-time customs clearance tracking, and automated trade compliance reporting. Reduce customs delays by 80% and ensure 100% regulatory compliance."
    },
    {
      question: "What business intelligence capabilities does FreightMind provide?",
      answer: "Advanced analytics suite includes predictive demand forecasting, cost optimization insights, carrier performance scorecards, route efficiency analysis, inventory optimization recommendations, custom executive dashboards, automated compliance reporting, and benchmark comparisons against industry standards. Transform logistics data into strategic competitive advantages."
    },
    {
      question: "How does FreightMind integrate with existing business systems?",
      answer: "Robust API integrations with 150+ systems including SAP, Oracle, Microsoft Dynamics, Salesforce, QuickBooks, and major e-commerce platforms like Shopify and Amazon. Our integration specialists ensure seamless connectivity with your existing technology stack, maintaining data synchronization and workflow continuity across all business systems."
    },
    {
      question: "What customer support and training does FreightMind provide?",
      answer: "Comprehensive support includes 24/7 technical assistance, dedicated customer success managers, extensive training programs, implementation specialists, regular platform updates, best practices consulting, and a comprehensive knowledge base. Our support team maintains 99.5% customer satisfaction ratings with average response times under 2 minutes."
    },
    {
      question: "How does FreightMind's warehouse management and inventory tracking work?",
      answer: "Advanced warehouse management includes real-time inventory tracking across multiple locations, automated stock level monitoring, space utilization optimization, barcode/QR code scanning, automated reorder alerts, and intelligent warehouse layout recommendations. Our AI optimizes storage efficiency and reduces picking times by up to 40%."
    },
    {
      question: "What mobile capabilities does FreightMind offer for drivers and field teams?",
      answer: "The FreightMind Driver mobile app provides real-time GPS tracking, proof of delivery capture, route optimization, two-way communication with dispatch, electronic signature collection, photo documentation, and offline functionality. Drivers can update delivery status, report issues, and receive new assignments instantly."
    },
    {
      question: "How flexible are FreightMind's pricing plans and billing options?",
      answer: "FreightMind offers scalable pricing tiers from Starter ($39/month) to Enterprise ($199/month) with flexible billing cycles. Pay monthly or annually with volume discounts. All plans include free trials, no setup fees, transparent pricing with no hidden costs, and the ability to upgrade/downgrade anytime based on shipping volume."
    },
    {
      question: "What AI-powered recommendations and insights does FreightMind provide?",
      answer: "Our contextual AI engine delivers intelligent carrier recommendations, route optimization suggestions, cost-saving opportunities identification, demand forecasting, capacity planning insights, risk mitigation strategies, and performance improvement recommendations. The AI learns from your patterns to provide increasingly personalized insights."
    },
    {
      question: "How does FreightMind handle document management and compliance documentation?",
      answer: "Automated document generation includes bills of lading, shipping labels, customs forms, delivery receipts, and compliance certificates. Support for 200+ document types with digital signatures, automatic data population, multi-language templates, and secure cloud storage with instant retrieval and sharing capabilities."
    },
    {
      question: "What real-time notification and communication features are available?",
      answer: "Comprehensive notification system includes SMS, email, and in-app alerts for shipment updates, delivery confirmations, exception handling, maintenance reminders, and performance metrics. Customers receive proactive updates while internal teams get workflow notifications, ensuring 100% communication transparency."
    },
    {
      question: "How does FreightMind optimize costs across different transportation modes?",
      answer: "Multi-modal optimization analyzes air, ocean, rail, and trucking options to recommend the most cost-effective combination. Our algorithms consider transit time, cost, capacity, and service requirements to deliver savings of 25-40% while maintaining delivery performance. Real-time rate shopping across 5,000+ carriers ensures optimal pricing."
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <Link href="/" className="inline-flex items-center text-blue-600 hover:text-blue-700 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to FreightMind
          </Link>
        </div>
      </div>

      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Get in <span className="text-blue-600">Touch</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Ready to transform your logistics operations? Our team is here to help you get started with FreightMind's AI-powered platform.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Information */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6 bg-blue-50 rounded-lg border border-blue-100">
              <Mail className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Email Us</h3>
              <p className="text-gray-600 mb-4">Get in touch with our support team</p>
              <a href="mailto:support@freightmind.co" className="text-blue-600 hover:text-blue-700 font-medium">
                support@freightmind.co
              </a>
            </div>

            <div className="text-center p-6 bg-blue-50 rounded-lg border border-blue-100">
              <MapPin className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Our Office</h3>
              <p className="text-gray-600 mb-4">Visit us at our headquarters</p>
              <p className="text-gray-700">
                N Gould St Ste R<br />
                Sheridan, WY 82801<br />
                United States
              </p>
            </div>

            <div className="text-center p-6 bg-blue-50 rounded-lg border border-blue-100">
              <Clock className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Business Hours</h3>
              <p className="text-gray-600 mb-4">We're here to help</p>
              <p className="text-gray-700">
                Monday - Friday<br />
                9:00 AM - 6:00 PM (MST)<br />
                24/7 Platform Support
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-xl text-gray-600">
              Find answers to common questions about FreightMind's features and capabilities
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div key={index} className="bg-white rounded-lg border border-gray-200 shadow-sm">
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full px-6 py-4 text-left flex justify-between items-center hover:bg-gray-50 transition-colors"
                >
                  <span className="text-lg font-medium text-gray-900">{faq.question}</span>
                  {openFaq === index ? (
                    <ChevronUp className="w-5 h-5 text-blue-600 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  )}
                </button>
                {openFaq === index && (
                  <div className="px-6 pb-4">
                    <p className="text-gray-700 leading-relaxed">{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-blue-50 dark:text-blue-100 mb-8">
            Join thousands of companies using FreightMind to optimize their logistics operations
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/auth"
              className="bg-white text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-50 transition-colors shadow-lg inline-block text-center"
            >
              Start Free Trial
            </Link>
            <a
              href="mailto:support@freightmind.co?subject=Schedule Demo Request"
              className="border-2 border-white text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors inline-block text-center"
            >
              Schedule Demo
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0">
              <h3 className="text-xl font-bold text-blue-400">FreightMind</h3>
              <p className="text-gray-400">AI-powered logistics management</p>
            </div>
            <div className="flex space-x-6 text-sm">
              <Link href="/privacy" className="text-gray-400 hover:text-blue-400 transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="text-gray-400 hover:text-blue-400 transition-colors">
                Terms of Use
              </Link>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-6 pt-6 text-center text-gray-400">
            <p>&copy; 2025 FreightMind. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}