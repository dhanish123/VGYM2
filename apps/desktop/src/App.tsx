import React, { useEffect, useState } from 'react';
import { GymServiceDTO, UserDTO } from '@vgym/shared';
import { desktopApi } from './api/client';

export function App() {
  const [user, setUser] = useState<UserDTO | null>(null);
  const [email, setEmail] = useState('vgym@example.com');
  const [password, setPassword] = useState('Password123');
  const [services, setServices] = useState<GymServiceDTO[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      desktopApi.getServices().then(setServices).catch(() => {});
    }
  }, [user]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await desktopApi.login(email, password);
      setUser(res.user);
    } catch (err) {
      setError((err as Error).message || 'Login failed');
    }
  };

  if (!user) {
    return (
      <div style={{ maxWidth: 400, margin: '100px auto', padding: 24, background: '#1c1c1c', borderRadius: 10 }}>
        <h2 style={{ color: '#f5b700', marginTop: 0 }}>VGym Desktop</h2>
        {error && <p style={{ color: '#ff5c5c' }}>{error}</p>}
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            style={{ padding: 10, borderRadius: 6, border: '1px solid #333', background: '#111', color: '#fff' }}
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            style={{ padding: 10, borderRadius: 6, border: '1px solid #333', background: '#111', color: '#fff' }}
          />
          <button
            type="submit"
            style={{ padding: 12, borderRadius: 6, border: 'none', background: '#f5b700', color: '#111', fontWeight: 700, cursor: 'pointer' }}
          >
            Sign In
          </button>
        </form>
      </div>
    );
  }

  return (
    <div style={{ padding: 32 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h2 style={{ margin: 0 }}>VGym Desktop — {user.firstName} {user.lastName}</h2>
          <small style={{ color: '#f5b700' }}>{user.role}</small>
        </div>
        <button
          onClick={() => {
            localStorage.removeItem('accessToken');
            setUser(null);
          }}
          style={{ padding: '8px 16px', background: 'transparent', color: '#f5b700', border: '1px solid #f5b700', borderRadius: 6, cursor: 'pointer' }}
        >
          Logout
        </button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
        {services.map((s) => (
          <div key={s.id} style={{ background: '#1c1c1c', padding: 16, borderRadius: 8 }}>
            <h4 style={{ margin: '0 0 6px' }}>{s.title}</h4>
            <div style={{ color: '#f5b700', fontSize: 13, marginBottom: 6 }}>{s.category} • ₹{s.price}</div>
            <p style={{ color: '#aaa', fontSize: 13, margin: 0 }}>{s.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
