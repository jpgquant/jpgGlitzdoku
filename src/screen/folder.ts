// The test version and the released game share one address, so the folder tells them apart.
export function folderOf(path: string): string {
  return path.slice(0, path.lastIndexOf("/") + 1);
}
