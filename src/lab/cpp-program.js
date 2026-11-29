export function encodeCppProgram({ binary, debugSource }) {
  return new Blob([JSON.stringify(debugSource), '\n', binary]);
}

export function decodeCppProgram(buffer) {
  const bytes = new Uint8Array(buffer);
  const separator = bytes.indexOf(10);
  if (separator < 0) return undefined;
  return {
    binary: bytes.slice(separator + 1),
    debugSource: JSON.parse(new TextDecoder().decode(bytes.subarray(0, separator))),
  };
}
