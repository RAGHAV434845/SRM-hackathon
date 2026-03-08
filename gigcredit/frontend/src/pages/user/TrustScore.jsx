import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { scoringAPI } from '../../services/api'
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from 'recharts'

export default function TrustScore() {
  const [trust, setTrust] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    scoringAPI.getTrustScore().then(res => {
      setTrust(res.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full"></div></div>

  if (!trust) return (
    <div className="card text-center py-16">
      <h2 className="text-xl font-bold mb-2">Trust Score Not Available</h2>
      <p className="text-gray-500">Complete the Loan Eligibility Checker first.</p>
    </div>
  )

  const radarData = Object.entries(trust.factors || {}).map(([key, val]) => ({
    subject: key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
    value: Math.max(0, Number(val)),
    fullMark: 15
  }))

  const gradeColor = (grade) => {
    if (grade === 'A+' || grade === 'A') return 'text-green-500'
    if (grade === 'B+' || grade === 'B') return 'text-blue-500'
    if (grade === 'C') return 'text-yellow-500'
    return 'text-red-500'
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">Gig Worker Trust Score</h1>
        <p className="text-gray-500">Your trusted borrower profile as seen by lenders.</p>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card text-center">
          <div className="relative w-48 h-48 mx-auto mb-6">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              <circle cx="50" cy="50" r="42" fill="none" stroke="#e5e7eb" strokeWidth="6" />
              <circle cx="50" cy="50" r="42" fill="none"
                stroke={trust.trust_score >= 75 ? '#22c55e' : trust.trust_score >= 50 ? '#3b82f6' : trust.trust_score >= 30 ? '#f59e0b' : '#ef4444'}
                strokeWidth="6" strokeLinecap="round"
                strokeDasharray={`${trust.trust_score * 2.64} 264`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-extrabold">{trust.trust_score}</span>
              <span className={`text-2xl font-bold ${gradeColor(trust.grade)}`}>{trust.grade}</span>
            </div>
          </div>

          <h2 className="text-xl font-bold mb-2">Your Trust Score</h2>
          <p className="text-gray-500 text-sm">
            {trust.trust_score >= 75 ? 'Excellent! You are a highly trusted borrower.' :
             trust.trust_score >= 50 ? 'Good profile. A few improvements can boost your score.' :
             'Building trust. Follow our improvement plan to increase your score.'}
          </p>
        </div>

        <div className="card">
          <h2 className="font-bold mb-4">Score Factors</h2>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e5e7eb" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11 }} />
              <PolarRadiusAxis angle={30} domain={[0, 15]} tick={false} />
              <Radar name="Score" dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h2 className="font-bold mb-4">Factor Breakdown</h2>
        <div className="space-y-3">
          {Object.entries(trust.factors || {}).map(([key, val]) => {
            const maxVal = 15
            const pct = Math.min(100, (Math.max(0, val) / maxVal) * 100)
            return (
              <div key={key}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="capitalize text-gray-600 dark:text-gray-400">{key.replace(/_/g, ' ')}</span>
                  <span className="font-medium">{typeof val === 'number' ? val.toFixed(1) : val}</span>
                </div>
                <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full">
                  <div className={`h-2 rounded-full transition-all ${
                    pct >= 70 ? 'bg-green-500' : pct >= 40 ? 'bg-blue-500' : pct >= 20 ? 'bg-yellow-500' : 'bg-red-500'
                  }`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
