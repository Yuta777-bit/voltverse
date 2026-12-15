export function Chip() {
  return (
    <svg aria-hidden className="chip" viewBox="0 0 580 300">
      <defs>
        <linearGradient id="face" x2="1" y2=".4">
          <stop stopColor="#096dca" />
          <stop offset=".47" stopColor="#22296d" />
          <stop offset="1" stopColor="#793de0" />
        </linearGradient>
        <linearGradient id="edge">
          <stop stopColor="#37ffff" />
          <stop offset=".55" stopColor="#72a9ff" />
          <stop offset="1" stopColor="#eb89ff" />
        </linearGradient>
        <linearGradient id="bolt" x2=".7" y2="1">
          <stop stopColor="white" />
          <stop offset=".48" stopColor="#97faff" />
          <stop offset="1" stopColor="#748aff" />
        </linearGradient>
        <filter id="shine" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <path
          id="flash"
          d="M337 21 L241 126 L288 126 L265 196 L368 89 L317 89Z"
        />
      </defs>
      <g transform="translate(302,182) scale(1 .52) rotate(45)">
        {Array.from({ length: 4 }, (_, j) => (
          <g key={j} transform={"rotate(" + 90 * j + ")"}>
            {Array.from({ length: 15 }, (_, i) => {
              const x = i * 15 - 105,
                y = 138 + ((i * 47) % 96),
                d = i % 2 ? 42 : -42;
              return (
                <g key={i} stroke={j < 2 ? "#b37aff" : "#50dfff"}>
                  <path
                    d={`M${x} 100 V${y} l${d} 42 v180`}
                    fill="none"
                    opacity={i % 3 ? 0.31 : 0.65}
                  />
                  <circle cx={x} cy={y} r={i % 3 ? 1 : 3} fill="white" />
                </g>
              );
            })}
          </g>
        ))}
        <rect
          x="-123"
          y="-123"
          width="246"
          height="246"
          rx="12"
          stroke="url(#edge)"
          fill="#131b48"
          strokeWidth="2"
        />
      </g>
      {[0, 1, 2, 3].map((i) => (
        <g
          key={i}
          transform={`translate(302,${180 - i * 12}) scale(1 .52) rotate(45)`}
        >
          {Array.from({ length: 13 }, (_, j) => (
            <path
              key={j}
              d={`M${j * 15 - 90} 96v16 M96 ${j * 15 - 90}h16`}
              stroke={j % 4 ? "#83baff" : "white"}
              strokeWidth="6"
            />
          ))}
          <rect
            x="-100"
            y="-100"
            width="200"
            height="200"
            rx="12"
            fill={i === 3 ? "url(#face)" : "#0b153e"}
            stroke="url(#edge)"
            strokeWidth={i === 3 ? 4 : 1.6}
          />
          <rect
            x="-88"
            y="-88"
            width="176"
            height="176"
            rx="7"
            fill="#10184c"
            fillOpacity=".66"
            stroke="#9eabff"
          />
        </g>
      ))}
      <ellipse
        cx="301"
        cy="150"
        rx="90"
        ry="32"
        fill="#257fff"
        filter="url(#shine)"
      />
      <use href="#flash" fill="cyan" filter="url(#shine)" />
      <use
        href="#flash"
        x="5"
        y="6"
        fill="#2972ff"
        stroke="#68ecff"
        strokeWidth="2"
      />
      <use href="#flash" fill="url(#bolt)" stroke="white" strokeWidth="2" />
      {Array.from({ length: 32 }, (_, i) => (
        <circle
          key={i}
          cx={100 + ((i * 73) % 420)}
          cy={(i * 37) % 290}
          r={(i % 3) + 0.4}
          fill={i % 2 ? "#a682ff" : "#5defff"}
          opacity=".8"
        />
      ))}
    </svg>
  );
}
export function Diagram({ id }: { id: number }) {
  const z = "l5 -8 8 16 8 -16 8 16 8 -16 5 8";
  return (
    <svg
      className="diagram"
      viewBox="0 0 200 86"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {id === 2 || id === 6 ? (
        <>
          <path d="M20 43H100L143 14H182M100 43L143 72H182M55 38l8 5 -8 5M120 23l9 0 -3 8M120 63l9 0 -3 -8" />
          <circle cx="100" cy="43" r="5" fill="currentColor" />
          {["I", "I₁", "I₂"].map((t, i) => (
            <text
              stroke="none"
              fill="currentColor"
              key={t}
              x={i ? 157 : 42}
              y={[32, 34, 61][i]}
            >
              {t}
            </text>
          ))}
        </>
      ) : (
        <>
          <path
            d={`M35 39V15H79${z}H165V71H121${id === 3 ? "l-5 -8 -8 16 -8 -16 -8 16 -8 -16 -5 8" : ""}H35V48M23 39H47M29 48H41`}
          />
          <circle cx="165" cy="43" r="4" fill="currentColor" />
          <text
            x="100"
            y="50"
            fontSize="17"
            textAnchor="middle"
            stroke="none"
            fill="currentColor"
          >
            {id === 1 ? "V = IR" : id === 3 ? "ΣV = 0" : "Ω"}
          </text>
        </>
      )}
    </svg>
  );
}
