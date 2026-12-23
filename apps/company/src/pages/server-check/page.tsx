import { Flex, Icon, Text } from "@jobis/design-system";

export const ServerCheck = () => (
  <Flex $direction="column" $align="center" $justify="center" $gap={12}>
    <Flex $align="center" $gap={8} $fit>
      <Icon icon="ToastError" size={24} />
      <Text $size="h5" $weight="bold">
        서버 점검 안내
      </Text>
    </Flex>
    <div>
      <Text $size="body2" $weight="medium" $align="center">
        서버 점검으로 인해 일시적으로 사용이 불가능하오니 많은 양해
        부탁드립니다.
      </Text>
      <Text $size="body2" $weight="medium" $align="center">
        서비스 이용에 불편을 드려 죄송합니다.
      </Text>
    </div>
  </Flex>
);
