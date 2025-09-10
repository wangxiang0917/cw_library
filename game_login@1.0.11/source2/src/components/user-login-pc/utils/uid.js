import fingerprint from 'fingerprintjs2'
import { storage } from './storage'

const UID_KEY = 'NeteaseGADataUid'

/**
 * 以用户指纹的方式获取UID，以浏览器为单位，同一台电脑上同一个浏览器中UID保持唯一，且不变
 * @returns {Promise<string>} - 用户唯一标识
 */
export async function getUid() {
  let uid = storage.get(UID_KEY)
  if (uid) {
    return uid
  }

  try {
    const comps = await fingerprint.getPromise()
    const values = comps.map(comp => comp.value)
    const visitorId = fingerprint.x64hash128(values.join(''), 31)
    
    storage.set(UID_KEY, visitorId)
    return visitorId
  } catch (error) {
    console.error('获取用户指纹失败:', error)
    const tempId = 'temp_' + Math.random().toString(36).substr(2, 9)
    storage.set(UID_KEY, tempId)
    return tempId
  }
}
