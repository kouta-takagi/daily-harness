// ページごと移る。ログインとログアウトでは CSRF トークンが作り直されるので、React の中では移らない

// 同じサイトの中の行き先だけを受け付ける。外のサイトを指していたらホームに替える(外へ送られる穴を作らない)
export function sameOriginPath(url: string): string {
  const target = new URL(url, window.location.origin)
  if (target.origin !== window.location.origin) return '/'
  const path = `${target.pathname}${target.search}${target.hash}`
  // /.//evil.example.com のような値は、組み立てると // で始まり、ブラウザが外のサイトとして読む
  return path.startsWith('//') ? '/' : path
}

export function navigateTo(url: string) {
  window.location.assign(sameOriginPath(url))
}

export function reloadPage() {
  window.location.reload()
}
