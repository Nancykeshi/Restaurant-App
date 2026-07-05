import { useState } from 'react';

function App() {
  // Mock data for your restaurant items
  const [menuItems] = useState([
    { id: 1, name: 'Classic Burger', price: '$12.99', category: 'Mains' },
    { id: 2, name: 'Barbeque Pizza', price: '$14.50', category: 'Mains' },
    { id: 3, name: 'Classic Mandazi', price: '$9.99', category: 'Starters' },
    { id: 4, name: 'Chocolate Fudge Cake', price: '$6.50', category: 'Desserts' }
  ]);

  return (
    <div style={{ padding: '30px', fontFamily: 'sans-serif', backgroundColor: '#f9f9f9', minHeight: '100vh' }}>
      <header style={{ borderBottom: '2px solid #ddd', paddingBottom: '10px', marginBottom: '20px' }}>
        <h1 style={{ color: '#333', margin: 0 }}>Restaurant App</h1>
        <p style={{ color: '#666' }}>Frontend canvas loaded successfully.</p>
      </header>

      <main>
        <h2>Our Menu</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
          {menuItems.map(item => (
            <div key={item.id} style={{ border: '1px solid #ccc', borderRadius: '8px', padding: '15px', backgroundColor: '#fff', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
              <span style={{ fontSize: '12px', textTransform: 'uppercase', color: '#888', fontWeight: 'bold' }}>{item.category}</span>
              <h3 style={{ margin: '5px 0' }}>{item.name}</h3>
              <p style={{ color: '#27ae60', fontWeight: 'bold', margin: '0 0 10px 0' }}>{item.price}</p>
              <button style={{ backgroundColor: '#3498db', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '4px', cursor: 'pointer', width: '100%' }}>
                Add to Order
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default App;