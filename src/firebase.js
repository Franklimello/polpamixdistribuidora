import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth, setPersistence, browserLocalPersistence } from 'firebase/auth'
import { getAnalytics } from 'firebase/analytics'

// Configuração do Firebase
const firebaseConfig = {
  apiKey: "AIzaSyAR3xoqM-DZIKXyA-SjwpZnNZaDEChe6Xk",
  authDomain: "polpamix-606fe.firebaseapp.com",
  projectId: "polpamix-606fe",
  storageBucket: "polpamix-606fe.firebasestorage.app",
  messagingSenderId: "932028408262",
  appId: "1:932028408262:web:376aa45b40b786021352c7",
  measurementId: "G-60C09D9RF7"
}

// Inicializar Firebase
const app = initializeApp(firebaseConfig)

// Inicializar Firestore
export const db = getFirestore(app)

// Inicializar Auth com persistência
export const auth = getAuth(app)

// Configurar persistência de autenticação (localStorage)
if (typeof window !== 'undefined') {
  setPersistence(auth, browserLocalPersistence).catch((error) => {
    console.error('Erro ao configurar persistência:', error)
  })
}

// Inicializar Analytics (apenas no browser)
if (typeof window !== 'undefined') {
  getAnalytics(app)
}

