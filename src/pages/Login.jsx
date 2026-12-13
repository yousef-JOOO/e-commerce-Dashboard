import React from 'react'
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { SetError, SetLoading, SetUser } from '../redux-toolkit/Reducers/AuthSlice';
import {login as loginUserAPI,logout,getme} from '../APIS/auth.api.js'
import { useNavigate } from 'react-router-dom';
function login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const {loading,error} = useSelector((state)=>state.auth)
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // const [loading, setLoading] = useState(false);
  const [errorS, setErrorS] = useState('');
  const [toast, setToast] = useState({ show: false, message: '', type: '' });
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const showToast = (message, type) => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: '' });
    }, 3000);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setErrorS('');

    if (!email.trim() || !password.trim()) {
      setErrorS('Please enter both email and password.');
      return;
    }

    if (!email.includes('@') || !email.includes('.')) {
      setErrorS('Please enter a valid email address.');
      return;
    }

   

    dispatch(SetLoading(true));

   
      loginUserAPI({email,password})
      .then((response)=>{console.log(response.data);
        const {token,user} = response.data
        if(!token){
          console.log("not token exisst")
        }
        localStorage.setItem("token",response.data.token)
        dispatch(SetUser(user));
        console.log("succ")
        setIsLoggedIn(true);
        setUserEmail(email);
        showToast('Successfully logged in!', 'success');
        setEmail('');
        setPassword('');
        navigate("/dashboard")
        return response.data
      })
      // .catch((error)=>{
      //   showToast('Invalid email or password', 'errorS');
      //   console.error("LOGIN ERROR:", error);
      //   console.log("ERROR RESPONSE:", error.response?.data);
      //   console.log("STATUS:", error.response?.status);
      //   const massage  = error.response?.data?.message||error.message||"error";
      //   dispatch(SetError(massage))
        
      // })
      .catch((error) => {
    console.error("LOGIN ERROR:", error);

    const message =
        error.response?.data?.message ||
        error.message ||
        "Something went wrong";

    showToast(message, "error");

    dispatch(SetError(message));})
      .finally(()=>{
        dispatch(SetLoading(false))
      })

      

  };

  // const handleLogout = () => {
  //   setIsLoggedIn(false);
  //   setUserEmail('');
  //   showToast('Logged out successfully', 'success');
  // };

  const handleGoogleLogin = () => {
    showToast('Google Sign-In coming soon!', 'success');
  };

  return (
    <div style={styles.container} dir="ltr">
      {toast.show && (
        <div style={{
          ...styles.toast,
          backgroundColor: toast.type === 'success' ? '#10b981' : '#ef4444'
        }}>
          {toast.message}
        </div>
      )}
      <div style={styles.mainWrapper}>
        <div style={styles.leftBanner}>
          <div style={styles.bannerContent}>
            <div style={styles.badgeContainer}>
              <span style={styles.badgeIcon}>✨</span>
              <span style={styles.badgeText}>E-Commerce Platform</span>
            </div>
            <h1 style={styles.bannerTitle}>
              Shop Smarter,<br />Grow Faster
            </h1>
            <p style={styles.bannerSubtitle}>
              Access premium products, track orders effortlessly, and enjoy seamless store management.
            </p>

            <div style={styles.featuresList}>
              <div style={styles.featureItem}>✓ Wide range of verified products</div>
              <div style={styles.featureItem}>✓ 100% secure checkout</div>
              <div style={styles.featureItem}>✓ Fast nationwide delivery</div>
            </div>
          </div>
        </div>

        <div style={styles.rightFormSection}>
          <div style={styles.card}>
            {!isLoggedIn ? (
              <div>
                <div style={styles.header}>
                  <div style={styles.logoPlaceholder}>
                    <span style={styles.logoIcon}>🛍️</span>
                    <span style={styles.logoText}>ONLINE STORE</span>
                  </div>
                  <h2 style={styles.title}>Welcome Back</h2>
                  <p style={styles.subtitle}>Sign in to access your store account</p>
                </div>

                {errorS && <div style={styles.errorSBox}>{errorS}</div>}

                <form style={styles.form} onSubmit={handleLogin}>
                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      style={styles.input}
                    />
                  </div>

                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Password</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      style={styles.input}
                    />
                  </div>

                  <button
                  
                    type="submit"
                    disabled={loading}
                    style={{
                      ...styles.button,
                      backgroundColor: loading ? '#818cf8' : '#6366f1',
                      cursor: loading ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {loading === true ? 'Authenticating...' : 'Sign In'}
                  </button>
                  <div style={styles.dividerContainer}>
                    <span style={styles.dividerLine}></span>
                    <span style={styles.dividerText}>OR</span>
                    <span style={styles.dividerLine}></span>
                  </div>

                  <button type="button" onClick={handleGoogleLogin} style={styles.googleButton}>
                    <span style={styles.googleIcon}>G</span> Continue with Google
                  </button>
                </form>

                <p style={styles.footerNote}>Protected by end-to-end encryption</p>
              </div>
            ) : ""}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    width: '100vw',            
    position: 'fixed',        
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#0f172a',  
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '20px',
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    boxSizing: 'border-box'
  },
  mainWrapper: {
    display: 'flex',
    width: '950px',
    maxWidth: '100%',
    height: '600px',
    maxHeight: '95vh',
    backgroundColor: '#1e293b',
    borderRadius: '20px',
    overflow: 'hidden',
    boxShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.5)',
    border: '1px solid #334155'
  },
  leftBanner: {
    flex: 1,
    background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
    padding: '48px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    color: '#ffffff',
    position: 'relative'
  },
  bannerContent: {
    maxWidth: '400px'
  },
  badgeContainer: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    padding: '6px 14px',
    borderRadius: '30px',
    marginBottom: '20px',
    backdropFilter: 'blur(8px)'
  },
  badgeIcon: {
    fontSize: '13px'
  },
  badgeText: {
    fontSize: '12px',
    fontWeight: '600',
    letterSpacing: '0.3px'
  },
  bannerTitle: {
    fontSize: '34px',
    fontWeight: '800',
    lineHeight: '1.25',
    marginBottom: '14px',
    letterSpacing: '-0.5px'
  },
  bannerSubtitle: {
    fontSize: '14px',
    color: 'rgba(255, 255, 255, 0.88)',
    lineHeight: '1.6',
    marginBottom: '28px'
  },
  featuresList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  featureItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    padding: '10px 16px',
    borderRadius: '10px',
    fontSize: '13px',
    fontWeight: '500',
    backdropFilter: 'blur(4px)',
    border: '1px solid rgba(255, 255, 255, 0.1)'
  },
  rightFormSection: {
    flex: 1,
    backgroundColor: '#0f172a',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '40px'
  },
  card: {
    width: '100%',
    maxWidth: '360px'
  },
  header: {
    marginBottom: '20px'
  },
  logoPlaceholder: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '12px'
  },
  logoIcon: {
    fontSize: '18px'
  },
  logoText: {
    fontSize: '12px',
    fontWeight: '700',
    color: '#818cf8',
    letterSpacing: '1.2px'
  },
  title: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#f8fafc',
    margin: '0 0 6px 0'
  },
  subtitle: {
    fontSize: '13px',
    color: '#94a3b8',
    margin: 0
  },
  errorSBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    color: '#f87171',
    padding: '10px 14px',
    borderRadius: '8px',
    fontSize: '13px',
    borderLeft: '4px solid #ef4444',
    marginBottom: '14px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px'
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  label: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#cbd5e1'
  },
  input: {
    padding: '11px 14px',
    borderRadius: '8px',
    border: '1px solid #334155',
    backgroundColor: '#1e293b',
    color: '#f8fafc',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color 0.2s'
  },
  button: {
    color: '#ffffff',
    fontWeight: '600',
    padding: '12px',
    borderRadius: '8px',
    border: 'none',
    fontSize: '14px',
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  },
  dividerContainer: {
    display: 'flex',
    alignItems: 'center',
    margin: '6px 0',
    gap: '12px'
  },
  dividerLine: {
    flex: 1,
    height: '1px',
    backgroundColor: '#334155'
  },
  dividerText: {
    fontSize: '11px',
    color: '#64748b',
    fontWeight: '600'
  },
  googleButton: {
    width: '100%',
    backgroundColor: '#1e293b',
    color: '#f8fafc',
    fontWeight: '500',
    padding: '11px',
    borderRadius: '8px',
    border: '1px solid #334155',
    cursor: 'pointer',
    fontSize: '13px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    transition: 'background-color 0.2s'
  },
  googleIcon: {
    color: '#ea4335',
    fontWeight: 'bold',
    fontSize: '15px'
  },
  footerNote: {
    textAlign: 'center',
    fontSize: '12px',
    color: '#64748b',
    marginTop: '18px'
  },
  toast: {
    position: 'fixed',
    top: '20px',
    left: '50%',
    transform: 'translateX(-50%)',
    color: '#ffffff',
    padding: '12px 24px',
    borderRadius: '8px',
    fontWeight: '600',
    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
    zIndex: 1000
  },
  successIcon: {
    width: '56px',
    height: '56px',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    color: '#34d399',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '26px',
    margin: '0 auto 16px auto'
  },
  userBadge: {
    backgroundColor: '#1e293b',
    padding: '10px',
    borderRadius: '8px',
    border: '1px solid #334155',
    color: '#cbd5e1',
    fontSize: '14px',
    marginBottom: '20px'
  },
  logoutButton: {
    width: '100%',
    backgroundColor: '#ef4444',
    color: '#ffffff',
    fontWeight: '600',
    padding: '11px',
    borderRadius: '8px',
    border: 'none',
    cursor: 'pointer',
    fontSize: '14px'
  }
};




export default login

