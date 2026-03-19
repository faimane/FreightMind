import { useState } from "react";
import { X, CheckCircle, Loader2, Building2, Users, Globe, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ContactSalesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const fleetSizeOptions = [
  "1–10 trucks",
  "11–50 trucks",
  "51–150 trucks",
  "150+ trucks",
];

const countryOptions = [
  "Morocco",
  "Spain",
  "Italy",
  "France",
  "Australia",
  "USA",
  "UAE",
  "Other",
];

export default function ContactSalesModal({ isOpen, onClose }: ContactSalesModalProps) {
  const [form, setForm] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    fleetSize: "",
    country: "",
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState("");

  if (!isOpen) return null;

  function validate() {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Full name is required";
    if (!form.company.trim()) e.company = "Company name is required";
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = "Valid email is required";
    if (!form.fleetSize) e.fleetSize = "Fleet size is required";
    if (!form.country) e.country = "Country is required";
    return e;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setLoading(true);
    setServerError("");

    try {
      const res = await fetch("/api/contact-sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Request failed");
      setSuccess(true);
    } catch {
      setServerError("Something went wrong, please try again.");
    } finally {
      setLoading(false);
    }
  }

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => { const n = { ...e }; delete n[field]; return n; });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-[#0F172A] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0EA5E9]/20 to-[#F97316]/10 border-b border-slate-700 px-6 py-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">Contact Sales</h2>
            <p className="text-slate-400 text-sm mt-0.5">Tell us about your fleet — we'll be in touch within 24h</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {success ? (
            <div className="flex flex-col items-center text-center py-8">
              <CheckCircle className="w-14 h-14 text-[#0EA5E9] mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">We'll contact you within 24 hours</h3>
              <p className="text-slate-400 text-sm mb-6">
                Our sales team will reach out to discuss your Enterprise plan options.
              </p>
              <Button onClick={onClose} className="bg-[#0EA5E9] hover:bg-[#0284c7] text-white">
                Close
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-slate-300 text-sm mb-1.5 block">Full Name *</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => set("name", e.target.value)}
                    placeholder="John Smith"
                    className="bg-slate-800 border-slate-600 text-white placeholder-slate-500 focus:border-[#0EA5E9]"
                  />
                  {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
                </div>
                <div>
                  <Label className="text-slate-300 text-sm mb-1.5 block">Company Name *</Label>
                  <Input
                    value={form.company}
                    onChange={(e) => set("company", e.target.value)}
                    placeholder="Acme Logistics"
                    className="bg-slate-800 border-slate-600 text-white placeholder-slate-500 focus:border-[#0EA5E9]"
                  />
                  {errors.company && <p className="text-red-400 text-xs mt-1">{errors.company}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-slate-300 text-sm mb-1.5 block">Email *</Label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => set("email", e.target.value)}
                    placeholder="john@company.com"
                    className="bg-slate-800 border-slate-600 text-white placeholder-slate-500 focus:border-[#0EA5E9]"
                  />
                  {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
                </div>
                <div>
                  <Label className="text-slate-300 text-sm mb-1.5 block">Phone</Label>
                  <Input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => set("phone", e.target.value)}
                    placeholder="+1 555 000 0000"
                    className="bg-slate-800 border-slate-600 text-white placeholder-slate-500 focus:border-[#0EA5E9]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-slate-300 text-sm mb-1.5 block">Fleet Size *</Label>
                  <Select value={form.fleetSize} onValueChange={(v) => set("fleetSize", v)}>
                    <SelectTrigger className="bg-slate-800 border-slate-600 text-white focus:border-[#0EA5E9]">
                      <SelectValue placeholder="Select fleet size" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-600">
                      {fleetSizeOptions.map((o) => (
                        <SelectItem key={o} value={o} className="text-white hover:bg-slate-700">{o}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.fleetSize && <p className="text-red-400 text-xs mt-1">{errors.fleetSize}</p>}
                </div>
                <div>
                  <Label className="text-slate-300 text-sm mb-1.5 block">Country *</Label>
                  <Select value={form.country} onValueChange={(v) => set("country", v)}>
                    <SelectTrigger className="bg-slate-800 border-slate-600 text-white focus:border-[#0EA5E9]">
                      <SelectValue placeholder="Select country" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-600">
                      {countryOptions.map((o) => (
                        <SelectItem key={o} value={o} className="text-white hover:bg-slate-700">{o}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.country && <p className="text-red-400 text-xs mt-1">{errors.country}</p>}
                </div>
              </div>

              <div>
                <Label className="text-slate-300 text-sm mb-1.5 block">Message</Label>
                <Textarea
                  value={form.message}
                  onChange={(e) => set("message", e.target.value)}
                  placeholder="Tell us about your logistics needs"
                  rows={3}
                  className="bg-slate-800 border-slate-600 text-white placeholder-slate-500 focus:border-[#0EA5E9] resize-none"
                />
              </div>

              {serverError && (
                <p className="text-red-400 text-sm bg-red-900/20 border border-red-900/30 rounded-lg px-3 py-2">
                  {serverError}
                </p>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-[#0EA5E9] to-[#0284c7] hover:from-[#0284c7] hover:to-[#0369a1] text-white font-semibold py-3 rounded-xl"
              >
                {loading ? (
                  <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Sending...</span>
                ) : (
                  "Contact Sales"
                )}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
