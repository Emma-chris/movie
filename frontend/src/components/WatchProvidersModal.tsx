import React, { useEffect } from 'react';

interface Provider {
  provider_id: number;
  provider_name: string;
  logo_path: string;
}

interface WatchProvidersModalProps {
  isOpen: boolean;
  onClose: () => void;
  movieTitle: string;
  providers: {
    flatrate?: Provider[];
    rent?: Provider[];
    buy?: Provider[];
    link?: string | null;
  } | null;
  loading: boolean;
}

const TMDB_LOGO_BASE = 'https://image.tmdb.org/t/p/original';

export default function WatchProvidersModal({
  isOpen,
  onClose,
  movieTitle,
  providers,
  loading
}: WatchProvidersModalProps) {
  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const hasProviders = providers && (
    (providers.flatrate && providers.flatrate.length > 0) ||
    (providers.rent && providers.rent.length > 0) ||
    (providers.buy && providers.buy.length > 0)
  );

  const handleProviderClick = (providerName: string) => {
    if (providers?.link) {
      window.open(providers.link, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-75 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-2xl bg-gray-900 rounded-lg shadow-2xl overflow-hidden animate-scaleIn"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <h3 className="text-xl font-bold text-white">Watch {movieTitle}</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors p-2 rounded-full hover:bg-gray-800"
            aria-label="Close modal"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-96 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <svg className="animate-spin h-12 w-12 text-blue-500" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </div>
          ) : hasProviders ? (
            <div className="space-y-6">
              {/* Streaming Services */}
              {providers?.flatrate && providers.flatrate.length > 0 && (
                <div>
                  <h4 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                    <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                    </svg>
                    Stream Now
                  </h4>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                    {providers.flatrate.map((provider) => (
                      <button
                        key={provider.provider_id}
                        onClick={() => handleProviderClick(provider.provider_name)}
                        className="flex flex-col items-center gap-2 p-3 rounded-lg bg-gray-800 hover:bg-gray-700 transition-all hover:scale-105 cursor-pointer group"
                      >
                        <img
                          src={`${TMDB_LOGO_BASE}${provider.logo_path}`}
                          alt={provider.provider_name}
                          className="w-16 h-16 rounded-lg object-cover"
                        />
                        <span className="text-xs text-gray-300 text-center group-hover:text-white">
                          {provider.provider_name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Rental Services */}
              {providers?.rent && providers.rent.length > 0 && (
                <div>
                  <h4 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                    <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" />
                    </svg>
                    Rent
                  </h4>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                    {providers.rent.map((provider) => (
                      <button
                        key={provider.provider_id}
                        onClick={() => handleProviderClick(provider.provider_name)}
                        className="flex flex-col items-center gap-2 p-3 rounded-lg bg-gray-800 hover:bg-gray-700 transition-all hover:scale-105 cursor-pointer group"
                      >
                        <img
                          src={`${TMDB_LOGO_BASE}${provider.logo_path}`}
                          alt={provider.provider_name}
                          className="w-16 h-16 rounded-lg object-cover"
                        />
                        <span className="text-xs text-gray-300 text-center group-hover:text-white">
                          {provider.provider_name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Purchase Services */}
              {providers?.buy && providers.buy.length > 0 && (
                <div>
                  <h4 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                    <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                    </svg>
                    Buy
                  </h4>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                    {providers.buy.map((provider) => (
                      <button
                        key={provider.provider_id}
                        onClick={() => handleProviderClick(provider.provider_name)}
                        className="flex flex-col items-center gap-2 p-3 rounded-lg bg-gray-800 hover:bg-gray-700 transition-all hover:scale-105 cursor-pointer group"
                      >
                        <img
                          src={`${TMDB_LOGO_BASE}${provider.logo_path}`}
                          alt={provider.provider_name}
                          className="w-16 h-16 rounded-lg object-cover"
                        />
                        <span className="text-xs text-gray-300 text-center group-hover:text-white">
                          {provider.provider_name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* JustWatch Attribution */}
              <div className="text-center pt-4 border-t border-gray-700">
                <p className="text-xs text-gray-500">
                  Streaming data provided by{' '}
                  <a 
                    href="https://www.justwatch.com" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300 underline"
                  >
                    JustWatch
                  </a>
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <svg className="w-16 h-16 mx-auto mb-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-lg font-semibold text-white mb-2">Not Available in Your Region</p>
              <p className="text-sm text-gray-400">
                This movie is not currently available to stream, rent, or buy in your region.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-800 text-center border-t border-gray-700">
          <p className="text-sm text-gray-400">
            Click on a provider to watch on their official platform
          </p>
        </div>
      </div>
    </div>
  );
}
