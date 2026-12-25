import { useNationalLicenses } from "@jobis/api";
import { Flex, Modal, Search, Text } from "@jobis/design-system";
import { useState } from "react";
import { SelectChip, SelectedChips } from "../../components";

interface LicenseModalProps {
  licenses: string[];
  onClose: () => void;
  onConfirm: (licenses: string[]) => void;
}

export const LicenseModal = ({
  licenses,
  onClose,
  onConfirm
}: LicenseModalProps) => {
  const [selected, setSelected] = useState(licenses);
  const [search, setSearch] = useState("");
  const { data, isError } = useNationalLicenses();

  const keyword = search.trim().toLowerCase();
  const found = data?.filter(name => name.toLowerCase().includes(keyword));

  const toggle = (name: string) =>
    setSelected(prev =>
      prev.includes(name) ? prev.filter(it => it !== name) : [...prev, name]
    );

  const message = isError
    ? "자격증 목록을 불러오지 못했습니다. 잠시 후 다시 시도해주세요."
    : !found
      ? "자격증 목록을 불러오는 중입니다."
      : found.length === 0
        ? "검색 결과가 없습니다."
        : "";

  return (
    <Modal
      title="국가자격증 선택"
      content="해당 직무에 필요한 국가자격증을 선택하세요."
      $width={640}
      onClose={onClose}
      onConfirm={() => onConfirm(selected)}
    >
      <Flex $direction="column" $gap={16}>
        <SelectedChips
          items={selected.map(name => ({ key: name, label: name }))}
          onRemove={name => toggle(String(name))}
        />
        <Search
          placeholder="자격증 이름을 검색해주세요"
          value={search}
          onChange={setSearch}
        />
        <div style={{ height: 280, overflowY: "auto" }}>
          {message ? (
            <Text $size="body3">{message}</Text>
          ) : (
            <Flex $gap={8} $wrap>
              {found?.map(name => (
                <SelectChip
                  key={name}
                  label={name}
                  selected={selected.includes(name)}
                  onClick={() => toggle(name)}
                />
              ))}
            </Flex>
          )}
        </div>
      </Flex>
    </Modal>
  );
};
