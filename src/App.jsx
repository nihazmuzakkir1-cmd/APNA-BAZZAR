
import React, { useState, useEffect } from 'react';
import {
  Search, ShoppingCart, UserRound, Store,
  Heart, Menu, ArrowRight, Package,
  LogOut, ShieldCheck, X, LayoutDashboard,
  Users, ShoppingBag, CreditCard
} from 'lucide-react';
import { supabase } from './supabase';

const products = [
  {
    id: 1, name: 'Traditional Jhumka',
    price: 99, category: 'Jewellery',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=500'
  },
  {
    id: 2, name: 'Fashion Collection',
    price: 299, category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500'
  },
  {
    id: 3, name: 'Smart Watch',
    price: 499, category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'
  },
  {
    id: 4, name: 'Home Decoration',
    price: 199, category: 'Home',
    image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=500'
  }
];

export default function App() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [cart, setCart] = useState([]);
  const [favorites, setFavorites] = useState([]);

  const [showLogin, setShowLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [adminOpen, setAdminOpen] = useState(false);

  const categories = [
    'All', 'Fashion', 'Jewellery',
    'Electronics', 'Home'
  ];

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) &&
    (category === 'All' || p.category === category)
  );

  async function loadProfile(currentUser) {
    const { data, error } = await supabase
      .from('profiles')
      .select('full_name, role, seller_verified')
      .eq('id', currentUser.id)
      .single();

    if (error) {
      setProfile(null);
      return;
    }

    setProfile(data);
  }

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      const currentUser = data.session?.user || null;
      setUser(currentUser);
      if (currentUser) await loadProfile(currentUser);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (!mounted) return;
        const currentUser = session?.user || null;
        setUser(currentUser);
        if (!currentUser) {
          setProfile(null);
          setAdminOpen(false);
        } else {
          await loadProfile(currentUser);
        }
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });

      if (error) throw error;

      const { data: adminProfile, error: profileError } =
        await supabase
          .from('profiles')
          .select('full_name, role, seller_verified')
          .eq('id', data.user.id)
          .single();

      if (profileError) throw profileError;

      if (adminProfile.role !== 'admin') {
        await supabase.auth.signOut();
        throw new Error('Admin access denied. You are not an admin.');
      }

      setUser(data.user);
      setProfile(adminProfile);
      setShowLogin(false);
      setAdminOpen(true);
      setPassword('');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setAdminOpen(false);
    setShowLogin(false);
  }

  return (
    <div className="app">
      <header className="header">
        <a className="logo" href="#">
          APNA <span>BAZZAR</span>
        </a>

        <div className="header-actions">
          <button
            aria-label="Account"
            onClick={() => {
              setError('');
              setShowLogin(true);
            }}
          >
            <UserRound />
          </button>

          <button aria-label="Cart" className="cart">
            <ShoppingCart />
            <b>{cart.length}</b>
          </button>
        </div>
      </header>

      <nav className="nav">
        <span><Menu size={18}/> Categories</span>
        <a href="#products">Shop</a>
        <a href="#seller">Become a Seller</a>
        <a href="#footer">Contact</a>
      </nav>

      <section className="hero">
        <div>
          <span className="tag">WELCOME TO APNA BAZZAR</span>
          <h1>Shop Smart.<br />Sell Easy.</h1>
          <p>Discover amazing products at great prices.</p>
          <a href="#products" className="shop-btn">
            Shop Now <ArrowRight size={18}/>
          </a>
        </div>
      </section>

      <main>
        <section className="search-box">
          <Search size={20}/>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search products..."
          />
        </section>

        <section className="categories">
          <h2>Shop by Category</h2>
          <div className="category-list">
            {categories.map(c => (
              <button
                key={c}
                className={category === c ? 'active' : ''}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </section>

        <section id="products" className="products">
          <div className="section-title">
            <h2>Featured Products</h2>
            <span>{filtered.length} Products</span>
          </div>

          <div className="product-grid">
            {filtered.map(p => (
              <article className="product-card" key={p.id}>
                <div className="product-image">
                  <img src={p.image} alt={p.name}/>
                  <button
                    className="favorite"
                    onClick={() => setFavorites(old =>
                      old.includes(p.id)
                        ? old.filter(id => id !== p.id)
                        : [...old, p.id]
                    )}
                  >
                    <Heart
                      fill={favorites.includes(p.id) ? 'red' : 'none'}
                      color={favorites.includes(p.id) ? 'red' : 'black'}
                    />
                  </button>
                </div>

                <div className="product-info">
                  <small>{p.category}</small>
                  <h3>{p.name}</h3>
                  <strong>₹{p.price}</strong>
                  <button
                    className="add-cart"
                    onClick={() => setCart(old => [...old, p.id])}
                  >
                    Add to Cart
                  </button>
                </div>
              </article>
            ))}

            {filtered.length === 0 && <p>No products found.</p>}
          </div>
        </section>

        <section id="seller" className="seller-banner">
          <Store size={36}/>
          <h2>Start Your Own Online Shop!</h2>
          <p>Register free and sell your products on APNA BAZZAR.</p>
          <button onClick={() => alert('Seller registration coming soon!')}>
            Become a Seller <ArrowRight size={18}/>
          </button>
        </section>
      </main>

      <footer id="footer">
        <Package size={24}/>
        <h3>APNA BAZZAR</h3>
        <p>Shop Smart. Sell Easy. Grow Together.</p>
        <small>© 2026 APNA BAZZAR. All rights reserved.</small>
      </footer>

      {showLogin && (
        <div style={overlay}>
          <div style={panel}>
            <button style={closeButton}
              onClick={() => setShowLogin(false)}>
              <X />
            </button>

            <ShieldCheck size={42} color="#16a34a"/>
            <h2>APNA BAZZAR</h2>
            <h3>Admin Login</h3>
            <p>Sign in with your registered admin account.</p>

            <form onSubmit={handleLogin}>
              <input
                style={field}
                type="email"
                placeholder="Admin Email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />

              <input
                style={field}
                type="password"
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />

              {error && <p style={{color:'red'}}>{error}</p>}

              <button style={primaryButton} disabled={loading}>
                {loading ? 'Checking...' : 'Login as Admin'}
              </button>
            </form>
          </div>
        </div>
      )}

      {adminOpen && profile?.role === 'admin' && (
        <div style={overlay}>
          <div style={{...panel, maxWidth:'550px'}}>
            <button style={closeButton}
              onClick={() => setAdminOpen(false)}>
              <X />
            </button>

            <ShieldCheck size={40} color="#16a34a"/>
            <h2>APNA BAZZAR Admin</h2>
            <p>Welcome, {profile.full_name || user?.email}</p>

            <div style={adminGrid}>
              <div style={adminCard}>
                <Users size={28}/>
                <h3>Sellers</h3>
                <p>Seller Management</p>
              </div>

              <div style={adminCard}>
                <ShoppingBag size={28}/>
                <h3>Products</h3>
                <p>Product Management</p>
              </div>

              <div style={adminCard}>
                <LayoutDashboard size={28}/>
                <h3>Orders</h3>
                <p>Order Management</p>
              </div>

              <div style={adminCard}>
                <CreditCard size={28}/>
                <h3>Payments</h3>
                <p>Payment Records</p>
              </div>
            </div>

            <button style={primaryButton} onClick={handleLogout}>
              <LogOut size={18}/> Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const overlay = {
  position:'fixed', inset:0, background:'rgba(0,0,0,0.65)',
  display:'flex', justifyContent:'center', alignItems:'center',
  zIndex:9999, padding:'16px', overflowY:'auto'
};

const panel = {
  background:'#fff', color:'#222', padding:'30px',
  borderRadius:'16px', width:'100%', maxWidth:'400px',
  position:'relative', textAlign:'center',
  boxSizing:'border-box'
};

const closeButton = {
  position:'absolute', top:'12px', right:'12px',
  background:'none', border:'none', cursor:'pointer'
};

const field = {
  width:'100%', padding:'13px', margin:'9px 0',
  border:'1px solid #ddd', borderRadius:'8px',
  boxSizing:'border-box', fontSize:'15px'
};

const primaryButton = {
  width:'100%', padding:'13px', marginTop:'12px',
  background:'#16a34a', color:'#fff', border:'none',
  borderRadius:'8px', cursor:'pointer', fontSize:'16px',
  display:'flex', alignItems:'center',
  justifyContent:'center', gap:'8px'
};

const adminGrid = {
  display:'grid', gridTemplateColumns:'1fr 1fr',
  gap:'12px', margin:'22px 0'
};

const adminCard = {
  background:'#f1f5f9', padding:'16px 8px',
  borderRadius:'10px'
};
