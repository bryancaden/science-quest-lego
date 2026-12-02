import React from 'react';

/**
 * LEGO Minifigure RPG Adventure Hero Vector Art:
 * - Bryan: Older brother LEGO Minifigure (Science Mage / Tactician), classic yellow cylindrical LEGO head
 *   with top stud & molded dark-navy hairpiece, signature rectangular glasses, trapezoidal blue LEGO torso
 *   with golden tie/crest print, yellow C-shaped LEGO claw hands holding a Magnifier Staff & 2x2 LEGO Book Brick,
 *   and blocky hinged LEGO hip & legs.
 * - Caden: Younger brother LEGO Minifigure (Alchemist Explorer / Experimenter), classic yellow cylindrical LEGO head
 *   with big sparkling LEGO eyes, signature snap-on orange LEGO cap with clip-on goggles & top stud,
 *   trapezoidal orange LEGO torso with bandana & potion belt print, yellow C-shaped LEGO claw hands holding
 *   a bubbling LEGO Alchemy Flask & 2x2 Red LEGO Brick, and blocky hinged LEGO hip & legs.
 * - Zone NPCs: LEGO Minifigure Guild Mentors (Prof. Terra, Ranger Mei, Dr. Flora, Dr. Shield)
 * - Zone Monsters (Brick-built LEGO Bosses) & Final Boss Dr. Chaos LEGO Minifigure
 * - Science Diagrams for questions
 */

