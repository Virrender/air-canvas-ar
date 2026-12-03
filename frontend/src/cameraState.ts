export type CameraStatus = 'idle' | 'requesting' | 'live' | 'error'

export interface CameraState {
  status: CameraStatus
  errorMessage: string | null
}

export type CameraAction =
  | { type: 'REQUEST_START' }
  | { type: 'RETRY_START' }
  | { type: 'STREAM_READY' }
  | { type: 'REQUEST_FAILED'; message: string }
  | { type: 'TRACK_ENDED' }
  | { type: 'STOP' }

export const CAMERA_UNAVAILABLE_MESSAGE =
  'Camera access is unavailable in this browser or context. Use a modern browser over HTTPS or localhost.'

export const CAMERA_ENDED_MESSAGE =
  'The camera disconnected or stopped unexpectedly. Check your device connection and try again.'

export const initialCameraState: CameraState = {
  status: 'idle',
  errorMessage: null,
}

export function hasGetUserMedia(
  mediaDevices: { getUserMedia?: unknown } | null | undefined,
): mediaDevices is { getUserMedia: MediaDevices['getUserMedia'] } {
  return Boolean(mediaDevices && typeof mediaDevices.getUserMedia === 'function')
}

function getErrorName(error: unknown): string | null {
  if (error instanceof DOMException || error instanceof Error) {
    return error.name
  }

  if (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    typeof error.name === 'string'
  ) {
    return error.name
  }

  return null
}

export function getCameraErrorMessage(error: unknown): string {
  const errorName = getErrorName(error)

  switch (errorName) {
    case 'NotAllowedError':
    case 'PermissionDeniedError':
      return 'Camera permission was denied. Allow camera access in your browser settings and try again.'

    case 'NotFoundError':
    case 'DevicesNotFoundError':
      return 'No camera was found. Connect a webcam and try again.'

    case 'NotReadableError':
    case 'TrackStartError':
      return 'Your camera is already in use or could not be read. Close other apps using the camera and try again.'

    case 'SecurityError':
      return 'Camera access is blocked by browser security rules. Open this app over HTTPS or localhost and try again.'

    case 'OverconstrainedError':
      return 'Your camera does not match the requested video settings. Please try again.'

    default:
      return 'Could not start the camera. Check your camera connection and permissions, then try again.'
  }
}

export function cameraReducer(state: CameraState, action: CameraAction): CameraState {
  switch (action.type) {
    case 'REQUEST_START':
      if (state.status === 'requesting' || state.status === 'live') {
        return state
      }
      return {
        status: 'requesting',
        errorMessage: null,
      }

    case 'RETRY_START':
      if (state.status !== 'error') {
        return state
      }
      return {
        status: 'requesting',
        errorMessage: null,
      }

    case 'STREAM_READY':
      if (state.status !== 'requesting') {
        return state
      }
      return {
        status: 'live',
        errorMessage: null,
      }

    case 'REQUEST_FAILED':
      if (state.status !== 'requesting') {
        return state
      }
      return {
        status: 'error',
        errorMessage: action.message,
      }

    case 'TRACK_ENDED':
      if (state.status !== 'live') {
        return state
      }
      return {
        status: 'error',
        errorMessage: CAMERA_ENDED_MESSAGE,
      }

    case 'STOP':
      return {
        status: 'idle',
        errorMessage: null,
      }

    default:
      return state
  }
}
