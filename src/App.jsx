import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Leaf, 
  ShoppingBag, 
  Stethoscope, 
  Search, 
  Menu, 
  X, 
  ChevronRight, 
  Star, 
  Plus, 
  Minus, 
  Trash2,
  Send,
  Loader2,
  Heart,
  Info,
  Droplets,
  Sun,
  Wind,
  CheckCircle2,
  ArrowRight,
  User,
  MapPin,
  CreditCard
} from 'lucide-react';

// --- Configuration & API Logic ---
const apiKey = ""; 
const GEMINI_MODEL = "gemini-2.5-flash-preview-09-2025";

const fetchGeminiResponse = async (userPrompt) => {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;
  const systemPrompt = "คุณคือ 'หมอต้นไม้' ผู้เชี่ยวชาญด้านพฤกษศาสตร์ ให้คำแนะนำเกี่ยวกับการดูแลต้นไม้ การแก้ปัญหาโรคพืช และการจัดสวน ตอบเป็นภาษาไทยที่สุภาพและเป็นกันเอง";
  
  const payload = {
    contents: [{ parts: [{ text: userPrompt }] }],
    systemInstruction: { parts: [{ text: systemPrompt }] }
  };

  const maxRetries = 5;
  let delay = 1000;

  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error('API Error');
      const data = await response.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text || "ขออภัยครับ ผมไม่สามารถประมวลผลคำตอบได้ในขณะนี้";
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, delay));
      delay *= 2;
    }
  }
};

// --- Extended Mock Data ---
const CATEGORIES = ["ทั้งหมด", "ไม้ใบ", "ฟอกอากาศ", "ไม้มงคล", "ไม้ประดับ", "มือใหม่"];

