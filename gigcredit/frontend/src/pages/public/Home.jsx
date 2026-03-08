import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { HiShieldCheck, HiLightningBolt, HiChartBar, HiCash } from 'react-icons/hi'

const features = [
  { icon: HiShieldCheck, title: 'AI-Powered Scoring', desc: 'Get your loan eligibility score using advanced ML algorithms trained on real data.' },
  { icon: HiLightningBolt, title: 'Instant Decisions', desc: 'Know your loan approval probability in seconds, not days.' },
  { icon: HiChartBar, title: 'Financial Insights', desc: 'Understand your financial health with detailed analytics and improvement plans.' },
  { icon: HiCash, title: 'Loan Marketplace', desc: 'Compare and choose from multiple loan products tailored for gig workers.' },
]

const stats = [
  { value: '50K+', label: 'Gig Workers Served' },
  { value: '₹25Cr', label: 'Loans Disbursed' },
  { value: '92%', label: 'Approval Rate' },
  { value: '4.8★', label: 'User Rating' },
]

export default function Home() {
  return (
    <div className="-m-4 md:-m-6 lg:-m-8">
      {/* Hero Section */}
      <section className="gradient-bg text-white py-20 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block px-4 py-1.5 bg-white/20 rounded-full text-sm font-medium mb-6 backdrop-blur-sm">
              🚀 India's First Loan Platform for Gig Workers
            </span>
            <h1 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
              Smart Loans for the
              <span className="block bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                Gig Economy
              </span>
            </h1>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto mb-8">
              No salary slips? No problem. GIGCREDIT evaluates your loan eligibility using
              your gig earnings, digital payments, and financial behavior.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/signup" className="px-8 py-4 bg-white text-primary-700 font-bold rounded-xl hover:bg-gray-100 transition-all shadow-xl text-lg">
                Check Your Eligibility
              </Link>
              <Link to="/about" className="px-8 py-4 bg-white/10 backdrop-blur-sm text-white font-semibold rounded-xl border border-white/30 hover:bg-white/20 transition-all text-lg">
                Learn More
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-white dark:bg-dark-800 border-b dark:border-gray-800">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <div className="text-3xl md:text-4xl font-extrabold text-primary-600">{stat.value}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6 bg-gray-50 dark:bg-dark-900">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Gig Workers Choose GIGCREDIT</h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-xl mx-auto">
              We understand gig economy income. Our AI analyzes your real earnings pattern, not just pay stubs.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                className="card hover:shadow-xl transition-shadow"
              >
                <div className="w-12 h-12 bg-primary-50 dark:bg-primary-900/30 rounded-xl flex items-center justify-center mb-4">
                  <feat.icon className="w-6 h-6 text-primary-600" />
                </div>
                <h3 className="font-bold text-lg mb-2">{feat.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6 bg-white dark:bg-dark-800">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-16">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Share Your Profile', desc: 'Enter your gig income, expenses, savings, and digital payment history.' },
              { step: '02', title: 'Get AI Assessment', desc: 'Our ML models analyze your data and calculate eligibility, risk, and trust scores.' },
              { step: '03', title: 'Access Loans', desc: 'Browse tailored loan products and apply instantly with pre-approved offers.' }
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.15 }}
                className="relative"
              >
                <div className="text-6xl font-black text-primary-100 dark:text-primary-900/30">{item.step}</div>
                <h3 className="text-xl font-bold mt-2 mb-3">{item.title}</h3>
                <p className="text-gray-600 dark:text-gray-400">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="gradient-bg py-20 px-6 text-white text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Get Started?</h2>
        <p className="text-blue-100 text-lg mb-8 max-w-xl mx-auto">
          Join thousands of gig workers who have already accessed affordable loans through GIGCREDIT.
        </p>
        <Link to="/signup" className="inline-block px-10 py-4 bg-white text-primary-700 font-bold rounded-xl text-lg hover:bg-gray-100 transition-all shadow-xl">
          Create Free Account
        </Link>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-4 gap-8">
          <div>
            <h4 className="text-white font-bold text-lg mb-4">GIGCREDIT</h4>
            <p className="text-sm">Smart Loan Eligibility & Risk Platform for India's Gig Workers.</p>
          </div>
          <div>
            <h5 className="text-white font-semibold mb-3">Product</h5>
            <ul className="space-y-2 text-sm">
              <li>Loan Checker</li>
              <li>What-If Simulator</li>
              <li>Loan Marketplace</li>
              <li>Trust Score</li>
            </ul>
          </div>
          <div>
            <h5 className="text-white font-semibold mb-3">Company</h5>
            <ul className="space-y-2 text-sm">
              <li>About Us</li>
              <li>Careers</li>
              <li>Contact</li>
              <li>Press</li>
            </ul>
          </div>
          <div>
            <h5 className="text-white font-semibold mb-3">Legal</h5>
            <ul className="space-y-2 text-sm">
              <li>Privacy Policy</li>
              <li>Terms of Service</li>
              <li>RBI Compliance</li>
            </ul>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-8 pt-8 border-t border-gray-800 text-center text-sm">
          © 2026 GIGCREDIT. All rights reserved. | Built for India's Gig Economy
        </div>
      </footer>
    </div>
  )
}
