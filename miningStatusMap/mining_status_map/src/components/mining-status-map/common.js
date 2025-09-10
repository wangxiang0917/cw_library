import {
    Loading
} from 'element-ui';
import {pinyin} from 'pinyin-pro';

/**
 * 自定义的无分类的工具函数库
 */

export default {
    parseURL(url) {
        var a = document.createElement('a');
        a.href = url;
        return {
            source: url,
            protocol: a.protocol.replace(':', ''),
            host: a.hostname,
            port: a.port,
            query: a.search,
            origin:a.protocol.replace(':', '')+ '://' + a.hostname+((a.port !== '')?':'+a.port:''),
            params: (function () {
                var ret = {},
                    seg = a.search.replace(/^\?/, '').split('&'),
                    len = seg.length, i = 0, s;
                for (; i < len; i++) {
                    if (!seg[i]) {
                        continue;
                    }
                    s = seg[i].split('=');
                    ret[s[0]] = s[1];
                }
                return ret;
            })(),
            file: (a.pathname.match(/\/([^\/?#]+)$/i) || [, ''])[1],
            hash: a.hash.replace('#', ''),
            path: a.pathname.replace(/^([^\/])/, '/$1'),
            relative: (a.href.match(/tps?:\/\/[^\/]+(.+)/) || [, ''])[1],
            segments: a.pathname.replace(/^\//, '').split('/')
        };
    },
    /**
     * 根据ID获取对应dom元素的高度（若存在padding则需要手动减去padding值）
     * @param id
     * @return {number}
     */
    getDomHeightById(id) {
        return document.getElementById(id).offsetHeight;
    },
    /**
     * 根据ID获取对应dom元素的宽度（若存在padding则需要手动减去padding值）
     * @param id
     * @return {number}
     */
    getDomWidthById(id) {
        return document.getElementById(id).offsetWidth;
    },
    /**
     * 获取页面高度 单位 PX
     * @return {number}
     */
    getDocumentHeight() {
        return window.innerHeight;
    },
    /**
     * 获取页面宽度 单位 PX
     * @return {number}
     */
    getDocumentWidth() {
        return window.innerWidth;
    },
    /**
     * 获取一维树数据的所有父节点
     * @param data
     * @param child
     * @param idField
     * @param pidField
     * @param res
     * @param level
     * @return {*[]}
     */
    getParent(data, child, idField, pidField, res, level) {
        if (!child) {
            return;
        }
        if (!res) {
            res = [];
        }
        if (!level) {
            level = 0;
        }
        if (level === 0) {
            for (var j = 0; j < data.length; j++) {
                if (data[j][idField] === child[idField]) {
                    res.push(data[j]);
                }
            }
        }
        // debugger
        for (var i = 0; i < data.length; i++) {
            if (data[i][idField] === child[pidField]) {
                level += 1;
                res.push(data[i]);
                if (data[i][pidField] !== '0') {
                    this.getParent(data, data[i], idField, pidField, res, level);
                }
            }
        }
        return res;
    },
    /**
     * 将一维树数据处理成树状数据
     * @param data  //被处理的数据
     * @param pid   //跟节点pid 默认是0
     * @param idField  //节点ID
     * @param pidField  //节点父ID
     * @return {[]}
     */
    createTree(data, pid, idField, pidField) {
        if (!pid) {
            pid = '0'
        }
        const children = []
        for (const item of data) {
            if (pid === item[pidField]) {
                const temp = this.createTree(data, item[idField], idField, pidField)
                if (temp.length > 0) {
                    item.children = temp;
                    children.push(item);
                } else {
                    children.push(item);
                }
            }
        }
        return children
    },
    /**
     * 对象转查询字符串
     * @param obj
     * @return {string}
     */
    objToQuery(obj) {
        let query = ''
        if (typeof obj === 'object') {
            for (let key in obj) {
                query += key + '=' + obj[key] + '&'
            }
        }
        return query.slice(0, -1)
    },
    /**
     * 获取录井前缀
     * @return {string}
     */
    getPathPrefix() {
        return window.pConf.runDir + '#';
    },
    /**
     * 获取指定长度的随机字符串
     * @param len
     * @return {string}
     */
    randomString(len) {
        len = len || 32;
        var chars = 'ABCDEFGHJKMNPQRSTWXYZabcdefhijkmnprstwxyz2345678';
        /****默认去掉了容易混淆的字符oOLl,9gq,Vv,Uu,I1****/
        var maxPos = chars.length;
        var pwd = '';
        for (var i = 0; i < len; i++) {
            pwd += chars.charAt(Math.floor(Math.random() * maxPos));
        }
        return pwd;
    },
    /**
     * 将对象转换为queryString
     * @param param
     * @return {string}
     */
    parseParam(param) {
        return JSON.stringify(param).replace(/:/g, '=').replace(/,/g, '&').replace(/{/g, '').replace(/}/g, '').replace(
            /"/g, '');
    },
    /**
     * 获取页面传递过来的参数
     * @param {string} name 参数名
     */
    getQueryString(name) {
        let reg = new RegExp("(^|&)" + name + "=([^&]*)(&|$)", "i")
        let r = window.location.search.substr(1).match(reg); //获取url中"?"符后的字符串并正则匹配
        let context = ""
        if (r != null)
            context = r[2]
        reg = null
        r = null
        return context == null || context === "" || context === "undefined" ? "" : context
    },
    /**
     * 加载层控制器
     * @param loadTips
     */
    loadingManager(loadTips) {
        let loadingTips = loadTips || "数据加载中，请稍后...";
        let tempMask = null
        return {
            taskCount: 0,
            beginTask: function () {
                this.taskCount++;
                if (this.taskCount == 1) {
                    this.onTaskBegin();
                }
            },
            endTask: function () {
                if (this.taskCount > 0) {
                    this.taskCount--;
                }
                if (this.taskCount <= 0) {
                    this.onAllTaskEnd();
                }
            },
            onAllTaskEnd: function () {
                console.log(tempMask);
                if (tempMask) {
                    tempMask.close();
                }
            },
            onTaskBegin: function () {
                if (!tempMask) {
                    tempMask = Loading.service({
                        lock: true,
                        text: loadingTips,
                        spinner: 'el-icon-loading',
                        background: 'rgba(0, 0, 0, 0.7)'
                    });
                }
            }
        }

    },
    /**
     * 获取当前日期
     * @param fmt 格式串
     * @param num 偏移天数
     * @param date 日期
     */
    getCurrentDate(fmt, num, date) {
        let myDate = new Date();
        if (date) {
            myDate = new Date(date);
        }

        if (num) {
            myDate.setTime(myDate.getTime() + num * 24 * 60 * 60 * 1000);
        }

        const o = {
            "M+": myDate.getMonth() + 1, //月份
            "d+": myDate.getDate(), //日
            "h+": myDate.getHours(), //小时
            "m+": myDate.getMinutes(), //分
            "s+": myDate.getSeconds(), //秒
            "q+": Math.floor((myDate.getMonth() + 3) / 3), //季度
            "S": myDate.getMilliseconds() //毫秒
        };
        if (/(y+)/.test(fmt)) fmt = fmt.replace(RegExp.$1, (myDate.getFullYear() + "").substr(4 - RegExp.$1.length));
        for (const k in o)
            if (new RegExp("(" + k + ")").test(fmt)) fmt = fmt.replace(RegExp.$1, (RegExp.$1.length === 1) ? (o[k]) : (("00" + o[k]).substr(("" + o[k]).length)));
        return fmt;
    },
    /**
     * 获取年月
     * @param format 格式，%Y-%M
     * @param yearMonth 年月值
     * @param addMonth 加减月份数量
     */
    getMonthYM(format, yearMonth, addMonth) {
        let curDate = new Date();  //当前日期
        if (yearMonth) {
            if (yearMonth.indexOf("-") === -1) {
                yearMonth = yearMonth.substring(0, 4) + "-" + yearMonth.substring(4, 6);
            }
            curDate = new Date(yearMonth);
        }
        let year = curDate.getFullYear();
        let month = curDate.getMonth() + 1;
        if (addMonth) {
            if (addMonth > 0) {
                month += addMonth;
                if (month > 12) {
                    month -= 12;
                    year++;
                }
            } else {
                addMonth = Math.abs(addMonth);
                if (month > addMonth)
                    month = month - addMonth;
                else {
                    month = month + 12 - addMonth;
                    year--;
                }
            }
        }
        const monthOri = month;
        let _month = month.toString();
        if (month >= 0 && month < 10)
            _month = "0" + month;

        let retNy;
        if (format) {
            retNy = format.replace("%Y", year).replace("%M", _month).replace("%m", monthOri);
        } else
            retNy = year + "-" + month;
        return retNy;
    },
    /**
     * xxxx-xx-xxxxxx:xx:xx+xx:xx 时间转换方法
     * fmt 时间格式
     * date 时间
     *
     */
    dateFormat(fmt, date) {
        let ret = "";
        date = new Date(date);
        const opt = {
            'Y+': date.getFullYear().toString(), // 年
            'm+': (date.getMonth() + 1).toString(), // 月
            'd+': date.getDate().toString(), // 日
            'H+': date.getHours().toString(), // 时
            'M+': date.getMinutes().toString(), // 分
            'S+': date.getSeconds().toString() // 秒
            // 有其他格式化字符需求可以继续添加，必须转化成字符串
        }
        for (let k in opt) {
            ret = new RegExp('(' + k + ')').exec(fmt)
            if (ret) {
                fmt = fmt.replace(
                    ret[1],
                    ret[1].length == 1 ? opt[k] : opt[k].padStart(ret[1].length, '0')
                )
            }
        }
        return fmt
    },
    /**
     * 列表按首字母排序
     * @param arr 数组
     *@param keyword 字段名
     *
     */
    formatList(arr, keyword, callback) {
        let newArr1 = [];
        let tempArr = [];
        let reg = /\b(\w)|\s(\w)/g;
        let k = 0;
        let firstWord = pinyin(arr[0][keyword]).charAt(0).toUpperCase();//获取第一个分类字母
        for (var i = 0; i < arr.length; i++) {
            var itemK = pinyin(arr[i][keyword]).replace(reg, m => m.toUpperCase());//首字母大写
            itemK = itemK.charAt(0);
            arr[i].sort = itemK;
        }

        arr.sort((a, b) => a.sort.localeCompare(b.sort));


        arr.map((v) => {
            if (firstWord == v.sort) {
                tempArr.push(v);
                newArr1[k] = {
                    name: firstWord,
                    children: tempArr,
                    leveltype:'class',
                    id:this.randomString()
                }
            } else {
                //这里循环到这表示已经第二个字母了
                firstWord = v.sort;//设置第二字母
                tempArr = [];//把之前的清除掉
                tempArr.push(v);//添加第一个
                newArr1[++k] = {//自增
                    name: firstWord,
                    children: tempArr,
                    leveltype:'class',
                    id:this.randomString()
                }
            }
        });
        callback && callback(newArr1, arr);
    },
    /**
     * 判断数据类型
     * @param {string} type 参数名
     */
    getDataType(type) {
        let surType = 'string'
        let dataType = window.projectConfig.tableDataManageConfig.dataType || window.projectConfig.tableDataManageConfig.serviceType
        type = type.toLowerCase()
        dataType.string.forEach(e => {
            if (e.toLowerCase() == type) {
                surType = 'string'
            }
        })
        dataType.decimal.forEach(e => {
            if (e.toLowerCase() == type) {
                surType = 'decimal'
            }
        })
        dataType.datetime.forEach(e => {
            if (e.toLowerCase() == type) {
                surType = 'datetime'
            }
        })
        dataType.blob.forEach(e => {
            if (e.toLowerCase() == type) {
                surType = 'blob'
            }
        })
        dataType.clob.forEach(e => {
            if (e.toLowerCase() == type) {
                surType = 'clob'
            }
        })
        return surType
    },
    /**
     * 在字符串指定位置插入字符串
     * @param {*} orgStr 原始字符串
     * @param {*} index 插入位置
     * @param {*} str 要插入的字符串
     * @returns 
     */
    insertStr (orgStr, index, str) {
        return orgStr.substring(0, index) + str + orgStr.substring(index + 1)
    },
    


}
