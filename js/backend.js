// Saves contact messages and counts high fives in Firestore.
import { firebaseConfig } from "./firebase-config.js";

const CDN = "https://www.gstatic.com/firebasejs/13.5.1/";
const label = n => n === 1 ? "1 high five so far" : `${n.toLocaleString("en")} high fives so far`;

if (firebaseConfig.apiKey) {
  try {
    const [{ initializeApp }, fs] = await Promise.all([
      import(CDN + "firebase-app.js"), import(CDN + "firebase-firestore-lite.js")
    ]);
    const db = fs.getFirestore(initializeApp(firebaseConfig));

    window.portfolioBackend = {
      sendMessage: m => fs.addDoc(fs.collection(db, "messages"), { ...m, sentAt: fs.serverTimestamp() })
    };

    const fives = document.getElementById("fives"), ref = fs.doc(db, "stats", "highfives");
    if (fives) {
    let given = false;
    addEventListener("highfive", async () => {
      if (given) return;                           // one per visit
      given = true;
      try {
        await fs.setDoc(ref, { count: fs.increment(1) }, { merge: true });
        const n = (await fs.getDoc(ref)).data().count;
        fives.textContent = `High five! ${label(n)}`;
      } catch { given = false; }
    });
    const first = await fs.getDoc(ref);
    if (first.exists() && !given) fives.textContent = `Tap for a high five. ${label(first.data().count)}`;
    }
  } catch (e) { console.warn("Firebase did not load, so the form uses email.", e); }
}
