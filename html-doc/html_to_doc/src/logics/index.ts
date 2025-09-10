import '@nasl/types';
import JSZip from 'jszip';




/**
 * @NaslLogic
 * @title 查询pom文件内容
 * @description 查询pom文件内容
 * @param base64Str file
 * @param filename  fileName
 */

export async function extractPomPropertiesFromBase64Zip(
    base64Str: nasl.core.String,
    filename: nasl.core.String
): Promise<{
    version: nasl.core.String;
    groupId: nasl.core.String;
    artifactId: nasl.core.String;
}> {
    if (!base64Str) {
        throw new Error('Base64 字符串不能为空');
    }
    if (!filename) {
        throw new Error('文件名不能为空');
    }

    const lower = filename.toLowerCase();
    if (!lower.endsWith('.zip') && !lower.endsWith('.jar')) {
        throw new Error('文件类型错误，只支持 zip 或 jar 文件');
    }

    // 去除 data: 前缀
    const pureBase64 = base64Str.replace(/^data:.*;base64,/, '');

    // base64 -> Uint8Array
    let binaryStr: nasl.core.String;
    try {
        binaryStr = atob(pureBase64);
    } catch {
        throw new Error('Base64 解码失败，请确认输入内容是否有效');
    }

    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
    }

    // 解压 zip 文件
    let zip: JSZip;
    try {
        zip = await JSZip.loadAsync(bytes.buffer);
    } catch {
        throw new Error('解压失败，可能不是合法的 zip 或 jar 文件');
    }

    // 查找 pom.properties 文件
    let pomPath: nasl.core.String | undefined;
    zip.forEach((path) => {
        if (/^META-INF\/maven\/.+\/.+\/pom\.properties$/.test(path)) {
            pomPath = path;
        }
    });

    if (!pomPath) {
        throw new Error('未找到 pom.properties 文件');
    }

    const content = await zip.file(pomPath)!.async('string');

    // 解析内容
    const result: {
        version: nasl.core.String;
        groupId: nasl.core.String;
        artifactId: nasl.core.String;
    } = {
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
/**
 * @NaslLogic
 * @title 文件解压获取不为空目录名
 * @description 文件解压获取不为空目录名
 * @param base64Str 文件流base64
 * @param filename  文件名称
 */
export async function extractNonEmptyFoldersFromBase64(base64Str: nasl.core.String, filename: nasl.core.String): Promise<nasl.collection.List<nasl.core.String>> {

    if (!base64Str) {
        throw new Error('Base64 字符串不能为空');
    }
    if (!filename) {
        throw new Error('文件名不能为空');
    }

    const lower = filename.toLowerCase();
    if (!lower) {
        // lower.endsWith('.zip') || lower.endsWith('.jar');
        if (!lower.endsWith('.zip') && !lower.endsWith('.jar')) {
            throw new Error('文件类型错误：只支持 zip 或 jar 格式');
        }
        // throw new Error('文件类型错误：只支持 zip 或 jar 格式');
    }
    // 清理 base64 前缀
    const pureBase64 = base64Str.replace(/^data:.*;base64,/, '');


    let binaryStr: nasl.core.String;
    try {
        binaryStr = atob(pureBase64);
    } catch (err) {
        throw new Error('Base64 解码失败，请确认输入是否有效');
    }



    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
    }

    let zip: JSZip;
    try {
        zip = await JSZip.loadAsync(bytes.buffer);
    } catch (err) {
        throw new Error('解压失败，可能文件不是有效的 zip/jar 格式');
    }

    const folderSet = new Set<nasl.core.String>();
    zip.forEach((relativePath, entry) => {
        if (!entry.dir) {
            const parts = relativePath.split('/');
            parts.pop(); // 去除文件名
            let current = '';
            for (const part of parts) {
                current = current ? `${current}/${part}` : part;
                folderSet.add(current);
            }
        }
    });

    return Array.from(folderSet);
}



