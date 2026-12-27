
import React, { useState } from 'react';
import {
  Search, ShoppingCart, UserRound, Store,
  Heart, Menu, ArrowRight, Package
} from 'lucide-react';

const products = [
  {
    id: 1,
    name: 'Traditional Jhumka',
    price: 99,
    category: 'Jewellery',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=500'
  },
  {
    id: 2,
    name: 'Fashion Collection',
    price: 299,
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500'
  },
  {
    id: 3,
    name: 'Smart Watch',
    price: 499,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'
  },
  {
    id: 4,
    name: 'Home Decoration',
    price: 199,
    category: 'Home',
    image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=500'
  }
];

export default function App() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [cart, setCart] = useState([]);
  const [favorites, setFavorites] = useState([]);

  const categories = [
    'All', 'Fashion', 'Jewellery',
    'Electronics', 'Home'
  ];

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) &&
    (category === 'All' || p.category === category)
  );

  return (
    <div className="app">
      <header className="header">
        <a className="logo" href="#">
          APNA <span>BAZZAR</span>
        </a>
        <div className="header-actions">
          <button aria-label="Account"><UserRound /></button>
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
            {filtered.length === 0 && (
              <p>No products found.</p>
            )}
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
    </div>
  );
}
