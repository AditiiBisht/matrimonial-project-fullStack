import admin from 'firebase-admin';
import fs from 'fs';

const serviceAccount = JSON.parse(fs.readFileSync(new URL('./cafe-database-7b7f1-firebase-adminsdk-fbsvc-6cf36c52ad.json', import.meta.url)));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: "https://cafe-database-7b7f1-default-rtdb.firebaseio.com"
});

export default admin;
