export const demoLessons = [
  {
    id: 'moon-phases',
    topic: 'Why the Moon changes shape',
    category: 'SCIENCE',
    duration: '4 min',
    level: 'Everyday science',
    intro: 'A familiar sky, a useful model',
    teacher: [
      'The Moon does not actually change shape. It is a sphere, and the Sun always lights half of it. As the Moon travels around Earth, we see different portions of that sunlit half. Those changing views are called phases.',
      'Picture a lamp and a ball in a dark room. Walk around the ball while the lamp stays still: the bright patch appears to grow, shrink, and move, even though the ball itself has not changed. The Moon–Earth–Sun system works in much the same way.',
      'The cycle takes about 29.5 days. A common misconception is that Earth’s shadow causes the phases; that shadow is involved in a lunar eclipse, which is a different, less frequent event.'
    ],
    questions: [
      'If the Sun lights half the Moon all the time, why do we sometimes see almost none of it?',
      'How could you tell a Moon phase from an Earth shadow?',
      'What would change if the Moon orbited Earth more quickly?'
    ],
    challenge: 'Explain why a crescent Moon is still a full sphere, using a lamp-and-ball example.'
  },
  {
    id: 'caching',
    topic: 'How caching makes apps faster',
    category: 'TECHNOLOGY',
    duration: '5 min',
    level: 'Digital basics',
    intro: 'Less waiting, without changing the answer',
    teacher: [
      'A cache is a nearby, temporary copy of information that an app expects to need again. Instead of requesting the same result from a distant server every time, the app can reuse the copy and respond sooner.',
      'Imagine keeping the books you use for today’s class on your desk rather than walking to the library for each one. The library is still the source of truth; the desk copy is simply quicker to reach.',
      'The trade-off is freshness. If the original changes but the copy is not updated or expired, the app can show old information. Good caching balances speed with rules for when a copy should be refreshed.'
    ],
    questions: [
      'What makes a cached copy useful, and what makes it risky?',
      'Which information should expire quickly?',
      'How might an app notice that its copy is out of date?'
    ],
    challenge: 'Describe one thing an app could cache and one rule it could use to avoid showing a stale copy.'
  },
  {
    id: 'compound-interest',
    topic: 'Why compound interest snowballs',
    category: 'MONEY',
    duration: '4 min',
    level: 'Everyday maths',
    intro: 'Growth that builds on earlier growth',
    teacher: [
      'Compound interest is interest earned on both the starting amount and the interest already added. Each period, the base can grow a little larger, so later interest is calculated on a larger amount.',
      'Think of a small snowball rolling downhill. It picks up snow, and the larger ball can collect even more on the next turn. In the same way, a balance can grow faster over time when its gains stay invested.',
      'The effect depends on the rate, the time, and whether fees or withdrawals reduce the balance. The snowball picture is useful, but it does not mean growth is guaranteed: real investments can rise or fall.'
    ],
    questions: [
      'Why does leaving earlier gains in the account matter?',
      'What assumptions are hidden in the snowball example?',
      'How would a fee change the outcome over a long period?'
    ],
    challenge: 'Explain the difference between earning interest on the starting amount and earning it on past interest.'
  }
];
