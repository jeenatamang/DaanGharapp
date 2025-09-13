const firebaseConfig = {
  apiKey: "AIzaSyBvywwJzlHtkCIPNUsnUv3K54I6c5zEhyM",
  authDomain: "daanghar-3d030.firebaseapp.com",
  projectId: "daanghar-3d030",
  storageBucket: "daanghar-3d030.firebasestorage.app",
  messagingSenderId: "756925346745",
  appId: "1:756925346745:web:6e72400d3fde43c30e7c68"
};

firebase.initializeApp(firebaseConfig);

var auth = firebase.auth();
var db = firebase.firestore();
var storage = firebase.storage();

db.enablePersistence()
  .catch((err) => {
    if (err.code == 'failed-precondition') {
      console.log('Persistence failed - multiple tabs open');
    } else if (err.code == 'unimplemented') {
      console.log('Persistence not supported in this browser');
    }
  });

console.log('Firebase services initialized successfully'); 