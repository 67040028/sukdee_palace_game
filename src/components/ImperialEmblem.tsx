interface ImperialEmblemProps {
  sealChar?: string;
  size?: number;
}

export function ImperialEmblem({ sealChar = '宮', size = 68 }: ImperialEmblemProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Outer gilded diamond & lotus halo */}
      <circle
        cx="40"
        cy="40"
        r="36"
        stroke="#DFBA72"
        strokeWidth="1.2"
        strokeOpacity="0.65"
      />
      <circle
        cx="40"
        cy="40"
        r="31"
        stroke="#F3DBA4"
        strokeWidth="0.7"
        strokeOpacity="0.38"
      />
      {/* Four cardinal lotus accents */}
      <path
        d="M40 2L43.5 9.5L40 12L36.5 9.5L40 2Z"
        fill="#DFBA72"
      />
      <path
        d="M40 78L43.5 70.5L40 68L36.5 70.5L40 78Z"
        fill="#DFBA72"
      />
      <path
        d="M2 40L9.5 36.5L12 40L9.5 43.5L2 40Z"
        fill="#DFBA72"
      />
      <path
        d="M78 40L70.5 36.5L68 40L70.5 43.5L78 40Z"
        fill="#DFBA72"
      />
      {/* Vermilion imperial seal square */}
      <rect
        x="21"
        y="21"
        width="38"
        height="38"
        rx="4"
        fill="#8E2225"
        stroke="#F3DBA4"
        strokeWidth="1.2"
      />
      <rect
        x="24.5"
        y="24.5"
        width="31"
        height="31"
        rx="2"
        stroke="#DFBA72"
        strokeWidth="0.7"
        strokeOpacity="0.65"
      />
      <text
        x="40"
        y="48"
        textAnchor="middle"
        fill="#F7F0E2"
        fontSize="24"
        fontFamily="serif"
        fontWeight="700"
      >
        {sealChar}
      </text>
    </svg>
  );
}
