export interface Experience {
  id: string
  name: string
  nameJp: string
  description: string
  icon: string
  difficulty: 1 | 2
  color: 'koke' | 'cha' | 'sakura' | 'sumi'
}

export const experiences: Experience[] = [
  {
    id: 'zen-sand',
    name: 'Zen Sand',
    nameJp: '沙画',
    description: 'Draw patterns in the sand',
    icon: '砂',
    difficulty: 1,
    color: 'cha',
  },
  {
    id: 'koi-pond',
    name: 'Koi Pond',
    nameJp: '錦鯉',
    description: 'Touch the water, watch the koi',
    icon: '鯉',
    difficulty: 1,
    color: 'koke',
  },
  {
    id: 'dandelion',
    name: 'Dandelion',
    nameJp: '蒲公英',
    description: 'Blow the seeds into the wind',
    icon: '花',
    difficulty: 2,
    color: 'sakura',
  },
  {
    id: 'wind-chimes',
    name: 'Wind Chimes',
    nameJp: '風鈴',
    description: 'Wave to make them sing',
    icon: '鈴',
    difficulty: 1,
    color: 'sumi',
  },
  {
    id: 'bubble-wrap',
    name: 'Bubble Wrap',
    nameJp: '気泡',
    description: 'Pop to your heart\'s content',
    icon: '泡',
    difficulty: 1,
    color: 'sakura',
  },
  {
    id: 'fireflies',
    name: 'Fireflies',
    nameJp: '蛍',
    description: 'Catch the gentle lights',
    icon: '蛍',
    difficulty: 2,
    color: 'koke',
  },
  {
    id: 'candle',
    name: 'Candle',
    nameJp: '蝋燭',
    description: 'Breathe with the flame',
    icon: '火',
    difficulty: 2,
    color: 'cha',
  },
  {
    id: 'stone-skip',
    name: 'Stone Skip',
    nameJp: '水切り',
    description: 'Skip stones across the lake',
    icon: '石',
    difficulty: 2,
    color: 'sumi',
  },
  {
    id: 'petals',
    name: 'Petals',
    nameJp: '花弁',
    description: 'Guide the falling petals',
    icon: '桜',
    difficulty: 1,
    color: 'sakura',
  },
  {
    id: 'foggy-window',
    name: 'Foggy Window',
    nameJp: '霧窓',
    description: 'Wipe away the mist',
    icon: '霧',
    difficulty: 1,
    color: 'sumi',
  },
]
