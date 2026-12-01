import React, { useState } from 'react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { useSiteStore } from '../../store/siteStore';
import { Seo } from '../../components/shared/Seo';

const PageWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen bg-gray-950">
    <Navbar />
    <div className="pt-24 pb-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      {children}
    </div>
    <Footer />
  </div>
);

export const AboutPage: React.FC = () => {
  const { settings } = useSiteStore();
  return (
    <PageWrapper>
      <Seo title="About Us" description="About খবরনাও — an independent Bangladesh-focused digital news outlet covering Bangladesh and world news." path="/about" />
      <h1 className="text-4xl font-black text-white mb-6">About {settings.site_name}</h1>
      <div className="prose prose-invert max-w-none">
        <p className="text-gray-300 text-lg leading-relaxed mb-6">
          Welcome to <strong className="text-white">{settings.site_name}</strong> – an independent digital newsroom
          bringing you the latest Bangladesh and world news, breaking stories, and in-depth reporting.
          From our newsroom in Dhaka, our journalists and district correspondents across Bangladesh work
          around the clock to cover the stories that matter — at home and for Bangladeshis living abroad.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 my-8">
          {[
            { num: '64', label: 'Districts Covered', color: 'text-red-400' },
            { num: '24/7', label: 'Breaking News Desk', color: 'text-blue-400' },
            { num: '100K+', label: 'Monthly Readers', color: 'text-green-400' },
          ].map(stat => (
            <div key={stat.label} className="bg-gray-900 border border-gray-800 rounded-xl p-6 text-center">
              <div className={`text-3xl font-black ${stat.color} mb-1`}>{stat.num}</div>
              <div className="text-gray-400 text-sm">{stat.label}</div>
            </div>
          ))}
        </div>
        <h2 className="text-2xl font-bold text-white mb-4">Our Mission</h2>
        <p className="text-gray-300 leading-relaxed mb-6">
          Our mission is to provide fast, accurate, and independent journalism for readers in Bangladesh
          and the Bangladeshi expatriate (probashi) community worldwide. We report on national affairs,
          politics, business, sports, technology, entertainment, and international developments with
          fairness and context.
        </p>
        <h2 className="text-2xl font-bold text-white mb-4">What We Cover</h2>
        <ul className="space-y-2 text-gray-300">
          <li>✅ Bangladesh news from Dhaka and every district</li>
          <li>✅ Politics, policy, and public affairs</li>
          <li>✅ International and world news</li>
          <li>✅ Sports, including cricket and football</li>
          <li>✅ Business, economy, and expatriate (probashi) news</li>
          <li>✅ Technology, education, health, and entertainment</li>
        </ul>
        <h2 className="text-2xl font-bold text-white mt-8 mb-4">Editorial Standards</h2>
        <p className="text-gray-300 leading-relaxed mb-6">
          {settings.site_name} follows strict editorial standards: stories are verified against multiple
          sources before publication, reporting is clearly separated from opinion, and we do not accept
          payment in exchange for news coverage. Our journalists declare conflicts of interest and protect
          the confidentiality of their sources.
        </p>
        <h2 className="text-2xl font-bold text-white mb-4">Corrections Policy</h2>
        <p className="text-gray-300 leading-relaxed">
          Accuracy matters to us. When we make a mistake, we correct it promptly and transparently —
          updated articles note what was changed and when. If you spot an error, please contact us at{' '}
          {settings.contact_email} and our editors will review it.
        </p>
      </div>
    </PageWrapper>
  );
};