export const BryanStickman: React.FC<{
  className?: string;
  mood?: 'normal' | 'cheer' | 'attack' | 'think';
}> = ({ className = 'w-28 h-36', mood = 'normal' }) => {
  return (
    <svg
      viewBox="0 0 140 170"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Bryan the older brother LEGO Minifigure Science Mage with glasses"
    >
      {/* LEGO Green Baseplate Stud Shadow */}
      <ellipse cx="70" cy="160" rx="38" ry="7" fill="rgba(15,23,42,0.18)" />

      {/* LEGO Minifigure Cloth Cape (Behind torso & legs) */}
      <path
        d="M44 64 L26 138 L114 138 L96 64 Z"
        fill="#1D4ED8"
        stroke="#0F172A"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M47 67 L32 134 L108 134 L93 67 Z" fill="#2563EB" />

      {/* ================= BLOCKY LEGO HIP & RECTANGULAR LEGO LEGS ================= */}
      {/* LEGO Waist / Hip Bar */}
      <rect
        x="42"
        y="108"
        width="56"
        height="9"
        rx="1.5"
        fill="#1E293B"
        stroke="#0F172A"
        strokeWidth="3.5"
      />
      {/* LEGO Center Hip Divider Post */}
      <rect
        x="66"
        y="108"
        width="8"
        height="22"
        fill="#0F172A"
      />
      {/* Left Blocky LEGO Leg */}
      <rect
        x="43"
        y="117"
        width="23"
        height="27"
        rx="1.5"
        fill="#1E3A8A"
        stroke="#0F172A"
        strokeWidth="3.5"
      />
      {/* Left LEGO Foot Step Block (Classic front step projection) */}
      <rect
        x="41"
        y="142"
        width="25"
        height="12"
        rx="1.5"
        fill="#172554"
        stroke="#0F172A"
        strokeWidth="3.5"
      />
      <line x1="43" y1="133" x2="66" y2="133" stroke="#F59E0B" strokeWidth="3" />

      {/* Right Blocky LEGO Leg */}
      <rect
        x="74"
        y="117"
        width="23"
        height="27"
        rx="1.5"
        fill="#1E3A8A"
        stroke="#0F172A"
        strokeWidth="3.5"
      />
      {/* Right LEGO Foot Step Block */}
      <rect
        x="74"
        y="142"
        width="25"
        height="12"
        rx="1.5"
        fill="#172554"
        stroke="#0F172A"
        strokeWidth="3.5"
      />
      <line x1="74" y1="133" x2="97" y2="133" stroke="#F59E0B" strokeWidth="3" />

      {/* ================= TRAPEZOIDAL LEGO MINIFIGURE TORSO ================= */}
      <path
        d="M47 64 L93 64 L98 108 L42 108 Z"
        fill="#2563EB"
        stroke="#0F172A"
        strokeWidth="3.8"
        strokeLinejoin="round"
      />
      {/* Torso Print: White Lab Shirt V-Neck & Golden Tie */}
      <polygon
        points="58,64 82,64 70,84"
        fill="#F8FAFC"
        stroke="#0F172A"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <polygon
        points="67,67 73,67 74,94 70,99 66,94"
        fill="#F59E0B"
        stroke="#0F172A"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Torso Print: LEGO Jacket Lapel & Pocket Pens + Belt Print */}
      <line x1="56" y1="64" x2="54" y2="100" stroke="#1E40AF" strokeWidth="3" />
      <line x1="84" y1="64" x2="86" y2="100" stroke="#1E40AF" strokeWidth="3" />
      <rect x="77" y="76" width="9" height="10" rx="1.5" fill="#EFF6FF" stroke="#0F172A" strokeWidth="2.2" />
      <line x1="80" y1="73" x2="80" y2="77" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="83" y1="73" x2="83" y2="77" stroke="#FACC15" strokeWidth="2.5" strokeLinecap="round" />
      {/* Printed LEGO Utility Belt */}
      <rect x="44" y="98" width="52" height="7" fill="#78350F" stroke="#0F172A" strokeWidth="2.5" />
      <rect x="64" y="97" width="12" height="9" rx="1.5" fill="#FACC15" stroke="#0F172A" strokeWidth="2.4" />

      {/* ================= LEGO CYLINDRICAL NECK POST & YELLOW CYLINDRICAL HEAD ================= */}
      {/* Yellow LEGO Neck Post */}
      <rect
        x="59"
        y="57"
        width="22"
        height="7"
        fill="#EAB308"
        stroke="#0F172A"
        strokeWidth="3.2"
      />
      {/* Classic LEGO Yellow Cylindrical Head */}
      <rect
        x="46"
        y="20"
        width="48"
        height="38"
        rx="9"
        fill="#FACC15"
        stroke="#0F172A"
        strokeWidth="3.8"
      />
      {/* Cylindrical Plastic Highlight Bar on Left Side of LEGO Head */}
      <rect x="50" y="24" width="5" height="30" rx="2.5" fill="#FEF08A" opacity="0.85" />

      {/* Iconic Top LEGO Head Stud (Visible above hair part) */}
      <rect
        x="59"
        y="7"
        width="22"
        height="8"
        rx="2"
        fill="#FACC15"
        stroke="#0F172A"
        strokeWidth="3.2"
      />
      <rect x="62" y="9" width="6" height="4" rx="1" fill="#FEF08A" />

      {/* Molded LEGO Dark-Navy Smart Hairpiece (Snap-fit around top stud) */}
      <path
        d="M44 30 C44 17, 54 13, 68 13 C84 13, 96 17, 96 30 C92 24, 85 22, 79 25 C74 20, 64 20, 58 25 C52 22, 47 24, 44 30 Z"
        fill="#1E293B"
        stroke="#0F172A"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />

      {/* Signature Rectangular LEGO Glasses (Printed & Framed on Yellow LEGO Head) */}
      <rect
        x="49"
        y="31"
        width="18"
        height="13"
        rx="2.5"
        fill="#E0F2FE"
        stroke="#0F172A"
        strokeWidth="3.4"
      />
      <rect
        x="73"
        y="31"
        width="18"
        height="13"
        rx="2.5"
        fill="#E0F2FE"
        stroke="#0F172A"
        strokeWidth="3.4"
      />
      <line x1="67" y1="37" x2="73" y2="37" stroke="#0F172A" strokeWidth="3.4" />
      <line x1="46" y1="36" x2="49" y2="36" stroke="#0F172A" strokeWidth="3.2" />
      <line x1="91" y1="36" x2="94" y2="36" stroke="#0F172A" strokeWidth="3.2" />

      {/* Classic LEGO Minifigure Black Dot Eyes with White Sparkle Dot */}
      <circle cx="58" cy="37.5" r="3.2" fill="#0F172A" />
      <circle cx="56.9" cy="36.3" r="1.2" fill="#FFFFFF" />
      <circle cx="82" cy="37.5" r="3.2" fill="#0F172A" />
      <circle cx="80.9" cy="36.3" r="1.2" fill="#FFFFFF" />

      {/* Classic LEGO Printed Eyebrows & Confident Smile */}
      <path d="M52 28 L63 29" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M88 28 L77 29" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" />
      {mood === 'cheer' || mood === 'attack' ? (
        <path
          d="M59 48 Q70 56 81 48 Z"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M60 49 Q70 55 80 49"
          stroke="#0F172A"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      )}

      {/* ================= ARTICULATED LEGO ARMS & YELLOW C-SHAPED CLAW HANDS ================= */}
      {mood === 'attack' || mood === 'cheer' ? (
        <>
          {/* Left LEGO Arm Raised + Yellow C-Shaped Claw Hand */}
          <path
            d="M46 67 L30 50 L23 57 L39 76 Z"
            fill="#3B82F6"
            stroke="#0F172A"
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          {/* Left Yellow C-Shaped LEGO Claw Hand */}
          <path
            d="M28 45 C20 42, 14 49, 18 57 C21 61, 27 61, 30 57"
            fill="none"
            stroke="#0F172A"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M28 45 C20 42, 14 49, 18 57 C21 61, 27 61, 30 57"
            fill="none"
            stroke="#FACC15"
            strokeWidth="4.2"
            strokeLinecap="round"
          />

          {/* Right LEGO Arm Raised + Yellow C-Shaped Claw Hand holding LEGO Magnifier Staff */}
          <path
            d="M94 67 L110 50 L117 57 L101 76 Z"
            fill="#3B82F6"
            stroke="#0F172A"
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          {/* Right Yellow C-Shaped LEGO Claw Hand */}
          <path
            d="M112 45 C120 42, 126 49, 122 57 C119 61, 113 61, 110 57"
            fill="none"
            stroke="#0F172A"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M112 45 C120 42, 126 49, 122 57 C119 61, 113 61, 110 57"
            fill="none"
            stroke="#FACC15"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          {/* LEGO Magnifier Staff snapped into right claw */}
          <line x1="115" y1="86" x2="122" y2="28" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
          <circle cx="123" cy="20" r="11" fill="#BAE6FD" stroke="#F59E0B" strokeWidth="4" />
          <circle cx="123" cy="20" r="11" stroke="#0F172A" strokeWidth="2.5" />
        </>
      ) : (
        <>
          {/* Left Tubular LEGO Arm */}
          <path
            d="M46 66 L31 92 L40 97 L51 76 Z"
            fill="#3B82F6"
            stroke="#0F172A"
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          {/* Left Yellow C-Shaped LEGO Claw Hand */}
          <path
            d="M30 94 C23 96, 22 106, 29 109 C35 111, 40 106, 39 100"
            fill="none"
            stroke="#0F172A"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M30 94 C23 96, 22 106, 29 109 C35 111, 40 106, 39 100"
            fill="none"
            stroke="#FACC15"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          {/* 2x2 Blue LEGO Science Tile Book held in Left Claw */}
          <rect x="10" y="84" width="20" height="24" rx="2" fill="#1D4ED8" stroke="#0F172A" strokeWidth="3" />
          <circle cx="16" cy="91" r="2.8" fill="#60A5FA" stroke="#0F172A" strokeWidth="1.8" />
          <circle cx="24" cy="91" r="2.8" fill="#60A5FA" stroke="#0F172A" strokeWidth="1.8" />
          <circle cx="16" cy="101" r="2.8" fill="#60A5FA" stroke="#0F172A" strokeWidth="1.8" />
          <circle cx="24" cy="101" r="2.8" fill="#60A5FA" stroke="#0F172A" strokeWidth="1.8" />

          {/* Right Tubular LEGO Arm */}
          <path
            d="M94 66 L109 92 L100 97 L89 76 Z"
            fill="#3B82F6"
            stroke="#0F172A"
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          {/* Right Yellow C-Shaped LEGO Claw Hand */}
          <path
            d="M110 94 C117 96, 118 106, 111 109 C105 111, 100 106, 101 100"
            fill="none"
            stroke="#0F172A"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M110 94 C117 96, 118 106, 111 109 C105 111, 100 106, 101 100"
            fill="none"
            stroke="#FACC15"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          {/* LEGO Magnifying Glass Staff snapped into Right Claw Hand */}
          <line x1="112" y1="120" x2="116" y2="48" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
          <circle cx="116" cy="37" r="10.5" fill="#E0F2FE" stroke="#F59E0B" strokeWidth="3.8" />
          <circle cx="116" cy="37" r="10.5" stroke="#0F172A" strokeWidth="2.5" />
        </>
      )}
    </svg>
  );
};

