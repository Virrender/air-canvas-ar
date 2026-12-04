import { describe, expect, it } from 'vitest'
import {
  getContainedVideoRect,
  mapNormalizedPointToStage,
  type Size2D,
} from './videoGeometry'

const VIDEO_16_9: Size2D = { width: 1280, height: 720 }

describe('getContainedVideoRect', () => {
  it('adds top and bottom letterbox offsets for a 16:9 video in a 4:3 stage', () => {
    const stage4x3: Size2D = { width: 800, height: 600 }

    expect(getContainedVideoRect(VIDEO_16_9, stage4x3)).toEqual({
      x: 0,
      y: 75,
      width: 800,
      height: 450,
    })
  })

  it('adds left and right pillarbox offsets for a 16:9 video in a wide stage', () => {
    const wideStage: Size2D = { width: 1280, height: 360 }

    expect(getContainedVideoRect(VIDEO_16_9, wideStage)).toEqual({
      x: 320,
      y: 0,
      width: 640,
      height: 360,
    })
  })

  it('returns null when video or stage size is zero or negative', () => {
    expect(getContainedVideoRect({ width: 0, height: 720 }, { width: 800, height: 600 })).toBeNull()
    expect(getContainedVideoRect(VIDEO_16_9, { width: 800, height: -10 })).toBeNull()
  })
})

describe('mapNormalizedPointToStage', () => {
  it('maps corners with letterbox offsets and default selfie mirroring', () => {
    const stage4x3: Size2D = { width: 800, height: 600 }

    expect(mapNormalizedPointToStage({ x: 0, y: 0 }, VIDEO_16_9, stage4x3)).toEqual({
      x: 800,
      y: 75,
    })
    expect(mapNormalizedPointToStage({ x: 1, y: 0 }, VIDEO_16_9, stage4x3)).toEqual({
      x: 0,
      y: 75,
    })
    expect(mapNormalizedPointToStage({ x: 0, y: 1 }, VIDEO_16_9, stage4x3)).toEqual({
      x: 800,
      y: 525,
    })
    expect(mapNormalizedPointToStage({ x: 1, y: 1 }, VIDEO_16_9, stage4x3)).toEqual({
      x: 0,
      y: 525,
    })
  })

  it('flips left and right correctly on a mid-frame point', () => {
    const stage4x3: Size2D = { width: 800, height: 600 }

    expect(mapNormalizedPointToStage({ x: 0.25, y: 0.5 }, VIDEO_16_9, stage4x3)).toEqual({
      x: 600,
      y: 300,
    })
    expect(
      mapNormalizedPointToStage({ x: 0.25, y: 0.5 }, VIDEO_16_9, stage4x3, { mirrored: false }),
    ).toEqual({
      x: 200,
      y: 300,
    })
  })

  it('applies left/right pillarbox offset when stage is wider than 16:9', () => {
    const wideStage: Size2D = { width: 1280, height: 360 }

    expect(mapNormalizedPointToStage({ x: 0, y: 0 }, VIDEO_16_9, wideStage)).toEqual({
      x: 960,
      y: 0,
    })
    expect(mapNormalizedPointToStage({ x: 1, y: 1 }, VIDEO_16_9, wideStage)).toEqual({
      x: 320,
      y: 360,
    })
  })

  it('returns null for invalid point coordinates or dimensions', () => {
    const stage4x3: Size2D = { width: 800, height: 600 }

    expect(mapNormalizedPointToStage({ x: Number.NaN, y: 0.5 }, VIDEO_16_9, stage4x3)).toBeNull()
    expect(mapNormalizedPointToStage({ x: 0.5, y: 0.5 }, { width: 0, height: 0 }, stage4x3)).toBeNull()
  })
})