export const ContactPage: React.FC = () => {
  const { settings } = useSiteStore();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setSubmitted(true);
      setLoading(false);
    }, 1500);
  };

  return (
    <PageWrapper>
      <Seo title="Contact Us" description="Contact the খবরনাও newsroom with news tips, questions, corrections or business enquiries." path="/contact" />
      <h1 className="text-4xl font-black text-white mb-2">Contact Us</h1>
      <p className="text-gray-400 mb-8">Have a news tip, a correction, or a question? We'd love to hear from you.</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-4">
          {[
            { icon: <Mail size={20} />, label: 'Email', value: settings.contact_email },
            { icon: <MapPin size={20} />, label: 'Newsroom', value: 'Dhaka, Bangladesh' },
            { icon: <Phone size={20} />, label: 'Response Time', value: '24-48 hours' },
          ].map(item => (
            <div key={item.label} className="flex items-start gap-3 bg-gray-900 border border-gray-800 rounded-xl p-4">
              <div className="w-10 h-10 bg-red-600/20 rounded-lg flex items-center justify-center text-red-400 flex-shrink-0">{item.icon}</div>
              <div>
                <p className="text-xs text-gray-500 uppercase font-medium">{item.label}</p>
                <p className="text-sm text-white">{item.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-2">
          {submitted ? (
            <div className="bg-green-900/20 border border-green-800 rounded-xl p-8 text-center">
              <div className="w-16 h-16 bg-green-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Send size={28} className="text-green-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Message Sent!</h3>
              <p className="text-gray-400">Thank you for contacting us. We'll get back to you within 24-48 hours.</p>
              <button onClick={() => { setSubmitted(false); setForm({ name: '', email: '', subject: '', message: '' }); }}
                className="mt-4 text-sm text-red-400 hover:text-red-300">Send another message</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Name *</label>
                  <input type="text" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" placeholder="Your name" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Email *</label>
                  <input type="email" required value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" placeholder="you@example.com" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Subject *</label>
                <input type="text" required value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" placeholder="What is this about?" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Message *</label>
                <textarea required rows={5} value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" placeholder="Your message here..." />
              </div>
              <button type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition-colors">
                {loading ? 'Sending...' : <><Send size={16} /> Send Message</>}
              </button>
            </form>
          )}
        </div>
      </div>
    </PageWrapper>
  );
};

export const PrivacyPage: React.FC = () => {
  const { settings } = useSiteStore();
  return (
    <PageWrapper>
      <Seo title="Privacy Policy" description="How খবরনাও collects, uses and protects your information." path="/privacy" />
      <h1 className="text-4xl font-black text-white mb-2">Privacy Policy</h1>
      <p className="text-gray-500 text-sm mb-8">Last updated: January 1, 2025</p>
      <div className="space-y-8 text-gray-300">
        {[
          {
            title: '1. Information We Collect',
            content: 'We collect information you provide directly to us, such as when you submit a comment, fill out a contact form, or send us a news tip. This may include your name, email address, and any other information you choose to provide.'
          },
          {
            title: '2. How We Use Your Information',
            content: 'We use the information we collect to: provide, maintain, and improve our news service; respond to comments, tips and questions; send you technical notices and support messages; and comply with legal obligations.'
          },
          {
            title: '3. Cookies',
            content: `${settings.site_name} uses cookies to enhance your browsing experience. Cookies are small text files stored on your device. You can control cookies through your browser settings. We use cookies for analytics, advertising (Google AdSense, Adsterra), and to remember your preferences.`
          },
          {
            title: '4. Third-Party Services',
            content: 'We may use third-party services such as Google Analytics, Google AdSense, and Adsterra for analytics and advertising purposes. These services may collect information about your use of our website.'
          },
          {
            title: '5. Data Security',
            content: 'We take reasonable measures to help protect information about you from loss, theft, misuse, and unauthorized access, disclosure, alteration, and destruction.'
          },
          {
            title: '6. Contact Us',
            content: `If you have any questions about this Privacy Policy, please contact us at ${settings.contact_email}.`
          },
        ].map(section => (
          <div key={section.title} className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <h2 className="text-lg font-bold text-white mb-3">{section.title}</h2>
            <p className="leading-relaxed">{section.content}</p>
          </div>
        ))}
      </div>
    </PageWrapper>
  );
};

export const DmcaPage: React.FC = () => {
  const { settings } = useSiteStore();
  return (
    <PageWrapper>
      <Seo title="DMCA Policy" description="খবরনাও DMCA and copyright takedown policy." path="/dmca" />
      <h1 className="text-4xl font-black text-white mb-2">DMCA Policy</h1>
      <p className="text-gray-500 text-sm mb-8">Digital Millennium Copyright Act Notice</p>
      <div className="space-y-6 text-gray-300">
        <div className="bg-red-900/20 border border-red-800 rounded-xl p-6">
          <h2 className="text-lg font-bold text-white mb-3">Copyright Notice</h2>
          <p className="leading-relaxed">
            {settings.site_name} respects the intellectual property rights of others. If you believe that content on our website
            infringes your copyright, please send a DMCA takedown notice to {settings.contact_email}.
          </p>
        </div>
        {[
          {
            title: 'What We Do',
            content: `${settings.site_name} is a digital news outlet. Our articles are written by our own journalists and correspondents. Photographs and other media are used under licence, with permission, or credited to their sources such as news agencies and official handouts.`
          },
          {
            title: 'DMCA Takedown Request',
            content: 'To file a DMCA complaint, please include: (1) A description of the copyrighted work, (2) The URL of the allegedly infringing content, (3) Your contact information, (4) A statement that the use is not authorized, and (5) Your electronic or physical signature.'
          },
          {
            title: 'Response Time',
            content: 'We will respond to valid DMCA notices within 48-72 hours and will remove the disputed content promptly if warranted.'
          },
          {
            title: 'Counter-Notice',
            content: 'If you believe content was wrongfully removed, you may send a counter-notice. Include your contact information, identification of the removed content, and a statement under penalty of perjury that the content was removed by mistake.'
          },
        ].map(section => (
          <div key={section.title} className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <h2 className="text-lg font-bold text-white mb-3">{section.title}</h2>
            <p className="leading-relaxed">{section.content}</p>
          </div>
        ))}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h2 className="text-lg font-bold text-white mb-3">Contact</h2>
          <p>Send DMCA notices to: <a href={`mailto:${settings.contact_email}`} className="text-red-400 hover:text-red-300">{settings.contact_email}</a></p>
        </div>
      </div>
    </PageWrapper>
  );
};