export const CadenStickman: React.FC<{
  className?: string;
  mood?: 'normal' | 'cheer' | 'attack' | 'experiment';
}> = ({ className = 'w-28 h-36', mood = 'normal' }) => {
  return (
    <svg
      viewBox="0 0 140 170"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Caden the younger brother LEGO Minifigure Alchemist Explorer with big eyes and cap"
    >
      {/* Ground Shadow */}
      <ellipse cx="70" cy="160" rx="36" ry="7" fill="rgba(15,23,42,0.18)" />

      {/* LEGO Minifigure Neck-Bracket Explorer Backpack (Behind torso) */}
      <rect
        x="38"
        y="66"
        width="64"
        height="40"
        rx="4"
        fill="#B45309"
        stroke="#0F172A"
        strokeWidth="3.5"
      />
      {/* Side LEGO Studs on Backpack */}
      <rect x="33" y="74" width="5" height="10" rx="1" fill="#D97706" stroke="#0F172A" strokeWidth="2.5" />
      <rect x="102" y="74" width="5" height="10" rx="1" fill="#D97706" stroke="#0F172A" strokeWidth="2.5" />

      {/* ================= BLOCKY LEGO HIP & RECTANGULAR LEGO LEGS ================= */}
      {/* LEGO Waist / Hip Bar */}
      <rect
        x="43"
        y="108"
        width="54"
        height="9"
        rx="1.5"
        fill="#334155"
        stroke="#0F172A"
        strokeWidth="3.5"
      />
      {/* LEGO Center Hip Divider Post */}
      <rect x="66" y="108" width="8" height="22" fill="#0F172A" />

      {/* Left Blocky LEGO Leg */}
      <rect
        x="44"
        y="117"
        width="22"
        height="27"
        rx="1.5"
        fill="#0F766E"
        stroke="#0F172A"
        strokeWidth="3.5"
      />
      {/* Left LEGO Foot Step Block */}
      <rect
        x="42"
        y="142"
        width="24"
        height="12"
        rx="1.5"
        fill="#EA580C"
        stroke="#0F172A"
        strokeWidth="3.5"
      />

      {/* Right Blocky LEGO Leg */}
      <rect
        x="74"
        y="117"
        width="22"
        height="27"
        rx="1.5"
        fill="#0F766E"
        stroke="#0F172A"
        strokeWidth="3.5"
      />
      {/* Right LEGO Foot Step Block */}
      <rect
        x="74"
        y="142"
        width="24"
        height="12"
        rx="1.5"
        fill="#EA580C"
        stroke="#0F172A"
        strokeWidth="3.5"
      />

      {/* ================= TRAPEZOIDAL LEGO MINIFIGURE TORSO ================= */}
      <path
        d="M48 65 L92 65 L97 108 L43 108 Z"
        fill="#F97316"
        stroke="#0F172A"
        strokeWidth="3.8"
        strokeLinejoin="round"
      />
      {/* Torso Print: Cream Inner Lab Hoodie & Green Explorer Scarf Print */}
      <path d="M58 65 L82 65 L84 108 L56 108 Z" fill="#FFFBEB" stroke="#0F172A" strokeWidth="2.8" />
      <polygon
        points="49,65 91,65 81,77 70,73 59,77"
        fill="#10B981"
        stroke="#0F172A"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Torso Print: Diagonal Alchemist Potion Bandolier & Vials */}
      <line x1="51" y1="71" x2="88" y2="103" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
      <circle cx="63" cy="81" r="4" fill="#38BDF8" stroke="#0F172A" strokeWidth="2.2" />
      <circle cx="74" cy="91" r="4" fill="#34D399" stroke="#0F172A" strokeWidth="2.2" />
      {/* Printed LEGO Belt */}
      <rect x="44" y="99" width="52" height="7" fill="#78350F" stroke="#0F172A" strokeWidth="2.5" />
      <rect x="65" y="98" width="10" height="9" rx="1.5" fill="#FACC15" stroke="#0F172A" strokeWidth="2.2" />

      {/* ================= LEGO CYLINDRICAL NECK POST & YELLOW CYLINDRICAL HEAD ================= */}
      {/* Yellow LEGO Neck Post */}
      <rect
        x="59"
        y="58"
        width="22"
        height="7"
        fill="#EAB308"
        stroke="#0F172A"
        strokeWidth="3.2"
      />
      {/* Classic LEGO Yellow Cylindrical Head */}
      <rect
        x="47"
        y="22"
        width="46"
        height="37"
        rx="9"
        fill="#FACC15"
        stroke="#0F172A"
        strokeWidth="3.8"
      />
      {/* Cylindrical Plastic Highlight Bar on Left Side of LEGO Head */}
      <rect x="51" y="26" width="5" height="28" rx="2.5" fill="#FEF08A" opacity="0.85" />

      {/* Top LEGO Stud on Cap Crown */}
      <rect
        x="60"
        y="7"
        width="20"
        height="7"
        rx="2"
        fill="#EA580C"
        stroke="#0F172A"
        strokeWidth="3.2"
      />
      {/* Signature Snap-On LEGO Orange Baseball Cap with Visor & Goggles */}
      <path
        d="M45 33 C45 14, 95 14, 95 33 Z"
        fill="#F97316"
        stroke="#0F172A"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Molded LEGO Cap Visor Brim */}
      <path
        d="M44 33 L106 29 C110 29, 110 36, 100 37 L45 35 Z"
        fill="#EA580C"
        stroke="#0F172A"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* Clip-on Science Goggles on LEGO Cap */}
      <circle cx="59" cy="24" r="5.5" fill="#BAE6FD" stroke="#0F172A" strokeWidth="2.8" />
      <circle cx="77" cy="24" r="5.5" fill="#BAE6FD" stroke="#0F172A" strokeWidth="2.8" />
      <line x1="64.5" y1="24" x2="71.5" y2="24" stroke="#0F172A" strokeWidth="2.8" />

      {/* Signature Big Sparkling LEGO Eyes on Yellow Cylindrical Face */}
      <circle cx="59" cy="42" r="5" fill="#0F172A" />
      <circle cx="57.4" cy="40.3" r="1.9" fill="#FFFFFF" />
      <circle cx="60.5" cy="43.6" r="1" fill="#FFFFFF" />

      <circle cx="81" cy="42" r="5" fill="#0F172A" />
      <circle cx="79.4" cy="40.3" r="1.9" fill="#FFFFFF" />
      <circle cx="82.5" cy="43.6" r="1" fill="#FFFFFF" />

      {/* Happy Open LEGO Smile */}
      {mood === 'cheer' || mood === 'attack' ? (
        <path
          d="M60 50 Q70 59 80 50 Z"
          fill="#EF4444"
          stroke="#0F172A"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M61 50 Q70 57 79 50 Z"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
      )}

      {/* ================= ARTICULATED LEGO ARMS & YELLOW C-SHAPED CLAW HANDS ================= */}
      {mood === 'attack' || mood === 'cheer' ? (
        <>
          {/* Left LEGO Arm Raised + Yellow C-Shaped Claw Hand */}
          <path
            d="M47 68 L31 51 L24 58 L40 77 Z"
            fill="#F97316"
            stroke="#0F172A"
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          <path
            d="M29 46 C21 43, 15 50, 19 58 C22 62, 28 62, 31 58"
            fill="none"
            stroke="#0F172A"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M29 46 C21 43, 15 50, 19 58 C22 62, 28 62, 31 58"
            fill="none"
            stroke="#FACC15"
            strokeWidth="4.2"
            strokeLinecap="round"
          />

          {/* Right LEGO Arm Raised + Yellow C-Shaped Claw Hand holding Bubbling LEGO Flask */}
          <path
            d="M93 68 L109 51 L116 58 L100 77 Z"
            fill="#F97316"
            stroke="#0F172A"
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          <path
            d="M111 46 C119 43, 125 50, 121 58 C118 62, 112 62, 109 58"
            fill="none"
            stroke="#0F172A"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M111 46 C119 43, 125 50, 121 58 C118 62, 112 62, 109 58"
            fill="none"
            stroke="#FACC15"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          {/* Bubbling LEGO Erlenmeyer Flask */}
          <path
            d="M117 28 L117 35 L107 50 L127 50 L117 35"
            fill="#34D399"
            stroke="#0F172A"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="117" cy="21" r="4" fill="#A7F3D0" stroke="#0F172A" strokeWidth="2" />
        </>
      ) : (
        <>
          {/* Left Tubular LEGO Arm */}
          <path
            d="M47 67 L32 92 L41 97 L52 77 Z"
            fill="#F97316"
            stroke="#0F172A"
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          {/* Left Yellow C-Shaped LEGO Claw Hand */}
          <path
            d="M31 94 C24 96, 23 106, 30 109 C36 111, 41 106, 40 100"
            fill="none"
            stroke="#0F172A"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M31 94 C24 96, 23 106, 30 109 C36 111, 41 106, 40 100"
            fill="none"
            stroke="#FACC15"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          {/* Red 2x2 LEGO Brick held in Left Claw Hand */}
          <rect x="12" y="92" width="18" height="16" rx="1.5" fill="#EF4444" stroke="#0F172A" strokeWidth="2.8" />
          <rect x="14" y="88" width="5" height="4" rx="1" fill="#EF4444" stroke="#0F172A" strokeWidth="2" />
          <rect x="22" y="88" width="5" height="4" rx="1" fill="#EF4444" stroke="#0F172A" strokeWidth="2" />

          {/* Right Tubular LEGO Arm */}
          <path
            d="M93 67 L108 92 L99 97 L88 77 Z"
            fill="#F97316"
            stroke="#0F172A"
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          {/* Right Yellow C-Shaped LEGO Claw Hand */}
          <path
            d="M109 94 C116 96, 117 106, 110 109 C104 111, 99 106, 100 100"
            fill="none"
            stroke="#0F172A"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M109 94 C116 96, 117 106, 110 109 C104 111, 99 106, 100 100"
            fill="none"
            stroke="#FACC15"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          {/* Glowing LEGO Alchemy Flask held in Right Claw */}
          <path
            d="M115 76 L115 83 L105 98 L125 98 L115 83"
            fill="#38BDF8"
            stroke="#0F172A"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        </>
      )}
    </svg>
  );
};

