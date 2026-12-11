import { MAVERA_M_SIGNATURE_PATH, MAVERA_M_VIEWBOX } from "./mavera-m-vector";

export const MAVERA_M_SYMBOL_ID = "mavera-m-signature-symbol";

/**
 * Single shared SVG symbol definition for static/hover Mavera M marks.
 * Uses zero-dimension absolute positioning (instead of display:none) so
 * Safari/WebKit and Android Chrome consistently resolve <use href="#..."> references.
 */
export function SignatureSprite() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="0"
      height="0"
      style={{
        position: "absolute",
        width: 0,
        height: 0,
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      <defs>
        <symbol id={MAVERA_M_SYMBOL_ID} viewBox={MAVERA_M_VIEWBOX}>
          <path
            d={MAVERA_M_SIGNATURE_PATH}
            fill="currentColor"
            fillRule="evenodd"
            clipRule="evenodd"
          />
        </symbol>
      </defs>
    </svg>
  );
}
