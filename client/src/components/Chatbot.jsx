import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, X, Send, Sparkles, User, Bot, HelpCircle } from 'lucide-react';
import API from '../services/api';

const Chatbot = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Hi there! I am your SmartStyle AI Fashion Stylist. 🌟 I can recommend outfits, styling tips, or locate items in our collection. What are you looking to style today?',
      isBot: true
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [catalog, setCatalog] = useState([]);
  const chatEndRef = useRef(null);

  // Fetch full products list to extract quick recommendation linkages
  useEffect(() => {
    const fetchCatalogForChat = async () => {
      try {
        const res = await API.get('/products');
        if (res.data.success) {
          setCatalog(res.data.products);
        }
      } catch (err) {
        console.error('Error fetching catalog for chatbot:', err.message);
      }
    };
    fetchCatalogForChat();
  }, []);

  // Scroll to bottom on new message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const preloadedQuestions = [
    { text: 'Outfit for a formal event?', query: 'formal office' },
    { text: 'Cozy weekend styles?', query: 'cozy streetwear casual' },
    { text: 'Any active coupon codes?', query: 'coupon discount' },
    { text: 'Show me footwear choices?', query: 'shoes footwear boots' }
  ];

  // AI Response Rule Generator
  const generateAIResponse = (query) => {
    const q = query.toLowerCase().trim();
    let responseText = '';
    let matchedProducts = [];

    if (q.includes('coupon') || q.includes('discount') || q.includes('promo') || q.includes('code')) {
      responseText = 'Lucky you! 🎁 We have some exclusive promo codes active today: \n\n• Use **STYLE20** to get **20% OFF** your entire purchase!\n• Use **SUMMER30** to grab a whopping **30% OFF**!\n• Or use **SMARTSTYLE10** for a sleek **10% OFF**.\n\nYou can apply these directly in your shopping cart page!';
    } else if (q.includes('formal') || q.includes('office') || q.includes('work') || q.includes('business') || q.includes('wedding')) {
      responseText = 'For sophisticated formal events, I highly recommend styling structural blazers, classic coats, and elegant slip dresses. Here is a curated formal outfit formula for you:';
      
      // Match formal products
      matchedProducts = catalog.filter((p) =>
        p.aiTags.some((tag) => ['formal', 'blazer', 'classic', 'silk'].includes(tag))
      );
    } else if (q.includes('streetwear') || q.includes('cozy') || q.includes('casual') || q.includes('weekend') || q.includes('comfort')) {
      responseText = 'Embrace premium off-duty comfort! Try oversized French terry cottons, Japanese denim cuts, or soft knit turtlenecks. Here are some top cozy matches from our streetwear collections:';
      
      matchedProducts = catalog.filter((p) =>
        p.aiTags.some((tag) => ['streetwear', 'casual', 'cozy', 'knitwear', 'denim'].includes(tag))
      );
    } else if (q.includes('dress') || q.includes('slip') || q.includes('midi') || q.includes('party') || q.includes('women')) {
      responseText = 'We have stunning dresses! Try our mulberry V-Neck Silk Slip Dress for evening charm, or the vintage floral MIDI dress for sunny daytime walks. Check these out:';
      
      matchedProducts = catalog.filter((p) =>
        p.category === 'Women' && p.aiTags.some((tag) => ['dress', 'silk', 'floral'].includes(tag))
      );
    } else if (q.includes('shoes') || q.includes('boots') || q.includes('sneakers') || q.includes('footwear')) {
      responseText = 'Walk with confidence! Complete your outfits with our artisan calfskin leather Chelsea boots or retro low-top canvas sneakers. Take a look at these footwear gems:';
      
      matchedProducts = catalog.filter((p) => p.category === 'Footwear');
    } else if (q.includes('accessories') || q.includes('bag') || q.includes('hoops') || q.includes('jewelry') || q.includes('backpack')) {
      responseText = 'It is all in the details. Elevate any outfit instantly using our 18k yellow gold Hoops set or a structured genuine leather laptop messenger bag. Here are our top accessories:';
      
      matchedProducts = catalog.filter((p) => p.category === 'Accessories');
    } else {
      responseText = "That sounds exciting! I've scanned our inventory for the absolute best fashion suggestions matching your request. Here are some gorgeous, trending style pieces to check out:";
      
      // Return featured items as general fallbacks
      matchedProducts = catalog.filter((p) => p.featured || p.trending).slice(0, 3);
    }

    return { text: responseText, products: matchedProducts.slice(0, 3) };
  };

  const handleSendMessage = (textToSend) => {
    if (!textToSend.trim()) return;

    // 1. Add user message
    setMessages((prev) => [...prev, { sender: 'user', text: textToSend, isBot: false }]);
    setInput('');
    setIsTyping(true);

    // 2. Simulate AI delay
    setTimeout(() => {
      const response = generateAIResponse(textToSend);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: response.text,
          products: response.products,
          isBot: true
        }
      ]);
      setIsTyping(false);
    }, 1200);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Expanded Chat Module */}
      {isOpen && (
        <div className="w-80 sm:w-96 h-[500px] rounded-3xl glass-panel border border-slate-200 dark:border-slate-800/80 shadow-2xl flex flex-col mb-4 overflow-hidden animate-slide-up">
          {/* Header */}
          <div className="bg-gradient-to-r from-accent-600 to-indigo-600 text-white px-4 py-4 flex items-center justify-between shadow-md">
            <div className="flex items-center gap-2">
              <div className="bg-white/20 p-1.5 rounded-full">
                <Sparkles size={16} />
              </div>
              <div>
                <h3 className="font-extrabold text-sm font-sans tracking-tight">AI Outfit Assistant</h3>
                <span className="text-[10px] text-accent-100 flex items-center gap-1 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" /> Active Stylist
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-full hover:bg-white/10 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages Scroll Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-slate-950/20">
            {messages.map((msg, i) => (
              <div key={i} className={`flex items-start gap-2.5 ${msg.isBot ? '' : 'flex-row-reverse'}`}>
                {/* Avatar Icon */}
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-white shrink-0 ${
                    msg.isBot ? 'bg-indigo-600' : 'bg-accent-600'
                  }`}
                >
                  {msg.isBot ? <Bot size={14} /> : <User size={14} />}
                </div>

                {/* Message Bubble */}
                <div className="space-y-2 max-w-[75%]">
                  <div
                    className={`rounded-2xl px-3 py-2 text-xs leading-relaxed shadow-sm ${
                      msg.isBot
                        ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200/50 dark:border-slate-800/50 rounded-tl-none'
                        : 'bg-accent-600 text-white rounded-tr-none'
                    }`}
                    style={{ whiteSpace: 'pre-line' }}
                  >
                    {msg.text}
                  </div>

                  {/* Clickable Product Suggestions inside Bot Message */}
                  {msg.products && msg.products.length > 0 && (
                    <div className="grid grid-cols-1 gap-2 pt-1 animate-fade-in">
                      {msg.products.map((prod) => (
                        <div
                          key={prod._id}
                          onClick={() => {
                            setIsOpen(false);
                            navigate(`/product/${prod._id}`);
                          }}
                          className="flex items-center gap-2 p-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-800/60 shadow-sm cursor-pointer transition-colors"
                        >
                          <img
                            src={prod.images[0]}
                            alt={prod.name}
                            className="w-10 h-10 object-cover rounded-lg"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="text-[10px] font-bold text-slate-800 dark:text-slate-200 truncate">
                              {prod.name}
                            </h4>
                            <p className="text-[10px] text-accent-500 font-extrabold">
                              ${prod.price.toFixed(2)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* AI Typing Loader Indicator */}
            {isTyping && (
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-white shrink-0">
                  <Bot size={14} />
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl rounded-tl-none px-3.5 py-2.5 shadow-sm">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-slate-400 dark:bg-slate-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 bg-slate-400 dark:bg-slate-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 bg-slate-400 dark:bg-slate-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick FAQ / Preloaded Styling Questions */}
          <div className="px-4 py-2 bg-slate-100/50 dark:bg-slate-900/30 border-t border-slate-200/50 dark:border-slate-800/40">
            <p className="text-[9px] font-bold uppercase text-slate-400 tracking-wider mb-1.5 flex items-center gap-1">
              <HelpCircle size={10} /> Popular styling guides:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {preloadedQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(q.query)}
                  className="bg-white dark:bg-slate-900 hover:bg-accent-50 dark:hover:bg-slate-800 text-[10px] text-slate-700 dark:text-slate-300 px-2 py-1 rounded-full border border-slate-200 dark:border-slate-800 transition-colors"
                >
                  {q.text}
                </button>
              ))}
            </div>
          </div>

          {/* Footer Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(input);
            }}
            className="p-3 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-900 flex gap-2"
          >
            <input
              type="text"
              placeholder="Ask for styling recommendations..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 bg-slate-100 dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 rounded-xl px-3 py-2 border border-slate-200/40 dark:border-slate-850/20 focus:outline-none focus:border-accent-500"
            />
            <button
              type="submit"
              className="bg-accent-600 hover:bg-accent-700 text-white rounded-xl p-2 shrink-0 transition-colors"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-gradient-to-r from-accent-600 to-indigo-600 text-white p-4 rounded-full shadow-2xl transition-all duration-300 hover:scale-110 hover:rotate-6 active:scale-95 flex items-center justify-center group"
      >
        {isOpen ? <X size={20} /> : <MessageSquare size={20} className="group-hover:animate-pulse-subtle" />}
      </button>
    </div>
  );
};

export default Chatbot;
