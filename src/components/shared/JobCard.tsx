import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, Users, CalendarDays, ArrowUpRight, FileText } from 'lucide-react';
import type { Job } from '../../lib/supabase';
import { differenceInCalendarDays, parseISO, format } from 'date-fns';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
export const toBn = (value: number | string): string =>
  String(value).replace(/\d/g, d => BN_DIGITS[Number(d)]);

export const daysLeft = (deadline: string): number =>
  differenceInCalendarDays(parseISO(deadline), new Date());

export const CountdownChip: React.FC<{ deadline: string }> = ({ deadline }) => {
  const days = daysLeft(deadline);
  if (days < 0) {
    return <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-gray-700/60 text-gray-400">সময় শেষ</span>;
  }
  if (days === 0) {
    return <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-red-600 text-white animate-pulse">আজই শেষ দিন!</span>;
  }
  const color = days <= 3
    ? 'bg-red-600/15 text-red-400 border border-red-600/30'
    : days <= 7
      ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
      : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30';
  return (
    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${color}`}>
      আর মাত্র {toBn(days)} দিন বাকি
    </span>
  );
};

export const JobCard: React.FC<{ job: Job }> = ({ job }) => {
  const expired = daysLeft(job.deadline) < 0;
  return (
    <div className={`bg-gray-900 border border-gray-800 rounded-xl p-5 flex flex-col gap-3 hover:border-emerald-700/60 transition-colors ${expired ? 'opacity-60' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
          <Building2 size={13} /> {job.organization}
        </span>
        <CountdownChip deadline={job.deadline} />
      </div>
      <Link to={`/jobs/${job.slug}`} className="group">
        <h3 className="font-bold text-white leading-snug group-hover:text-emerald-300 transition-colors line-clamp-2">
          {job.title}
        </h3>
      </Link>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-400">
        {job.total_posts != null && (
          <span className="flex items-center gap-1"><Users size={13} /> পদ: {toBn(job.total_posts)}টি</span>
        )}
        <span className="flex items-center gap-1">
          <CalendarDays size={13} /> শেষ তারিখ: {toBn(format(parseISO(job.deadline), 'dd/MM/yyyy'))}
        </span>
      </div>
      <div className="flex gap-2 mt-auto pt-1">
        <Link
          to={`/jobs/${job.slug}`}
          className="flex-1 inline-flex items-center justify-center gap-1.5 text-sm font-semibold px-3 py-2 rounded-lg bg-gray-800 text-gray-200 hover:bg-gray-700 transition-colors"
        >
          <FileText size={15} /> বিস্তারিত
        </Link>
        {job.apply_url && !expired && (
          <a
            href={job.apply_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-1.5 text-sm font-semibold px-3 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-500 transition-colors"
          >
            আবেদন করুন <ArrowUpRight size={15} />
          </a>
        )}
      </div>
    </div>
  );
};

export default JobCard;
