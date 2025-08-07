import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <Link href="/" className="inline-flex items-center text-blue-600 hover:text-blue-700 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to FreightMind
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Privacy Policy for FreightMind</h1>
          <p className="text-gray-600 dark:text-gray-300 mb-2">Effective Date: June 15, 2025</p>
          <p className="text-gray-600 dark:text-gray-300 mb-8">Operated by: US High-Tech Conception LLC ("USHTC LLC")</p>
          <p className="text-gray-600 dark:text-gray-300 mb-8">Contact Email: <a href="mailto:support@freightmind.co" className="text-blue-600 hover:text-blue-700">support@freightmind.co</a></p>

          <div className="space-y-8">
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">1. Introduction</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                This Privacy Policy explains how USHTC LLC ("we," "us," "our") collects, uses, shares, and protects information when you use the FreightMind application, platform, and services (collectively, the "Service"). FreightMind is a global logistics management platform designed for users worldwide, including residents of the European Economic Area (EEA) and California, United States.
              </p>
              <p className="text-gray-700 leading-relaxed">
                We are fully committed to safeguarding the privacy and data protection rights of our users, and this policy reflects our compliance with global data privacy laws, including the General Data Protection Regulation (GDPR), the California Consumer Privacy Act (CCPA), the California Privacy Rights Act (CPRA), and other relevant laws.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">2. Scope and Legal Compliance</h2>
              <p className="text-gray-700 leading-relaxed mb-4">This policy applies to all users of FreightMind worldwide. We adhere to:</p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700 mb-4">
                <li>GDPR (EU Regulation 2016/679) for EU/EEA residents</li>
                <li>UK GDPR and Data Protection Act 2018 for UK residents</li>
                <li>CCPA/CPRA for California residents</li>
                <li>CalOPPA for online privacy in California</li>
                <li>PIPEDA for Canadian users</li>
              </ul>
              <p className="text-gray-700 leading-relaxed">
                We are headquartered in the United States but operate internationally. If you access FreightMind from outside the United States, you agree to the transfer of your information to our U.S. servers and processing in accordance with this policy.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">3. Information We Collect</h2>
              
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-3">3.1 Information You Provide to Us:</h3>
                <ul className="list-disc pl-6 space-y-2 text-gray-700">
                  <li><strong>Account Registration:</strong> Full name, email address, phone number, company name, and password.</li>
                  <li><strong>Profile Information:</strong> Shipping preferences, location, industry segment.</li>
                  <li><strong>Payment Data:</strong> Credit card or other payment details collected securely via third-party payment processors (e.g., Stripe, PayPal).</li>
                  <li><strong>Communication Data:</strong> Customer support inquiries, surveys, feedback, or direct communications.</li>
                </ul>
              </div>

              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-3">3.2 Automatically Collected Data:</h3>
                <ul className="list-disc pl-6 space-y-2 text-gray-700">
                  <li><strong>Log Information:</strong> IP address, browser type, operating system, referring URLs, device ID, and crash reports.</li>
                  <li><strong>Usage Data:</strong> Features used, actions taken, time spent, navigation patterns.</li>
                  <li><strong>Cookies and Similar Technologies:</strong> Session identifiers, analytics cookies, advertising cookies.</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">3.3 Location Data:</h3>
                <p className="text-gray-700 leading-relaxed">
                  FreightMind may collect precise or approximate location data to provide logistics tracking and route optimization, but only with user consent.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">4. How We Use Your Information</h2>
              <p className="text-gray-700 leading-relaxed mb-4">We use collected data to:</p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700">
                <li><strong>Provide and Manage the Service:</strong> User authentication, order processing, shipment tracking, customer communication.</li>
                <li><strong>Improve and Personalize Experience:</strong> Data-driven UX enhancements, language settings, AI-based logistics recommendations.</li>
                <li><strong>Communicate With You:</strong> Service updates, announcements, and customer service support.</li>
                <li><strong>Process Payments:</strong> Facilitate secure transactions via third-party processors.</li>
                <li><strong>Marketing and Promotions:</strong> Send newsletters or promotional content (with opt-in consent).</li>
                <li><strong>Compliance and Legal Obligations:</strong> Detect fraud, resolve disputes, enforce terms of service, and comply with applicable laws.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">5. Legal Basis for Processing (Under GDPR)</h2>
              <p className="text-gray-700 leading-relaxed mb-4">For users in the EEA and UK, our legal bases for collecting and using personal information include:</p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700">
                <li><strong>Consent:</strong> When you agree to data processing.</li>
                <li><strong>Contractual Necessity:</strong> When processing is required to fulfill a contract with you.</li>
                <li><strong>Legal Obligation:</strong> When required by law.</li>
                <li><strong>Legitimate Interests:</strong> When processing is necessary for our business interests and does not override your rights.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">6. Data Sharing and Transfers</h2>
              <p className="text-gray-700 leading-relaxed mb-4">We may share your data with:</p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700 mb-4">
                <li><strong>Service Providers:</strong> Cloud hosting (AWS), payment processors (Stripe, PayPal), analytics (Google Analytics, Sentry), email delivery services (Amazon SES).</li>
                <li><strong>Legal and Regulatory Authorities:</strong> When required by law, court order, or government request.</li>
                <li><strong>Business Transfers:</strong> If FreightMind is involved in a merger, acquisition, or asset sale, your data may be transferred as part of that transaction.</li>
              </ul>
              <p className="text-gray-700 leading-relaxed">
                All international data transfers from the EEA are conducted under appropriate safeguards, including Standard Contractual Clauses approved by the European Commission.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">7. Your Rights and Choices</h2>
              
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-3">7.1 EU/UK Residents (GDPR):</h3>
                <ul className="list-disc pl-6 space-y-2 text-gray-700">
                  <li><strong>Access:</strong> You can request a copy of the personal data we hold.</li>
                  <li><strong>Rectification:</strong> You can request corrections to inaccurate data.</li>
                  <li><strong>Erasure:</strong> You can request deletion of your data ("right to be forgotten").</li>
                  <li><strong>Restriction:</strong> You can request that we limit the processing of your data.</li>
                  <li><strong>Portability:</strong> You can receive your data in a machine-readable format.</li>
                  <li><strong>Objection:</strong> You can object to processing based on legitimate interest.</li>
                </ul>
              </div>

              <div className="mb-4">
                <h3 className="text-lg font-medium text-gray-900 mb-3">7.2 California Residents (CCPA/CPRA):</h3>
                <ul className="list-disc pl-6 space-y-2 text-gray-700">
                  <li><strong>Right to Know:</strong> You can request what categories of data we collect and share.</li>
                  <li><strong>Right to Delete:</strong> You may request that we delete your personal information.</li>
                  <li><strong>Right to Opt-Out:</strong> You may opt-out of the sale or sharing of your data.</li>
                  <li><strong>Non-Discrimination:</strong> You have the right not to be discriminated against for exercising your privacy rights.</li>
                </ul>
              </div>

              <p className="text-gray-700 leading-relaxed">
                Requests can be submitted by emailing: <a href="mailto:support@freightmind.co" className="text-blue-600 hover:text-blue-700 font-medium">support@freightmind.co</a>
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">8. Data Retention</h2>
              <p className="text-gray-700 leading-relaxed mb-4">We retain personal data only as long as necessary to:</p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700 mb-4">
                <li>Provide our services</li>
                <li>Comply with legal obligations</li>
                <li>Resolve disputes</li>
                <li>Enforce agreements</li>
              </ul>
              <p className="text-gray-700 leading-relaxed">
                After these periods, data is either deleted or anonymized.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">9. Security Practices</h2>
              <p className="text-gray-700 leading-relaxed mb-4">We implement appropriate administrative, technical, and physical safeguards to protect your data, including:</p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700 mb-4">
                <li><strong>Encryption:</strong> HTTPS encryption for data in transit.</li>
                <li><strong>Access Controls:</strong> Role-based permissions for internal data access.</li>
                <li><strong>Regular Audits:</strong> Periodic security testing and monitoring.</li>
                <li><strong>Incident Response:</strong> A structured response plan for security incidents.</li>
              </ul>
              <p className="text-gray-700 leading-relaxed">
                Despite these measures, no internet-based service can guarantee absolute security.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">10. Children's Privacy</h2>
              <p className="text-gray-700 leading-relaxed">
                FreightMind is not intended for children under the age of 16 (or 13 in the U.S.). We do not knowingly collect personal information from minors. If we become aware that a child's data has been collected without parental consent, we will take steps to delete it.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">11. Cookies and Tracking</h2>
              <p className="text-gray-700 leading-relaxed mb-4">We use cookies and similar technologies for:</p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700 mb-4">
                <li>Session Management</li>
                <li>Analytics and Performance Tracking</li>
                <li>Marketing and Retargeting</li>
              </ul>
              <p className="text-gray-700 leading-relaxed">
                You may manage cookie preferences using browser settings or in-app controls. European users will see a cookie consent banner on first use.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">12. Third-Party Links</h2>
              <p className="text-gray-700 leading-relaxed">
                Our platform may contain links to third-party websites and services. We are not responsible for the privacy practices of those websites. We recommend reading their privacy policies before interacting with them.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">13. Policy Updates</h2>
              <p className="text-gray-700 leading-relaxed">
                We may update this policy periodically. Any changes will be communicated via email or app notification. The "Effective Date" at the top will be updated accordingly.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">14. Contact Us</h2>
              <p className="text-gray-700 leading-relaxed mb-4">For questions or data-related inquiries, please contact:</p>
              <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
                <p className="text-gray-900 font-medium mb-2">US High-Tech Conception LLC</p>
                <p className="text-gray-700 mb-2">Email: <a href="mailto:support@freightmind.co" className="text-blue-600 hover:text-blue-700 font-medium">support@freightmind.co</a></p>
                <p className="text-gray-700 mb-4">Mailing Address: N Gould St Ste R, Sheridan, WY 82801, USA</p>
                <p className="text-gray-700 text-sm">
                  You may also file complaints with your local data protection authority if you are in the EEA or UK.
                </p>
              </div>
            </section>

            <section className="bg-blue-50 p-6 rounded-lg border border-blue-200">
              <p className="text-gray-900 font-medium text-center">
                Thank you for trusting FreightMind with your logistics data. We are committed to protecting your privacy and earning your continued confidence.
              </p>
            </section>
          </div>

          <div className="mt-12 pt-8 border-t border-gray-200">
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
              Last updated: June 15, 2025 | © 2025 US High-Tech Conception LLC. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}