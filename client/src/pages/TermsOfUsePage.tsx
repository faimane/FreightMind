import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";

export default function TermsOfUsePage() {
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
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Terms of Use for FreightMind</h1>
          <p className="text-gray-600 dark:text-gray-300 mb-2">Effective Date: June 15, 2025</p>
          <p className="text-gray-600 dark:text-gray-300 mb-8">Operated by: US High-Tech Conception LLC ("USHTC LLC")</p>
          <p className="text-gray-600 dark:text-gray-300 mb-8">Contact Email: <a href="mailto:support@freightmind.co" className="text-blue-600 hover:text-blue-700">support@freightmind.co</a></p>

          <div className="space-y-8">
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">1. Acceptance of Terms</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                By accessing or using FreightMind ("Service"), you agree to be bound by these Terms of Use ("Terms"), as well as our Privacy Policy. If you do not agree to these Terms, do not use our Service.
              </p>
              <p className="text-gray-700 leading-relaxed">
                These Terms govern your use of all features of FreightMind, including web, mobile, and API-based services provided by USHTC LLC.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">2. Eligibility</h2>
              <p className="text-gray-700 leading-relaxed">
                You must be at least 18 years old or the legal age of majority in your jurisdiction to use FreightMind. By using the Service, you represent and warrant that you meet this requirement.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">3. Account Registration and Security</h2>
              <p className="text-gray-700 leading-relaxed mb-4">You are responsible for:</p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700 mb-4">
                <li>Providing accurate and complete registration information</li>
                <li>Maintaining the confidentiality of your account credentials</li>
                <li>All activities under your account</li>
              </ul>
              <p className="text-gray-700 leading-relaxed">
                Notify us immediately at <a href="mailto:support@freightmind.co" className="text-blue-600 hover:text-blue-700">support@freightmind.co</a> if you suspect unauthorized use.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">4. User Responsibilities</h2>
              <p className="text-gray-700 leading-relaxed mb-4">You agree not to:</p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700 mb-4">
                <li>Use FreightMind for any unlawful or fraudulent purpose</li>
                <li>Attempt to interfere with or compromise the system integrity or security</li>
                <li>Scrape, extract, or index the Service or its data without written consent</li>
                <li>Violate the intellectual property rights of others</li>
              </ul>
              <p className="text-gray-700 leading-relaxed">
                You are responsible for all content and actions made through your FreightMind account.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">5. Subscription and Billing</h2>
              <p className="text-gray-700 leading-relaxed mb-4">FreightMind offers paid subscription plans. By subscribing, you agree to:</p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700 mb-4">
                <li>Pay all applicable fees</li>
                <li>Allow recurring billing via the selected payment method (Stripe, PayPal)</li>
                <li>Notify us of billing discrepancies within 30 days</li>
              </ul>
              <p className="text-gray-700 leading-relaxed">
                We reserve the right to suspend or terminate access for non-payment.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">6. Intellectual Property</h2>
              <p className="text-gray-700 leading-relaxed">
                All materials, trademarks, software, and content provided by FreightMind are owned by USHTC LLC or its licensors. You may not copy, reproduce, distribute, or create derivative works without our written consent.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">7. Termination</h2>
              <p className="text-gray-700 leading-relaxed">
                We reserve the right to suspend or terminate your access to FreightMind at any time, with or without cause. You may also cancel your subscription or account at any time.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">8. Limitation of Liability</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                FreightMind is provided "as is" and "as available." To the maximum extent permitted by law:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700">
                <li>We disclaim all warranties (express or implied)</li>
                <li>We are not liable for any indirect, incidental, or consequential damages</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">9. Indemnification</h2>
              <p className="text-gray-700 leading-relaxed">
                You agree to indemnify, defend, and hold harmless USHTC LLC and its affiliates from any claims, damages, or liabilities arising from your use of the Service or violation of these Terms.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">10. Governing Law and Dispute Resolution</h2>
              <p className="text-gray-700 leading-relaxed">
                These Terms are governed by the laws of the State of Wyoming, USA. Any disputes shall be resolved through binding arbitration or small claims court in Sheridan County, Wyoming.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">11. Changes to Terms</h2>
              <p className="text-gray-700 leading-relaxed">
                We may revise these Terms at any time. We will notify you via email or app notice. Continued use of FreightMind after such updates constitutes acceptance of the changes.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">12. Contact Us</h2>
              <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
                <p className="text-gray-900 font-medium mb-2">US High-Tech Conception LLC</p>
                <p className="text-gray-700 mb-2">N Gould St Ste R, Sheridan, WY 82801</p>
                <p className="text-gray-700">Email: <a href="mailto:support@freightmind.co" className="text-blue-600 hover:text-blue-700 font-medium">support@freightmind.co</a></p>
              </div>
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