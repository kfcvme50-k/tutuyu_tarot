// 占卜记录的本地存储（localStorage，无需登录和后端）
var KEY = 'tarot_readings'

var store = {
  list: function () {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || []
    } catch (e) {
      return []
    }
  },
  // 新增一条记录（新的排在前面）
  save: function (record) {
    var all = store.list()
    all.unshift(record)
    localStorage.setItem(KEY, JSON.stringify(all))
    return record
  },
  get: function (id) {
    var found = null
    store.list().forEach(function (r) {
      if (r.id === id) found = r
    })
    return found
  },
  remove: function (id) {
    var all = store.list().filter(function (r) { return r.id !== id })
    localStorage.setItem(KEY, JSON.stringify(all))
    return all
  },
  formatTime: function (ts) {
    var d = new Date(ts)
    function p(n) { return n < 10 ? '0' + n : '' + n }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes())
  }
}
