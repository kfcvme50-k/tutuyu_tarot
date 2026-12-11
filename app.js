/* 兔兔鱼塔罗 · 网页版主逻辑（功能与小程序版一致） */

var state = {
  spread: null,
  fan: [],        // 摊开的 78 张牌 { slot, cardId, selected }
  picked: [],     // 已选中的牌 [{ slot, cardId, upright }]
  current: null,  // 当前解读的记录 { id, ts, spreadId, picks, note }
  mode: 'new'     // new 一次新占卜 | history 查看历史
}

function isFreeDraw() {
  return state.spread.count === 0
}

function $(id) {
  return document.getElementById(id)
}

function show(viewName) {
  document.querySelectorAll('.view').forEach(function (v) {
    v.classList.add('hidden')
  })
  $('view-' + viewName).classList.remove('hidden')
  window.scrollTo(0, 0)
}

function toast(msg) {
  var t = $('toast')
  t.textContent = msg
  t.classList.remove('hidden')
  clearTimeout(t._timer)
  t._timer = setTimeout(function () { t.classList.add('hidden') }, 1800)
}

/* ================= 首页 ================= */

function renderHome() {
  var list = $('spread-list')
  list.innerHTML = ''
  SPREADS.forEach(function (s) {
    var item = document.createElement('div')
    item.className = 'spread-item mystic-card'
    item.innerHTML =
      '<div class="spread-info">' +
      '<div class="spread-name gold-text"></div>' +
      '<div class="spread-desc"></div>' +
      '</div>' +
      '<div class="spread-meta">' +
      '<span class="spread-count">' + s.count + '张</span>' +
      '<span class="arrow">›</span>' +
      '</div>'
    item.querySelector('.spread-name').textContent = s.name
    item.querySelector('.spread-desc').textContent = s.desc
    item.addEventListener('click', function () { startDraw(s.id) })
    list.appendChild(item)
  })
}

/* ================= 抽牌 ================= */

function startDraw(spreadId) {
  state.spread = getSpreadById(spreadId) || SPREADS[0]
  state.picked = []
  $('draw-title').textContent = state.spread.name
  $('draw-count').textContent = isFreeDraw() ? '不限张数' : '共 ' + state.spread.count + ' 张'
  $('stage-shuffle').classList.remove('hidden')
  $('stage-pick').classList.add('hidden')
  $('deck').classList.remove('shuffling')
  show('draw')
}

function doShuffle() {
  var deck = $('deck')
  if (deck.classList.contains('shuffling')) return
  deck.classList.add('shuffling')

  setTimeout(function () {
    // Fisher-Yates 洗牌
    var order = []
    for (var i = 0; i < 78; i++) order.push(i)
    for (var j = order.length - 1; j > 0; j--) {
      var k = Math.floor(Math.random() * (j + 1))
      var tmp = order[j]; order[j] = order[k]; order[k] = tmp
    }
    state.fan = order.map(function (cardId, slot) {
      return { slot: slot, cardId: cardId, selected: false }
    })
    renderFan()
    $('stage-shuffle').classList.add('hidden')
    $('stage-pick').classList.remove('hidden')
    updatePickTip()
  }, 1400)
}

function renderFan() {
  var fan = $('fan')
  fan.innerHTML = ''
  state.fan.forEach(function (card) {
    var div = document.createElement('div')
    div.className = 'mini-card'
    div.textContent = '✦'
    div.dataset.slot = card.slot
    div.addEventListener('click', function () { onPickCard(card.slot) })
    fan.appendChild(div)
  })
}

function onPickCard(slot) {
  var count = state.spread.count
  var card = state.fan[slot]

  if (card.selected) {
    card.selected = false
    state.picked = state.picked.filter(function (p) { return p.slot !== slot })
    $('fan').children[slot].classList.remove('selected')
  } else {
    // 自由抽牌不限张数；固定牌阵选满后不可再加
    if (!isFreeDraw() && state.picked.length >= count) return
    // 约 22% 概率逆位
    card.selected = true
    state.picked.push({ slot: slot, cardId: card.cardId, upright: Math.random() > 0.22 })
    $('fan').children[slot].classList.add('selected')
  }

  updatePickTip()
  var reveal = isFreeDraw()
    ? state.picked.length > 0
    : state.picked.length === count
  $('btn-reveal').classList.toggle('hidden', !reveal)
}

function updatePickTip() {
  $('pick-tip').textContent = isFreeDraw()
    ? '凭直觉点击任意张数的牌（已选 ' + state.picked.length + ' 张）'
    : '凭直觉点击 ' + state.spread.count + ' 张牌（已选 ' + state.picked.length + '/' + state.spread.count + '）'
}

function goResult() {
  if (!isFreeDraw() && state.picked.length !== state.spread.count) return
  if (state.picked.length === 0) return
  state.current = {
    id: null,
    ts: Date.now(),
    spreadId: state.spread.id,
    spreadName: state.spread.name,
    picks: state.picked.slice(),
    note: ''
  }
  state.mode = 'new'
  renderResult()
}

