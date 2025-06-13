import { useState } from 'react';
import { Helmet } from 'react-helmet';
import { useLocation } from 'wouter';
import { 
  Brain, 
  Cloud, 
  Clock, 
  Globe, 
  Zap, 
  MapPin, 
  CheckCircle, 
  Star,
  Menu,
  X,
  ArrowRight,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

const LandingPage = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [, setLocation] = useLocation();

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const features = [
    {
      icon: <Brain className="w-8 h-8 text-blue-600" />,
      title: "AI-Powered Shipment Recommendations",
      description: "Get intelligent carrier suggestions based on cost, speed, and reliability using machine learning algorithms trained on millions of shipments."
    },
    {
      icon: <Cloud className="w-8 h-8 text-blue-600" />,
      title: "Weather-Aware Route Optimization",
      description: "Avoid delays with real-time weather data integration that automatically adjusts routes to prevent weather-related shipping disruptions."
    },
    {
      icon: <Clock className="w-8 h-8 text-blue-600" />,
      title: "Traffic Delay Prediction",
      description: "Predict and prevent delays with AI-powered traffic analysis that considers historical patterns, current conditions, and special events."
    },
    {
      icon: <Globe className="w-8 h-8 text-blue-600" />,
      title: "Multimodal Freight Tracking",
      description: "Track shipments across air, sea, rail, and road with unified visibility and automated status updates from all transportation modes."
    },
    {
      icon: <Zap className="w-8 h-8 text-blue-600" />,
      title: "Automated Freight Planning",
      description: "Streamline logistics operations with AI-driven planning that optimizes load distribution, carrier selection, and delivery schedules."
    },
    {
      icon: <MapPin className="w-8 h-8 text-blue-600" />,
      title: "Real-Time AI Insights",
      description: "Make data-driven decisions with intelligent analytics that provide actionable insights for cost reduction and efficiency improvements."
    }
  ];

  const testimonials = [
    {
      name: "Sarah Chen",
      title: "Logistics Director",
      company: "Global Supply Solutions",
      content: "FreightMind's AI recommendations reduced our shipping costs by 23% while improving delivery times. The weather-aware routing alone saved us from countless delays.",
      rating: 5
    },
    {
      name: "Michael Rodriguez",
      title: "Operations Manager",
      company: "TransAtlantic Freight",
      content: "The traffic delay prediction feature is a game-changer. We can now proactively reroute shipments and maintain our delivery commitments to customers.",
      rating: 5
    },
    {
      name: "Emma Thompson",
      title: "Supply Chain VP",
      company: "Pacific Manufacturing",
      content: "Implementing FreightMind's multimodal tracking gave us 360-degree visibility. Our customers love the real-time updates and we've cut customer service calls by 40%.",
      rating: 5
    }
  ];

  const faqs = [
    {
      question: "How does FreightMind's AI improve shipping efficiency?",
      answer: "Our AI analyzes millions of data points including weather patterns, traffic conditions, carrier performance, and historical shipping data to recommend optimal routes, carriers, and delivery schedules. This results in 15-30% cost savings and significantly improved delivery times."
    },
    {
      question: "What transportation modes does FreightMind support?",
      answer: "FreightMind supports all major transportation modes including air freight, ocean shipping, rail transport, and road/trucking. Our platform provides unified tracking and management across all modes with real-time visibility."
    },
    {
      question: "How accurate are the delay predictions?",
      answer: "Our AI-powered delay prediction system achieves 92% accuracy by analyzing real-time traffic data, weather conditions, port congestion, and historical patterns. This allows you to proactively manage customer expectations and adjust logistics plans."
    },
    {
      question: "Can FreightMind integrate with existing logistics systems?",
      answer: "Yes, FreightMind offers robust API integrations with major ERP systems, WMS platforms, and carrier networks. Our team provides full implementation support to ensure seamless integration with your existing workflow."
    },
    {
      question: "What kind of ROI can I expect from FreightMind?",
      answer: "Most customers see 20-35% reduction in logistics costs within 3 months, along with improved delivery performance and customer satisfaction. The AI optimization typically pays for itself within the first quarter."
    },
    {
      question: "Is FreightMind suitable for small to medium businesses?",
      answer: "Absolutely. FreightMind scales from small businesses shipping a few packages per week to enterprise clients managing thousands of shipments daily. Our flexible pricing ensures you only pay for what you use."
    }
  ];

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  };

  return (
    <>
      <Helmet>
        <title>FreightMind | AI-powered Freight & Logistics Management Platform</title>
        <meta name="description" content="Optimize shipments, predict delays, and enhance logistics efficiency with FreightMind's AI-powered logistics & freight management SaaS platform." />
        <meta name="keywords" content="AI logistics, freight management, shipment tracking, supply chain optimization, logistics software, freight planning" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://freightmind.com" />
        
        {/* Open Graph Meta Tags */}
        <meta property="og:title" content="FreightMind | AI-powered Freight & Logistics Management Platform" />
        <meta property="og:description" content="Optimize shipments, predict delays, and enhance logistics efficiency with FreightMind's AI-powered logistics & freight management SaaS platform." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://freightmind.com" />
        <meta property="og:image" content="https://freightmind.com/og-image.jpg" />
        <meta property="og:site_name" content="FreightMind" />
        
        {/* Twitter Card Meta Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="FreightMind | AI-powered Freight & Logistics Management Platform" />
        <meta name="twitter:description" content="Optimize shipments, predict delays, and enhance logistics efficiency with FreightMind's AI-powered logistics & freight management SaaS platform." />
        <meta name="twitter:image" content="https://freightmind.com/twitter-image.jpg" />
        <meta name="twitter:site" content="@FreightMind" />
        
        {/* Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
        
        {/* Additional Meta Tags */}
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="theme-color" content="#2563eb" />
      </Helmet>

      <div className="min-h-screen bg-white">
        {/* Navigation */}
        <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <h2 className="text-2xl font-bold text-blue-600">FreightMind</h2>
                </div>
              </div>
              
              <div className="hidden md:block">
                <div className="ml-10 flex items-baseline space-x-8">
                  <a href="#features" className="text-gray-600 hover:text-blue-600 px-3 py-2 text-sm font-medium transition-colors">Features</a>
                  <a href="#testimonials" className="text-gray-600 hover:text-blue-600 px-3 py-2 text-sm font-medium transition-colors">Testimonials</a>
                  <a href="#faq" className="text-gray-600 hover:text-blue-600 px-3 py-2 text-sm font-medium transition-colors">FAQ</a>
                  <a href="#contact" className="text-gray-600 hover:text-blue-600 px-3 py-2 text-sm font-medium transition-colors">Contact</a>
                  <button 
                    onClick={() => setLocation('/login')}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    Get Started
                  </button>
                </div>
              </div>
              
              <div className="md:hidden">
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="text-gray-600 hover:text-blue-600 p-2"
                >
                  {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </div>
            </div>
          </div>
          
          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden bg-white border-t border-gray-200">
              <div className="px-2 pt-2 pb-3 space-y-1">
                <a href="#features" className="block px-3 py-2 text-gray-600 hover:text-blue-600 font-medium">Features</a>
                <a href="#testimonials" className="block px-3 py-2 text-gray-600 hover:text-blue-600 font-medium">Testimonials</a>
                <a href="#faq" className="block px-3 py-2 text-gray-600 hover:text-blue-600 font-medium">FAQ</a>
                <a href="#contact" className="block px-3 py-2 text-gray-600 hover:text-blue-600 font-medium">Contact</a>
                <button 
                  onClick={() => setLocation('/login')}
                  className="w-full mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Get Started
                </button>
              </div>
            </div>
          )}
        </nav>

        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-blue-50 to-indigo-100 py-20 lg:py-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                AI-Powered <span className="text-blue-600">Logistics</span><br />
                <span className="text-blue-600">Optimization</span> Platform
              </h1>
              <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
                Reduce shipping costs by 30%, predict delays with 92% accuracy, and optimize freight operations with intelligent AI recommendations across all transportation modes.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <button 
                  onClick={() => setLocation('/login')}
                  className="bg-blue-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors shadow-lg flex items-center gap-2"
                >
                  Start Free Trial <ArrowRight className="w-5 h-5" />
                </button>
                <button className="border-2 border-gray-300 text-gray-700 px-8 py-4 rounded-lg text-lg font-semibold hover:border-blue-600 hover:text-blue-600 transition-colors">
                  Watch Demo
                </button>
              </div>
              <p className="mt-6 text-sm text-gray-500">No credit card required • 14-day free trial • Cancel anytime</p>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Intelligent Logistics Powered by AI
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Transform your freight operations with cutting-edge artificial intelligence that learns, adapts, and optimizes every aspect of your supply chain.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <div key={index} className="bg-white p-6 rounded-xl shadow-md border border-gray-100 hover:shadow-lg transition-shadow">
                  <div className="mb-4">{feature.icon}</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section id="testimonials" className="py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Trusted by Logistics Leaders Worldwide
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                See how FreightMind's AI technology is revolutionizing supply chain operations for companies of all sizes.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {testimonials.map((testimonial, index) => (
                <div key={index} className="bg-white p-6 rounded-xl shadow-md">
                  <div className="flex mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <blockquote className="text-gray-700 mb-4 italic leading-relaxed">
                    "{testimonial.content}"
                  </blockquote>
                  <div>
                    <div className="font-semibold text-gray-900">{testimonial.name}</div>
                    <div className="text-sm text-gray-600">{testimonial.title}</div>
                    <div className="text-sm text-blue-600">{testimonial.company}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="py-20 bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Frequently Asked Questions
              </h2>
              <p className="text-xl text-gray-600">
                Everything you need to know about FreightMind's AI-powered logistics platform.
              </p>
            </div>
            
            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <div key={index} className="border border-gray-200 rounded-lg">
                  <button
                    onClick={() => toggleFaq(index)}
                    className="w-full px-6 py-4 text-left flex justify-between items-center hover:bg-gray-50 transition-colors"
                  >
                    <h3 className="text-lg font-semibold text-gray-900">{faq.question}</h3>
                    {openFaq === index ? (
                      <ChevronUp className="w-5 h-5 text-gray-500" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-500" />
                    )}
                  </button>
                  {openFaq === index && (
                    <div className="px-6 pb-4">
                      <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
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
              Ready to Transform Your Logistics Operations?
            </h2>
            <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
              Join thousands of companies using FreightMind's AI to reduce costs, improve efficiency, and deliver exceptional customer experiences.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={() => setLocation('/login')}
                className="bg-white text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-50 transition-colors shadow-lg flex items-center justify-center gap-2"
              >
                Start Free Trial <ArrowRight className="w-5 h-5" />
              </button>
              <button className="border-2 border-white text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors">
                Schedule Demo
              </button>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer id="contact" className="bg-gray-900 text-white py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="md:col-span-2">
                <h3 className="text-2xl font-bold text-blue-400 mb-4">FreightMind</h3>
                <p className="text-gray-300 mb-4 max-w-md">
                  The leading AI-powered logistics platform helping companies optimize their freight operations and reduce shipping costs.
                </p>
                <div className="text-gray-300">
                  <p>Email: contact@freightmind.com</p>
                  <p>Phone: +1 (555) 123-4567</p>
                </div>
              </div>
              
              <div>
                <h4 className="text-lg font-semibold mb-4">Product</h4>
                <ul className="space-y-2 text-gray-300">
                  <li><a href="#features" className="hover:text-blue-400 transition-colors">Features</a></li>
                  <li><a href="#" className="hover:text-blue-400 transition-colors">Pricing</a></li>
                  <li><a href="#" className="hover:text-blue-400 transition-colors">API Documentation</a></li>
                  <li><a href="#" className="hover:text-blue-400 transition-colors">Integrations</a></li>
                </ul>
              </div>
              
              <div>
                <h4 className="text-lg font-semibold mb-4">Company</h4>
                <ul className="space-y-2 text-gray-300">
                  <li><a href="#" className="hover:text-blue-400 transition-colors">About Us</a></li>
                  <li><a href="#" className="hover:text-blue-400 transition-colors">Careers</a></li>
                  <li><a href="#" className="hover:text-blue-400 transition-colors">Privacy Policy</a></li>
                  <li><a href="#" className="hover:text-blue-400 transition-colors">Terms of Service</a></li>
                </ul>
              </div>
            </div>
            
            <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
              <p>&copy; 2024 FreightMind. All rights reserved. Revolutionizing logistics with artificial intelligence.</p>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
};

export default LandingPage;