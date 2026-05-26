import React from 'react';

export const ProductSkeleton = () => {
  return (
    <div className="relative glass-card rounded-2xl overflow-hidden border border-slate-200/50 dark:border-slate-800/30 p-4 space-y-4">
      {/* Shimmer Image Area */}
      <div className="relative aspect-[3/4] w-full rounded-xl bg-slate-200 dark:bg-slate-800 overflow-hidden skeleton-shimmer" />
      
      {/* Category line */}
      <div className="relative h-4 w-1/4 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden skeleton-shimmer" />
      
      {/* Title block */}
      <div className="relative h-5 w-3/4 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden skeleton-shimmer" />
      
      {/* Prices & Ratings bar */}
      <div className="flex justify-between items-center pt-2">
        <div className="relative h-6 w-1/3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden skeleton-shimmer" />
        <div className="relative h-5 w-1/4 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden skeleton-shimmer" />
      </div>
    </div>
  );
};

export const CatalogSkeleton = ({ count = 8 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <ProductSkeleton key={i} />
      ))}
    </div>
  );
};

export const DetailSkeleton = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 py-8 animate-pulse">
      {/* Left Image Gallery */}
      <div className="aspect-[3/4] rounded-2xl bg-slate-200 dark:bg-slate-800 w-full" />
      
      {/* Right Product Details Info */}
      <div className="space-y-6">
        <div className="h-4 w-1/5 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-10 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-5 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-8 w-1/4 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="space-y-2">
          <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
        </div>
        <div className="pt-4 flex gap-4">
          <div className="h-12 w-2/3 rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-12 w-12 rounded-xl bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    </div>
  );
};
