import { initializeApp, getApps, getApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const apps = getApps();

let app;

if (!apps.length) {
    // In a deployed environment, serviceAccount will be populated by App Hosting
    const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT 
        ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT) 
        : undefined;

    app = initializeApp({
        credential: serviceAccount ? cert(serviceAccount) : undefined,
    });
} else {
    app = getApp();
}

export const adminDb = getFirestore(app);
