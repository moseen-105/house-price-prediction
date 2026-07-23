import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function Chatbot() {
  const { token, isOfflineMode } = useAuth();
  
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'ai', text: 'Stated look. Welcome to Texvor Menszone. Try asking me "What is the return policy?", "Which shirt is best?", or "Show sizing guide!". how can I style you today?' }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [loading, setLoading] = useState(false);
  
  const chatBottomRef = useRef(null);

  // Sync scroll positions
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Load history from server if authenticated
  useEffect(() => {
    const fetchChatHistory = async () => {
      if (token && !isOfflineMode && isOpen) {
        try {
          const res = await axios.get('/api/chat/history', {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.data.success && res.data.data.length > 0) {
            setMessages(res.data.data);
          }
        } catch (e) {
          console.warn('[Chat History] Server chat log load failed, using local active states');
        }
      }
    };
    fetchChatHistory();
  }, [token, isOfflineMode, isOpen]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputVal.trim()) return;

    const userQuery = inputVal;
    setInputVal('');
    setMessages(prev => [...prev, { sender: 'user', text: userQuery }]);
    setLoading(true);

    if (!isOfflineMode && token) {
      try {
        const res = await axios.post('/api/chat/message', 
          { text: userQuery },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (res.data.success) {
          setMessages(prev => [...prev, { sender: 'ai', text: res.data.text }]);
          setLoading(false);
          return;
        }
      } catch (err) {
        console.warn('[Chatbot Message] Server message error, fallback to client rules');
      }
    }

    // Client Side Offline Heuristic AI Parser
    setTimeout(() => {
      const q = userQuery.toLowerCase();
      let reply = '';
      
      // AI triggers
      if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
        reply = "Hello! I am your Texvor Virtual Assistant. I can assist you with product size guidelines, tracking shipments, raising refunds, or curating styles. What are you looking for?";
      } else if (q.includes('size') || q.includes('fit') || q.includes('measurement')) {
        reply = "Our garments run true to Indian standard sizing: S (38\" chest), M (40\" chest), L (42\" chest), XL (44\" chest), XXL (46\" chest). For oversized products, buy your normal size to achieve the boxy drop-shoulder aesthetic. Need a custom fit advisory?";
      } else if (q.includes('return') || q.includes('refund') || q.includes('exchange')) {
        reply = "We offer a 7-day hassle-free return and exchange window. You can trigger a return request directly in the 'Order Details' section in your Profile if the items are unwashed and have original tags intact.";
      } else if (q.includes('shipping') || q.includes('track') || q.includes('delivery')) {
        reply = "Orders are normally processed within 24 hours. Metros take 2-3 business days, while standard locations take 4-6 business days. Express shipping is fully trackable inside your customer panel!";
      } else if (q.includes('coupon') || q.includes('discount') || q.includes('offer')) {
        reply = "You can test coupons WELCOME10 (10% off above ₹999), TEXVOR20 (20% off above ₹1999) or FESTIVE30 (30% off above ₹2999) on the Checkout page!";
      } else if (q.includes('jacket') || q.includes('shirt') || q.includes('cargo') || q.includes('t-shirt') || q.includes('jean')) {
        reply = "Great selections! We feature luxury mandarin shirts, heavyweight structure waffle tees, raw black selvedge denims, and suede camel bombers. I highly recommend browsing our 'All Apparel' tab or search with specific colors!";
      } else {
        reply = "Thank you for reaching out to Texvor Menszone. I'm here to support your premium styling. Let me know if you would like info on shipping, refunds, sizes, or stock availability!";
      }

      setMessages(prev => [...prev, { sender: 'ai', text: reply }]);
      setLoading(false);
    }, 800);
  };

  return (
    <>
      {/* Small Circle Toggle Bubble */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          style={{
            position: 'fixed',
            bottom: '30px',
            right: '30px',
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            backgroundColor: 'var(--gold-primary)',
            color: 'var(--black)',
            border: 'none',
            outline: 'none',
            cursor: 'pointer',
            boxShadow: '0 8px 24px rgba(212, 175, 55, 0.4)',
            zIndex: 99,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '22px',
            transition: 'transform 0.3s ease'
          }}
          className="chatbot-bubble-toggle"
        >
          <i className="fa-solid fa-comments"></i>
        </button>
      )}

      {/* Floating Chat Workspace Panel */}
      {isOpen && (
        <div style={{
          position: 'fixed',
          bottom: '30px',
          right: '30px',
          width: '380px',
          height: '520px',
          borderRadius: '16px',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'var(--shadow-premium)',
          zIndex: 99,
          overflow: 'hidden'
        }} className="glass-panel chatbot-widget-container">
          
          {/* Header */}
          <div style={{
            backgroundColor: 'var(--bg-secondary)',
            borderBottom: '1px solid var(--border-color)',
            padding: '16px 20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                backgroundColor: 'var(--alert-success)'
              }}></div>
              <div>
                <h4 style={{ fontSize: '13px', fontFamily: 'var(--font-accent)', textTransform: 'uppercase', letterSpacing: '1px' }}>TEXVOR STYLIST AI</h4>
                <p style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>Online Virtual Stylist & FAQ representative</p>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)} 
              style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '16px' }}
            >
              <i className="fa-solid fa-xmark hover-gold"></i>
            </button>
          </div>

          {/* Conversation messages area */}
          <div style={{
            flexGrow: 1,
            overflowY: 'auto',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '15px'
          }} className="chat-messages-container">
            {messages.map((msg, index) => (
              <div 
                key={index}
                style={{
                  alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '80%',
                  display: 'flex',
                  flexDirection: 'column'
                }}
              >
                <div style={{
                  padding: '12px 16px',
                  borderRadius: '12px',
                  fontSize: '13px',
                  lineHeight: '1.5',
                  backgroundColor: msg.sender === 'user' ? 'var(--gold-primary)' : 'var(--bg-secondary)',
                  color: msg.sender === 'user' ? 'var(--black)' : 'var(--text-primary)',
                  border: msg.sender === 'user' ? 'none' : '1px solid var(--border-color)',
                  borderTopRightRadius: msg.sender === 'user' ? '2px' : '12px',
                  borderTopLeftRadius: msg.sender === 'user' ? '12px' : '2px',
                  whiteSpace: 'pre-line'
                }}>
                  {msg.text}
                </div>
                <span style={{
                  fontSize: '9px',
                  color: 'var(--text-muted)',
                  marginTop: '4px',
                  textAlign: msg.sender === 'user' ? 'right' : 'left'
                }}>
                  {msg.sender === 'user' ? 'You' : 'Texvor AI'}
                </span>
              </div>
            ))}
            
            {/* Typing Loader Indicator */}
            {loading && (
              <div style={{ alignSelf: 'flex-start', maxWidth: '80%' }}>
                <div style={{
                  padding: '10px 16px',
                  borderRadius: '12px',
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-secondary)'
                }} className="flex align-center gap-20">
                  <i className="fa-solid fa-ellipsis fa-bounce" style={{ color: 'var(--gold-primary)' }}></i>
                  <span style={{ fontSize: '11px' }}>Styling consult...</span>
                </div>
              </div>
            )}
            <div ref={chatBottomRef}></div>
          </div>

          {/* Prompt action tag chips */}
          <div style={{
            padding: '5px 15px',
            display: 'flex',
            gap: '8px',
            overflowX: 'auto',
            backgroundBg: 'rgba(0,0,0,0.1)',
            borderTop: '1px solid var(--border-color)'
          }} className="chat-chips-slider">
            <button 
              onClick={() => { setInputVal('What is the return policy?'); }}
              className="chat-chip"
            >
              Returns Policy
            </button>
            <button 
              onClick={() => { setInputVal('Show size guide'); }}
              className="chat-chip"
            >
              Sizing Guide
            </button>
            <button 
              onClick={() => { setInputVal('How can I track my order?'); }}
              className="chat-chip"
            >
              Order Tracking
            </button>
          </div>

          {/* Form write fields */}
          <form 
            onSubmit={handleSendMessage}
            style={{
              padding: '15px 20px',
              borderTop: '1px solid var(--border-color)',
              display: 'flex',
              gap: '10px',
              backgroundColor: 'var(--bg-secondary)'
            }}
          >
            <input
              type="text"
              placeholder="ASK ABOUT STYLES or FAQS..."
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              style={{
                flexGrow: 1,
                backgroundColor: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-primary)',
                padding: '10px 14px',
                fontSize: '12px',
                borderRadius: '8px'
              }}
            />
            <button 
              type="submit" 
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '8px',
                backgroundColor: 'var(--gold-primary)',
                color: 'var(--black)',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <i className="fa-solid fa-arrow-up-long"></i>
            </button>
          </form>

        </div>
      )}

      {/* Styled inject for chatbot */}
      <style>{`
        .chatbot-bubble-toggle:hover {
          transform: scale(1.1);
        }
        .chat-chip {
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          color: var(--text-secondary);
          padding: 6px 12px;
          border-radius: 12px;
          font-size: 10px;
          font-family: var(--font-accent);
          white-space: nowrap;
          cursor: pointer;
          transition: var(--transition-smooth);
          margin: 5px 0;
        }
        .chat-chip:hover {
          border-color: var(--gold-primary);
          color: var(--gold-primary);
        }
        @media(max-width: 480px) {
          .chatbot-widget-container {
            width: 90% !important;
            left: 5% !important;
            right: 5% !important;
            bottom: 20px !important;
            height: 90% !important;
          }
        }
      `}</style>
    </>
  );
}