// Backwards-compatible alias
export const KadenStickman = CadenStickman;

export const NpcGuideStickman: React.FC<{ zoneId: number; className?: string }> = ({
  zoneId,
  className = 'w-24 h-32',
}) => {
  const colors: Record<number, { hat: string; torso: string; legs: string; prop: string }> = {
    1: { hat: '#F59E0B', torso: '#FEF3C7', legs: '#92400E', prop: '#D97706' }, // Prof. Terra LEGO Minifigure
    2: { hat: '#10B981', torso: '#D1FAE5', legs: '#065F46', prop: '#059669' }, // Ranger Mei LEGO Minifigure
    3: { hat: '#8B5CF6', torso: '#EDE9FE', legs: '#5B21B6', prop: '#EC4899' }, // Dr. Flora LEGO Minifigure
    4: { hat: '#0EA5E9', torso: '#E0F2FE', legs: '#0369A1', prop: '#EF4444' }, // Dr. Shield LEGO Minifigure
  };
  const theme = colors[zoneId] || colors[1];

  return (
    <svg
      viewBox="0 0 130 165"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`Zone ${zoneId} LEGO Minifigure Guide`}
    >
      <ellipse cx="65" cy="155" rx="32" ry="6" fill="rgba(15,23,42,0.15)" />
      {/* LEGO Cape */}
      <path d="M40 62 L28 136 L102 136 L90 62 Z" fill={theme.hat} stroke="#0F172A" strokeWidth="3.2" />

      {/* Blocky LEGO Hip & Rectangular LEGO Legs */}
      <rect x="42" y="106" width="46" height="8" rx="1.5" fill="#1E293B" stroke="#0F172A" strokeWidth="3.2" />
      <rect x="61" y="106" width="8" height="20" fill="#0F172A" />
      <rect x="43" y="114" width="19" height="26" rx="1.5" fill={theme.legs} stroke="#0F172A" strokeWidth="3.2" />
      <rect x="41" y="138" width="21" height="10" rx="1.5" fill={theme.legs} stroke="#0F172A" strokeWidth="3.2" />
      <rect x="68" y="114" width="19" height="26" rx="1.5" fill={theme.legs} stroke="#0F172A" strokeWidth="3.2" />
      <rect x="68" y="138" width="21" height="10" rx="1.5" fill={theme.legs} stroke="#0F172A" strokeWidth="3.2" />

      {/* Trapezoidal LEGO Torso */}
      <path d="M45 62 L85 62 L89 106 L41 106 Z" fill={theme.torso} stroke="#0F172A" strokeWidth="3.5" strokeLinejoin="round" />
      <circle cx="65" cy="83" r="8" fill={theme.prop} stroke="#0F172A" strokeWidth="2.8" />

      {/* Tubular LEGO Arms & Yellow C-Shaped LEGO Claw Hands */}
      <path d="M44 65 L32 88 L40 93 L49 74 Z" fill={theme.hat} stroke="#0F172A" strokeWidth="3.2" />
      <path d="M31 90 C25 92, 25 100, 31 103 C36 104, 39 100, 38 95" fill="none" stroke="#0F172A" strokeWidth="7" strokeLinecap="round" />
      <path d="M31 90 C25 92, 25 100, 31 103 C36 104, 39 100, 38 95" fill="none" stroke="#FACC15" strokeWidth="3.8" strokeLinecap="round" />

      <path d="M86 65 L98 88 L90 93 L81 74 Z" fill={theme.hat} stroke="#0F172A" strokeWidth="3.2" />
      <path d="M99 90 C105 92, 105 100, 99 103 C94 104, 91 100, 92 95" fill="none" stroke="#0F172A" strokeWidth="7" strokeLinecap="round" />
      <path d="M99 90 C105 92, 105 100, 99 103 C94 104, 91 100, 92 95" fill="none" stroke="#FACC15" strokeWidth="3.8" strokeLinecap="round" />

      {/* LEGO Cylindrical Neck Post & Classic Yellow Cylindrical Head */}
      <rect x="55" y="56" width="20" height="6" fill="#EAB308" stroke="#0F172A" strokeWidth="3" />
      <rect x="44" y="21" width="42" height="35" rx="8" fill="#FACC15" stroke="#0F172A" strokeWidth="3.5" />
      <rect x="48" y="25" width="4.5" height="26" rx="2" fill="#FEF08A" opacity="0.85" />

      {/* Top LEGO Stud & Guild Hat Piece */}
      <rect x="56" y="7" width="18" height="7" rx="2" fill={theme.hat} stroke="#0F172A" strokeWidth="3" />
      <path d="M40 31 C42 14, 88 14, 90 31 Z" fill={theme.hat} stroke="#0F172A" strokeWidth="3.5" />
      <line x1="34" y1="31" x2="96" y2="31" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />

      {/* Friendly LEGO Face */}
      <circle cx="57" cy="39" r="3" fill="#0F172A" />
      <circle cx="56" cy="38" r="1" fill="#FFFFFF" />
      <circle cx="73" cy="39" r="3" fill="#0F172A" />
      <circle cx="72" cy="38" r="1" fill="#FFFFFF" />
      <path d="M57 47 Q65 53 73 47" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />

      {/* LEGO Mentor Staff */}
      <line x1="102" y1="40" x2="102" y2="144" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="102" cy="33" r="7.5" fill={theme.prop} stroke="#0F172A" strokeWidth="2.8" />
    </svg>
  );
};

