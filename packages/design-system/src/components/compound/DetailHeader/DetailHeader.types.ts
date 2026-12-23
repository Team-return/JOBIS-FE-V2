export interface DetailHeaderMenuItem {
  label: string;
  onClick: () => void;
}

export interface DetailHeaderProps {
  type: "company" | "recruitment";
  title: string;
  logoUrl: string;
  businessNumber?: string;
  /** 기업 이름 옆에 참여기업·선도기업 표시를 붙인다 */
  companyType?: "participation" | "leader";
  /** 더보기 메뉴 항목. 넘기지 않으면 학생 화면의 기본 메뉴를 보여 준다 */
  menuItems?: DetailHeaderMenuItem[];
  onMoreClick?: () => void;
  onViewReview?: () => void;
  onViewDetail?: () => void;
  onApply?: () => void;
  /** 넘기면 지원하기를 막고 옆에 이 사유를 보여 준다 */
  applyDisabledReason?: string;
}
