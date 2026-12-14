import { useQuery } from '@tanstack/react-query';
import { Download, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface DisclosureItem {
  id: string;
  section: string;
  label: string;
  value?: string | null;
  documentUrl?: string | null;
  documentName?: string | null;
  issueDate?: string | null;
  validityDate?: string | null;
  isVerified: boolean;
  updatedAt: string;
}

const SECTION_META: Array<{ key: string; title: string }> = [
  { key: 'GENERAL_INFO', title: 'A. General Information' },
  { key: 'DOCUMENTS', title: 'B. Documents and Information' },
  { key: 'ACADEMIC_INFO', title: 'C. Academic Information' },
  { key: 'STAFF_INFO', title: 'D. Staff Information' },
  { key: 'INFRASTRUCTURE', title: 'E. School Infrastructure' },
];

export function MandatoryDisclosurePage() {
  const { data } = useQuery({
    queryKey: ['public-disclosure'],
    queryFn: () => apiFetch<{ items: DisclosureItem[] }>('/api/public/mandatory-disclosure'),
  });

  const items = data?.items || [];

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#00243D] text-white py-16 lg:py-20">
        <div className="container-mhps space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#F9B101]">
            Transparency &amp; Compliance
          </span>
          <h1 className="font-serif-display text-3xl sm:text-5xl font-bold">
            Mandatory Public Disclosure
          </h1>
          <p className="text-white/80 max-w-2xl text-sm sm:text-base">
            Official school information and compliance documents. Items marked &ldquo;Pending
            School Verification&rdquo; await official upload and confirmation by the School
            Administration.
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="container-mhps space-y-10">
          {SECTION_META.map((sec) => {
            const secItems = items.filter((i) => i.section === sec.key);
            return (
              <div key={sec.key} className="card-editorial overflow-hidden">
                <div className="px-6 py-4 bg-[#E6F0F8]/70 border-b border-[#E6F0F8]">
                  <h2 className="font-serif-display text-xl font-bold text-[#00243D]">
                    {sec.title}
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E6F0F8] text-xs uppercase tracking-wider text-[#666666] bg-gray-50/50">
                        <th className="py-3 px-6 w-12">Sl.</th>
                        <th className="py-3 px-6">Information / Document</th>
                        <th className="py-3 px-6">Details / Status</th>
                        <th className="py-3 px-6 text-right">Document</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E6F0F8] text-sm">
                      {secItems.map((item, idx) => (
                        <tr key={item.id} className="hover:bg-[#E6F0F8]/20">
                          <td className="py-3.5 px-6 text-[#666666] font-semibold">{idx + 1}</td>
                          <td className="py-3.5 px-6 font-semibold text-[#00243D]">
                            {item.label}
                          </td>
                          <td className="py-3.5 px-6 text-[#666666]">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span>{item.value || '—'}</span>
                              {item.isVerified ? (
                                <CheckCircle2
                                  className="w-4 h-4 text-emerald-600 shrink-0"
                                  aria-label="Verified"
                                />
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FAA011]/15 text-[#00243D] text-[10px] font-bold">
                                  <ShieldAlert className="w-3 h-3 text-[#FAA011]" />
                                  Pending Verification
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-6 text-right">
                            {item.documentUrl ? (
                              <a
                                href={item.documentUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#03489F] text-white text-xs font-bold hover:bg-[#00477A]"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>View PDF</span>
                              </a>
                            ) : (
                              <span className="text-xs text-[#666666]">Not uploaded</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
