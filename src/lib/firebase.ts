import { initializeApp } from 'firebase/app';
import { 
  initializeFirestore, 
  collection, 
  doc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDoc, 
  getDocs, 
  onSnapshot, 
  query, 
  where, 
  serverTimestamp 
} from 'firebase/firestore';
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail, 
  sendEmailVerification 
} from 'firebase/auth';

// Production Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyDummyKeyForKAlphaProjectConfig",
  authDomain: "kalpha-f353e.firebaseapp.com",
  projectId: "kalpha-f353e",
  storageBucket: "kalpha-f353e.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:a1b2c3d4e5f6g7h8i9j0k"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firestore with specific database ID
const db = initializeFirestore(app, {
  databaseId: 'ai-studio-d7e63b13-0557-45d8-a49f-6f6e1357d7f1'
});

// Initialize Auth
const auth = getAuth(app);

// Runtime Diagnostic Logs
console.log('====================================');
console.log('K ALPHA FIRESTORE INITIALIZATION STATUS');
console.log('Active Project ID:', firebaseConfig.projectId);
console.log('Active Database ID:', 'ai-studio-d7e63b13-0557-45d8-a49f-6f6e1357d7f1');
console.log('Firestore Initialized: SUCCESS');
console.log('====================================');

// Diagnostic write/read test
const runDiagnostics = async () => {
  try {
    const testRef = doc(db, 'analytics', 'initialization_check');
    await setDoc(testRef, {
      timestamp: serverTimestamp(),
      status: 'verified',
      databaseId: 'ai-studio-d7e63b13-0557-45d8-a49f-6f6e1357d7f1'
    }, { merge: true });
    console.log('Firestore Test Write: SUCCESS');
    
    const snap = await getDoc(testRef);
    if (snap.exists()) {
      console.log('Firestore Test Read: SUCCESS (Data:', snap.data(), ')');
    } else {
      console.log('Firestore Test Read: FAILED (Document not found)');
    }
  } catch (err: any) {
    console.error('Firestore Diagnostics FAILED:', err.code, err.message);
  }
};
runDiagnostics();

// Rate limiting tracker
const rateLimits: { [key: string]: number[] } = {};
const checkRateLimit = (key: string, limit: number, windowMs: number): boolean => {
  const now = Date.now();
  if (!rateLimits[key]) {
    rateLimits[key] = [];
  }
  rateLimits[key] = rateLimits[key].filter(timestamp => now - timestamp < windowMs);
  if (rateLimits[key].length >= limit) {
    return false;
  }
  rateLimits[key].push(now);
  return true;
};

// Security Event Logger
export const logSecurityEvent = async (
  eventType: string,
  severity: 'low' | 'medium' | 'high' | 'critical',
  uid: string | null,
  details: string
) => {
  try {
    await addDoc(collection(db, 'securityEvents'), {
      eventType,
      severity,
      uid,
      details,
      timestamp: serverTimestamp(),
      device: navigator.userAgent,
      ipHash: 'local_hash_placeholder'
    });
  } catch (e) {
    console.error('Error logging security event:', e);
  }
};

// Audit Logger
export const logAuditEvent = async (
  uid: string | null,
  email: string | null,
  eventType: string,
  success: boolean,
  failureReason: string | null = null
) => {
  try {
    await addDoc(collection(db, 'auditLogs'), {
      uid,
      email,
      eventType,
      success,
      failureReason,
      timestamp: serverTimestamp(),
      device: navigator.userAgent
    });
  } catch (e) {
    console.error('Error logging audit event:', e);
  }
};

// Admin Notification Generator
export const triggerAdminNotification = async (type: string, message: string) => {
  try {
    await addDoc(collection(db, 'notifications'), {
      type,
      message,
      read: false,
      timestamp: serverTimestamp()
    });
  } catch (e) {
    console.error('Error triggering notification:', e);
  }
};

// Sign Up
export const signUp = async (email: string, password: string, name: string, phone: string) => {
  if (!checkRateLimit('signup', 5, 60000)) {
    await logSecurityEvent('signup_rate_limit', 'medium', null, `Rate limit exceeded for signup: ${email}`);
    throw new Error('Too many registration attempts. Please try again later.');
  }

  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Send verification email
    await sendEmailVerification(user);

    // Save to users collection
    await setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      name,
      email,
      phone,
      role: 'Student',
      status: 'Active',
      emailVerified: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastLogin: serverTimestamp(),
      lastSeen: serverTimestamp(),
      loginCount: 1,
      deviceInfo: navigator.userAgent,
      ipHash: 'local_hash_placeholder'
    });

    await logAuditEvent(user.uid, email, 'Registration', true);
    await triggerAdminNotification('New Registration', `New student registered: ${name} (${email})`);

    return user;
  } catch (err: any) {
    await logAuditEvent(null, email, 'Registration', false, err.message);
    throw err;
  }
};

// Login
export const login = async (email: string, password: string) => {
  if (!checkRateLimit('login', 5, 60000)) {
    await logSecurityEvent('login_rate_limit', 'high', null, `Rate limit exceeded for login: ${email}`);
    throw new Error('Too many login attempts. Please try again later.');
  }

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Update lastLogin in Firestore
    const userDocRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userDocRef);

    if (userSnap.exists()) {
      const currentCount = userSnap.data().loginCount || 0;
      await updateDoc(userDocRef, {
        lastLogin: serverTimestamp(),
        lastSeen: serverTimestamp(),
        loginCount: currentCount + 1,
        updatedAt: serverTimestamp()
      });
    }

    // Audit Log
    await logAuditEvent(user.uid, email, 'Login', true);
    return user;
  } catch (err: any) {
    await logAuditEvent(null, email, 'Login', false, err.message);
    if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
      await logSecurityEvent('failed_login_attempt', 'medium', null, `Failed login attempt for email: ${email}`);
    }
    throw err;
  }
};

