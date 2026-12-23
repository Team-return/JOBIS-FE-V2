import { useEffect } from "react";
import DaumPostcode, { type Address } from "react-daum-postcode";

// react-daum-postcode에 들어 있는 t1.daumcdn.net 주소는 2026년 말에 종료되므로 공식 안내의 새 주소를 넘긴다
const POSTCODE_SCRIPT_URL =
  "https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js";

interface AddressSearchProps {
  onSelect: (address: { address: string; zipCode: string }) => void;
  onClose: () => void;
}

export const AddressSearch = ({ onSelect, onClose }: AddressSearchProps) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleComplete = ({ address, zonecode }: Address) => {
    onSelect({ address, zipCode: zonecode });
    onClose();
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0, 0, 0, 0.4)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="주소 검색"
        onClick={e => e.stopPropagation()}
        style={{ width: 520, height: 560, backgroundColor: "#fff" }}
      >
        <DaumPostcode
          scriptUrl={POSTCODE_SCRIPT_URL}
          onComplete={handleComplete}
          style={{ width: "100%", height: "100%" }}
        />
      </div>
    </div>
  );
};
