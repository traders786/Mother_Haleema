import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  CheckCircle2,
  FileText,
  Download,
  AlertCircle,
  Send,
  ClipboardCheck,
} from 'lucide-react';
import { apiFetch, SchoolClass } from '@/lib/api';

const enquirySchema = z.object({
  studentName: z.string().min(2, 'Student name is required'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  gender: z.enum(['Male', 'Female', 'Other']),
  applyingForClass: z.string().min(1, 'Please select a class'),
  fatherName: z.string().min(2, "Father's name is required"),
  motherName: z.string().min(2, "Mother's name is required"),
  mobileNumber: z.string().regex(/^[0-9+\-\s]{10,15}$/, 'Enter a valid 10-digit mobile number'),
  email: z.string().email('Enter a valid email').optional().or(z.literal('')),
  residentialAddr: z.string().min(5, 'Residential address is required'),
  previousSchool: z.string().optional(),
  additionalMsg: z.string().optional(),
  websiteUrl: z.string().optional(), // Honeypot
});

type EnquiryFormValues = z.infer<typeof enquirySchema>;

interface AdmissionsInfo {
  settings: Record<string, string>;
  classes: SchoolClass[];
  documents: Array<{
    id: string;
    title: string;
    description?: string | null;
    isMandatory: boolean;
    isVerified: boolean;
  }>;
  prospectus: {
    id: string;
    title: string;
    fileUrl: string;
    fileName: string;
  } | null;
}

export function AdmissionsPage() {
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { data } = useQuery({
    queryKey: ['admissions-info'],
    queryFn: () => apiFetch<AdmissionsInfo>('/api/public/admissions/info'),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: { gender: 'Male', applyingForClass: 'Nursery' },
  });

  const onSubmit = async (values: EnquiryFormValues) => {
    setSubmitError(null);
    try {
      const res = await apiFetch<{ referenceNumber: string }>('/api/enquiries/admission', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      setSubmittedRef(res.referenceNumber);
      reset();
    } catch (err) {
      setSubmitError((err as Error).message);
    }
  };

  let steps: Array<{ step: number; title: string; description: string }> = [
    { step: 1, title: 'Submit Admission Enquiry', description: 'Fill out the online enquiry form below.' },
    { step: 2, title: 'School Contacts Parent', description: 'Admissions office reaches out with next steps.' },
    { step: 3, title: 'Complete Application', description: 'Complete the official admission application form.' },
    { step: 4, title: 'Submit Required Documents', description: 'Provide required documents for verification.' },
    { step: 5, title: 'Interaction / Assessment', description: 'Informal student-parent interaction, if applicable.' },
    { step: 6, title: 'Admission Confirmation', description: 'Complete formalities to confirm enrolment.' },
  ];
  try {
    if (data?.settings?.admission_steps) {
      steps = JSON.parse(data.settings.admission_steps);
    }
  } catch {
    // keep default
  }

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="bg-[#00243D] text-white py-16 lg:py-20">
        <div className="container-mhps space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#F9B101]">
            Admissions • Nursery to Class X
          </span>
          <h1 className="font-serif-display text-3xl sm:text-5xl font-bold">
            Admissions at MHPS
          </h1>
          <p className="text-white/80 max-w-2xl text-sm sm:text-base">
            We welcome families seeking a nurturing, values-driven, and academically strong
            learning environment in Dhanbad.
          </p>
        </div>
      </section>

      {/* Overview & Prospectus */}
      <section id="overview" className="py-16">
        <div className="container-mhps grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-serif-display text-3xl font-bold text-[#00243D]">
              Admission Overview
            </h2>
            <p className="text-[#666666] leading-relaxed text-[15px]">
              Mother Haleema (RA) Public School offers admissions from{' '}
              <strong className="text-[#00243D]">Nursery to Class X</strong>, subject to seat
              availability and school admission guidelines. Parents are encouraged to submit an
              online admission enquiry below so our admissions team can guide you personally.
            </p>
            <div id="eligibility" className="p-5 rounded-2xl bg-[#E6F0F8]/60 border border-[#03489F]/15 space-y-2">
              <h3 className="font-serif-display text-lg font-bold text-[#00243D]">
                Eligibility Criteria &amp; Fee Information
              </h3>
              <p className="text-sm text-[#666666]">
                Age criteria, seat availability, and official fee structure are provided directly
                by the school admissions office. Please submit an enquiry or contact{' '}
                <a href="tel:+918271840389" className="text-[#03489F] font-semibold">
                  +91 8271840389
                </a>{' '}
                for verified details.
              </p>
            </div>
          </div>

          <div id="prospectus" className="lg:col-span-5 card-editorial p-7 space-y-4 bg-[#E6F0F8]/35">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#03489F] text-white flex items-center justify-center">
                <FileText className="w-5 h-5 text-[#F9B101]" />
              </div>
              <div>
                <h3 className="font-serif-display text-xl font-bold text-[#00243D]">
                  School Prospectus
                </h3>
                <p className="text-xs text-[#666666]">Official information booklet (PDF)</p>
              </div>
            </div>
            {data?.prospectus ? (
              <a
                href={data.prospectus.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-full bg-[#03489F] hover:bg-[#00477A] text-white text-sm font-bold transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Download Prospectus ({data.prospectus.fileName})</span>
              </a>
            ) : (
              <div className="p-4 rounded-xl bg-white border border-[#E6F0F8] text-xs text-[#666666]">
                The latest School Prospectus PDF is pending upload by the School Administration.
                Once uploaded in the Admin Dashboard, a download button will appear here
                automatically.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Step-by-Step Admission Process */}
      <section id="process" className="py-16 bg-[#E6F0F8]/45">
        <div className="container-mhps space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#03489F]">
              Step-by-Step Guide
            </span>
            <h2 className="font-serif-display text-3xl font-bold text-[#00243D]">
              Admission Process
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {steps.map((s) => (
              <div key={s.step} className="card-editorial p-6 space-y-3">
                <div className="w-10 h-10 rounded-full bg-[#03489F] text-white font-bold text-sm flex items-center justify-center">
                  {s.step}
                </div>
                <h3 className="font-serif-display text-lg font-bold text-[#00243D]">{s.title}</h3>
                <p className="text-sm text-[#666666]">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Documents Required + Online Enquiry Form */}
      <section id="documents" className="py-16 lg:py-20">
        <div className="container-mhps grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Documents Checklist */}
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-[#FAA011]">
                Checklist
              </span>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#00243D]">
                Documents Required
              </h2>
              <p className="text-xs text-[#666666]">
                Configurable checklist. Items marked as placeholder await final confirmation from
                the school office.
              </p>
            </div>
            <div className="space-y-3">
              {(data?.documents || []).map((doc) => (
                <div key={doc.id} className="card-editorial p-4 flex items-start gap-3">
                  <ClipboardCheck className="w-5 h-5 text-[#03489F] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-[#00243D]">{doc.title}</span>
                      {!doc.isVerified && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FAA011]/20 text-[#00243D] font-semibold">
                          To Be Confirmed
                        </span>
                      )}
                    </div>
                    {doc.description && (
                      <p className="text-xs text-[#666666]">{doc.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Online Admission Enquiry Form */}
          <div id="enquiry-form" className="lg:col-span-7">
            <div className="card-editorial p-7 sm:p-10">
              <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#00243D] mb-2">
                Online Admission Enquiry
              </h2>
              <p className="text-sm text-[#666666] mb-6">
                Submit your child&apos;s details below to receive a unique enquiry reference
                number.
              </p>

              {submittedRef ? (
                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3 text-center">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                  <h3 className="font-serif-display text-xl font-bold text-[#00243D]">
                    Admission Enquiry Submitted!
                  </h3>
                  <p className="text-sm text-[#666666]">
                    Your enquiry has been recorded. Please save your reference number for future
                    communication:
                  </p>
                  <div className="inline-block px-5 py-2.5 rounded-xl bg-white border border-emerald-300 font-mono font-bold text-lg text-[#03489F]">
                    {submittedRef}
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => setSubmittedRef(null)}
                      className="text-xs font-bold text-[#03489F] hover:underline mt-2"
                    >
                      Submit another enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  {/* Honeypot */}
                  <input type="text" className="hidden" tabIndex={-1} {...register('websiteUrl')} />

                  {submitError && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#00243D] mb-1">
                        Student Name *
                      </label>
                      <input
                        {...register('studentName')}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03489F]"
                        placeholder="Full name of student"
                      />
                      {errors.studentName && (
                        <p className="text-xs text-red-600 mt-1">{errors.studentName.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#00243D] mb-1">
                        Date of Birth *
                      </label>
                      <input
                        type="date"
                        {...register('dateOfBirth')}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03489F]"
                      />
                      {errors.dateOfBirth && (
                        <p className="text-xs text-red-600 mt-1">{errors.dateOfBirth.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#00243D] mb-1">
                        Gender *
                      </label>
                      <select
                        {...register('gender')}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03489F]"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#00243D] mb-1">
                        Applying For Class *
                      </label>
                      <select
                        {...register('applyingForClass')}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03489F]"
                      >
                        {(data?.classes?.length
                          ? data.classes.map((c) => c.name)
                          : [
                              'Nursery',
                              'LKG',
                              'UKG',
                              'Class I',
                              'Class II',
                              'Class III',
                              'Class IV',
                              'Class V',
                              'Class VI',
                              'Class VII',
                              'Class VIII',
                              'Class IX',
                              'Class X',
                            ]
                        ).map((cls) => (
                          <option key={cls} value={cls}>
                            {cls}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#00243D] mb-1">
                        Father&apos;s Name *
                      </label>
                      <input
                        {...register('fatherName')}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03489F]"
                      />
                      {errors.fatherName && (
                        <p className="text-xs text-red-600 mt-1">{errors.fatherName.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#00243D] mb-1">
                        Mother&apos;s Name *
                      </label>
                      <input
                        {...register('motherName')}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03489F]"
                      />
                      {errors.motherName && (
                        <p className="text-xs text-red-600 mt-1">{errors.motherName.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#00243D] mb-1">
                        Parent / Guardian Mobile *
                      </label>
                      <input
                        {...register('mobileNumber')}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03489F]"
                        placeholder="+91 XXXXXXXXXX"
                      />
                      {errors.mobileNumber && (
                        <p className="text-xs text-red-600 mt-1">{errors.mobileNumber.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#00243D] mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        {...register('email')}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03489F]"
                        placeholder="Optional"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#00243D] mb-1">
                      Residential Address *
                    </label>
                    <textarea
                      rows={2}
                      {...register('residentialAddr')}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03489F]"
                    />
                    {errors.residentialAddr && (
                      <p className="text-xs text-red-600 mt-1">{errors.residentialAddr.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#00243D] mb-1">
                      Previous School (if applicable)
                    </label>
                    <input
                      {...register('previousSchool')}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03489F]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#00243D] mb-1">
                      Additional Message
                    </label>
                    <textarea
                      rows={2}
                      {...register('additionalMsg')}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#03489F]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[#03489F] hover:bg-[#00477A] text-white font-bold text-sm transition-colors disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSubmitting ? 'Submitting...' : 'Submit Admission Enquiry'}</span>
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
