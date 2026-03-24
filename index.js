
const express = require('express');
const admin = require('firebase-admin');
const bodyParser = require('body-parser');
const cors = require('cors');

const serviceAccount = require('./firebaseServiceAccount.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = 3000;

// Routes
app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await admin.auth().getUserByEmail(email);
    res.json({ success: true, uid: user.uid });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

app.get('/students', async (req, res) => {
  try {
    const snapshot = await db.collection('students').get();
    const students = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/attendance', async (req, res) => {
  try {
    const snapshot = await db.collection('attendance').get();
    const attendance = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/attendance', async (req, res) => {
  const { studentId, present } = req.body;
  try {
    await db.collection('attendance').doc(studentId).set({ present });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/marks', async (req, res) => {
  try {
    const snapshot = await db.collection('marks').get();
    const marks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(marks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/marks', async (req, res) => {
  const { studentId, mark } = req.body;
  try {
    await db.collection('marks').doc(studentId).set({ mark });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
