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
      question: "How does FreightMind's AI-powered route optimization work?",
      answer: "Our AI analyzes millions of data points including real-time traffic conditions, weather patterns, carrier performance history, and fuel costs to recommend the most efficient routes. The system learns from each shipment to continuously improve recommendations, typically reducing transportation costs by 20-30% while improving delivery times."
    },
    {
      question: "What types of shipments can I track with FreightMind?",
      answer: "FreightMind supports comprehensive tracking for all transportation modes including air freight, ocean shipping, rail transport, and road/trucking. You can track everything from small packages to full container loads, with real-time GPS monitoring and automated status updates throughout the entire journey."
    },
    {
      question: "How accurate is the real-time tracking and delivery predictions?",
      answer: "Our real-time tracking achieves 99.5% accuracy for location data and 92% accuracy for delivery time predictions. We use a combination of GPS tracking, carrier data feeds, and machine learning algorithms that factor in traffic patterns, weather conditions, and historical performance data to provide precise ETAs."
    },
    {
      question: "Can FreightMind help automate my shipping workflows?",
      answer: "Yes, FreightMind offers comprehensive workflow automation including automatic carrier selection based on cost and performance criteria, automated booking confirmations, intelligent document generation, and proactive exception management. This typically reduces manual processing time by 60-80%."
    },
    {
      question: "What fleet management capabilities does FreightMind provide?",
      answer: "Our fleet management module includes vehicle tracking and maintenance scheduling, driver performance monitoring, fuel consumption optimization, route planning and dispatch management, compliance tracking for regulations, and comprehensive reporting. You can manage everything from small delivery fleets to large transportation networks."
    },
    {
      question: "How does FreightMind handle international shipping and customs?",
      answer: "FreightMind provides full international shipping support including automated customs documentation, duty and tax calculations, compliance checking for international regulations, restricted goods screening, and real-time customs clearance tracking. Our system supports over 200 countries and territories."
    },
    {
      question: "What kind of analytics and reporting does FreightMind offer?",
      answer: "FreightMind provides comprehensive analytics including cost analysis and savings identification, carrier performance scorecards, delivery performance metrics, route efficiency reports, carbon footprint tracking, and customizable dashboards. All reports can be automated and scheduled for regular delivery."
    },
    {
      question: "How quickly can I get started with FreightMind?",
      answer: "Most customers can be fully operational within 24-48 hours. Our onboarding process includes data migration assistance, system configuration based on your specific needs, team training sessions, and dedicated implementation support. We also provide ongoing customer success management to ensure optimal platform usage."
    },
    {
      question: "What security measures does FreightMind implement?",
      answer: "FreightMind employs enterprise-grade security including end-to-end encryption for all data transmission, SOC 2 Type II compliance, multi-factor authentication, role-based access controls, regular security audits and penetration testing, and 24/7 security monitoring. Your logistics data is protected with bank-level security standards."
    },
    {
      question: "Does FreightMind integrate with existing business systems?",
      answer: "Yes, FreightMind offers seamless integration with major ERP systems (SAP, Oracle, Microsoft Dynamics), warehouse management systems (WMS), accounting software (QuickBooks, Xero), and e-commerce platforms (Shopify, Amazon, WooCommerce). Our platform also provides REST APIs for custom integrations."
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
          <p className="text-xl text-blue-100 mb-8">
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