import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { apiFetch, AcademicEvent } from '@/lib/api';

const CATEGORIES = [
  { value: '', label: 'All Categories' },
  { value: 'HOLIDAY', label: 'School Holidays' },
  { value: 'EXAMINATION', label: 'Examinations' },
  { value: 'EVENT', label: 'School Events' },
  { value: 'PTM', label: 'Parent-Teacher Meetings' },
  { value: 'ASSIGNMENT_DEADLINE', label: 'Assignment Deadlines' },
];

export function CalendarPage() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [category, setCategory] = useState('');

  const { data } = useQuery({
    queryKey: ['public-calendar', month, year, category],
    queryFn: () =>
      apiFetch<{ events: AcademicEvent[] }>(
        `/api/public/calendar?month=${month}&year=${year}&category=${category}`
      ),
  });

  const events = data?.events || [];

  const prevMonth = () => {
    if (month === 1) {
      setMonth(12);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (month === 12) {
      setMonth(1);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const monthName = new Date(year, month - 1, 1).toLocaleString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay();

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#00243D] text-white py-16 lg:py-20">
        <div className="container-mhps space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#F9B101]">
            Academic Schedule
          </span>
          <h1 className="font-serif-display text-3xl sm:text-5xl font-bold">Academic Calendar</h1>
          <p className="text-white/80 max-w-2xl text-sm sm:text-base">
            Official school events, examination dates, holidays, and parent-teacher meetings
            published by the Academic Administration.
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="container-mhps space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={prevMonth}
                className="p-2.5 rounded-xl border border-gray-200 hover:bg-[#E6F0F8]"
                aria-label="Previous Month"
              >
                <ChevronLeft className="w-5 h-5 text-[#00243D]" />
              </button>
              <h2 className="font-serif-display text-2xl font-bold text-[#00243D] min-w-[180px] text-center">
                {monthName}
              </h2>
              <button
                type="button"
                onClick={nextMonth}
                className="p-2.5 rounded-xl border border-gray-200 hover:bg-[#E6F0F8]"
                aria-label="Next Month"
              >
                <ChevronRight className="w-5 h-5 text-[#00243D]" />
              </button>
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold text-[#00243D]"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Monthly Grid */}
            <div className="lg:col-span-8 card-editorial p-5 overflow-x-auto">
              <div className="min-w-[540px]">
                <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold uppercase text-[#03489F] pb-3">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                    <div key={d}>{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-2">
                  {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
                    <div key={`empty-${idx}`} className="h-20 rounded-xl bg-gray-50/50" />
                  ))}
                  {Array.from({ length: daysInMonth }).map((_, idx) => {
                    const day = idx + 1;
                    const dayEvents = events.filter(
                      (ev) => new Date(ev.startDate).getDate() === day
                    );
                    return (
                      <div
                        key={day}
                        className="h-20 p-2 rounded-xl border border-[#E6F0F8] bg-white flex flex-col justify-between overflow-hidden"
                      >
                        <span className="text-xs font-bold text-[#00243D]">{day}</span>
                        <div className="space-y-0.5">
                          {dayEvents.slice(0, 2).map((ev) => (
                            <div
                              key={ev.id}
                              className="text-[10px] px-1.5 py-0.5 rounded bg-[#03489F] text-white truncate font-medium"
                              title={ev.title}
                            >
                              {ev.title}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Event List */}
            <div className="lg:col-span-4 space-y-4">
              <h3 className="font-serif-display text-xl font-bold text-[#00243D]">
                Scheduled Events ({events.length})
              </h3>
              {events.length === 0 ? (
                <div className="card-editorial p-6 text-sm text-[#666666] text-center space-y-2">
                  <CalendarIcon className="w-8 h-8 text-[#03489F]/40 mx-auto" />
                  <p>
                    No verified events published for {monthName}. Administrators can publish
                    events via the Admin Dashboard.
                  </p>
                </div>
              ) : (
                events.map((ev) => (
                  <div key={ev.id} className="card-editorial p-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#03489F]">{ev.category}</span>
                      <span className="text-[#666666]">
                        {new Date(ev.startDate).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                    <h4 className="font-bold text-sm text-[#00243D]">{ev.title}</h4>
                    {ev.description && <p className="text-xs text-[#666666]">{ev.description}</p>}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
