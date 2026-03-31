import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";

export default function RefundPolicyPage() {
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Refund &amp; Cancellation Policy</h1>
          <p className="text-gray-600 mb-2">Effective Date: June 15, 2025</p>
          <p className="text-gray-600 mb-8">Operated by: US High-Tech Conception LLC ("USHTC LLC")</p>
          <p className="text-gray-600 mb-8">
            Contact Email:{" "}
            <a href="mailto:support@freightmind.co" className="text-blue-600 hover:text-blue-700">
              support@freightmind.co
            </a>
          </p>

          <div className="space-y-8">
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">1. Cancellation Policy</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                You may cancel your FreightMind subscription at any time directly from your account dashboard under
                <strong> Settings &gt; Subscription</strong>. No action is required beyond submitting the cancellation
                request through your dashboard.
              </p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700">
                <li>
                  Cancellation takes effect at the end of your current billing period. You will retain full access to
                  all features until that date.
                </li>
                <li>
                  No partial refunds are issued for unused days remaining in the billing period after cancellation.
                </li>
                <li>
                  Annual plan subscribers who cancel mid-year will retain access through the end of the paid annual
                  term but will not receive a prorated refund for the unused months.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">2. Free Trial</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                FreightMind offers a <strong>30-day free trial</strong> for all new accounts. No credit card is
                required to start your trial.
              </p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700">
                <li>
                  If you cancel before the trial period ends, you will not be charged anything.
                </li>
                <li>
                  If you do not cancel before the trial ends, your chosen subscription plan will automatically begin
                  and your payment method will be charged.
                </li>
                <li>
                  Each account is eligible for one free trial. Creating multiple accounts to obtain additional trial
                  periods violates our Terms of Service.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">3. Refund Policy</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                As a general rule, all charges for FreightMind subscriptions are non-refundable once the billing
                period has begun. However, we will issue a full refund in the following exceptional circumstances:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700 mb-4">
                <li>
                  <strong>Billing error:</strong> A duplicate charge or incorrect amount was applied to your account
                  due to a technical error on our part.
                </li>
                <li>
                  <strong>Service unavailability:</strong> The FreightMind platform was unavailable or non-functional
                  for more than <strong>72 consecutive hours</strong> during your billing period due to an issue on
                  our end.
                </li>
              </ul>
              <p className="text-gray-700 leading-relaxed">
                To request a refund, email{" "}
                <a href="mailto:support@freightmind.co" className="text-blue-600 hover:text-blue-700">
                  support@freightmind.co
                </a>{" "}
                within <strong>7 days of the charge date</strong>. Include your account email, the charge amount, the
                date of the charge, and a brief description of the issue. Refunds are typically processed within
                5–10 business days.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">4. AWS Marketplace Subscribers</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                If you subscribed to FreightMind through the <strong>AWS Marketplace</strong>, billing and payment
                processing are managed directly by Amazon Web Services. The following applies to your subscription:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700 mb-4">
                <li>
                  All charges appear on your AWS bill and are subject to the{" "}
                  <a
                    href="https://aws.amazon.com/marketplace/help/200900820"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700"
                  >
                    AWS Marketplace Refund Policy
                  </a>
                  .
                </li>
                <li>
                  Refund requests for AWS Marketplace purchases must be submitted through the{" "}
                  <strong>AWS Marketplace portal</strong> or by contacting{" "}
                  <a
                    href="https://aws.amazon.com/contact-us/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700"
                  >
                    AWS Support
                  </a>
                  . FreightMind is unable to process billing-related requests for AWS Marketplace subscriptions
                  directly.
                </li>
                <li>
                  To cancel your FreightMind subscription purchased via AWS Marketplace, navigate to your{" "}
                  <strong>AWS Console &gt; AWS Marketplace &gt; Manage Subscriptions</strong> and cancel from there.
                </li>
              </ul>
              <p className="text-gray-700 leading-relaxed">
                For technical support or account-related questions (not billing), AWS Marketplace subscribers may
                still contact us at{" "}
                <a href="mailto:support@freightmind.co" className="text-blue-600 hover:text-blue-700">
                  support@freightmind.co
                </a>
                .
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">5. Plan Downgrades</h2>
              <p className="text-gray-700 leading-relaxed">
                You may downgrade your plan at any time. The downgrade will take effect at the start of your next
                billing period. No refund is issued for the difference in price for the current billing period.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">6. Contact Us</h2>
              <p className="text-gray-700 leading-relaxed">
                For any questions about this policy or to request a review of your charge, please contact our support
                team at{" "}
                <a href="mailto:support@freightmind.co" className="text-blue-600 hover:text-blue-700">
                  support@freightmind.co
                </a>
                . We aim to respond to all inquiries within 2 business days.
              </p>
            </section>
          </div>

          <p className="text-sm text-gray-500 mt-10 pt-6 border-t border-gray-200">
            Last updated: June 15, 2025. FreightMind reserves the right to update this policy at any time. Changes
            will be communicated via email and posted on this page.
          </p>
        </div>
      </div>
    </div>
  );
}
