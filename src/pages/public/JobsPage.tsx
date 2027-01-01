import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Briefcase, Building2, Users, CalendarDays, ArrowUpRight, FileText, ArrowLeft } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { Seo } from '../../components/shared/Seo';
import { JobCard, CountdownChip, toBn } from '../../components/shared/JobCard';
import { supabaseService } from '../../lib/supabaseService';
import { SITE_URL } from '../../lib/site';
import type { Job } from '../../lib/supabase';
import { format, parseISO } from 'date-fns';

export const JobsPage: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabaseService.getJobs()
      .then(setJobs)
      .catch(err => console.warn('Jobs unavailable:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-gray-950">
      <Seo
        title="চাকরির খবর – সরকারি ও বেসরকারি চাকরির বিজ্ঞপ্তি | খবরনাও"
        description="বাংলাদেশের সর্বশেষ সরকারি, ব্যাংক, এনজিও ও বেসরকারি চাকরির বিজ্ঞপ্তি, আবেদনের শেষ তারিখ, পদসংখ্যা, বিস্তারিত ও অনলাইন আবেদনের লিংকসহ।"
        path="/jobs"
      />
      <Navbar />
      <div className="pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-emerald-600/20 rounded-xl flex items-center justify-center">
              <Briefcase size={20} className="text-emerald-400" />
            </div>
            <h1 className="text-3xl font-black text-white">চাকরির খবর</h1>
          </div>
          <p className="text-gray-400 mb-4">সর্বশেষ সরকারি ও বেসরকারি চাকরির খবর, প্রতিটি বিজ্ঞপ্তিতে আবেদনের শেষ তারিখ ও কতদিন বাকি আছে দেখে নিন।</p>
          <p className="mb-8"><Link to="/jobs/running" className="text-emerald-400 font-semibold hover:text-emerald-300">চলমান সরকারি চাকরির নিয়োগ: পদ ও শেষ তারিখ একসঙ্গে দেখুন</Link></p>

          {loading ? (
            <p className="text-gray-400 text-center py-20">Loading jobs...</p>
          ) : jobs.length === 0 ? (
            <p className="text-gray-400 text-center py-20">এই মুহূর্তে কোনো চলমান বিজ্ঞপ্তি নেই। শীঘ্রই নতুন বিজ্ঞপ্তি যোগ হবে।</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {jobs.map(job => <JobCard key={job.id} job={job} />)}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export const JobsRunningPage: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabaseService.getJobs()
      .then(setJobs)
      .catch(err => console.warn('Jobs unavailable:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-gray-950">
      <Seo
        title="চলমান সরকারি চাকরির নিয়োগ বিজ্ঞপ্তি: পদ ও শেষ তারিখ একসঙ্গে | খবরনাও"
        description="বাংলাদেশের চলমান সরকারি, ব্যাংক, এনজিও ও বেসরকারি চাকরির নিয়োগ বিজ্ঞপ্তি এক পেজে, প্রতিষ্ঠান, পদসংখ্যা ও আবেদনের শেষ তারিখসহ, শেষ তারিখ অনুযায়ী সাজানো।"
        path="/jobs/running"
      />
      <Navbar />
      <div className="pt-24 pb-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-emerald-600/20 rounded-xl flex items-center justify-center">
              <Briefcase size={20} className="text-emerald-400" />
            </div>
            <h1 className="text-3xl font-black text-white">চলমান সরকারি চাকরির নিয়োগ বিজ্ঞপ্তি</h1>
          </div>
          <p className="text-gray-400 mb-8">
            বাংলাদেশের সরকারি, ব্যাংক, এনজিও ও বেসরকারি প্রতিষ্ঠানের চলমান চাকরির খবর এক পেজে।
            {loading ? '' : ` এই মুহূর্তে ${toBn(jobs.length)}টি বিজ্ঞপ্তিতে আবেদন চলছে।`}
            {' '}তালিকাটি আবেদনের শেষ তারিখ অনুযায়ী সাজানো, যেটির সময় সবচেয়ে কম বাকি সেটি সবার আগে।
            মেয়াদ শেষ হয়ে যাওয়া বিজ্ঞপ্তি এই তালিকা থেকে নিজে নিজে সরে যায়।
          </p>
          {loading ? (
            <p className="text-gray-400 text-center py-20">Loading jobs...</p>
          ) : jobs.length === 0 ? (
            <p className="text-gray-400 text-center py-20">এই মুহূর্তে কোনো চলমান বিজ্ঞপ্তি নেই। শীঘ্রই নতুন বিজ্ঞপ্তি যোগ হবে।</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-gray-800">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-gray-900 text-gray-300">
                    <th className="px-4 py-3 font-semibold">বিজ্ঞপ্তি</th>
                    <th className="px-4 py-3 font-semibold">প্রতিষ্ঠান</th>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">পদসংখ্যা</th>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">আবেদনের শেষ তারিখ</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map(job => (
                    <tr key={job.id} className="border-t border-gray-800 hover:bg-gray-900/60">
                      <td className="px-4 py-3">
                        <Link to={`/jobs/${job.slug}`} className="text-emerald-300 font-medium hover:text-emerald-200">{job.title}</Link>
                      </td>
                      <td className="px-4 py-3 text-gray-300">{job.organization}</td>
                      <td className="px-4 py-3 text-gray-300 whitespace-nowrap">{job.total_posts != null ? `${toBn(job.total_posts)}টি` : 'বিজ্ঞপ্তি দেখুন'}</td>
                      <td className="px-4 py-3 text-gray-300 whitespace-nowrap">{toBn(format(parseISO(job.deadline), 'dd/MM/yyyy'))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="mt-8"><Link to="/jobs" className="text-emerald-400 font-semibold hover:text-emerald-300">সব চাকরির খবর দেখুন</Link></p>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export const JobDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    supabaseService.getJobBySlug(slug)
      .then(setJob)
      .catch(err => console.warn('Job unavailable:', err))
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    <div className="min-h-screen bg-gray-950">
      <Navbar />
      <div className="pt-24 pb-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <Link to="/jobs" className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-white transition-colors mb-6">
            <ArrowLeft size={15} /> সব বিজ্ঞপ্তি
          </Link>
          {loading ? (
            <p className="text-gray-400 text-center py-20">Loading...</p>
          ) : !job ? (
            <p className="text-gray-400 text-center py-20">এই বিজ্ঞপ্তিটি পাওয়া যায়নি।</p>
          ) : (
            <>
              <Seo
                title={`${job.title} | খবরনাও চাকরির খবর`}
                description={job.description.slice(0, 155)}
                path={`/jobs/${job.slug}`}
                jsonLd={{
                  '@context': 'https://schema.org',
                  '@type': 'JobPosting',
                  title: job.title,
                  description: job.description,
                  datePosted: job.created_at,
                  validThrough: job.deadline,
                  hiringOrganization: { '@type': 'Organization', name: job.organization },
                  url: `${SITE_URL}/jobs/${job.slug}`,
                }}
              />
              <div className="flex items-center gap-2 mb-3">
                <span className="flex items-center gap-1.5 text-sm font-medium text-emerald-400">
                  <Building2 size={15} /> {job.organization}
                </span>
                <CountdownChip deadline={job.deadline} />
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight mb-6">{job.title}</h1>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                  <p className="text-xs text-gray-500 mb-1 flex items-center gap-1"><Building2 size={12} /> প্রতিষ্ঠান</p>
                  <p className="text-sm font-semibold text-white">{job.organization}</p>
                </div>
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                  <p className="text-xs text-gray-500 mb-1 flex items-center gap-1"><Users size={12} /> পদসংখ্যা</p>
                  <p className="text-sm font-semibold text-white">{job.total_posts != null ? `${toBn(job.total_posts)}টি` : 'বিজ্ঞপ্তি দেখুন'}</p>
                </div>
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                  <p className="text-xs text-gray-500 mb-1 flex items-center gap-1"><CalendarDays size={12} /> আবেদনের শেষ তারিখ</p>
                  <p className="text-sm font-semibold text-white">{toBn(format(parseISO(job.deadline), 'dd/MM/yyyy'))}</p>
                </div>
              </div>

              <div className="prose prose-invert max-w-none mb-8">
                {job.description.split(/\n+/).filter(Boolean).map((para, i) => (
                  <p key={i} className="text-gray-300 leading-relaxed mb-4">{para}</p>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                {job.apply_url && (
                  <a
                    href={job.apply_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-3.5 rounded-xl transition-colors"
                  >
                    অনলাইনে আবেদন করুন <ArrowUpRight size={18} />
                  </a>
                )}
                {job.details_url && (
                  <a
                    href={job.details_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-100 font-semibold px-6 py-3.5 rounded-xl transition-colors"
                  >
                    <FileText size={18} /> অফিসিয়াল বিজ্ঞপ্তি (PDF)
                  </a>
                )}
              </div>
              <p className="text-xs text-gray-600 mt-4">
                আবেদনের আগে অফিসিয়াল বিজ্ঞপ্তিটি ভালোভাবে পড়ে নিন। খবরনাও শুধুমাত্র তথ্য প্রকাশ করে; নিয়োগ প্রক্রিয়ার সঙ্গে আমাদের কোনো সম্পৃক্ততা নেই।
              </p>
            </>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default JobsPage;
