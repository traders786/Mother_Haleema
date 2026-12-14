import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { MapPin, Phone, Mail, Navigation, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { apiFetch } from '@/lib/api';

const contactSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  phone: z.string().regex(/^[0-9+\-\s]{10,15}$/, 'Enter a valid phone number'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  subject: z.string().min(2, 'Subject is required'),
  message: z.string().min(5, 'Message must be at least 5 characters'),
  websiteUrl: z.string().optional(),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactPage() {
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (values: ContactFormValues) => {
    setErr(null);
    try {
      await apiFetch('/api/enquiries/contact', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      setSent(true);
      reset();
    } catch (e) {
      setErr((e as Error).message);
    }
  };

  return (
    <div className="bg-white">
      <section className="bg-[#00243D] text-white py-16 lg:py-20">
        <div className="container-mhps space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#F9B101]">
            Get in Touch
          </span>
          <h1 className="font-serif-display text-3xl sm:text-5xl font-bold">Contact Us</h1>
          <p className="text-white/80 max-w-2xl text-sm sm:text-base">
            We are here to answer your questions about admissions, academics, or school life.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="container-mhps grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Info + Map */}
          <div className="lg:col-span-5 space-y-6">
            <div className="card-editorial p-7 space-y-5">
              <h2 className="font-serif-display text-2xl font-bold text-[#00243D]">
                Mother Haleema (RA) Public School
              </h2>
              <div className="space-y-4 text-sm text-[#666666]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#03489F] shrink-0 mt-0.5" />
                  <span>Azad Nagar, Bhuli Road, Dhanbad, Jharkhand – 828104</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-[#03489F] shrink-0" />
                  <a href="tel:+918271840389" className="font-semibold text-[#00243D] hover:text-[#03489F]">
                    +91 8271840389
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-[#03489F] shrink-0" />
                  <a href="mailto:mhrps.dhn@gmail.com" className="font-semibold text-[#00243D] hover:text-[#03489F]">
                    mhrps.dhn@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href="tel:+918271840389"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#03489F] text-white text-xs font-bold hover:bg-[#00477A]"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call School</span>
                </a>
                <a
                  href="mailto:mhrps.dhn@gmail.com"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#03489F] text-[#03489F] text-xs font-bold hover:bg-[#E6F0F8]"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Email School</span>
                </a>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Mother+Haleema+Public+School+Azad+Nagar+Bhuli+Road+Dhanbad+828104"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#FAA011] text-[#00243D] text-xs font-bold hover:bg-[#F9B101]"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Directions</span>
                </a>
              </div>
            </div>

            <div className="rounded-[20px] overflow-hidden shadow-md border border-[#E6F0F8] h-72">
              <iframe
                title="Mother Haleema (RA) Public School Location"
                src="https://maps.google.com/maps?q=Azad%20Nagar%20Bhuli%20Road%20Dhanbad%20Jharkhand%20828104&t=&z=14&ie=UTF8&iwloc=&output=embed"
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="card-editorial p-7 sm:p-10">
              <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#00243D] mb-2">
                Send Us a Message
              </h2>
              <p className="text-sm text-[#666666] mb-6">
                Have a general enquiry? Fill out the form below and our office will respond.
              </p>

              {sent ? (
                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h3 className="font-serif-display text-xl font-bold text-[#00243D]">
                    Message Received
                  </h3>
                  <p className="text-sm text-[#666666]">
                    Thank you for contacting Mother Haleema (RA) Public School. Our team will get
                    back to you shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="text-xs font-bold text-[#03489F] hover:underline"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <input type="text" className="hidden" tabIndex={-1} {...register('websiteUrl')} />
                  {err && (
                    <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" />
                      <span>{err}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#00243D] mb-1">Name *</label>
                      <input
                        {...register('name')}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03489F]"
                      />
                      {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>}
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#00243D] mb-1">Phone *</label>
                      <input
                        {...register('phone')}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03489F]"
                      />
                      {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#00243D] mb-1">Email</label>
                      <input
                        type="email"
                        {...register('email')}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03489F]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#00243D] mb-1">Subject *</label>
                      <input
                        {...register('subject')}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03489F]"
                      />
                      {errors.subject && <p className="text-xs text-red-600 mt-1">{errors.subject.message}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#00243D] mb-1">Message *</label>
                    <textarea
                      rows={4}
                      {...register('message')}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03489F]"
                    />
                    {errors.message && <p className="text-xs text-red-600 mt-1">{errors.message.message}</p>}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#03489F] hover:bg-[#00477A] text-white font-bold text-sm transition-colors disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
