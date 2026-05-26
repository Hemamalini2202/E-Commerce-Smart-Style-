import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Check, Truck, Clock, Package, MapPin, ShieldCheck, ArrowLeft } from 'lucide-react';
import API from '../services/api';

const OrderTracking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/orders/${id}`);
      if (res.data.success) {
        setOrder(res.data.order);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load tracking details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <span className="w-10 h-10 border-4 border-accent-600 border-t-transparent rounded-full animate-spin inline-block" />
        <p className="text-xs text-slate-400 mt-4">Loading shipping milestone data...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-md mx-auto text-center py-20 px-4 space-y-4">
        <h2 className="text-lg font-bold uppercase">Tracking Error</h2>
        <p className="text-xs text-slate-400">{error || 'Order not found'}</p>
        <button onClick={() => navigate('/dashboard')} className="bg-slate-900 px-6 py-2 text-white text-xs rounded-full">
          Back to Dashboard
        </button>
      </div>
    );
  }

  // Visual Helper icons mapped to delivery stage
  const getStageIcon = (stageName) => {
    switch (stageName) {
      case 'Order Placed': return <Clock size={16} />;
      case 'Processing': return <Package size={16} />;
      case 'Shipped': return <Truck size={16} />;
      case 'Out for Delivery': return <MapPin size={16} />;
      case 'Delivered': return <ShieldCheck size={16} />;
      default: return <Clock size={16} />;
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans space-y-8 animate-fade-in">
      
      {/* Header link redirects */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-200/50 dark:border-slate-800/40">
        <div className="space-y-1">
          <span className="text-[10px] font-extrabold uppercase text-accent-500 tracking-widest">
            Package Tracking
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-0.5">
            Track Order #{order.orderNumber}
          </h2>
        </div>
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors uppercase tracking-wider shrink-0"
        >
          <ArrowLeft size={12} /> Dashboard
        </button>
      </div>

      {/* Grid: Details summary & Visual Timeline */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        
        {/* Left Column: Milestones steppers */}
        <div className="md:col-span-2 glass-panel border border-slate-200/50 dark:border-slate-800/30 rounded-3xl p-6 shadow-premium space-y-6">
          <h3 className="font-extrabold text-sm uppercase tracking-wide">Shipment Journey</h3>

          {/* Stepper timeline vertical */}
          <div className="relative pl-6 space-y-8">
            {/* Dynamic line connecting stages */}
            <div className="absolute top-2 left-6 bottom-2 w-0.5 bg-slate-200 dark:bg-slate-800 pointer-events-none" />

            {order.deliveryStages.map((stage, idx) => {
              const isCompleted = stage.completed;
              const isCurrent = isCompleted && (!order.deliveryStages[idx + 1] || !order.deliveryStages[idx + 1].completed);

              return (
                <div key={stage._id} className="relative flex gap-4 animate-fade-in">
                  
                  {/* Timeline Dot Node */}
                  <div
                    className={`absolute -left-9 w-6 h-6 rounded-full flex items-center justify-center border-2 z-10 transition-all ${
                      isCompleted
                        ? 'bg-green-500 border-green-500 text-white shadow shadow-green-500/20'
                        : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-350'
                    }`}
                  >
                    {isCompleted ? <Check size={10} className="stroke-[3]" /> : <span className="w-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800" />}
                  </div>

                  {/* Stage description text */}
                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between items-baseline gap-4">
                      <h4
                        className={`text-xs font-extrabold uppercase tracking-wider ${
                          isCompleted ? 'text-slate-900 dark:text-white' : 'text-slate-400'
                        }`}
                      >
                        {stage.stage}
                      </h4>
                      {isCompleted && stage.updatedAt && (
                        <span className="text-[9px] text-slate-400 font-sans">
                          {new Date(stage.updatedAt).toLocaleTimeString('en-US', {
                            hour: 'numeric',
                            minute: '2-digit'
                          })}
                        </span>
                      )}
                    </div>
                    <p className={`text-xs ${isCompleted ? 'text-slate-500 dark:text-slate-350' : 'text-slate-400/70'}`}>
                      {stage.description}
                    </p>
                  </div>

                </div>
              );
            })}
          </div>

        </div>

        {/* Right Column: Order stats cards */}
        <div className="space-y-6">
          
          {/* Package details overview card */}
          <div className="glass-panel border border-slate-200/50 dark:border-slate-800/30 rounded-3xl p-6 shadow-premium space-y-4 font-sans text-xs">
            <h3 className="font-extrabold text-sm uppercase tracking-wide pb-2 border-b border-slate-200/50 dark:border-slate-800/40">
              Package Details
            </h3>

            <div className="space-y-3">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status</p>
                <span
                  className={`inline-block font-sans font-bold text-[9px] px-2.5 py-0.5 rounded-full uppercase tracking-wider border ${
                    order.orderStatus === 'Delivered'
                      ? 'bg-green-500/10 border-green-500/30 text-green-500'
                      : order.orderStatus === 'Cancelled'
                      ? 'bg-red-500/10 border-red-500/30 text-red-500'
                      : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-500 animate-pulse-subtle'
                  }`}
                >
                  {order.orderStatus}
                </span>
              </div>

              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Shipping Address</p>
                <p className="text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                  {order.shippingAddress.street}, <br />
                  {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}, <br />
                  {order.shippingAddress.country}
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Payment Details</p>
                <p className="text-slate-800 dark:text-slate-200 font-medium">
                  {order.paymentMethod} ({order.paymentStatus})
                </p>
              </div>

              <div className="space-y-1 border-t border-slate-200/20 dark:border-slate-800/10 pt-3">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Amount Paid</p>
                <p className="text-base font-extrabold text-accent-500 dark:text-accent-400">
                  ${order.totalAmount.toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          {/* Items summaries cards */}
          <div className="glass-panel border border-slate-200/50 dark:border-slate-800/30 rounded-3xl p-6 shadow-premium space-y-4 font-sans text-xs max-h-60 overflow-y-auto">
            <h3 className="font-extrabold text-sm uppercase tracking-wide">Ordered Items ({order.items.length})</h3>
            <div className="space-y-3">
              {order.items.map((it) => (
                <div key={it._id} className="flex gap-2 items-center">
                  <img
                    src={it.image}
                    alt={it.name}
                    className="w-8 h-8 object-cover rounded-lg"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{it.name}</p>
                    <p className="text-[9px] text-slate-400">Qty: {it.quantity} | {it.size}</p>
                  </div>
                  <span className="font-bold shrink-0">${(it.price * it.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default OrderTracking;
