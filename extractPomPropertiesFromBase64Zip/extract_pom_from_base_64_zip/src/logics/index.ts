import '@nasl/types';
import JSZip from 'jszip';

/**
 * @NaslLogic
 * @title 查询 pom 文件内容
 * @description 解压 ZIP，提取其中的 JAR，再解析其 pom.properties 信息
 * @param base64Str file 的 base64 字符串
 * @param filename  file 的文件名
 */
export async function extractPomPropertiesFromBase64Zip(
    base64Str: nasl.core.String,
    filename: nasl.core.String
): Promise<{
    version: nasl.core.String;
    groupId: nasl.core.String;
    artifactId: nasl.core.String;
}> {
    if (!base64Str) throw new Error('Base64 字符串不能为空');
    if (!filename) throw new Error('文件名不能为空');

    const lower = filename.toLowerCase();
    if (!lower.endsWith('.zip')) {
        throw new Error('文件类型错误：只支持 zip 文件');
    }

    // 去掉 data: 前缀
    const pureBase64 = base64Str.replace(/^data:.*;base64,/, '');

    // base64 → ArrayBuffer
    let binaryStr: nasl.core.String;
    try {
        binaryStr = atob(pureBase64);
    } catch {
        throw new Error('Base64 解码失败');
    }

    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
    }

    // 解压 ZIP
    let zip: JSZip;
    try {
        zip = await JSZip.loadAsync(bytes.buffer);
    } catch {
        throw new Error('ZIP 解压失败');
    }

    // 在 zip 中查找 .jar 文件（只取第一个）
    const jarFileEntry = Object.values(zip.files).find(f => f.name.endsWith('.jar'));
    if (!jarFileEntry) {
        throw new Error('ZIP 包中未找到 .jar 文件');
    }

    // 读取 .jar 文件为 arrayBuffer
    const jarBuffer = await jarFileEntry.async('arraybuffer');

    // 再次解压 JAR 文件
    let jarZip: JSZip;
    try {
        jarZip = await JSZip.loadAsync(jarBuffer);
    } catch {
        throw new Error('JAR 解压失败');
    }

    // 查找 pom.properties 文件
    let pomPath: nasl.core.String | undefined;
    jarZip.forEach((path) => {
        if (/^META-INF\/maven\/.+\/.+\/pom\.properties$/.test(path)) {
            pomPath = path;
        }
    });

    if (!pomPath) {
        throw new Error('未在 JAR 中找到 pom.properties');
    }

    const content = await jarZip.file(pomPath)!.async('string');

    // 解析内容
    const result = {
        version: '',
        groupId: '',
        artifactId: '',
    };

    const lines = content.split(/\r?\n/);
    for (const line of lines) {
        const [key, value] = line.split('=');
        if (key && value) {
            const k = key.trim();
            const v = value.trim();
            if (k === 'version') result.version = v;
            if (k === 'groupId') result.groupId = v;
            if (k === 'artifactId') result.artifactId = v;
        }
    }

    return result;
}