const PRODUCTS = [
  { id: 1, name: "มอนสเตอร่า (Monstera Deliciosa)", price: 850, category: "ไม้ใบ", image: "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&q=80&w=600", rating: 4.8, care: { sun: "แดดรำไร", water: "2-3 ครั้ง/สัปดาห์", difficulty: "ปานกลาง" }, description: "ราชินีแห่งไม้ใบ มีใบที่ฉลุสวยงามเป็นเอกลักษณ์ ช่วยประดับห้องให้ดูโมเดิร์น" },
  { id: 2, name: "ยางอินเดีย (Rubber Plant)", price: 450, category: "ไม้ใบ", image: "https://images.unsplash.com/photo-1525498122346-81c1fb121ec0?auto=format&fit=crop&q=80&w=600", rating: 4.5, care: { sun: "แดดรำไร/สว่าง", water: "1-2 ครั้ง/สัปดาห์", difficulty: "ง่าย" }, description: "ใบเข้มเป็นมันเงา ช่วยดักจับฝุ่นละอองในอากาศได้ดีเยี่ยม" },
  { id: 3, name: "กวักมรกต (Zanzibar Gem)", price: 320, category: "ไม้มงคล", image: "https://images.unsplash.com/photo-1632207691143-643e2a9a9361?auto=format&fit=crop&q=80&w=600", rating: 4.9, care: { sun: "แสงน้อยได้", water: "1 ครั้ง/สัปดาห์", difficulty: "ง่ายมาก" }, description: "ต้นไม้มงคลที่ทนทานที่สุด เหมาะสำหรับคนไม่มีเวลาดูแล" },
  { id: 4, name: "ลิ้นมังกร (Snake Plant)", price: 290, category: "ฟอกอากาศ", image: "https://images.unsplash.com/photo-1599591037488-dc784160489c?auto=format&fit=crop&q=80&w=600", rating: 4.7, care: { sun: "ทุกสภาพแสง", water: "2 สัปดาห์/ครั้ง", difficulty: "ง่ายมาก" }, description: "ฟอกอากาศได้ดีตอนกลางคืน ทนทาน ไม่ตายง่าย" },
  { id: 5, name: "ไทรใบสัก (Fiddle Leaf Fig)", price: 1200, category: "ไม้ใบ", image: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=600", rating: 4.6, care: { sun: "แดดส่องถึง", water: "1-2 ครั้ง/สัปดาห์", difficulty: "ยาก" }, description: "ไม้ประดับยอดฮิตสำหรับสาย Minimal ต้องการความเอาใจใส่เป็นพิเศษ" },
  { id: 6, name: "บอนไซ (Juniper Bonsai)", price: 2500, category: "ไม้ประดับ", image: "https://images.unsplash.com/photo-1512428813824-f713cb752935?auto=format&fit=crop&q=80&w=600", rating: 5.0, care: { sun: "แดดจัด", water: "ทุกวัน", difficulty: "ยากมาก" }, description: "ศิลปะแห่งธรรมชาติที่ต้องใช้ความประณีตในการดูแลสูง" },
  { id: 7, name: "พลูด่าง (Pothos)", price: 150, category: "มือใหม่", image: "https://images.unsplash.com/photo-1591723000938-f93333649520?auto=format&fit=crop&q=80&w=600", rating: 4.7, care: { sun: "แสงน้อยได้", water: "2-3 ครั้ง/สัปดาห์", difficulty: "ง่ายมาก" }, description: "ปลูกง่ายในน้ำหรือดิน ช่วยฟอกอากาศและดูสบายตา" },
  { id: 8, name: "ว่านหางจระเข้ (Aloe Vera)", price: 180, category: "ไม้มงคล", image: "https://images.unsplash.com/photo-1596547609652-9cf5d8d76921?auto=format&fit=crop&q=80&w=600", rating: 4.4, care: { sun: "แดดจัด", water: "1 ครั้ง/สัปดาห์", difficulty: "ง่าย" }, description: "สมุนไพรสารพัดประโยชน์และช่วยฟอกอากาศได้ด้วย" },
];

// --- Sub-Components ---

const ProductModal = ({ product, onClose, addToCart }) => {
  if (!product) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
      <div className="bg-white rounded-[2.5rem] w-full max-w-4xl overflow-hidden relative shadow-2xl flex flex-col md:flex-row animate-in fade-in zoom-in duration-300">
        <button onClick={onClose} className="absolute top-6 right-6 z-20 bg-white/80 p-2 rounded-full hover:bg-white">
          <X className="w-5 h-5 text-slate-800" />
        </button>
        <div className="md:w-1/2 h-64 md:h-auto">
          <img src={product.image} className="w-full h-full object-cover" />
        </div>
        <div className="md:w-1/2 p-8 md:p-12 space-y-6 overflow-y-auto max-h-[70vh] md:max-h-none">
          <div>
            <span className="text-green-600 font-bold text-sm bg-green-50 px-3 py-1 rounded-full uppercase tracking-wider">{product.category}</span>
            <h2 className="text-3xl font-black text-slate-900 mt-2">{product.name}</h2>
            <div className="flex items-center mt-2 space-x-1 text-amber-500">
              {[...Array(5)].map((_, i) => <Star key={i} className={`w-4 h-4 ${i < Math.floor(product.rating) ? 'fill-current' : ''}`} />)}
              <span className="text-slate-400 text-sm ml-2">({product.rating})</span>
            </div>
          </div>
          
          <p className="text-slate-600 leading-relaxed">{product.description}</p>
          
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-slate-50 p-3 rounded-2xl text-center">
              <Sun className="w-5 h-5 text-amber-500 mx-auto mb-1" />
              <span className="text-[10px] text-slate-500 block uppercase font-bold">แสงแดด</span>
              <span className="text-xs font-bold">{product.care.sun}</span>
            </div>
            <div className="bg-slate-50 p-3 rounded-2xl text-center">
              <Droplets className="w-5 h-5 text-blue-500 mx-auto mb-1" />
              <span className="text-[10px] text-slate-500 block uppercase font-bold">การรดน้ำ</span>
              <span className="text-xs font-bold">{product.care.water}</span>
            </div>
            <div className="bg-slate-50 p-3 rounded-2xl text-center">
              <Wind className="w-5 h-5 text-green-500 mx-auto mb-1" />
              <span className="text-[10px] text-slate-500 block uppercase font-bold">ความยาก</span>
              <span className="text-xs font-bold">{product.care.difficulty}</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-6 border-t border-slate-100">
            <span className="text-4xl font-black text-slate-900">฿{product.price.toLocaleString()}</span>
            <button 
              onClick={() => { addToCart(product); onClose(); }}
              className="bg-green-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-green-700 shadow-xl shadow-green-200 transition-all active:scale-95"
            >
              เพิ่มลงตะกร้า
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Page Components ---

const Navbar = ({ cartCount, setView, currentView, wishlistCount }) => (
  <nav className="fixed top-0 w-full bg-white/90 backdrop-blur-xl z-[80] border-b border-slate-100">
    <div className="max-w-7xl mx-auto px-4 lg:px-8 h-20 flex items-center justify-between">
      <div className="flex items-center space-x-12">
        <div 
          className="flex items-center space-x-2 cursor-pointer group"
          onClick={() => setView('home')}
        >
          <div className="bg-green-600 p-2 rounded-xl group-hover:rotate-12 transition-transform duration-300">
            <Leaf className="text-white w-6 h-6" />
          </div>
          <span className="text-2xl font-black text-slate-900 tracking-tighter">LEAFY<span className="text-green-600">SPACE</span></span>
        </div>

        <div className="hidden lg:flex items-center space-x-10">
          {['home', 'shop', 'doctor'].map((item) => (
            <button
              key={item}
              onClick={() => setView(item)}
              className={`text-sm font-bold transition-all relative py-2 ${
                currentView === item ? 'text-green-600' : 'text-slate-500 hover:text-green-600'
              }`}
            >
              {item === 'home' ? 'หน้าแรก' : item === 'shop' ? 'ต้นไม้ทั้งหมด' : 'หมอต้นไม้ AI'}
              {currentView === item && <div className="absolute bottom-0 left-0 w-full h-1 bg-green-600 rounded-full" />}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center space-x-2 md:space-x-5">
        <div className="hidden md:flex bg-slate-100 rounded-full px-4 py-2 items-center space-x-2 border border-transparent focus-within:border-green-600 focus-within:bg-white transition-all">
          <Search className="w-4 h-4 text-slate-400" />
          <input type="text" placeholder="ค้นหาต้นไม้..." className="bg-transparent border-none text-sm outline-none w-32 focus:w-48 transition-all" />
        </div>
        <button className="p-2 text-slate-600 hover:text-green-600 relative">
          <Heart className="w-6 h-6" />
          {wishlistCount > 0 && <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>}
        </button>
        <button 
          onClick={() => setView('cart')}
          className="relative group p-2 bg-slate-900 rounded-2xl md:px-5 md:py-3 transition-all hover:bg-green-600 flex items-center space-x-2"
        >
          <ShoppingBag className="w-5 h-5 text-white" />
          <span className="hidden md:inline text-white font-bold text-sm">ตะกร้า</span>
          {cartCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">
              {cartCount}
            </span>
          )}
        </button>
      </div>
    </div>
  </nav>
);

// --- Main App ---

export default function App() {
  const [view, setView] = useState('home');
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("ทั้งหมด");
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [showNotification, setShowNotification] = useState("");

  // Filtering Logic
  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCategory = activeCategory === "ทั้งหมด" || p.category === activeCategory;
      return matchSearch && matchCategory;
    });
  }, [searchQuery, activeCategory]);

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      return [...prev, { ...product, quantity: 1 }];
    });
    triggerNotification(`เพิ่ม ${product.name} ลงตะกร้าแล้ว!`);
  };

  const toggleWishlist = (e, id) => {
    e.stopPropagation();
    setWishlist(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const triggerNotification = (msg) => {
    setShowNotification(msg);
    setTimeout(() => setShowNotification(""), 3000);
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] font-sans text-slate-900 selection:bg-green-100 selection:text-green-800">
      <Navbar 
        cartCount={cart.reduce((s, i) => s + i.quantity, 0)} 
        wishlistCount={wishlist.length}
        setView={setView}
        currentView={view}
      />

      {/* Shared Components */}
      <ProductModal 
        product={selectedProduct} 
        onClose={() => setSelectedProduct(null)} 
        addToCart={addToCart} 
      />

      {showNotification && (
        <div className="fixed bottom-8 right-8 bg-slate-900 text-white px-8 py-4 rounded-3xl shadow-2xl z-[100] animate-in slide-in-from-right flex items-center space-x-3">
          <CheckCircle2 className="w-5 h-5 text-green-400" />
          <span className="font-bold text-sm">{showNotification}</span>
        </div>
      )}

      <main className="transition-opacity duration-300">
        {view === 'home' && (
          <>
            {/* Improved Hero Section */}
            <section className="pt-40 pb-24 px-4 overflow-hidden">
              <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16">
                <div className="lg:w-1/2 space-y-8 text-center lg:text-left">
                  <div className="inline-flex items-center bg-green-50 text-green-700 px-5 py-2 rounded-full text-xs font-black uppercase tracking-widest border border-green-100">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-3 animate-pulse"></span>
                    คอลเลกชันใหม่รับฤดูฝนมาถึงแล้ว
                  </div>
                  <h1 className="text-6xl md:text-8xl font-black text-slate-900 leading-[0.95] tracking-tight">
                    สร้างปอด <br /> <span className="text-green-600">ให้บ้านคุณ</span>
                  </h1>
                  <p className="text-xl text-slate-500 max-w-lg mx-auto lg:mx-0 leading-relaxed">
                    ไม่ใช่แค่การขายต้นไม้ แต่เราสร้างประสบการณ์พื้นที่สีเขียวที่ตอบโจทย์ Lifestyle คนรุ่นใหม่ พร้อมหมอ AI ดูแล 24 ชม.
                  </p>
                  <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                    <button 
                      onClick={() => setView('shop')}
                      className="group w-full sm:w-auto px-10 py-5 bg-slate-900 text-white font-bold rounded-[2rem] hover:bg-green-600 transition-all shadow-2xl shadow-slate-200 flex items-center justify-center space-x-3"
                    >
                      <span>เริ่มเลือกซื้อต้นไม้</span>
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                    </button>
                    <button 
                      onClick={() => setView('doctor')}
                      className="w-full sm:w-auto px-10 py-5 bg-white text-slate-900 font-bold rounded-[2rem] border-2 border-slate-100 hover:border-slate-300 transition-all flex items-center justify-center space-x-3"
                    >
                      <Stethoscope className="w-5 h-5" />
                      <span>ปรึกษาหมอ AI</span>
                    </button>
                  </div>
                  <div className="flex items-center justify-center lg:justify-start space-x-8 pt-8">
                    <div><h4 className="text-3xl font-black">20k+</h4><p className="text-xs text-slate-400 font-bold uppercase">ต้นไม้ที่ส่งมอบ</p></div>
                    <div className="w-[1px] h-10 bg-slate-100"></div>
                    <div><h4 className="text-3xl font-black">4.9</h4><p className="text-xs text-slate-400 font-bold uppercase">คะแนนความพึงพอใจ</p></div>
                  </div>
                </div>
                <div className="lg:w-1/2 relative">
                  <div className="w-full h-[600px] bg-green-100 rounded-[4rem] relative overflow-hidden rotate-2 shadow-inner">
                    <img 
                      src="https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&q=80&w=1000" 
                      className="w-full h-full object-cover grayscale-[0.2] hover:grayscale-0 transition-all duration-700"
                    />
                  </div>
                  <div className="absolute -bottom-10 -left-10 bg-white p-6 rounded-[2rem] shadow-2xl flex items-center space-x-4 border border-slate-50 animate-bounce-slow">
                    <div className="bg-green-100 p-3 rounded-2xl"><Droplets className="text-green-600" /></div>
                    <div><p className="text-xs text-slate-400 font-bold">Smart Watering</p><p className="font-bold">ระบบรดน้ำอัตโนมัติ</p></div>
                  </div>
                </div>
              </div>
            </section>

            {/* Featured Section */}
            <section className="py-24 bg-slate-50">
              <div className="max-w-7xl mx-auto px-4">
                <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-4">
                  <div className="space-y-2">
                    <h2 className="text-4xl font-black tracking-tight">รายการยอดนิยม</h2>
                    <p className="text-slate-500 font-medium italic">"ต้นไม้ที่ทุกคนควรมีไว้ครอบครอง"</p>
                  </div>
                  <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-slate-100">
                    {CATEGORIES.slice(0, 3).map(c => (
                      <button key={c} className="px-6 py-2 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all">{c}</button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  {PRODUCTS.slice(0, 4).map(p => (
                    <ProductItem key={p.id} product={p} addToCart={addToCart} onSelect={setSelectedProduct} isLiked={wishlist.includes(p.id)} toggleWishlist={toggleWishlist} />
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {view === 'shop' && (
          <div className="pt-40 pb-24 px-4 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row gap-12">
              {/* Sidebar Filters */}
              <aside className="md:w-64 space-y-10">
                <div>
                  <h3 className="text-lg font-black mb-6">หมวดหมู่</h3>
                  <div className="space-y-2">
                    {CATEGORIES.map(cat => (
                      <button 
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`w-full text-left px-5 py-3 rounded-2xl text-sm font-bold transition-all ${
                          activeCategory === cat ? 'bg-green-600 text-white shadow-lg shadow-green-200' : 'hover:bg-slate-100 text-slate-500'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="p-6 bg-green-900 rounded-[2.5rem] text-white">
                  <h4 className="font-bold mb-2">รับส่วนลด 10%</h4>
                  <p className="text-xs text-green-200 mb-4 opacity-80">สมัครสมาชิกจดหมายข่าวของเราเพื่อรับโปรโมชั่นพิเศษ</p>
                  <input type="text" placeholder="อีเมลของคุณ" className="w-full bg-white/10 border-0 rounded-xl px-4 py-2 text-xs mb-3 outline-none focus:ring-1 focus:ring-white" />
                  <button className="w-full bg-white text-green-900 py-2.5 rounded-xl text-xs font-bold">ติดตาม</button>
                </div>
              </aside>

              {/* Main Product Grid */}
              <div className="flex-1 space-y-8">
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                  <h2 className="text-2xl font-black">สินค้า ({filteredProducts.length})</h2>
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-slate-400">เรียงตาม:</span>
                    <select className="bg-transparent border-none text-sm font-bold focus:ring-0 cursor-pointer">
                      <option>ยอดนิยม</option>
                      <option>ราคา: ต่ำไปสูง</option>
                      <option>ราคา: สูงไปต่ำ</option>
                    </select>
                  </div>
                </div>

                {filteredProducts.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredProducts.map(p => (
                      <ProductItem key={p.id} product={p} addToCart={addToCart} onSelect={setSelectedProduct} isLiked={wishlist.includes(p.id)} toggleWishlist={toggleWishlist} />
                    ))}
                  </div>
                ) : (
                  <div className="py-20 text-center">
                    <div className="bg-slate-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Search className="w-8 h-8 text-slate-400" />
                    </div>
                    <h3 className="text-xl font-bold">ไม่พบสินค้าที่คุณค้นหา</h3>
                    <button onClick={() => {setSearchQuery(""); setActiveCategory("ทั้งหมด");}} className="mt-4 text-green-600 font-bold underline">ล้างตัวกรองทั้งหมด</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {view === 'doctor' && <PlantDoctorUI />}
        {view === 'cart' && (
          <CartUI 
            cart={cart} 
            updateQty={(id, d) => setCart(c => c.map(i => i.id === id ? {...i, quantity: Math.max(1, i.quantity + d)} : i))}
            removeItem={(id) => setCart(c => c.filter(i => i.id !== id))}
            step={checkoutStep}
            setStep={setCheckoutStep}
            setView={setView}
          />
        )}
      </main>

      <footer className="bg-slate-900 text-white pt-32 pb-12 px-4 rounded-t-[5rem]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-16 mb-20">
          <div className="col-span-1 md:col-span-2 space-y-8">
             <div className="flex items-center space-x-3">
              <div className="bg-green-600 p-2.5 rounded-2xl"><Leaf className="text-white w-7 h-7" /></div>
              <span className="text-3xl font-black tracking-tight uppercase">LeafySpace</span>
            </div>
            <p className="text-slate-400 max-w-md text-lg leading-relaxed">
              เราคือผู้นำในการเปลี่ยนที่อยู่อาศัยให้เป็นระบบนิเวศขนาดย่อม ด้วยพรรณไม้นานาชนิดที่คัดสรรมาเพื่อคุณโดยเฉพาะ
            </p>
            <div className="flex space-x-6">
              {['FB', 'IG', 'TW', 'LN'].map(s => <button key={s} className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center hover:bg-green-600 hover:border-green-600 transition-all font-bold">{s}</button>)}
            </div>
          </div>
          <div>
            <h4 className="text-lg font-bold mb-8">เมนูแนะนำ</h4>
            <ul className="space-y-4 text-slate-400 font-medium">
              <li className="hover:text-green-400 cursor-pointer">วิธีดูแลมอนสเตอร่า</li>
              <li className="hover:text-green-400 cursor-pointer">การจัดฮวงจุ้ยต้นไม้</li>
              <li className="hover:text-green-400 cursor-pointer">ต้นไม้ฟอกอากาศ</li>
              <li className="hover:text-green-400 cursor-pointer">บริการรับจัดสวน</li>
            </ul>
          </div>
          <div>
            <h4 className="text-lg font-bold mb-8">ความช่วยเหลือ</h4>
            <ul className="space-y-4 text-slate-400 font-medium">
              <li className="hover:text-green-400 cursor-pointer">ติดตามสถานะพัสดุ</li>
              <li className="hover:text-green-400 cursor-pointer">การคืนสินค้า</li>
              <li className="hover:text-green-400 cursor-pointer">คำถามที่พบบ่อย</li>
              <li className="hover:text-green-400 cursor-pointer">ติดต่อเรา</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-10 border-t border-white/5 text-center flex flex-col md:flex-row justify-between items-center gap-4 text-slate-500 text-xs font-bold uppercase tracking-widest">
          <span>© 2024 LeafySpace - Ultimate Experience</span>
          <div className="flex space-x-8">
            <span className="hover:text-white cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-white cursor-pointer transition-colors">Terms of Service</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

// --- Page & Feature Components ---

const ProductItem = ({ product, addToCart, onSelect, isLiked, toggleWishlist }) => (
  <div 
    className="group relative bg-white rounded-[2.5rem] p-4 border border-slate-100 hover:shadow-2xl hover:shadow-green-100 transition-all duration-500 cursor-pointer"
    onClick={() => onSelect(product)}
  >
    <div className="aspect-[4/5] rounded-[2rem] overflow-hidden mb-5 relative bg-slate-50">
      <img src={product.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
      <div className="absolute top-4 right-4 flex flex-col gap-2">
        <button 
          onClick={(e) => toggleWishlist(e, product.id)}
          className={`p-3 rounded-full backdrop-blur-md shadow-lg transition-all active:scale-90 ${isLiked ? 'bg-red-500 text-white' : 'bg-white/80 text-slate-400 hover:text-red-500'}`}
        >
          <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
        </button>
      </div>
      <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl flex items-center space-x-1 shadow-sm">
        <Star className="w-3.5 h-3.5 text-amber-500 fill-current" />
        <span className="text-[11px] font-black">{product.rating}</span>
      </div>
    </div>
    <div className="px-2 pb-2">
      <p className="text-[10px] font-black uppercase tracking-wider text-green-600 mb-1">{product.category}</p>
      <h3 className="font-bold text-slate-900 text-lg leading-tight mb-4 group-hover:text-green-700 transition-colors line-clamp-1">{product.name}</h3>
      <div className="flex items-center justify-between">
        <span className="text-2xl font-black">฿{product.price.toLocaleString()}</span>
        <button 
          onClick={(e) => { e.stopPropagation(); addToCart(product); }}
          className="bg-slate-900 text-white p-3.5 rounded-2xl hover:bg-green-600 transition-all active:scale-95 shadow-lg shadow-slate-100"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>
    </div>
  </div>
);

const PlantDoctorUI = () => {
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'สวัสดีครับ ผม "หมอต้นไม้ AI" ยินดีดูแลต้นไม้ของคุณ ไม่ว่าจะเป็นเรื่องศัตรูพืช การใส่ปุ๋ย หรือต้องการคำแนะนำเรื่องแสงแดด ถามมาได้เลยครับ!' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const endRef = useRef(null);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const txt = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: txt }]);
    setIsLoading(true);
    try {
      const res = await fetchGeminiResponse(txt);
      setMessages(prev => [...prev, { role: 'bot', text: res }]);
    } catch {
      setMessages(prev => [...prev, { role: 'bot', text: "ขออภัยครับ ดูเหมือนผมจะมีปัญหาขัดข้องนิดหน่อย รบกวนถามอีกครั้งนะครับ" }]);
    } finally {
      setIsLoading(false);
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="pt-40 pb-24 px-4 max-w-5xl mx-auto h-screen flex flex-col">
      <div className="bg-white rounded-[3rem] shadow-2xl border border-slate-100 flex-1 flex flex-col overflow-hidden">
        <div className="p-8 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-5">
            <div className="w-14 h-14 bg-green-500 rounded-2xl flex items-center justify-center shadow-lg shadow-green-500/20">
              <Stethoscope className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-xl font-black">หมอต้นไม้ AI</h2>
              <div className="flex items-center space-x-2 opacity-60">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-xs font-bold uppercase tracking-wider">ออนไลน์</span>
              </div>
            </div>
          </div>
          <button className="text-slate-400 hover:text-white transition-colors"><Info className="w-6 h-6" /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-slate-50/50">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] p-5 rounded-3xl leading-relaxed shadow-sm ${
                m.role === 'user' ? 'bg-green-600 text-white rounded-br-none' : 'bg-white text-slate-700 border border-slate-100 rounded-bl-none'
              }`}>
                <p className="text-[15px] font-medium whitespace-pre-wrap">{m.text}</p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white p-5 rounded-3xl rounded-bl-none shadow-sm border border-slate-100 flex items-center space-x-3">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
                <span className="text-xs font-bold text-slate-400 uppercase">กำลังประมวลผล...</span>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="p-6 bg-white border-t border-slate-50">
          <div className="relative flex items-center bg-slate-100 rounded-[2rem] p-2 focus-within:bg-white focus-within:ring-2 focus-within:ring-green-600 transition-all">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="ปรึกษาปัญหาต้นไม้ เช่น 'ทำไมยางอินเดียถึงใบเหี่ยว?'"
              className="flex-1 bg-transparent border-none px-6 py-4 text-sm outline-none font-medium"
            />
            <button 
              onClick={handleSend}
              disabled={isLoading}
              className="bg-slate-900 text-white p-4 rounded-full hover:bg-green-600 transition-all disabled:opacity-50 shadow-xl shadow-slate-200"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-4">Powered by Gemini Pro Vision</p>
        </div>
      </div>
    </div>
  );
};

const CartUI = ({ cart, updateQty, removeItem, step, setStep, setView }) => {
  const subtotal = cart.reduce((s, i) => s + (i.price * i.quantity), 0);
  const shipping = subtotal > 1500 ? 0 : 120;
  
  if (cart.length === 0 && step !== 3) return (
    <div className="pt-40 pb-24 text-center h-[70vh] flex flex-col items-center justify-center">
      <div className="bg-slate-100 p-10 rounded-full mb-8"><ShoppingBag className="w-16 h-16 text-slate-400" /></div>
      <h2 className="text-3xl font-black mb-2">ยังไม่มีสินค้าในตะกร้า</h2>
      <p className="text-slate-500 mb-10">ไปหาต้นไม้ที่ถูกใจมาเติมเต็มบ้านของคุณกัน</p>
      <button onClick={() => setView('shop')} className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-bold shadow-2xl">เลือกช้อปต้นไม้</button>
    </div>
  );

  return (
    <div className="pt-40 pb-24 px-4 max-w-7xl mx-auto">
      {/* Checkout Stepper */}
      <div className="flex justify-center mb-16">
        <div className="flex items-center space-x-4">
          {[1, 2, 3].map(s => (
            <React.Fragment key={s}>
              <div className={`w-12 h-12 rounded-full flex items-center justify-center font-black transition-all ${
                step >= s ? 'bg-slate-900 text-white shadow-xl shadow-slate-200' : 'bg-slate-100 text-slate-400'
              }`}>{s}</div>
              {s < 3 && <div className={`w-20 h-1 rounded-full ${step > s ? 'bg-slate-900' : 'bg-slate-100'}`} />}
            </React.Fragment>
          ))}
        </div>
      </div>

      {step === 1 && (
        <div className="grid lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-6">
            <h1 className="text-4xl font-black mb-10 tracking-tight">ตะกร้าของคุณ</h1>
            {cart.map(item => (
              <div key={item.id} className="flex flex-col sm:flex-row sm:items-center gap-6 bg-white p-6 rounded-[2.5rem] border border-slate-100 group shadow-sm hover:shadow-xl transition-all">
                <img src={item.image} className="w-32 h-32 object-cover rounded-[1.5rem]" />
                <div className="flex-1">
                  <span className="text-[10px] font-black uppercase text-green-600 tracking-wider">{item.category}</span>
                  <h3 className="text-xl font-bold text-slate-900 group-hover:text-green-600 transition-colors">{item.name}</h3>
                  <p className="text-2xl font-black mt-2">฿{item.price.toLocaleString()}</p>
                </div>
                <div className="flex items-center space-x-6">
                  <div className="flex items-center space-x-4 bg-slate-100 p-2 rounded-2xl">
                    <button onClick={() => updateQty(item.id, -1)} className="p-1 hover:text-green-600"><Minus className="w-4 h-4" /></button>
                    <span className="font-black w-4 text-center">{item.quantity}</span>
                    <button onClick={() => updateQty(item.id, 1)} className="p-1 hover:text-green-600"><Plus className="w-4 h-4" /></button>
                  </div>
                  <button onClick={() => removeItem(item.id)} className="text-slate-300 hover:text-red-500 p-2 transition-colors"><Trash2 className="w-6 h-6" /></button>
                </div>
              </div>
            ))}
          </div>
          <div className="bg-slate-900 text-white p-10 rounded-[3rem] h-fit space-y-8 sticky top-32">
            <h3 className="text-2xl font-black">สรุปการสั่งซื้อ</h3>
            <div className="space-y-4">
              <div className="flex justify-between text-slate-400 font-bold uppercase text-xs tracking-widest">
                <span>ราคารวมสินค้า</span>
                <span className="text-white">฿{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-400 font-bold uppercase text-xs tracking-widest">
                <span>ค่าจัดส่ง</span>
                <span className={shipping === 0 ? "text-green-400" : "text-white"}>{shipping === 0 ? "ฟรี" : `฿${shipping}`}</span>
              </div>
            </div>
            <div className="border-t border-white/10 pt-6 flex justify-between items-end">
              <div>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">ยอดชำระสุทธิ</p>
                <p className="text-4xl font-black">฿{(subtotal + shipping).toLocaleString()}</p>
              </div>
            </div>
            <button 
              onClick={() => setStep(2)}
              className="w-full bg-green-500 text-slate-900 py-5 rounded-[2rem] font-black text-lg hover:bg-white hover:scale-105 transition-all active:scale-95 shadow-2xl shadow-green-500/20"
            >
              ดำเนินการชำระเงิน
            </button>
            <div className="flex items-center justify-center space-x-2 text-slate-400">
               <CheckCircle2 className="w-4 h-4 text-green-500" />
               <span className="text-[10px] font-bold uppercase tracking-widest">การชำระเงินที่ปลอดภัย 100%</span>
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="max-w-3xl mx-auto bg-white rounded-[3.5rem] border border-slate-100 shadow-2xl overflow-hidden animate-in zoom-in duration-300">
           <div className="p-10 md:p-16 space-y-12">
              <div className="text-center">
                <h2 className="text-3xl font-black mb-2 tracking-tight">ข้อมูลการจัดส่ง</h2>
                <p className="text-slate-400 text-sm font-medium">รบกวนตรวจสอบข้อมูลก่อนดำเนินการขั้นตอนสุดท้าย</p>
              </div>
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-4">ชื่อ-นามสกุล</label>
                  <div className="flex items-center bg-slate-50 rounded-2xl p-4 border border-transparent focus-within:border-slate-200 transition-all">
                    <User className="w-4 h-4 text-slate-400 mr-3" />
                    <input type="text" placeholder="สมชาย รักธรรมชาติ" className="bg-transparent border-none w-full outline-none text-sm font-bold" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-4">ที่อยู่ปัจจุบัน</label>
                  <div className="flex items-center bg-slate-50 rounded-2xl p-4 border border-transparent focus-within:border-slate-200 transition-all">
                    <MapPin className="w-4 h-4 text-slate-400 mr-3" />
                    <input type="text" placeholder="123 ซอยสีเขียว..." className="bg-transparent border-none w-full outline-none text-sm font-bold" />
                  </div>
                </div>
                <div className="space-y-2 col-span-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-4">วิธีการชำระเงิน</label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-900 text-white p-5 rounded-3xl flex items-center justify-between cursor-pointer ring-4 ring-green-500/20">
                      <div className="flex items-center space-x-3">
                        <CreditCard className="w-5 h-5" />
                        <span className="text-sm font-bold">บัตรเครดิต</span>
                      </div>
                      <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center"><CheckCircle2 className="w-3 h-3 text-slate-900" /></div>
                    </div>
                    <div className="bg-slate-50 p-5 rounded-3xl flex items-center space-x-3 grayscale opacity-60 cursor-not-allowed">
                      <ShoppingBag className="w-5 h-5 text-slate-400" />
                      <span className="text-sm font-bold text-slate-400">พร้อมเพย์ / อื่นๆ</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button onClick={() => setStep(1)} className="flex-1 py-5 rounded-3xl border-2 border-slate-100 font-bold hover:bg-slate-50 transition-all">ย้อนกลับ</button>
                <button onClick={() => setStep(3)} className="flex-1 py-5 rounded-3xl bg-slate-900 text-white font-black text-lg hover:bg-green-600 transition-all shadow-xl shadow-slate-200 uppercase tracking-widest">ยืนยันการสั่งซื้อ</button>
              </div>
           </div>
        </div>
      )}

      {step === 3 && (
        <div className="max-w-xl mx-auto text-center py-20 space-y-8 animate-in fade-in slide-in-from-bottom duration-500">
           <div className="relative inline-block">
              <div className="w-32 h-32 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-16 h-16 text-green-600" />
              </div>
              <div className="absolute top-0 right-0 w-8 h-8 bg-slate-900 rounded-full flex items-center justify-center animate-bounce">
                <Leaf className="w-4 h-4 text-white" />
              </div>
           </div>
           <h2 className="text-5xl font-black tracking-tight text-slate-900 leading-tight">ขอบคุณสำหรับ <br /> คำสั่งซื้อของคุณ!</h2>
           <p className="text-lg text-slate-500 leading-relaxed font-medium">
             เราได้รับคำสั่งซื้อของคุณเรียบร้อยแล้ว หมอต้นไม้ AI กำลังเตรียมข้อมูลการดูแลเบื้องต้นส่งให้ทางอีเมล และต้นไม้ของคุณจะถูกบรรจุด้วยความระมัดระวังสูงสุด
           </p>
           <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 flex items-center justify-center space-x-12">
              <div><p className="text-[10px] text-slate-400 font-bold uppercase mb-1">เลขที่สั่งซื้อ</p><p className="font-black">#LFY-2024-998</p></div>
              <div className="w-[1px] h-8 bg-slate-200"></div>
              <div><p className="text-[10px] text-slate-400 font-bold uppercase mb-1">วันที่</p><p className="font-black">17 ก.พ. 2567</p></div>
           </div>
           <div className="pt-8">
            <button 
              onClick={() => { setView('home'); setStep(1); }} 
              className="bg-slate-900 text-white px-12 py-5 rounded-[2rem] font-black text-lg hover:bg-green-600 transition-all shadow-2xl shadow-slate-200"
            >
              กลับหน้าแรก
            </button>
           </div>
        </div>
      )}
    </div>
  );
};