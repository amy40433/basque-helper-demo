import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
    apiKey: "AIzaSyDtR9YkThT8kDcKFrgJS06q4UpcGEouVXg",
    authDomain: "basque-helper-demo.firebaseapp.com",
    projectId: "basque-helper-demo",
    storageBucket: "basque-helper-demo.firebasestorage.app",
    messagingSenderId: "687809847615",
    appId: "1:687809847615:web:cded66098920466514b38a"
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)