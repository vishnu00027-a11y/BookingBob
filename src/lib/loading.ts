/**
 * What loads when. The words and stills are in the page itself; then comes
 * Bob; the videos, by far the heaviest part, start once his code has arrived so
 * they never compete with it for the connection.
 */
let bob: Promise<typeof import('../three/BobStage')> | undefined
export const loadBob = () => (bob ??= import('../three/BobStage'))

let videos: Promise<unknown> | undefined
/** resolves when it is time to fetch videos: after Bob, or after 4 s at most */
export const videosMayLoad = () =>
  (videos ??= Promise.race([loadBob().catch(() => {}), new Promise((r) => setTimeout(r, 4000))]))
