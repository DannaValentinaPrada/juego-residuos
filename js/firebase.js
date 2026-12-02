// ================== CONEXIÓN A FIREBASE (módulo) ==================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore, collection, addDoc, getDocs, query, orderBy, limit, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// 👇 PEGA AQUÍ TU CONFIGURACIÓN (la que copiaste de Firebase)
const firebaseConfig = {
  apiKey: "AIzaSyAl1k5LgmgB7_J7rqdbdN2BBs7vi0ZLjt0",
  authDomain: "juego-reciclaje-f81f9.firebaseapp.com",
  projectId: "juego-reciclaje-f81f9",
  storageBucket: "juego-reciclaje-f81f9.firebasestorage.app",
  messagingSenderId: "367788593761",
  appId: "1:367788593761:web:a35636c155d33bef041020"
};

let db = null;
try {
  if (!firebaseConfig.apiKey.startsWith("PEGA")) {
    db = getFirestore(initializeApp(firebaseConfig));
  }
} catch (e) {
  console.warn("No se pudo conectar con Firebase:", e);
}

// El juego usa estas dos funciones a través de window.baseDatos
window.baseDatos = {
  conectada: db !== null,

  guardar: async function (p) {
    const ref = await addDoc(collection(db, "puntajes"), {
      nombre: p.nombre,
      aciertos: p.aciertos,
      errores: p.errores,
      de: p.de,
      segundos: p.segundos,
      puntos: p.puntos,
      avatar: p.avatar || '',
      fecha: serverTimestamp()
    });
    return ref.id;
  },

  top: async function () {
    const consulta = query(collection(db, "puntajes"), orderBy("puntos", "desc"), limit(20));
    const respuesta = await getDocs(consulta);
    return respuesta.docs.map(function (d) {
      const x = d.data();
      return {
        id: d.id, nombre: x.nombre, avatar: x.avatar || '', aciertos: x.aciertos, errores: x.errores,
        de: x.de, segundos: x.segundos, puntos: x.puntos
      };
    });
  }
};