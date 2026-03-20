"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { AlertCircle, LogIn, Loader2, User, Lock } from "lucide-react";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const result = await signIn("credentials", {
      username, password, redirect: false,
    });
    if (result?.ok) {
      router.push("/");
      router.refresh();
    } else {
      setError("Username atau password salah.");
      setLoading(false);
    }
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        .login-root {
          font-family: 'Plus Jakarta Sans', sans-serif;
          min-height: 100vh;
          display: flex;
          background: #0f172a;
          position: relative;
          overflow: hidden;
        }

        /* ── Decorative background blobs ── */
        .login-root::before {
          content: '';
          position: absolute;
          top: -160px; left: -160px;
          width: 500px; height: 500px;
          background: radial-gradient(circle, rgba(22,163,74,0.18) 0%, transparent 70%);
          pointer-events: none;
        }
        .login-root::after {
          content: '';
          position: absolute;
          bottom: -120px; right: -120px;
          width: 420px; height: 420px;
          background: radial-gradient(circle, rgba(99,102,241,0.14) 0%, transparent 70%);
          pointer-events: none;
        }

        /* ── Left panel ── */
        .login-left {
          display: none;
          flex: 1;
          flex-direction: column;
          justify-content: center;
          padding: 60px 64px;
          position: relative;
          z-index: 1;
        }
        @media (min-width: 1024px) {
          .login-left { display: flex; }
        }

        .login-left-eyebrow {
          font-size: 11px; font-weight: 600; letter-spacing: 0.12em;
          text-transform: uppercase; color: #4ade80;
          margin-bottom: 20px;
          display: flex; align-items: center; gap: 8px;
        }
        .login-left-eyebrow::before {
          content: ''; display: block;
          width: 24px; height: 2px; background: #4ade80; border-radius: 2px;
        }

        .login-left h2 {
          font-size: 38px; font-weight: 800; color: #f8fafc;
          line-height: 1.15; letter-spacing: -0.03em;
          margin: 0 0 20px;
        }
        .login-left h2 span { color: #4ade80; }

        .login-left-desc {
          font-size: 14px; color: #94a3b8; line-height: 1.75;
          max-width: 360px; margin-bottom: 48px;
        }

        .login-stats {
          display: flex; gap: 32px;
        }
        .login-stat-item {
          display: flex; flex-direction: column; gap: 2px;
        }
        .login-stat-num {
          font-size: 22px; font-weight: 800; color: #f8fafc; letter-spacing: -0.02em;
        }
        .login-stat-label {
          font-size: 11px; color: #64748b; font-weight: 500;
        }

        .login-divider {
          width: 1px;
          background: linear-gradient(to bottom, transparent, rgba(255,255,255,0.08) 30%, rgba(255,255,255,0.08) 70%, transparent);
          align-self: stretch;
        }

        /* ── Right panel ── */
        .login-right {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 32px 24px;
          position: relative;
          z-index: 1;
        }
        @media (min-width: 1024px) {
          .login-right {
            width: 460px;
            min-width: 460px;
            border-left: 1px solid rgba(255,255,255,0.06);
            background: rgba(15,23,42,0.6);
            backdrop-filter: blur(20px);
          }
        }

        /* ── Form card ── */
        .login-card {
          width: 100%; max-width: 380px;
        }

        /* Logo */
        .login-logo {
          display: flex; align-items: center; gap: 14px;
          margin-bottom: 36px;
        }
        .login-logo-mark {
          width: 48px; height: 48px; min-width: 48px;
          background: linear-gradient(135deg, #16a34a 0%, #15803d 100%);
          border-radius: 14px;
          display: flex; align-items: center; justify-content: center;
          font-size: 22px; font-weight: 800; color: #fff;
          box-shadow: 0 4px 16px rgba(22,163,74,0.4);
          letter-spacing: -0.02em;
        }
        .login-logo-text-top {
          font-size: 14px; font-weight: 700; color: #f1f5f9;
          letter-spacing: -0.01em; line-height: 1.2;
        }
        .login-logo-text-sub {
          font-size: 11px; color: #64748b; margin-top: 2px;
        }

        /* Heading */
        .login-heading {
          font-size: 22px; font-weight: 800; color: #f8fafc;
          letter-spacing: -0.02em; margin: 0 0 6px;
        }
        .login-subheading {
          font-size: 13px; color: #64748b; margin: 0 0 28px;
        }

        /* Error */
        .login-error {
          display: flex; align-items: center; gap: 10px;
          background: rgba(239,68,68,0.1);
          border: 1px solid rgba(239,68,68,0.25);
          color: #fca5a5;
          font-size: 12.5px; padding: 11px 14px;
          border-radius: 10px; margin-bottom: 20px;
        }

        /* Field */
        .login-field { margin-bottom: 16px; }
        .login-label {
          display: block; font-size: 11px; font-weight: 600;
          color: #94a3b8; text-transform: uppercase; letter-spacing: 0.07em;
          margin-bottom: 8px;
        }
        .login-input-wrap {
          position: relative;
        }
        .login-input-icon {
          position: absolute; left: 14px; top: 50%; transform: translateY(-50%);
          color: #475569; pointer-events: none;
        }
        .login-input {
          width: 100%;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px;
          padding: 12px 14px 12px 40px;
          font-size: 13.5px; font-family: inherit;
          color: #f1f5f9;
          outline: none;
          transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
          box-sizing: border-box;
        }
        .login-input::placeholder { color: #475569; }
        .login-input:focus {
          border-color: rgba(74,222,128,0.5);
          background: rgba(255,255,255,0.08);
          box-shadow: 0 0 0 3px rgba(74,222,128,0.1);
        }

        /* Submit */
        .login-btn {
          width: 100%; margin-top: 8px;
          background: linear-gradient(135deg, #16a34a 0%, #15803d 100%);
          color: #fff; font-family: inherit;
          font-size: 14px; font-weight: 700;
          padding: 13px;
          border: none; border-radius: 12px; cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: opacity 0.2s, transform 0.15s, box-shadow 0.2s;
          box-shadow: 0 4px 14px rgba(22,163,74,0.35);
          letter-spacing: 0.01em;
        }
        .login-btn:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(22,163,74,0.45);
        }
        .login-btn:active:not(:disabled) { transform: translateY(0); }
        .login-btn:disabled { opacity: 0.55; cursor: not-allowed; }

        /* Footer */
        .login-footer {
          margin-top: 32px; padding-top: 20px;
          border-top: 1px solid rgba(255,255,255,0.06);
          text-align: center;
          font-size: 11px; color: #334155;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .spin { animation: spin 0.8s linear infinite; }
      `}</style>

      <div className="login-root">
        {/* ── Left panel ── */}
        <div className="login-left">
          <p className="login-left-eyebrow">Sistem Informasi Keuangan</p>
          <h2>Kelola Keuangan<br />BUMDesa <span>Lebih Mudah</span></h2>
          <p className="login-left-desc">
            Platform terintegrasi untuk pengelolaan piutang, kas harian, neraca lajur,
            dan laporan keuangan BUMDesa Sari Guna Amertha secara real-time.
          </p>
          <div className="login-stats">
            <div className="login-stat-item">
              <span className="login-stat-num">6</span>
              <span className="login-stat-label">Modul Aktif</span>
            </div>
            <div className="login-divider" />
            <div className="login-stat-item">
              <span className="login-stat-num">2025</span>
              <span className="login-stat-label">Tahun Laporan</span>
            </div>
            <div className="login-divider" />
            <div className="login-stat-item">
              <span className="login-stat-num">Live</span>
              <span className="login-stat-label">Google Sheets</span>
            </div>
          </div>
        </div>

        {/* ── Right panel ── */}
        <div className="login-right">
          <div className="login-card">
            {/* Logo */}
            <div className="login-logo">
              <div className="login-logo-mark">B</div>
              <div>
                <p className="login-logo-text-top">BUMDesa Sari Guna Amertha</p>
                <p className="login-logo-text-sub">Desa Sinabun · Kec. Sawan · Buleleng</p>
              </div>
            </div>

            <h1 className="login-heading">Selamat Datang</h1>
            <p className="login-subheading">Masuk ke Admin Panel untuk melanjutkan</p>

            {error && (
              <div className="login-error">
                <AlertCircle size={14} style={{ flexShrink: 0 }} />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="login-field">
                <label className="login-label">Username</label>
                <div className="login-input-wrap">
                  <User size={14} className="login-input-icon" />
                  <input
                    type="text"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    required
                    autoFocus
                    placeholder="admin"
                    className="login-input"
                  />
                </div>
              </div>

              <div className="login-field">
                <label className="login-label">Password</label>
                <div className="login-input-wrap">
                  <Lock size={14} className="login-input-icon" />
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="login-input"
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className="login-btn">
                {loading
                  ? <><Loader2 size={15} className="spin" /> Memverifikasi...</>
                  : <><LogIn size={15} /> Masuk</>}
              </button>
            </form>

            <div className="login-footer">
              © 2025 BUMDesa Sari Guna Amertha · Admin Panel v1.0
            </div>
          </div>
        </div>
      </div>
    </>
  );
}