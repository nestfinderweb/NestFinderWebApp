/** Photographs for the preview, one per sample district, in the same order as DISTRICTS. */

export type Spots = number[][]

/** A point in the aerial photo (2560 x 1440), as a percentage of it. */
const roof = (x: number, y: number) => [x / 25.6, y / 14.4]

/**
 * One aerial photograph per sample district. Tag positions are [x, y, x on small screens, y on small screens],
 * as a percentage of the picture; a tag with no small-screen position is left out there. `shift` slides the picture sideways on narrow screens
 * (as a fraction of its width) so the part with the best rooftops is the part that shows.
 */
export const SCENES: { photo: string; shift: number; tags: Spots }[] = [
  {
    // SW11, London stock-brick terraces
    photo: 'hero-aerial',
    shift: 0.094,
    tags: [
      [...roof(900, 1085), ...roof(880, 1085)],
      [...roof(2000, 1135), ...roof(1250, 1075)],
      [...roof(1270, 1070), ...roof(1050, 1240)],
      [...roof(760, 950), 0, 0],
      [...roof(2180, 960), 0, 0],
    ],
  },
  {
    // M20, red-brick semis
    photo: 'hero-m20',
    shift: 0.039,
    tags: [
      [...roof(1430, 1165), ...roof(1400, 1170)],
      [...roof(920, 1150), ...roof(995, 1150)],
      [...roof(1800, 1215), 0, 0],
      [...roof(300, 1090), 0, 0],
      [...roof(2160, 1195), 0, 0],
    ],
  },
  {
    // BS6, Bath-stone villas on the hill
    photo: 'hero-bs6',
    shift: 0.148,
    tags: [
      [...roof(770, 1075), ...roof(790, 1075)],
      [...roof(1125, 1168), ...roof(1100, 1215)],
      [...roof(2100, 1150), 0, 0],
      [...roof(350, 870), 0, 0],
      [...roof(2290, 935), 0, 0],
    ],
  },
  {
    // EH10, sandstone tenements
    photo: 'hero-eh10',
    shift: -0.14,
    tags: [
      [...roof(1640, 1020), ...roof(1620, 1048)],
      [...roof(430, 1150), ...roof(1850, 1195)],
      [...roof(1840, 1160), ...roof(1470, 1265)],
      [...roof(640, 960), 0, 0],
      [...roof(2315, 1000), 0, 0],
    ],
  },
]

