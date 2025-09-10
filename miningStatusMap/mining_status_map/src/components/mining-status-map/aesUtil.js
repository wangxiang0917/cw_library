import CryptoJS from "crypto-js";
// 十六位十六进制数作为密钥
let SECRET_KEY = CryptoJS.enc.Utf8.parse("fgr4e35tg32efgd5");

// SECRET_KEY = CryptoJS.MD5(SECRET_KEY)
// 十六位十六进制数作为密钥偏移量
let SECRET_IV = CryptoJS.enc.Utf8.parse("jk75ty7f6smf13dv");


/**
 * 加密方法
 * @param data
 * @returns {string}
 */
export function encrypt(data) {
  if (typeof data === "object") {
    try {
      // eslint-disable-next-line no-param-reassign
      data = JSON.stringify(data);
    } catch (error) {
      console.log("encrypt error:", error);
    }
  }
  const dataHex = CryptoJS.enc.Utf8.parse(data);
  const encrypted = CryptoJS.AES.encrypt(dataHex, SECRET_KEY, {
    iv: SECRET_IV,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  });
  return encrypted.ciphertext.toString();
}

/**
 * 解密方法
 * @param data
 * @returns {string}
 */
export function decrypt(data) {
  const encryptedHexStr = CryptoJS.enc.Hex.parse(data);
  const str = CryptoJS.enc.Base64.stringify(encryptedHexStr);
  const decrypt = CryptoJS.AES.decrypt(str, SECRET_KEY, {
    iv: SECRET_IV,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  });
  const decryptedStr = decrypt.toString(CryptoJS.enc.Utf8);
  return decryptedStr.toString();
}

export function encryptParams(username){
  const params = {
    username,
    ip: document.location.hostname,
    port: window.location.port
  }
  return encrypt(JSON.stringify(params))
}