export function fitImage(width: number, height: number, availableWidth: number, availableHeight: number) {
  if (width <= 0 || height <= 0 || availableWidth <= 0 || availableHeight <= 0) return { width: 0, height: 0 }
  const scale = Math.min(availableWidth / width, availableHeight / height)
  return { width: width * scale, height: height * scale }
}
