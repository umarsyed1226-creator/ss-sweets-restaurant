import React from 'react';

/**
 * Floating cashew nuts and fresh green leaves in the background for SS SWEETS menu
 * Designed with gentle floating drift, subtle rotation, and premium opacity.
 */
export default function FloatingDecorations() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 select-none">
      {/* 1. Top Left Golden Cashew */}
      <div className="absolute top-12 left-4 sm:left-12 opacity-35 sm:opacity-50 animate-float-slow">
        <svg width="48" height="48" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="transform -rotate-12 filter drop-shadow-sm">
          <path
            d="M20 10C10 16 8 32 16 46C24 58 42 60 52 50C60 42 56 30 46 26C36 22 36 28 30 24C24 20 28 8 20 10Z"
            fill="url(#cashewGrad1)"
          />
          <path
            d="M22 18C16 26 18 38 24 46C28 50 36 52 42 48"
            stroke="#fef3c7"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.6"
          />
          <defs>
            <linearGradient id="cashewGrad1" x1="12" y1="12" x2="54" y2="54" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FBBF24" />
              <stop offset="0.6" stopColor="#F59E0B" />
              <stop offset="1" stopColor="#D97706" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* 2. Top Right Fresh Green Leaf */}
      <div className="absolute top-24 right-6 sm:right-16 opacity-40 sm:opacity-55 animate-float-medium">
        <svg width="52" height="52" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="transform rotate-45 filter drop-shadow-sm">
          <path
            d="M12 52C12 52 14 32 30 18C46 4 56 8 56 8C56 8 60 18 46 34C32 50 12 52 12 52Z"
            fill="url(#leafGrad1)"
          />
          <path
            d="M12 52C24 40 38 28 56 8"
            stroke="#ecfdf5"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M28 36C34 38 38 42 38 42"
            stroke="#ecfdf5"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.5"
          />
          <path
            d="M38 26C44 28 48 30 48 30"
            stroke="#ecfdf5"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.5"
          />
          <defs>
            <linearGradient id="leafGrad1" x1="12" y1="52" x2="56" y2="8" gradientUnits="userSpaceOnUse">
              <stop stopColor="#059669" />
              <stop offset="0.5" stopColor="#10B981" />
              <stop offset="1" stopColor="#34D399" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* 3. Middle Left Green Leaf */}
      <div className="absolute top-1/3 left-8 sm:left-20 opacity-30 sm:opacity-45 animate-float-reverse">
        <svg width="44" height="44" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="transform -rotate-45 filter drop-shadow-sm">
          <path
            d="M52 52C52 52 50 32 34 18C18 4 8 8 8 8C8 8 4 18 18 34C32 50 52 52 52 52Z"
            fill="url(#leafGrad2)"
          />
          <path
            d="M52 52C40 40 26 28 8 8"
            stroke="#ecfdf5"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.7"
          />
          <defs>
            <linearGradient id="leafGrad2" x1="52" y1="52" x2="8" y2="8" gradientUnits="userSpaceOnUse">
              <stop stopColor="#047857" />
              <stop offset="0.5" stopColor="#10B981" />
              <stop offset="1" stopColor="#6EE7B7" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* 4. Middle Right Golden Cashew Nut */}
      <div className="absolute top-1/2 right-8 sm:right-24 opacity-35 sm:opacity-50 animate-float-slow">
        <svg width="54" height="54" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="transform rotate-35 filter drop-shadow-sm">
          <path
            d="M20 10C10 16 8 32 16 46C24 58 42 60 52 50C60 42 56 30 46 26C36 22 36 28 30 24C24 20 28 8 20 10Z"
            fill="url(#cashewGrad2)"
          />
          <path
            d="M22 18C16 26 18 38 24 46C28 50 36 52 42 48"
            stroke="#fffbeb"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.65"
          />
          <defs>
            <linearGradient id="cashewGrad2" x1="12" y1="12" x2="54" y2="54" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FDE68A" />
              <stop offset="0.5" stopColor="#F59E0B" />
              <stop offset="1" stopColor="#B45309" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* 5. Lower Left Floating Cashew */}
      <div className="absolute bottom-48 left-6 sm:left-16 opacity-30 sm:opacity-45 animate-float-medium">
        <svg width="42" height="42" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="transform -rotate-25 filter drop-shadow-sm">
          <path
            d="M44 10C54 16 56 32 48 46C40 58 22 60 12 50C4 42 8 30 18 26C28 22 28 28 34 24C40 20 36 8 44 10Z"
            fill="url(#cashewGrad3)"
          />
          <defs>
            <linearGradient id="cashewGrad3" x1="52" y1="12" x2="10" y2="54" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FCD34D" />
              <stop offset="0.6" stopColor="#D97706" />
              <stop offset="1" stopColor="#92400E" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* 6. Lower Right Floating Green Leaf */}
      <div className="absolute bottom-36 right-6 sm:right-14 opacity-35 sm:opacity-50 animate-float-reverse">
        <svg width="46" height="46" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="transform rotate-12 filter drop-shadow-sm">
          <path
            d="M12 52C12 52 14 32 30 18C46 4 56 8 56 8C56 8 60 18 46 34C32 50 12 52 12 52Z"
            fill="url(#leafGrad3)"
          />
          <path
            d="M12 52C24 40 38 28 56 8"
            stroke="#ecfdf5"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.7"
          />
          <defs>
            <linearGradient id="leafGrad3" x1="12" y1="52" x2="56" y2="8" gradientUnits="userSpaceOnUse">
              <stop stopColor="#059669" />
              <stop offset="0.5" stopColor="#34D399" />
              <stop offset="1" stopColor="#6EE7B7" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
}
