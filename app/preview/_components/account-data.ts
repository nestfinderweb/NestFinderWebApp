/**
 * Hard-coded sample content for the signed-in previews (dashboard and inbox).
 * The people and addresses are made up, and nothing here is read from the database.
 */

export interface MyBrief {
  id: string
  status: 'active' | 'paused'
  min: number
  max: number
  bedMin: number
  bedMax: number
  type: string
  areas: string[]
  note: string
  posted: string
  /** which rooftop of the SW11 photograph its tag stands on */
  spot: number
}

export interface Message {
  id: string
  briefId: string
  from: string
  when: string
  /** days ago, for sorting */
  age: number
  text: string
  unread: boolean
}

export const TYPE_LABELS: Record<string, string> = {
  house: 'House',
  flat: 'Flat',
  maisonette: 'Maisonette',
  bungalow: 'Bungalow',
  other: 'Other',
}

export const SAMPLE_EMAIL = 'you@example.com'

export const MY_BRIEFS: MyBrief[] = [
  {
    id: 'mine-a',
    status: 'active',
    min: 850000,
    max: 975000,
    bedMin: 3,
    bedMax: 4,
    type: 'house',
    areas: ['SW11', 'SW12', 'SW4'],
    note: 'Family of four, renting nearby. We want a garden and to stay between the commons.',
    posted: '2 days ago',
    spot: 0,
  },
  {
    id: 'mine-b',
    status: 'paused',
    min: 520000,
    max: 580000,
    bedMin: 2,
    bedMax: 2,
    type: 'flat',
    areas: ['SW11', 'SW8'],
    note: 'A two-bed flat for my mother, close to us. Ground floor or a lift, and a short walk to the park.',
    posted: '3 weeks ago',
    spot: 2,
  },
]

export const MESSAGES: Message[] = [
  {
    id: 'msg-1',
    briefId: 'mine-a',
    from: 'hannah.whitlock@example.com',
    when: 'Yesterday',
    age: 1,
    text: 'We have a four-bed off Nightingale Lane and are thinking of moving next year. It has a sixty-foot garden and we redid the kitchen two summers ago. Happy to send photos if it sounds like the right sort of house.',
    unread: true,
  },
  {
    id: 'msg-2',
    briefId: 'mine-a',
    from: 'j.okafor@example.com',
    when: '3 days ago',
    age: 3,
    text: 'Our house backs on to the park. It is three bedrooms plus a loft room, so it may be a touch small for you, but you are welcome to look round before we speak to an agent.',
    unread: true,
  },
  {
    id: 'msg-3',
    briefId: 'mine-a',
    from: 'priya.nair@example.com',
    when: '5 days ago',
    age: 5,
    text: 'Victorian terrace between the commons, four bedrooms, and it needs a new bathroom. We would want to complete by the summer. Does that timing work for you?',
    unread: false,
  },
  {
    id: 'msg-4',
    briefId: 'mine-b',
    from: 'tom.aldous@example.com',
    when: '2 weeks ago',
    age: 14,
    text: 'Two-bed on the first floor of a mansion block by the park, with a lift and a share of the freehold. We are relocating in the spring and would rather sell quietly.',
    unread: false,
  },
]

export const bedsLabel = (min: number, max: number) => `${min}${max > min ? `–${max}` : ''}${max >= 6 ? '+' : ''} bed`
/** 'hannah.whitlock@example.com' → 'hannah.whitlock' */
export const senderName = (email: string) => email.split('@')[0]