/* ================= 解读 ================= */

function renderResult() {
  var record = state.current
  var spread = getSpreadById(record.spreadId)
  var isNew = state.mode === 'new'

  $('res-title').textContent = record.spreadName || spread.name
  $('res-time').textContent = store.formatTime(record.ts)
  $('res-tip').textContent = isNew ? '带着心中所问，逐张感受每张牌想告诉你的事' : ''

  var wrap = $('res-cards')
  wrap.innerHTML = ''
  record.picks.forEach(function (p, i) {
    var card = getCard(p.cardId)
    var pos = spread.positions[i] || { name: '第' + (i + 1) + '张', desc: '' }

    var item = document.createElement('div')
    item.className = 'card-item mystic-card'
    item.innerHTML =
      '<div class="pos-row">' +
      '<span class="pos-name gold-text"></span>' +
      '<span class="badge"></span>' +
      '</div>' +
      '<span class="pos-desc"></span>' +
      '<div class="card-face ' + (p.upright ? '' : 'reversed') + '">' +
      '<img alt="">' +
      '<div class="face-caption">' +
      '<div class="face-name"></div>' +
      '<div class="face-en"></div>' +
      '</div>' +
      '</div>' +
      '<div class="meaning">' +
      '<span class="meaning-label gold-text"></span>' +
      '<span class="meaning-text"></span>' +
      '</div>'

    item.querySelector('.pos-name').textContent = (i + 1) + ' · ' + pos.name
    item.querySelector('.badge').textContent = p.upright ? '正位' : '逆位'
    item.querySelector('.badge').classList.add(p.upright ? 'badge-up' : 'badge-rev')
    item.querySelector('.pos-desc').textContent = pos.desc || ''
    var img = item.querySelector('img')
    img.src = card.img
    img.alt = card.zh
    item.querySelector('.face-name').textContent = card.zh
    item.querySelector('.face-en').textContent = card.en
    item.querySelector('.meaning-label').textContent = p.upright ? '正位基础牌意' : '逆位基础牌意'
    item.querySelector('.meaning-text').textContent = p.upright ? card.up : card.rev
    wrap.appendChild(item)
  })

  var note = $('note-input')
  note.value = record.note || ''
  note.disabled = !isNew

  $('btn-save').classList.toggle('hidden', !isNew)
  $('btn-delete').classList.toggle('hidden', isNew)
  show('result')
}

function saveReading() {
  var record = {
    id: 'r' + Date.now() + Math.floor(Math.random() * 1000),
    ts: state.current.ts,
    spreadId: state.current.spreadId,
    spreadName: state.current.spreadName,
    picks: state.current.picks,
    note: $('note-input').value
  }
  store.save(record)
  state.current = record
  state.mode = 'history'
  renderResult()
  toast('已保存到占卜记录')
}

function redoReading() {
  startDraw(state.current.spreadId)
}

function deleteCurrent() {
  if (!confirm('确定删除这条占卜记录吗？')) return
  store.remove(state.current.id)
  toast('已删除')
  show('history')
  renderHistory()
}

/* ================= 历史 ================= */

function renderHistory() {
  var records = store.list()
  var list = $('history-list')
  list.innerHTML = ''
  $('history-empty').classList.toggle('hidden', records.length > 0)

  records.forEach(function (r) {
    var summary = r.picks.map(function (p) {
      var c = getCard(p.cardId)
      return c.zh + (p.upright ? '' : '(逆)')
    }).join(' · ')

    var item = document.createElement('div')
    item.className = 'record-item mystic-card'
    item.innerHTML =
      '<div class="record-main">' +
      '<div class="record-head">' +
      '<span class="record-name gold-text"></span>' +
      '<span class="record-time"></span>' +
      '</div>' +
      '<span class="record-summary"></span>' +
      '</div>' +
      '<span class="record-del">✕</span>'

    item.querySelector('.record-name').textContent = r.spreadName
    item.querySelector('.record-time').textContent = store.formatTime(r.ts)
    item.querySelector('.record-summary').textContent = summary

    item.addEventListener('click', function () {
      state.current = r
      state.mode = 'history'
      renderResult()
    })
    item.querySelector('.record-del').addEventListener('click', function (e) {
      e.stopPropagation()
      if (!confirm('确定删除这条占卜记录吗？')) return
      store.remove(r.id)
      renderHistory()
      toast('已删除')
    })
    list.appendChild(item)
  })
}

/* ================= 事件绑定 ================= */

$('btn-shuffle').addEventListener('click', doShuffle)
$('btn-reveal').addEventListener('click', goResult)
$('btn-save').addEventListener('click', saveReading)
$('btn-redo').addEventListener('click', redoReading)
$('btn-home').addEventListener('click', function () { show('home') })
$('btn-history').addEventListener('click', function () {
  renderHistory()
  show('history')
})
$('btn-history-back').addEventListener('click', function () { show('home') })
$('btn-delete').addEventListener('click', deleteCurrent)
$('btn-draw-back').addEventListener('click', function () { show('home') })

renderHome()
show('home')
