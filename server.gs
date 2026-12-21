// 배포 시 액세스 권한을 '나만'으로 설정하세요.
function doGet() {
  return HtmlService.createHtmlOutput(page_()).setTitle('초록노트')
    .addMetaTag('viewport','width=device-width, initial-scale=1')
}

function syncStudy(request) {
  const lock = LockService.getUserLock()
  lock.waitLock(10000)
  try {
    const db = PropertiesService.getUserProperties()
    const version = db.getProperty('version') || '0'
    if (request.patch && Object.keys(request.patch).length) {
      const changes = {}
      const current = db.getProperties()
      for (const [name, pair] of Object.entries(request.patch)) {
        const [before, value] = pair
        const valid = (/^notes\.[0-9]$/.test(name) && typeof value === 'string' && value.length <= 2000)
          || (/^(answers\.[0-9]-[0-9]{1,2}|read\.[0-5]-[0-5]-\d{1,3})$/.test(name) && typeof value === 'boolean')
          || (name === 'day' && Number.isInteger(value) && value >= 0 && value < 10)
        if (!valid) throw Error('기록 형식을 확인하세요. 메모는 2,000자까지 저장됩니다.')
        const old = JSON.parse(current[name] || 'null')
        if (name !== 'day' && old !== before && old !== value) return {conflict:true}
        changes[name] = JSON.stringify(value)
      }
      changes.version = String(Number(version)+1)
      db.setProperties(changes)
    } else if (version === request.version) return {same:true}
    const data = db.getProperties()
    const result = {version:data.version || '0', fields:{}}
    delete data.version
    for (const name in data) result.fields[name] = JSON.parse(data[name])
    return result
  } finally { lock.releaseLock() }
}
