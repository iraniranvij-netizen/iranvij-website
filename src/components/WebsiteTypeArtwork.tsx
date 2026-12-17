interface WebsiteTypeArtworkProps {
  variant: 'fashion' | 'restaurant' | 'real-estate-tourism';
}

export function WebsiteTypeArtwork({ variant }: WebsiteTypeArtworkProps) {
  if (variant === 'fashion') {
    return (
      <svg
        viewBox="0 0 400 300"
        className="w-full h-full"
        role="img"
        aria-label="تصویر گرافیکی سه‌بعدی طراحی سایت فروش لباس و بوتیک مد"
      >
        <defs>
          <radialGradient id="fashion-bg" cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ec4899" stopOpacity="0.34" />
            <stop offset="55%" stopColor="#7e22ce" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#09060f" stopOpacity="1" />
          </radialGradient>
          <linearGradient id="fashion-plinth" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3b1d5e" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#120b1e" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="fashion-garment" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f472b6" />
            <stop offset="55%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#4c1d95" />
          </linearGradient>
          <linearGradient id="fashion-glass" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#a855f7" stopOpacity="0.06" />
          </linearGradient>
          <filter id="fashion-glow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        <rect width="400" height="300" fill="url(#fashion-bg)" />

        {/* Ambient floating light orbs */}
        <circle cx="86" cy="72" r="5" fill="#f472b6" opacity="0.65" />
        <circle cx="324" cy="84" r="7" fill="#c084fc" opacity="0.55" />
        <circle cx="305" cy="212" r="4" fill="#f9a8d4" opacity="0.5" />

        {/* 3D Isometric Glass Plinth */}
        <path
          d="M200 185 L312 224 L200 264 L88 224 Z"
          fill="url(#fashion-plinth)"
          stroke="#f472b6"
          strokeOpacity="0.38"
          strokeWidth="1.5"
        />
        <path
          d="M88 224 L200 264 L200 278 L88 238 Z"
          fill="#150d24"
          stroke="#ffffff"
          strokeOpacity="0.1"
        />
        <path
          d="M312 224 L200 264 L200 278 L312 238 Z"
          fill="#0b0714"
          stroke="#ffffff"
          strokeOpacity="0.1"
        />

        {/* Tilted Glass Boutique Window Backplate */}
        <rect
          x="105"
          y="42"
          width="190"
          height="146"
          rx="18"
          fill="url(#fashion-glass)"
          stroke="#ffffff"
          strokeOpacity="0.22"
          strokeWidth="1.5"
        />
        <circle cx="123" cy="57" r="3" fill="#f472b6" opacity="0.85" />
        <circle cx="134" cy="57" r="3" fill="#c084fc" opacity="0.7" />
        <circle cx="145" cy="57" r="3" fill="#ffffff" opacity="0.35" />

        {/* 3D Hanger Hook + Sculpted Garment Silhouette */}
        <path
          d="M200 66 C200 59, 208 58, 208 64 C208 68, 200 71, 200 76"
          fill="none"
          stroke="#f9a8d4"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M200 76 L154 102 L246 102 Z"
          fill="none"
          stroke="#f9a8d4"
          strokeOpacity="0.85"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M156 102 L134 134 L154 144 L166 124 L166 196 C166 202, 234 202, 234 196 L234 124 L246 144 L266 134 L244 102 L218 96 C210 107, 190 107, 182 96 Z"
          fill="url(#fashion-garment)"
          stroke="#fbcfe8"
          strokeOpacity="0.55"
          strokeWidth="1.5"
          filter="url(#fashion-glow)"
        />

        {/* Floating Size & Color Selector Glass Cards */}
        <g transform="translate(248 110)">
          <rect
            width="66"
            height="50"
            rx="12"
            fill="#190e2b"
            fillOpacity="0.92"
            stroke="#f472b6"
            strokeOpacity="0.45"
          />
          <circle cx="20" cy="20" r="6" fill="#ec4899" />
          <circle cx="35" cy="20" r="6" fill="#a855f7" />
          <circle cx="50" cy="20" r="6" fill="#f3f4f6" />
          <rect x="13" y="34" width="40" height="6" rx="3" fill="#ffffff" fillOpacity="0.3" />
        </g>

        <g transform="translate(80 132)">
          <rect
            width="58"
            height="52"
            rx="12"
            fill="#190e2b"
            fillOpacity="0.92"
            stroke="#c084fc"
            strokeOpacity="0.45"
          />
          <path
            d="M19 23 L29 14 L39 23 L35 37 L23 37 Z"
            fill="#a855f7"
            fillOpacity="0.85"
            stroke="#f9a8d4"
            strokeWidth="1.2"
          />
        </g>
      </svg>
    );
  }

  if (variant === 'restaurant') {
    return (
      <svg
        viewBox="0 0 400 300"
        className="w-full h-full"
        role="img"
        aria-label="تصویر گرافیکی سه‌بعدی طراحی سایت رستوران و سفارش آنلاین"
      >
        <defs>
          <radialGradient id="rest-bg" cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#f97316" stopOpacity="0.32" />
            <stop offset="55%" stopColor="#9333ea" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#09060f" stopOpacity="1" />
          </radialGradient>
          <linearGradient id="rest-dome" x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="45%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#7c2d12" />
          </linearGradient>
          <linearGradient id="rest-plinth" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#431c15" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#140b18" stopOpacity="0.96" />
          </linearGradient>
          <filter id="rest-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        <rect width="400" height="300" fill="url(#rest-bg)" />

        <circle cx="94" cy="66" r="5" fill="#fb923c" opacity="0.65" />
        <circle cx="318" cy="78" r="6" fill="#c084fc" opacity="0.55" />

        {/* 3D Isometric Plinth */}
        <path
          d="M200 182 L314 222 L200 264 L86 222 Z"
          fill="url(#rest-plinth)"
          stroke="#fb923c"
          strokeOpacity="0.4"
          strokeWidth="1.5"
        />
        <path
          d="M86 222 L200 264 L200 278 L86 236 Z"
          fill="#1b0e14"
          stroke="#ffffff"
          strokeOpacity="0.1"
        />
        <path
          d="M314 222 L200 264 L200 278 L314 236 Z"
          fill="#0c070f"
          stroke="#ffffff"
          strokeOpacity="0.1"
        />

        {/* Digital QR Menu Tablet Behind */}
        <rect
          x="108"
          y="42"
          width="172"
          height="136"
          rx="18"
          fill="#1a1024"
          fillOpacity="0.88"
          stroke="#fb923c"
          strokeOpacity="0.32"
          strokeWidth="1.5"
        />
        <rect x="128" y="62" width="66" height="10" rx="5" fill="#fb923c" fillOpacity="0.7" />
        <rect x="128" y="82" width="108" height="7" rx="3.5" fill="#ffffff" fillOpacity="0.22" />
        <rect x="128" y="96" width="88" height="7" rx="3.5" fill="#ffffff" fillOpacity="0.16" />

        {/* 3D Metallic Cloche Serving Dome */}
        <ellipse
          cx="202"
          cy="196"
          rx="74"
          ry="22"
          fill="#1f1529"
          stroke="#fed7aa"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        <path
          d="M140 192 C140 132, 264 132, 264 192 Z"
          fill="url(#rest-dome)"
          stroke="#ffedd5"
          strokeOpacity="0.55"
          strokeWidth="1.5"
          filter="url(#rest-glow)"
        />
        <circle cx="202" cy="134" r="9" fill="#fed7aa" stroke="#ea580c" strokeWidth="2" />
        <path
          d="M164 166 C174 150, 192 146, 206 146"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.5"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Floating Coffee Cup Badge */}
        <g transform="translate(248 92)">
          <rect
            width="64"
            height="64"
            rx="16"
            fill="#1c1126"
            fillOpacity="0.94"
            stroke="#fb923c"
            strokeOpacity="0.45"
          />
          <path
            d="M19 29 H42 V41 C42 47, 19 47, 19 41 Z"
            fill="#fb923c"
            fillOpacity="0.88"
          />
          <path
            d="M42 32 C48 32, 48 40, 42 40"
            fill="none"
            stroke="#fed7aa"
            strokeWidth="2.5"
          />
          <path
            d="M25 22 C25 18, 28 17, 27 13 M34 22 C34 18, 37 17, 36 13"
            fill="none"
            stroke="#fed7aa"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 400 300"
      className="w-full h-full"
      role="img"
      aria-label="تصویر گرافیکی سه‌بعدی طراحی سایت املاک و گردشگری"
    >
      <defs>
        <radialGradient id="estate-bg" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.32" />
          <stop offset="55%" stopColor="#7e22ce" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#080710" stopOpacity="1" />
        </radialGradient>
        <linearGradient id="estate-plinth" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#16324a" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#120c22" stopOpacity="0.96" />
        </linearGradient>
        <linearGradient id="estate-wall-l" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#67e8f9" />
          <stop offset="100%" stopColor="#0e7490" />
        </linearGradient>
        <linearGradient id="estate-wall-r" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#312e81" />
        </linearGradient>
        <filter id="estate-glow" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="7" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      <rect width="400" height="300" fill="url(#estate-bg)" />

      {/* Orbiting flight arc for tourism */}
      <path
        d="M72 132 C128 52, 276 48, 332 126"
        fill="none"
        stroke="#67e8f9"
        strokeOpacity="0.38"
        strokeWidth="1.75"
        strokeDasharray="5 5"
      />
      <circle cx="88" cy="78" r="5" fill="#22d3ee" opacity="0.65" />
      <circle cx="318" cy="84" r="6" fill="#c084fc" opacity="0.6" />

      {/* Isometric Map Platform */}
      <path
        d="M200 180 L318 222 L200 264 L82 222 Z"
        fill="url(#estate-plinth)"
        stroke="#22d3ee"
        strokeOpacity="0.42"
        strokeWidth="1.5"
      />
      <path
        d="M82 222 L200 264 L200 278 L82 236 Z"
        fill="#10182b"
        stroke="#ffffff"
        strokeOpacity="0.1"
      />
      <path
        d="M318 222 L200 264 L200 278 L318 236 Z"
        fill="#090b16"
        stroke="#ffffff"
        strokeOpacity="0.1"
      />

      {/* 3D Isometric Modern Villa / Resort Tower */}
      <path
        d="M140 132 L200 108 L200 202 L140 224 Z"
        fill="url(#estate-wall-l)"
        stroke="#cffafe"
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />
      <path
        d="M200 108 L260 132 L260 224 L200 202 Z"
        fill="url(#estate-wall-r)"
        stroke="#bae6fd"
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />
      <path
        d="M132 130 L200 94 L268 130 L200 156 Z"
        fill="#1e1b4b"
        stroke="#67e8f9"
        strokeOpacity="0.7"
        strokeWidth="1.5"
      />

      {/* Glowing Glass Windows */}
      <path d="M154 146 L186 134 L186 164 L154 176 Z" fill="#0f172a" fillOpacity="0.72" stroke="#a5f3fc" strokeOpacity="0.5" />
      <path d="M214 134 L246 146 L246 176 L214 164 Z" fill="#0f172a" fillOpacity="0.72" stroke="#c084fc" strokeOpacity="0.5" />
      <path d="M214 180 L236 188 L236 214 L214 206 Z" fill="#22d3ee" fillOpacity="0.5" />

      {/* 3D Floating Location Pin Beacon */}
      <g transform="translate(256 62)" filter="url(#estate-glow)">
        <path
          d="M28 0 C13 0, 2 11, 2 25 C2 44, 28 66, 28 66 C28 66, 54 44, 54 25 C54 11, 43 0, 28 0 Z"
          fill="#a855f7"
          stroke="#e0f2fe"
          strokeWidth="1.8"
        />
        <circle cx="28" cy="24" r="10" fill="#0f172a" stroke="#67e8f9" strokeWidth="2" />
      </g>

      {/* Floating Compass / Globe Card */}
      <g transform="translate(80 112)">
        <rect
          width="56"
          height="56"
          rx="14"
          fill="#11192c"
          fillOpacity="0.92"
          stroke="#22d3ee"
          strokeOpacity="0.45"
        />
        <circle cx="28" cy="28" r="15" fill="none" stroke="#67e8f9" strokeWidth="1.6" />
        <ellipse cx="28" cy="28" rx="7" ry="15" fill="none" stroke="#a855f7" strokeWidth="1.4" />
        <line x1="13" y1="28" x2="43" y2="28" stroke="#67e8f9" strokeWidth="1.3" />
      </g>
    </svg>
  );
}
