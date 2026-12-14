const CODE_MESSAGES = {
  23505: 'Kode atau nama sudah dipakai di session ini.',
  23514: 'Data tidak memenuhi aturan isian.',
}
const NETWORK_MESSAGE = 'Gagal terhubung ke database. Periksa koneksi internet lalu coba lagi.'
const FALLBACK_MESSAGE = 'Terjadi kesalahan. Coba lagi.'

function isNetworkError(error) {
  return !error.code && /fetch|network/i.test(error.message ?? '')
}

export function toUserMessage(error) {
  if (error?.code && CODE_MESSAGES[error.code]) return CODE_MESSAGES[error.code]
  if (error && isNetworkError(error)) return NETWORK_MESSAGE
  return FALLBACK_MESSAGE
}

export function throwIfError(error) {
  if (error) throw new Error(toUserMessage(error))
}
