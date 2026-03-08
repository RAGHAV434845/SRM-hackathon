import { motion } from 'framer-motion'

export default function About() {
  return (
    <div className="-m-4 md:-m-6 lg:-m-8">
      <section className="gradient-bg text-white py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-4xl md:text-5xl font-extrabold mb-6">About GIGCREDIT</h1>
            <p className="text-xl text-blue-100">
              Bridging the credit gap for India's 15 million gig workers through
              AI-powered financial inclusion.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-16 px-6 bg-white dark:bg-dark-800">
        <div className="max-w-4xl mx-auto space-y-12">
          <div>
            <h2 className="text-2xl font-bold mb-4">The Problem</h2>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Gig workers — delivery partners, rideshare drivers, freelancers — are the backbone of
              India's growing gig economy. Yet, they are systematically excluded from formal credit
              systems because they lack salary slips, employment letters, and traditional income proof.
              Banks reject over 80% of gig worker loan applications.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-4">Our Solution</h2>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              GIGCREDIT uses machine learning to evaluate loan eligibility through alternative financial signals:
              gig earnings patterns, digital payment history, savings behavior, expense management, and
              EMI repayment consistency. Our AI generates a transparent, explainable eligibility score
              that lenders can trust.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-4">How It Works</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { title: 'Data Collection', desc: 'We gather financial signals from your gig platform earnings, bank statements, and digital payment patterns.' },
                { title: 'ML Analysis', desc: 'Our Random Forest + SHAP models analyze 15+ financial features to predict creditworthiness.' },
                { title: 'Smart Matching', desc: 'We match you with the best loan products based on your profile, with full transparency on why.' }
              ].map((item) => (
                <div key={item.title} className="card">
                  <h3 className="font-bold mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-4">Contact</h2>
            <p className="text-gray-600 dark:text-gray-400">
              Email: support@gigcredit.in | Phone: +91-1800-GIG-LOAN
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
