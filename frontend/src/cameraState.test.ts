import { describe, expect, it } from 'vitest'
import {
  CAMERA_ENDED_MESSAGE,
  cameraReducer,
  getCameraErrorMessage,
  hasGetUserMedia,
  initialCameraState,
  type CameraState,
} from './cameraState'

describe('cameraReducer', () => {
  it('moves from idle to requesting on REQUEST_START', () => {
    const nextState = cameraReducer(initialCameraState, { type: 'REQUEST_START' })

    expect(nextState).toEqual({
      status: 'requesting',
      errorMessage: null,
    })
  })

  it('ignores REQUEST_START when already requesting or live', () => {
    const requestingState: CameraState = { status: 'requesting', errorMessage: null }
    const liveState: CameraState = { status: 'live', errorMessage: null }

    expect(cameraReducer(requestingState, { type: 'REQUEST_START' })).toBe(requestingState)
    expect(cameraReducer(liveState, { type: 'REQUEST_START' })).toBe(liveState)
  })

  it('moves from requesting to live on STREAM_READY', () => {
    const requestingState: CameraState = { status: 'requesting', errorMessage: null }
    const nextState = cameraReducer(requestingState, { type: 'STREAM_READY' })

    expect(nextState).toEqual({
      status: 'live',
      errorMessage: null,
    })
  })

  it('ignores STREAM_READY if the camera was stopped before stream resolved', () => {
    const nextState = cameraReducer(initialCameraState, { type: 'STREAM_READY' })

    expect(nextState).toBe(initialCameraState)
  })

  it('moves from requesting to error on REQUEST_FAILED', () => {
    const requestingState: CameraState = { status: 'requesting', errorMessage: null }
    const nextState = cameraReducer(requestingState, {
      type: 'REQUEST_FAILED',
      message: 'No camera was found.',
    })

    expect(nextState).toEqual({
      status: 'error',
      errorMessage: 'No camera was found.',
    })
  })

  it('ignores REQUEST_FAILED when not requesting', () => {
    const nextState = cameraReducer(initialCameraState, {
      type: 'REQUEST_FAILED',
      message: 'Some stale error',
    })

    expect(nextState).toBe(initialCameraState)
  })

  it('moves from error to requesting and clears errorMessage on RETRY_START', () => {
    const errorState: CameraState = {
      status: 'error',
      errorMessage: 'Camera permission was denied.',
    }

    const nextState = cameraReducer(errorState, { type: 'RETRY_START' })

    expect(nextState).toEqual({
      status: 'requesting',
      errorMessage: null,
    })
  })

  it('ignores RETRY_START when not in error state', () => {
    expect(cameraReducer(initialCameraState, { type: 'RETRY_START' })).toBe(initialCameraState)
  })

  it('moves from live to error when the camera track ends unexpectedly', () => {
    const liveState: CameraState = { status: 'live', errorMessage: null }
    const nextState = cameraReducer(liveState, { type: 'TRACK_ENDED' })

    expect(nextState).toEqual({
      status: 'error',
      errorMessage: CAMERA_ENDED_MESSAGE,
    })
  })

  it('ignores TRACK_ENDED when camera is idle or requesting', () => {
    const requestingState: CameraState = { status: 'requesting', errorMessage: null }

    expect(cameraReducer(initialCameraState, { type: 'TRACK_ENDED' })).toBe(initialCameraState)
    expect(cameraReducer(requestingState, { type: 'TRACK_ENDED' })).toBe(requestingState)
  })

  it('resets back to idle and clears errors on STOP', () => {
    const errorState: CameraState = { status: 'error', errorMessage: 'Camera failed' }
    const liveState: CameraState = { status: 'live', errorMessage: null }
    const requestingState: CameraState = { status: 'requesting', errorMessage: null }

    expect(cameraReducer(errorState, { type: 'STOP' })).toEqual(initialCameraState)
    expect(cameraReducer(liveState, { type: 'STOP' })).toEqual(initialCameraState)
    expect(cameraReducer(requestingState, { type: 'STOP' })).toEqual(initialCameraState)
  })
})

describe('hasGetUserMedia', () => {
  it('returns true when getUserMedia exists as a function', () => {
    const fakeMediaDevices = {
      getUserMedia: () => Promise.resolve({} as MediaStream),
    }

    expect(hasGetUserMedia(fakeMediaDevices)).toBe(true)
  })

  it('returns false when mediaDevices or getUserMedia is missing', () => {
    expect(hasGetUserMedia(undefined)).toBe(false)
    expect(hasGetUserMedia(null)).toBe(false)
    expect(hasGetUserMedia({})).toBe(false)
    expect(hasGetUserMedia({ getUserMedia: 'not-a-function' })).toBe(false)
  })
})

describe('getCameraErrorMessage', () => {
  it('returns a permission message for NotAllowedError and PermissionDeniedError', () => {
    const notAllowed = new DOMException('Denied', 'NotAllowedError')
    const legacyDenied = new DOMException('Denied', 'PermissionDeniedError')

    expect(getCameraErrorMessage(notAllowed)).toContain('permission was denied')
    expect(getCameraErrorMessage(legacyDenied)).toContain('permission was denied')
  })

  it('returns a missing camera message for NotFoundError and DevicesNotFoundError', () => {
    const notFound = new DOMException('Missing', 'NotFoundError')
    const legacyMissing = { name: 'DevicesNotFoundError' }

    expect(getCameraErrorMessage(notFound)).toContain('No camera was found')
    expect(getCameraErrorMessage(legacyMissing)).toContain('No camera was found')
  })

  it('returns a busy device message for NotReadableError and TrackStartError', () => {
    const busy = new DOMException('Busy', 'NotReadableError')
    const trackError = new DOMException('Failed', 'TrackStartError')

    expect(getCameraErrorMessage(busy)).toContain('already in use')
    expect(getCameraErrorMessage(trackError)).toContain('already in use')
  })

  it('returns a security message for SecurityError', () => {
    const securityError = new DOMException('Insecure', 'SecurityError')

    expect(getCameraErrorMessage(securityError)).toContain('HTTPS or localhost')
  })

  it('returns a settings message for OverconstrainedError', () => {
    const overconstrained = new DOMException('Invalid', 'OverconstrainedError')

    expect(getCameraErrorMessage(overconstrained)).toContain('video settings')
  })

  it('returns a fallback message for unknown errors', () => {
    expect(getCameraErrorMessage(new Error('Unknown'))).toContain('Could not start the camera')
    expect(getCameraErrorMessage('random failure')).toContain('Could not start the camera')
  })
})
