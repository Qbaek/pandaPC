import {
  theme,
  ThemeProvider,
  CSSReset,
  Container,
  Box,
  Text,
  Input,
  InputGroup,
  InputRightElement,
  Link,
  Button,
  Collapse,
  Checkbox,
  Stack,
  Textarea,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Spinner,
  Center,
  Grid,
  GridItem,
  SimpleGrid,
  Wrap,
  WrapItem,
  FormControl,
  FormLabel,
  FormErrorMessage,
  FormHelperText,
  Heading,
  ButtonGroup,
  Flex,
  Spacer,
  Square,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionPanel,
  AccordionIcon,
  StackDivider,
  VStack,
  Editable,
  EditableInput,
  EditablePreview,
  Radio,
  simple,
  Table,
  Thead,
  Tbody,
  Tfoot,
  Tr,
  Th,
  Td,
  TableCaption,
} from "@chakra-ui/react";

import BaseLayout from "../../components/base_layout";

export default function Home() {
  return (
    <BaseLayout>
      <Breadcrumb fontWeight="medium" fontSize="sm" mt="1" paddingBottom="4">
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Home</BreadcrumbLink>
        </BreadcrumbItem>

        <BreadcrumbItem>
          <BreadcrumbLink href="#">마이페이지</BreadcrumbLink>
        </BreadcrumbItem>

        <BreadcrumbItem isCurrentPage color="#E53E3E" fontWeight="bold">
          <BreadcrumbLink href="#">쿠폰내역</BreadcrumbLink>
        </BreadcrumbItem>
      </Breadcrumb>

      <Container>
        <div>
          <img
            alt="할인쿠폰즉시"
            src="/images/newmem.png"
            width="640"
            height="auto"
          />
        </div>
      </Container>
    </BaseLayout>
  );
}
