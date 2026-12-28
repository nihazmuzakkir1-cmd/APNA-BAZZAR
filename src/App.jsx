
import React, { useState, useEffect } from 'react';
import {
  Store, UserRound, ShoppingBag, Package,
  LogOut, ShieldCheck, Plus, Trash2, X
} from 'lucide-react';
import { supabase } from './supabase';

export default function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [products, setProducts] = useState([]);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    account_holder_name: '',
    account_number: '',
    confirm_account: '',
    ifsc_code: '',
    upi_id: ''
  });

  
const [product, setProduct] = useState({
  name: '',
  price: '',
  category: '',
  images: [],
  description: ''
});


  function change(e) {
    setForm(old => ({ ...old, [e.target.name]: e.target.value }));
  }

  
async function loadProfile(currentUser) {
  const { data, error } = await supabase
    .from('profiles')
    .select('full_name, role, seller_verified')
    .eq('id', currentUser.id)
    .maybeSingle();

  if (error) {
    console.error('Profile Error:', error);
    throw error;
  }

  if (!data) {
    throw new Error('Profile not found for this account.');
  }

  setProfile(data);
  return data;
}


  async function loadProducts(id) {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('seller_id', id)
      .order('created_at', { ascending: false });

    if (!error) setProducts(data || []);
  }

  useEffect(() => {
    let active = true;

    async function init() {
      const { data } = await supabase.auth.getSession();
      if (!active) return;

      const current = data.session?.user || null;
      setUser(current);

      if (current) {
        await loadProfile(current);
        await loadProducts(current.id);
      }
    }

    init();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!active) return;
        const current = session?.user || null;
        setUser(current);

        if (current) {
          setTimeout(() => {
            if (active) {
              loadProfile(current);
              loadProducts(current.id);
            }
          }, 0);
        } else {
          setProfile(null);
          setProducts([]);
        }
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function register(e) {
    e.preventDefault();
    setError('');

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (form.account_number !== form.confirm_account) {
      setError('Bank account numbers do not match.');
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: form.email.trim(),
        password: form.password,
        options: {
          data: {
            full_name: form.name,
            role: 'seller'
          }
        }
      });

      if (error) throw error;

      if (!data.user || !data.session) {
        throw new Error(
          'Email confirmation is enabled. Disable it in Supabase Authentication settings for immediate registration.'
        );
      }

      const id = data.user.id;

      const { error: profileError } = await supabase.rpc(
  'register_seller_profile',
  {
    p_full_name: form.name,
    p_phone: form.phone,
    p_email: form.email.trim()
  }
);

if (profileError) throw profileError;
      
      setUser(data.user);
      setProfile({
        full_name: form.name,
        role: 'seller',
        seller_verified: true
      });

    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  
async function login(e) {
  e.preventDefault();
  setError('');
  setLoading(true);

  try {
    const { data, error } =
      await supabase.auth.signInWithPassword({
        email: form.email.trim(),
        password: form.password
      });

    if (error) throw error;

    setUser(data.user);
    await loadProfile(data.user);

  } catch (err) {
    console.error('Login Error:', err);
    setError(err.message || 'Login failed');
  } finally {
    setLoading(false);
  }
}


  
async function addProduct(e) {
  e.preventDefault();
  setError('');
  setLoading(true);

  try {
    if (!product.images || product.images.length === 0) {
      throw new Error('Please select at least 1 product photo.');
    }

    if (product.images.length > 5) {
      throw new Error('Maximum 5 photos allowed.');
    }

    const imageUrls = [];

    for (const file of product.images) {
      const fileName = `${user.id}/${Date.now()}_${file.name}`;

      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('product-images')
        .getPublicUrl(fileName);

      imageUrls.push(data.publicUrl);
    }

    const { error } = await supabase
      .from('products')
      .insert({
        seller_id: user.id,
        name: product.name,
        price: Number(product.price),
        category: product.category,
        image: imageUrls[0],
        images: imageUrls,
        description: product.description
      });

    if (error) throw error;

    setProduct({
      name: '',
      price: '',
      category: '',
      images: [],
      description: ''
    });

    await loadProducts(user.id);
    alert('Product uploaded successfully!');

  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
}


    await loadProducts(user.id);
    alert('Product uploaded successfully!');

  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
      await loadProducts(user.id);
    alert('Product uploaded successfully!');

  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
}

      await loadProducts(user.id);
      alert('Product uploaded successfully!');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function deleteProduct(id) {
    if (!window.confirm('Delete this product?')) return;

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id)
      .eq('seller_id', user.id);

    if (error) {
      setError(error.message);
    } else {
      await loadProducts(user.id);
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setProducts([]);
  }

  const inputStyle = {
    width: '100%',
    padding: '12px',
    margin: '7px 0',
    border: '1px solid #ddd',
    borderRadius: '8px',
    boxSizing: 'border-box'
  };

  const buttonStyle = {
    width: '100%',
    padding: '13px',
    marginTop: '12px',
    background: '#16a34a',
    color: 'white',
    border: 0,
    borderRadius: '8px',
    fontSize: '16px',
    cursor: 'pointer'
  };

  if (user && profile?.role === 'admin') {
    return (
      <div style={{ padding: 25, fontFamily: 'Arial' }}>
        <ShieldCheck size={40} color="green"/>
        <h1>APNA BAZZAR Admin</h1>
        <p>Welcome, {profile.full_name || user.email}</p>
        <p>Admin account active.</p>
        <button style={buttonStyle} onClick={logout}>Logout</button>
      </div>
    );
  }

  if (user && profile?.role === 'seller') {
    return (
      <div style={{
        maxWidth: 850, margin: 'auto', padding: 18,
        fontFamily: 'Arial', color: '#222'
      }}>
        <header style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', flexWrap: 'wrap'
        }}>
          <div>
            <Store color="#16a34a" size={35}/>
            <h2>Seller Dashboard</h2>
            <p>Welcome, {profile.full_name || user.email}</p>
            <span style={{ color: 'green' }}>● Active Seller</span>
          </div>
          <button onClick={logout}> <LogOut size={17}/> Logout</button>
        </header>

        <hr/>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 12, margin: '20px 0'
        }}>
          <div style={{ background: '#f0fdf4', padding: 18, borderRadius: 12 }}>
            <Package size={25}/>
            <h2>{products.length}</h2>
            <p>My Products</p>
          </div>
          <div style={{ background: '#eff6ff', padding: 18, borderRadius: 12 }}>
            <ShoppingBag size={25}/>
            <h2>0</h2>
            <p>My Orders</p>
          </div>
        </div>

        <h2><Plus size={20}/> Upload New Product</h2>

        <form onSubmit={addProduct}>
          <input style={inputStyle} placeholder="Product Name"
            value={product.name}
            onChange={e => setProduct({...product, name:e.target.value})}
            required/>

          <input style={inputStyle} type="number" min="0.01" step="0.01"
            placeholder="Selling Price (₹)"
            value={product.price}
            onChange={e => setProduct({...product, price:e.target.value})}
            required/>

          <input style={inputStyle} placeholder="Category"
            value={product.category}
            onChange={e => setProduct({...product, category:e.target.value})}/>

          <input style={inputStyle} type="url" placeholder="Product Image URL"
            value={product.image}
            onChange={e => setProduct({...product, image:e.target.value})}/>

          <textarea style={inputStyle} placeholder="Product Description"
            value={product.description}
            onChange={e => setProduct({...product, description:e.target.value})}/>

          <button style={buttonStyle} disabled={loading}>
            {loading ? 'Uploading...' : 'Upload Product'}
          </button>
        </form>

        {error && <p style={{color:'red'}}>{error}</p>}

        <hr/>
        <h2>My Products</h2>

        {products.length === 0 && <p>No products uploaded yet.</p>}

        {products.map(p => (
          <div key={p.id} style={{
            display: 'flex', gap: 12, alignItems: 'center',
            padding: 12, margin: '10px 0',
            background: '#f8fafc', borderRadius: 10
          }}>
            {p.image && <img src={p.image} alt={p.name}
              style={{width:65,height:65,objectFit:'cover',borderRadius:8}}/>}
            <div style={{flex:1}}>
              <b>{p.name}</b>
              <p>₹{p.price}</p>
              <small>{p.category}</small>
            </div>
            <button onClick={() => deleteProduct(p.id)}
              aria-label="Delete product">
              <Trash2 color="red"/>
            </button>
          </div>
        ))}
      </div>
    );
  }

  if (user && !profile) {
    return (
      <div style={{padding:30,textAlign:'center'}}>
        <h2>Account profile not found</h2>
        <p>Please contact Admin.</p>
        <button onClick={logout}>Logout</button>
      </div>
    );
  }

  return (
    <div style={{
      maxWidth: 450, margin: '30px auto', padding: 22,
      fontFamily: 'Arial', background: 'white'
    }}>
      <div style={{textAlign:'center'}}>
        <Store size={45} color="#16a34a"/>
        <h1>APNA BAZZAR</h1>
        <h2>{mode === 'register' ? 'Seller Registration' : 'Login'}</h2>
      </div>

      <div style={{
        display:'flex', gap:10, marginBottom:15
      }}>
        <button style={{...buttonStyle, marginTop:0}}
          onClick={() => {setMode('login');setError('');}}>
          Login
        </button>
        <button style={{...buttonStyle, marginTop:0}}
          onClick={() => {setMode('register');setError('');}}>
          Seller Register
        </button>
      </div>

      <form onSubmit={mode === 'register' ? register : login}>
        {mode === 'register' && (
          <>
            <h3>Personal Details</h3>
            <input style={inputStyle} name="name"
              placeholder="Seller Full Name" value={form.name}
              onChange={change} required/>

            <input style={inputStyle} name="phone"
              placeholder="Mobile Number" value={form.phone}
              onChange={change} required/>
          </>
        )}

        <input style={inputStyle} type="email" name="email"
          placeholder="Email Address" value={form.email}
          onChange={change} required/>

        <input style={inputStyle} type="password" name="password"
          placeholder="Password (minimum 6 characters)"
          value={form.password} onChange={change} required/>

        {mode === 'register' && (
          <>
            <h3>Bank Details</h3>

            <input style={inputStyle} name="account_holder_name"
              placeholder="Account Holder Name"
              value={form.account_holder_name}
              onChange={change} required/>

            <input style={inputStyle} name="account_number"
              placeholder="Bank Account Number"
              value={form.account_number}
              onChange={change} required/>

            <input style={inputStyle} name="confirm_account"
              placeholder="Confirm Bank Account Number"
              value={form.confirm_account}
              onChange={change} required/>

            <input style={inputStyle} name="ifsc_code"
              placeholder="IFSC Code" value={form.ifsc_code}
              onChange={change} required/>

            <input style={inputStyle} name="upi_id"
              placeholder="UPI ID (Optional)" value={form.upi_id}
              onChange={change}/>
          </>
        )}

        {error && <p style={{color:'red'}}>{error}</p>}

        <button style={buttonStyle} disabled={loading}>
          {loading ? 'Please wait...' :
            mode === 'register' ? 'Register as Seller' : 'Login'}
        </button>
      </form>

      <p style={{textAlign:'center',fontSize:13,color:'#777'}}>
        APNA BAZZAR - Shop Smart. Sell Easy.
      </p>
    </div>
  );
}