// Admin Login validation
export const adminLogin = async (email: string, password: string) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Validate role against Firestore admins collection
    const adminDocRef = doc(db, 'admins', user.uid);
    const adminSnap = await getDoc(adminDocRef);

    if (!adminSnap.exists()) {
      await signOut(auth);
      await logSecurityEvent('admin_access_violation', 'high', user.uid, `Non-admin user tried to log in as admin: ${email}`);
      throw new Error('Access denied. User is not registered as an administrator.');
    }

    const adminData = adminSnap.data();
    if (adminData.status !== 'Active') {
      await signOut(auth);
      throw new Error('Access denied. Administrator account is inactive.');
    }

    await updateDoc(adminDocRef, {
      lastLogin: serverTimestamp()
    });

    await logAuditEvent(user.uid, email, 'Admin Login', true);
    return { user, permissions: adminData.permissions };
  } catch (err: any) {
    await logAuditEvent(null, email, 'Admin Login', false, err.message);
    throw err;
  }
};

// Forgot Password
export const forgotPassword = async (email: string) => {
  try {
    await sendPasswordResetEmail(auth, email);
    await logAuditEvent(null, email, 'Password Reset Request', true);
  } catch (err: any) {
    await logAuditEvent(null, email, 'Password Reset Request', false, err.message);
    throw err;
  }
};

// Logout
export const logout = async () => {
  const currentUser = auth.currentUser;
  const email = currentUser ? currentUser.email : null;
  const uid = currentUser ? currentUser.uid : null;

  try {
    await signOut(auth);
    await logAuditEvent(uid, email, 'Logout', true);
  } catch (err: any) {
    await logAuditEvent(uid, email, 'Logout', false, err.message);
    throw err;
  }
};

// Save Contact Form Message
export const saveContactMessage = async (name: string, email: string, phone: string, message: string) => {
  if (!checkRateLimit('contact', 3, 60000)) {
    throw new Error('Too many messages sent. Please try again later.');
  }

  try {
    const docRef = await addDoc(collection(db, 'contacts'), {
      name,
      email,
      phone,
      message,
      status: 'New',
      createdAt: serverTimestamp()
    });

    await triggerAdminNotification('New Contact Message', `Contact request from ${name} (${email})`);
    return docRef.id;
  } catch (err: any) {
    console.error('Error saving contact message:', err);
    throw err;
  }
};

// Add Newsletter Subscriber
export const subscribeNewsletter = async (email: string) => {
  try {
    const q = query(collection(db, 'newsletterSubscribers'), where('email', '==', email));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      throw new Error('Email is already subscribed to the newsletter.');
    }

    const docRef = await addDoc(collection(db, 'newsletterSubscribers'), {
      email,
      status: 'Subscribed',
      createdAt: serverTimestamp()
    });
    return docRef.id;
  } catch (err: any) {
    console.error('Error subscribing to newsletter:', err);
    throw err;
  }
};

// Sync Cart
export const syncCart = (uid: string, callback: (data: any) => void) => {
  const docRef = doc(db, 'cart', uid);
  return onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      callback(docSnap.data());
    } else {
      callback({ items: [], subtotal: 0 });
    }
  });
};

// Update Cart
export const updateCart = async (uid: string, items: any[], subtotal: number) => {
  try {
    await setDoc(doc(db, 'cart', uid), {
      items,
      subtotal,
      updatedAt: serverTimestamp()
    });
  } catch (err: any) {
    console.error('Error updating cart:', err);
    throw err;
  }
};

// Sync Wishlist
export const syncWishlist = (uid: string, callback: (data: any) => void) => {
  const docRef = doc(db, 'wishlist', uid);
  return onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      callback(docSnap.data());
    } else {
      callback({ items: [] });
    }
  });
};

// Update Wishlist
export const updateWishlist = async (uid: string, items: any[]) => {
  try {
    await setDoc(doc(db, 'wishlist', uid), {
      items,
      updatedAt: serverTimestamp()
    });
  } catch (err: any) {
    console.error('Error updating wishlist:', err);
    throw err;
  }
};

// Submit Product Review
export const submitReview = async (userId: string, productId: string, rating: number, review: string) => {
  try {
    const q = query(
      collection(db, 'reviews'),
      where('userId', '==', userId),
      where('productId', '==', productId)
    );
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      throw new Error('You have already reviewed this product.');
    }

    const docRef = await addDoc(collection(db, 'reviews'), {
      userId,
      productId,
      rating,
      review,
      status: 'Pending',
      createdAt: serverTimestamp()
    });

    await triggerAdminNotification('New Review', `New review pending approval for product ${productId}`);
    return docRef.id;
  } catch (err: any) {
    console.error('Error submitting review:', err);
    throw err;
  }
};

// Create Order
export const createOrder = async (userId: string, products: any[], amount: number, shippingAddress: string) => {
  try {
    const orderId = 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    await setDoc(doc(db, 'orders', orderId), {
      orderId,
      userId,
      products,
      amount,
      paymentStatus: 'Pending',
      orderStatus: 'Processing',
      shippingAddress,
      createdAt: serverTimestamp()
    });

    await triggerAdminNotification('New Order', `New order placed: ${orderId} by user ${userId}`);
    return orderId;
  } catch (err: any) {
    console.error('Error creating order:', err);
    throw err;
  }
};

export { app, db, auth };
