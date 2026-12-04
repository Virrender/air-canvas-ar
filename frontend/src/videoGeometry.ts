export interface Point2D {
  x: number
  y: number
}

export interface Size2D {
  width: number
  height: number
}

export interface VideoRect {
  x: number
  y: number
  width: number
  height: number
}

export interface MapVideoOptions {
  mirrored?: boolean
}

function isPositiveSize(size: Size2D): boolean {
  return (
    Number.isFinite(size.width) &&
    Number.isFinite(size.height) &&
    size.width > 0 &&
    size.height > 0
  )
}

export function getContainedVideoRect(
  videoSize: Size2D,
  stageSize: Size2D,
): VideoRect | null {
  if (!isPositiveSize(videoSize) || !isPositiveSize(stageSize)) {
    return null
  }

  const scale = Math.min(
    stageSize.width / videoSize.width,
    stageSize.height / videoSize.height,
  )

  const width = videoSize.width * scale
  const height = videoSize.height * scale
  const x = (stageSize.width - width) / 2
  const y = (stageSize.height - height) / 2

  return { x, y, width, height }
}

export function mapNormalizedPointToStage(
  point: Point2D,
  videoSize: Size2D,
  stageSize: Size2D,
  options: MapVideoOptions = {},
): Point2D | null {
  if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) {
    return null
  }

  const rect = getContainedVideoRect(videoSize, stageSize)
  if (!rect) {
    return null
  }

  const mirrored = options.mirrored ?? true
  const effectiveX = mirrored ? 1 - point.x : point.x

  return {
    x: rect.x + effectiveX * rect.width,
    y: rect.y + point.y * rect.height,
  }
}