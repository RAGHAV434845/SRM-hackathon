import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: "AIzaSyBy5hh2Yr5l5zDnvzlXDooQSJc02GtGMMc",
  authDomain: "micro-loan-d3847.firebaseapp.com",
  projectId: "micro-loan-d3847",
  storageBucket: "micro-loan-d3847.firebasestorage.app",
  messagingSenderId: "898122861724",
  appId: "1:898122861724:web:5bd9bbb06cdb794f9e3159"
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export default app
