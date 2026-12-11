// 牌阵定义：positions 与抽牌顺序一一对应
var SPREADS = [
  {
    id: 'daily',
    name: '每日指引',
    count: 1,
    desc: '每天一张牌，感受当下的能量与提醒',
    positions: [
      { name: '指引', desc: '今日的能量与提醒' }
    ]
  },
  {
    id: 'three',
    name: '时间之流',
    count: 3,
    desc: '经典三张牌阵，看清一件事情的来龙去脉',
    positions: [
      { name: '过去', desc: '影响当下的过往因素' },
      { name: '现在', desc: '目前的处境与状态' },
      { name: '未来', desc: '趋势走向与可能结果' }
    ]
  },
  {
    id: 'mind',
    name: '身心灵',
    count: 3,
    desc: '从三个维度看清自己此刻的状态',
    positions: [
      { name: '心', desc: '你的想法与心理状态' },
      { name: '身', desc: '你的身体与行动状况' },
      { name: '灵', desc: '你的内在与精神层面' }
    ]
  },
  {
    id: 'love',
    name: '感情映照',
    count: 5,
    desc: '看一段关系中彼此的状态与走向',
    positions: [
      { name: '我的想法', desc: '你在关系中的心态' },
      { name: '对方想法', desc: '对方在关系中的心态' },
      { name: '现状', desc: '关系目前的状态' },
      { name: '挑战', desc: '需要面对的问题' },
      { name: '方向', desc: '关系可能的走向' }
    ]
  },
  {
    id: 'celtic',
    name: '凯尔特十字',
    count: 10,
    desc: '经典十张牌阵，深入解读一个复杂的问题',
    positions: [
      { name: '现状', desc: '问题的核心处境' },
      { name: '障碍', desc: '横亘眼前的挑战' },
      { name: '根源', desc: '问题的深层原因' },
      { name: '过去', desc: '正在退去的因素' },
      { name: '可能', desc: '若不改变的可能结果' },
      { name: '近期', desc: '即将到来的发展' },
      { name: '自我', desc: '你自己的态度与状态' },
      { name: '环境', desc: '外界与他人的影响' },
      { name: '期望', desc: '内心的希望与恐惧' },
      { name: '结果', desc: '事情的最终走向' }
    ]
  },
  {
    id: 'free',
    name: '自由抽牌',
    count: 0,
    desc: '不限张数，想抽几张就抽几张',
    positions: []
  }
]

function getSpreadById(id) {
  return SPREADS.filter(function (s) { return s.id === id })[0] || null
}