export const MonsterSprite: React.FC<{
  zoneId: number; // 1..4 or 5 for Dr. Chaos
  hitFlash?: boolean;
  className?: string;
}> = ({ zoneId, hitFlash = false, className = 'w-32 h-36' }) => {
  if (zoneId === 5) {
    // Final Boss: Dr. Chaos (LEGO Minifigure Villain of Mixed-Up Facts)
    return (
      <svg
        viewBox="0 0 140 170"
        className={`${className} transition-transform duration-150 ${hitFlash ? 'scale-90 opacity-70' : 'scale-100'}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Dr. Chaos the Final Boss LEGO Minifigure"
      >
        <ellipse cx="70" cy="158" rx="38" ry="7" fill="rgba(15,23,42,0.2)" />
        {/* Dramatic LEGO Villain Collar & Cape */}
        <path
          d="M36 50 L50 64 L26 138 L114 138 L90 64 L104 50 L70 62 Z"
          fill="#6B21A8"
          stroke="#0F172A"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Blocky LEGO Hip & Legs */}
        <rect x="44" y="108" width="52" height="8" rx="1.5" fill="#1E1B4B" stroke="#0F172A" strokeWidth="3.4" />
        <rect x="66" y="108" width="8" height="22" fill="#0F172A" />
        <rect x="45" y="116" width="21" height="26" rx="1.5" fill="#3B0764" stroke="#0F172A" strokeWidth="3.4" />
        <rect x="43" y="140" width="23" height="11" rx="1.5" fill="#581C87" stroke="#0F172A" strokeWidth="3.4" />
        <rect x="74" y="116" width="21" height="26" rx="1.5" fill="#3B0764" stroke="#0F172A" strokeWidth="3.4" />
        <rect x="74" y="140" width="23" height="11" rx="1.5" fill="#581C87" stroke="#0F172A" strokeWidth="3.4" />

        {/* Trapezoidal LEGO Villain Torso */}
        <path d="M48 64 L92 64 L97 108 L43 108 Z" fill="#3B0764" stroke="#0F172A" strokeWidth="3.8" strokeLinejoin="round" />
        {/* Question Mark Chest Emblem */}
        <circle cx="70" cy="86" r="12" fill="#FDE047" stroke="#0F172A" strokeWidth="3" />
        <text x="70" y="92" textAnchor="middle" fill="#0F172A" fontSize="16" fontWeight="900">?</text>

        {/* LEGO Arms & C-Shaped Claw Hands */}
        <path d="M47 67 L32 90 L41 95 L52 75 Z" fill="#7E22CE" stroke="#0F172A" strokeWidth="3.4" />
        <path d="M31 92 C24 94, 24 103, 31 106 C36 107, 40 103, 39 98" fill="none" stroke="#0F172A" strokeWidth="7.5" strokeLinecap="round" />
        <path d="M31 92 C24 94, 24 103, 31 106 C36 107, 40 103, 39 98" fill="none" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" />

        <path d="M93 67 L108 90 L99 95 L88 75 Z" fill="#7E22CE" stroke="#0F172A" strokeWidth="3.4" />
        <path d="M109 92 C116 94, 116 103, 109 106 C104 107, 100 103, 101 98" fill="none" stroke="#0F172A" strokeWidth="7.5" strokeLinecap="round" />
        <path d="M109 92 C116 94, 116 103, 109 106 C104 107, 100 103, 101 98" fill="none" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" />

        {/* LEGO Cylindrical Neck & Head + Top Stud */}
        <rect x="59" y="58" width="22" height="6" fill="#EAB308" stroke="#0F172A" strokeWidth="3" />
        <rect x="47" y="22" width="46" height="36" rx="8" fill="#FACC15" stroke="#0F172A" strokeWidth="3.8" />
        <rect x="59" y="8" width="22" height="8" rx="2" fill="#FACC15" stroke="#0F172A" strokeWidth="3.2" />

        {/* Spiky Purple LEGO Hair Crown */}
        <path
          d="M44 28 L34 12 L54 20 L63 6 L72 19 L86 7 L86 22 L104 14 L96 30 Z"
          fill="#A855F7"
          stroke="#0F172A"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* Swirly Chaos Goggles */}
        <circle cx="60" cy="38" r="7" fill="#FDE047" stroke="#0F172A" strokeWidth="3.2" />
        <circle cx="80" cy="38" r="7" fill="#F43F5E" stroke="#0F172A" strokeWidth="3.2" />
        <circle cx="60" cy="38" r="2.5" fill="#0F172A" />
        <circle cx="80" cy="38" r="2.5" fill="#0F172A" />
        {/* Mischievous LEGO Grin */}
        <path d="M58 50 Q70 57 82 50" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    );
  }

  const monsterThemes: Record<number, { body: string; accent: string; label: string }> = {
    1: { body: '#F59E0B', accent: '#DC2626', label: 'Magma-Quake Golem' },
    2: { body: '#10B981', accent: '#047857', label: 'Bramble-Web Hydra' },
    3: { body: '#A855F7', accent: '#EC4899', label: 'Spore-Clone Chimera' },
    4: { body: '#38BDF8', accent: '#0284C7', label: 'Pathogen-Smog Phantom' },
  };
  const m = monsterThemes[zoneId] || monsterThemes[1];

  return (
    <svg
      viewBox="0 0 130 155"
      className={`${className} transition-transform duration-150 ${hitFlash ? 'scale-90 opacity-60' : 'scale-100'}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={m.label}
    >
      <ellipse cx="65" cy="145" rx="36" ry="7" fill="rgba(15,23,42,0.16)" />
      {/* Top LEGO Brick Studs on Monster Head */}
      <rect x="42" y="21" width="16" height="9" rx="2" fill={m.body} stroke="#0F172A" strokeWidth="3.2" />
      <rect x="72" y="21" width="16" height="9" rx="2" fill={m.body} stroke="#0F172A" strokeWidth="3.2" />
      {/* Monster Horns */}
      <path d="M36 38 L22 14 L46 30" fill={m.accent} stroke="#0F172A" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M94 38 L108 14 L84 30" fill={m.accent} stroke="#0F172A" strokeWidth="3.5" strokeLinejoin="round" />
      {/* Blocky LEGO Brick Monster Body */}
      <rect x="28" y="30" width="74" height="80" rx="10" fill={m.body} stroke="#0F172A" strokeWidth="4" />
      {/* Monster Chest Crystal Brick */}
      <polygon points="65,78 74,89 65,100 56,89" fill={m.accent} stroke="#0F172A" strokeWidth="2.8" />
      {/* Eyes */}
      <circle cx="50" cy="54" r="7.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
      <circle cx="51" cy="54" r="3.2" fill="#0F172A" />
      <circle cx="80" cy="54" r="7.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
      <circle cx="79" cy="54" r="3.2" fill="#0F172A" />
      {/* Fanged Mouth */}
      <path d="M48 71 Q65 64 82 71" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
      {/* LEGO C-Claw Arms & Blocky LEGO Brick Feet */}
      <path d="M28 68 L13 56" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" />
      <path d="M102 68 L117 56" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" />
      <rect x="38" y="110" width="20" height="28" rx="2" fill={m.accent} stroke="#0F172A" strokeWidth="3.4" />
      <rect x="72" y="110" width="20" height="28" rx="2" fill={m.accent} stroke="#0F172A" strokeWidth="3.4" />
    </svg>
  );
};

export const QuestionDiagram: React.FC<{ type?: string }> = ({ type }) => {
  if (!type) return null;

  if (type === 'earth_layers') {
    return (
      <div className="my-2 flex justify-center">
        <svg viewBox="0 0 260 110" className="w-64 h-28 bg-amber-50/70 rounded-xl border-2 border-slate-800 p-1">
          <circle cx="70" cy="55" r="44" fill="#3B82F6" stroke="#0F172A" strokeWidth="2.5" />
          <path d="M70 55 L114 55 A44 44 0 0 0 70 11 Z" fill="#D97706" stroke="#0F172A" strokeWidth="2" />
          <circle cx="70" cy="55" r="28" fill="#F97316" stroke="#0F172A" strokeWidth="2" />
          <circle cx="70" cy="55" r="13" fill="#FDE047" stroke="#0F172A" strokeWidth="2" />
          <text x="135" y="30" fill="#0F172A" fontSize="11" fontWeight="700">1. Crust (Outermost)</text>
          <text x="135" y="58" fill="#C2410C" fontSize="11" fontWeight="700">2. Mantle (Hot Magma)</text>
          <text x="135" y="86" fill="#B45309" fontSize="11" fontWeight="700">3. Core (Hottest Centre)</text>
        </svg>
      </div>
    );
  }

  if (type === 'earth_sunlight') {
    return (
      <div className="my-2 flex justify-center">
        <svg viewBox="0 0 280 110" className="w-72 h-28 bg-sky-50 rounded-xl border-2 border-slate-800 p-1">
          <line x1="85" y1="10" x2="55" y2="100" stroke="#64748B" strokeWidth="2.5" strokeDasharray="4 2" />
          <circle cx="70" cy="55" r="36" fill="#38BDF8" stroke="#0F172A" strokeWidth="2.5" />
          <line x1="36" y1="45" x2="104" y2="65" stroke="#EF4444" strokeWidth="2.5" />
          <line x1="210" y1="30" x2="118" y2="30" stroke="#F59E0B" strokeWidth="3" />
          <polygon points="118,30 126,26 126,34" fill="#F59E0B" />
          <line x1="210" y1="55" x2="118" y2="55" stroke="#F59E0B" strokeWidth="3" />
          <polygon points="118,55 126,51 126,59" fill="#F59E0B" />
          <line x1="210" y1="80" x2="118" y2="80" stroke="#F59E0B" strokeWidth="3" />
          <polygon points="118,80 126,76 126,84" fill="#F59E0B" />
          <text x="218" y="58" fill="#B45309" fontSize="11" fontWeight="800">Sunlight</text>
        </svg>
      </div>
    );
  }

  if (type === 'soil_drainage') {
    return (
      <div className="my-2 flex justify-center">
        <svg viewBox="0 0 280 110" className="w-72 h-28 bg-amber-50/60 rounded-xl border-2 border-slate-800 p-1">
          {[
            { x: 45, label: 'Sandy Soil', waterH: 26 },
            { x: 135, label: 'Loam', waterH: 15 },
            { x: 225, label: 'Clay Soil', waterH: 6 },
          ].map((b, i) => (
            <g key={i}>
              <rect x={b.x - 22} y="15" width="44" height="72" rx="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
              <path d={`M${b.x - 20} 22 L${b.x + 20} 22 L${b.x + 8} 48 L${b.x - 8} 48 Z`} fill="#D97706" stroke="#0F172A" strokeWidth="1.5" />
              <rect x={b.x - 20} y={85 - b.waterH} width="40" height={b.waterH} fill="#38BDF8" />
              <text x={b.x} y="102" textAnchor="middle" fill="#0F172A" fontSize="10" fontWeight="700">{b.label}</text>
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (type === 'food_chain_arrow') {
    return (
      <div className="my-2 flex justify-center">
        <svg viewBox="0 0 280 85" className="w-72 h-22 bg-emerald-50 rounded-xl border-2 border-slate-800 p-1">
          <rect x="14" y="20" width="62" height="42" rx="8" fill="#FEF08A" stroke="#0F172A" strokeWidth="2" />
          <text x="45" y="45" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="800">Corn</text>
          <line x1="82" y1="41" x2="104" y2="41" stroke="#059669" strokeWidth="3" />
          <polygon points="106,41 98,36 98,46" fill="#059669" />
          <rect x="110" y="20" width="62" height="42" rx="8" fill="#FED7AA" stroke="#0F172A" strokeWidth="2" />
          <text x="141" y="45" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="800">Vole</text>
          <line x1="180" y1="41" x2="202" y2="41" stroke="#DC2626" strokeWidth="3" />
          <polygon points="178,41 186,36 186,46" fill="#DC2626" />
          <rect x="206" y="20" width="62" height="42" rx="8" fill="#BBF7D0" stroke="#0F172A" strokeWidth="2" />
          <text x="237" y="45" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="800">Snake</text>
        </svg>
      </div>
    );
  }

  if (type === 'earthworm_box' || type === 'rainforest_roots' || type === 'dandelion_helicopter' || type === 'mask_spray') {
    return (
      <div className="my-2 flex justify-center">
        <svg viewBox="0 0 280 85" className="w-72 h-22 bg-slate-50 rounded-xl border-2 border-slate-800 p-1">
          {type === 'earthworm_box' && (
            <>
              <rect x="25" y="18" width="110" height="48" fill="#FDE68A" stroke="#0F172A" strokeWidth="2" />
              <rect x="135" y="18" width="110" height="48" fill="#92400E" stroke="#0F172A" strokeWidth="2" />
              <text x="80" y="45" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="800">Dry Soil</text>
              <text x="190" y="45" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="800">Wet Soil (10 Worms)</text>
            </>
          )}
          {type === 'rainforest_roots' && (
            <>
              <path d="M85 12 L85 45 L55 72 L115 72 L85 45" fill="#78350F" stroke="#0F172A" strokeWidth="2.5" />
              <text x="185" y="38" textAnchor="middle" fill="#065F46" fontSize="11" fontWeight="800">Plant A: Buttress Roots</text>
              <text x="185" y="56" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700">Plant B: Climbing Vine</text>
            </>
          )}
          {type === 'dandelion_helicopter' && (
            <>
              <text x="55" y="40" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="800">Model A (5 clips)</text>
              <text x="140" y="40" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="800">Model B (3 clips)</text>
              <text x="225" y="40" textAnchor="middle" fill="#7C3AED" fontSize="11" fontWeight="800">Model C (1 clip)</text>
              <text x="140" y="64" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="600">Dropped from same height at same time</text>
            </>
          )}
          {type === 'mask_spray' && (
            <>
              <rect x="20" y="25" width="45" height="35" rx="6" fill="#38BDF8" stroke="#0F172A" strokeWidth="2" />
              <text x="42" y="46" textAnchor="middle" fill="#0F172A" fontSize="10" fontWeight="800">Spray</text>
              <rect x="115" y="20" width="16" height="45" rx="4" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2.5" />
              <text x="123" y="75" textAnchor="middle" fill="#0284C7" fontSize="10" fontWeight="800">Mask</text>
              <line x1="220" y1="15" x2="220" y2="70" stroke="#0F172A" strokeWidth="4" />
              <text x="245" y="46" textAnchor="middle" fill="#0F172A" fontSize="10" fontWeight="800">1m Card</text>
            </>
          )}
        </svg>
      </div>
    );
  }

  return null;
};
