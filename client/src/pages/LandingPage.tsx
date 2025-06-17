import React from 'react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0f172a] text-white font-sans">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-[#0f172a] to-[#1e293b] text-white py-20 px-6 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold mb-6 tracking-wide">
            <span className="text-white">Smart</span>{' '}
            <span className="text-transparent bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text">
              Logistics
            </span>{' '}
            <span className="text-transparent bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text">
              Management
            </span>
          </h1>
          <p className="text-lg sm:text-xl max-w-2xl mx-auto text-slate-300 mb-8 leading-relaxed">
            Streamline your freight operations with intelligent tracking, route optimization, and automated logistics management powered by cutting-edge AI technology.
          </p>
          <div className="flex justify-center gap-4 flex-wrap">
            <button className="bg-gradient-to-r from-cyan-500 to-blue-600 px-8 py-4 rounded-full font-bold text-white hover:from-cyan-600 hover:to-blue-700 shadow-lg transition-all hover:scale-105 transform">
              Get Started →
            </button>
            <button className="border-2 border-white px-8 py-4 rounded-full text-white hover:bg-white hover:text-[#0f172a] transition-all hover:scale-105 transform font-medium">
              Learn More
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-[#111827] text-white py-16 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 tracking-wide">
            Intelligent Logistics Powered by{' '}
            <span className="text-transparent bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text">
              AI
            </span>
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto mb-12 text-lg">
            Transform your freight operations with cutting-edge artificial intelligence that learns, adapts, and optimizes every aspect of your supply chain.
          </p>
          <div className="grid sm:grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="bg-[#1f2937] p-8 rounded-xl shadow-lg hover:shadow-2xl transition-all hover:scale-105 transform border border-gray-700 hover:border-cyan-500/50 group">
              <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">🧠</div>
              <h3 className="font-bold text-xl mb-3 text-white">Smart Route Planning</h3>
              <p className="text-slate-400 leading-relaxed">
                Optimize delivery routes with intelligent algorithms that consider real-time traffic, weather conditions, and operational constraints to reduce costs and improve efficiency.
              </p>
            </div>
            <div className="bg-[#1f2937] p-8 rounded-xl shadow-lg hover:shadow-2xl transition-all hover:scale-105 transform border border-gray-700 hover:border-cyan-500/50 group">
              <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">🌐</div>
              <h3 className="font-bold text-xl mb-3 text-white">Real-Time Tracking</h3>
              <p className="text-slate-400 leading-relaxed">
                Track shipments across multiple transportation modes with live GPS updates, automated notifications, and comprehensive visibility throughout the entire supply chain.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="bg-[#0f172a] text-white py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-4 tracking-wide">
            Frequently Asked Questions
          </h2>
          <p className="text-slate-400 text-center mb-12 text-lg">
            Everything you need to know about FreightMind's AI-powered logistics platform.
          </p>
          <div className="space-y-4">
            {[
              {
                question: "How does FreightMind's AI improve shipping efficiency?",
                answer: "Our AI algorithms analyze historical data, real-time conditions, and predictive models to optimize routes, reduce delays, and minimize costs. The system continuously learns from your operations to provide increasingly accurate recommendations."
              },
              {
                question: "What transportation modes does FreightMind support?",
                answer: "FreightMind supports all major transportation modes including trucking, rail, air cargo, and ocean freight. Our platform provides unified visibility and management across your entire multimodal supply chain network."
              },
              {
                question: "How accurate are the delay predictions?",
                answer: "Our AI-powered delay prediction system achieves 94% accuracy by analyzing weather patterns, traffic data, port congestion, and historical performance. This allows you to proactively manage disruptions and keep customers informed."
              },
              {
                question: "Can FreightMind integrate with existing logistics systems?",
                answer: "Yes, FreightMind offers comprehensive API integrations with leading ERP, WMS, and TMS systems. Our platform is designed to seamlessly connect with your existing technology stack without disrupting current operations."
              }
            ].map((faq, i) => (
              <details key={i} className="bg-[#1f2937] p-6 rounded-xl border border-gray-700 hover:border-cyan-500/30 transition-all group">
                <summary className="cursor-pointer text-lg font-medium text-white hover:text-cyan-400 transition-colors flex items-center justify-between">
                  {faq.question}
                  <span className="ml-4 text-cyan-500 group-open:rotate-180 transition-transform">▼</span>
                </summary>
                <p className="text-slate-400 mt-4 leading-relaxed pl-4 border-l-2 border-cyan-500/30">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white py-20 px-6 text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6 tracking-wide">
            Ready to Transform Your Logistics Operations?
          </h2>
          <p className="max-w-2xl mx-auto text-white/90 mb-8 text-lg leading-relaxed">
            Join thousands of companies using FreightMind's AI to reduce costs, improve efficiency, and deliver exceptional customer experiences across their supply chain.
          </p>
          <div className="flex justify-center gap-4 flex-wrap">
            <button className="bg-white text-blue-600 px-8 py-4 rounded-full font-bold hover:bg-slate-100 transition-all hover:scale-105 transform shadow-lg">
              Start Free Trial →
            </button>
            <button className="border-2 border-white px-8 py-4 rounded-full text-white hover:bg-white hover:text-blue-600 transition-all hover:scale-105 transform font-medium">
              Schedule Demo
            </button>
          </div>
        </div>
      </section>

      {/* Footer Section */}
      <footer className="bg-[#0e0e10] text-slate-400 text-sm py-12 px-6">
        <div className="max-w-6xl mx-auto grid sm:grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <h3 className="text-white text-xl font-bold mb-4 tracking-wide">
              <span className="text-transparent bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text">
                FreightMind
              </span>
            </h3>
            <p className="leading-relaxed max-w-sm">
              The leading AI-powered logistics platform designed to reduce freight costs, streamline operations, and transform your supply chain efficiency.
            </p>
            <div className="space-y-2">
              <p className="text-xs">
                <span className="text-slate-300">Email:</span> contact@freightmind.com
              </p>
              <p className="text-xs">
                <span className="text-slate-300">Phone:</span> +1 (555) 123-4567
              </p>
            </div>
          </div>
          
          <div>
            <h4 className="text-white font-semibold mb-4 text-base">Product</h4>
            <ul className="space-y-3">
              <li>
                <a href="#features" className="hover:text-white transition-colors hover:text-cyan-400">
                  Features
                </a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-white transition-colors hover:text-cyan-400">
                  Pricing
                </a>
              </li>
              <li>
                <a href="#integrations" className="hover:text-white transition-colors hover:text-cyan-400">
                  Integrations
                </a>
              </li>
              <li>
                <a href="#api" className="hover:text-white transition-colors hover:text-cyan-400">
                  API Documentation
                </a>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-semibold mb-4 text-base">Company</h4>
            <ul className="space-y-3">
              <li>
                <a href="#about" className="hover:text-white transition-colors hover:text-cyan-400">
                  About Us
                </a>
              </li>
              <li>
                <a href="#careers" className="hover:text-white transition-colors hover:text-cyan-400">
                  Careers
                </a>
              </li>
              <li>
                <a href="#privacy" className="hover:text-white transition-colors hover:text-cyan-400">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#terms" className="hover:text-white transition-colors hover:text-cyan-400">
                  Terms of Use
                </a>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="max-w-6xl mx-auto mt-8 pt-8 border-t border-gray-800">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-xs text-slate-500">
              © 2024 FreightMind. All rights reserved.
            </p>
            <div className="flex gap-6">
              <a href="#twitter" className="text-slate-500 hover:text-cyan-400 transition-colors">
                Twitter
              </a>
              <a href="#linkedin" className="text-slate-500 hover:text-cyan-400 transition-colors">
                LinkedIn
              </a>
              <a href="#github" className="text-slate-500 hover:text-cyan-400 transition-colors">
                GitHub
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}