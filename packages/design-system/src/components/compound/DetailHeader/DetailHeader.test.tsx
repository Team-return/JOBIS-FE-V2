import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { DetailHeader } from "./DetailHeader";
import type { DetailHeaderProps } from "./DetailHeader.types";
import { renderWithTheme } from "@/utils/render";

describe("DetailHeader", () => {
  const defaultProps = {
    type: "company",
    title: "(주)비바리퍼블리카",
    logoUrl:
      "https://cdn.digitalasset.works/news/photo/202507/28288_36187_4536.jpg",
    businessNumber: "123456789",
    onMoreClick: vi.fn()
  } satisfies DetailHeaderProps;

  it("should render company name, business number and logo correctly", () => {
    renderWithTheme(<DetailHeader {...defaultProps} />);
    expect(screen.getByText(defaultProps.title)).toBeInTheDocument();
    expect(
      screen.getByText(`사업자 번호 : ${defaultProps.businessNumber}`)
    ).toBeInTheDocument();
    const img = screen.getByRole("img", { name: defaultProps.title });
    expect(img).toHaveAttribute("src", defaultProps.logoUrl);
  });

  it("should call onMoreClick when the kebab menu button is clicked", async () => {
    renderWithTheme(<DetailHeader {...defaultProps} />);
    const kebabButton = screen.getByRole("button", { name: "more" });
    await userEvent.click(kebabButton);
    expect(screen.getByText("모집의뢰서 조회")).toBeInTheDocument();
    expect(screen.getByText("면접 후기 조회")).toBeInTheDocument();
    expect(screen.getByText("면접 후기 작성")).toBeInTheDocument();
  });

  it("should render custom menu items and close the menu after a click", async () => {
    const onEdit = vi.fn();
    renderWithTheme(
      <DetailHeader
        {...defaultProps}
        menuItems={[{ label: "수정", onClick: onEdit }]}
      />
    );
    await userEvent.click(screen.getByRole("button", { name: "more" }));
    expect(screen.queryByText("면접 후기 조회")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("menuitem", { name: "수정" }));
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("수정")).not.toBeInTheDocument();
  });

  it("should render the company type chip when companyType is given", () => {
    renderWithTheme(
      <DetailHeader {...defaultProps} companyType="participation" />
    );
    expect(screen.getByText("참여기업")).toBeInTheDocument();
  });

  describe("recruitment", () => {
    const recruitmentProps = {
      type: "recruitment",
      title: "(주)비바리퍼블리카",
      logoUrl:
        "https://cdn.digitalasset.works/news/photo/202507/28288_36187_4536.jpg"
    } satisfies DetailHeaderProps;

    it("should call onViewDetail and onApply when clicked", async () => {
      const onViewDetail = vi.fn();
      const onApply = vi.fn();
      renderWithTheme(
        <DetailHeader
          {...recruitmentProps}
          onViewDetail={onViewDetail}
          onApply={onApply}
        />
      );
      await userEvent.click(screen.getByRole("button", { name: "상세보기" }));
      await userEvent.click(screen.getByRole("button", { name: "지원하기" }));
      expect(onViewDetail).toHaveBeenCalledTimes(1);
      expect(onApply).toHaveBeenCalledTimes(1);
    });

    it("should disable buttons when handlers are not provided", () => {
      renderWithTheme(<DetailHeader {...recruitmentProps} />);
      expect(screen.getByRole("button", { name: "상세보기" })).toBeDisabled();
      expect(screen.getByRole("button", { name: "지원하기" })).toBeDisabled();
    });

    it("should block applying and show the reason when applyDisabledReason is given", async () => {
      const onApply = vi.fn();
      renderWithTheme(
        <DetailHeader
          {...recruitmentProps}
          onApply={onApply}
          applyDisabledReason="이미 지원한 모집의뢰서입니다."
        />
      );
      const applyButton = screen.getByRole("button", { name: "지원하기" });
      expect(applyButton).toBeDisabled();
      expect(applyButton).toHaveAccessibleDescription(
        "이미 지원한 모집의뢰서입니다."
      );
      await userEvent.click(applyButton);
      expect(onApply).not.toHaveBeenCalled();
    });
  });
});
