import { Input } from "@chakra-ui/react";

export default function WriteInput({
  writeEvent,
  writeValue,
  example,
  classProp = "",
}) {
  return (
    <>
      <Input
        className={classProp}
        onChange={writeEvent}
        value={writeValue}
        placeholder={example}
      />
    </>
  );
}
