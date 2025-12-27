import React from 'react';

export default function LoadingSkeleton({ columns = 4, count = 8 }: { columns?: number; count?: number }) {
  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-${columns} lg:grid-cols-${columns} gap-4`}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded shadow overflow-hidden animate-pulse">
          <div className="w-full h-56 bg-gray-200" />
          <div className="p-3">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
            <div className="h-3 bg-gray-200 rounded w-1/2 mb-2" />
            <div className="h-8 bg-gray-200 rounded w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
