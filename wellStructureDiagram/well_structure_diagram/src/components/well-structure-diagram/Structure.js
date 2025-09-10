/******************************************************************
 ** 文件名:Structure.js  井身结构代理类
 ** Copyright (c) 2020 汉威公司技术研究院
 ** 创建人:hangnana
 ** 日 期:2021/02/27
 ** 版 本:1.0
 *
 *
 ** 修改人:huagnnana
 ** 修改日 期:2023/03/17
 ** 描 述:
 ** 版 本:1.0
 ******************************************************************/

;(function (root, factory) {
    if (typeof define === "function" && define.amd) {
        define([], factory);
    } else if (typeof exports === "object") {
        module.exports = factory();
    } else {
        root.hwchart = root.hwchart || {};
        root.hwchart.toolkit = root.hwchart.toolkit || {};
        root.hwchart.toolkit.Structure = factory();
    }
}(this, function () {

    var VERSION = "1.0.0";
    var Eventful = zrender.Eventful;
    var zrUtil = zrender.util;
    var isObject = zrUtil.isObject;
    var isArray = zrUtil.isArray;
    var each = zrUtil.each;
    var merge = zrUtil.merge;
    var clone = zrUtil.clone;
    var DataParse = hwchart.util.DataParse;
    var Structure = function (dom, theme, opt) {
        //'use strict';
        dom = zrender.util.isString(dom) ? document.getElementById(dom) : dom;
        this.chart = chart = hwcharts.init(dom);
        this.DataParse = new DataParse(null, null, this.chart);
    }
    Structure.prototype = {
        constructor: Structure,
        defaultOption: {
            title: {
                top: 0,
                text: ""
            },
            trajectory: [{ //轨迹坐标系，可用于井身结构图和测井曲线区，每个轨迹坐标系有一个横轴和一个纵轴
                padding: [0, 0, 0, 0],
                wellType: "11",
            }],
            series: [{
                name: "",
                type: 'wellGraph',
                coordinateSystem: 'trajectory2d', // 坐标系
                trajectoryIndex: 0,
                drill: {
                    format:"{name} {size}mm x {bottom}m",
                    lineStyle: {
                        color: "black",
                        width: 2,
                        type: "dashed" // 'solid', 'dashed', 'dotted'
                    }
                },
                casing: {
                    lineStyle: {
                        color: "black",
                        width: 2,
                        type: "solid" // 'solid', 'dashed', 'dotted'
                    },
                    fillStyle: {
                        type: 2, // 0: 无填充， 1: 纯色填充， 2: 渐变填充
                        color: []
                    }
                },
                tubing: {
                    lineStyle: {
                        color: "black",
                        width: 2,
                        type: "solid" // 'solid', 'dashed', 'dotted'
                    },
                    fillStyle: {
                        type: 2, // 0: 无填充， 1: 纯色填充， 2: 渐变填充
                        color: []
                    }
                },
                rod: {
                    lineStyle: {
                        color: "black",
                        width: 2,
                        type: "solid" // 'solid', 'dashed', 'dotted'
                    },
                    fillStyle: {
                        type: 0, // 0: 无填充， 1: 纯色填充， 2: 渐变填充
                        color: []
                    }
                },
                layer: {
                    style: 1, // 0:上下标注层位顶深、底深， 1:顶深/底深以标注形式展示
                    fillStyle: "", // 填充样式，便于层位填充岩性、射孔样式的扩展；
                    textStyle: {
                        color: "black",
                        textLineHeight: 16,
                        fontSize: 12
                    }
                },
                annotation: {
                    position: "both", //标注管柱图的左边还是右边
                    hiddens: {
                        // types: ["casing", "tubing"],
                        // ids: ["G-YB001"]
                    },
                    label: {
                        format: "{name} {bottom}m",
                        textPosition: "bottom", // inside|end 标签文本是在线上还是线端
                        align: "left",
                        verticalAlign: "bottom", //top|middle|bottom
                        textStyle: {
                            textLineHeight: 18,
                            fontSize: 12
                        }
                    },
                    lineStyle: {
                        color: "#000",
                        type: "solid",
                        width: 1
                    }
                },
                data: []
            }]
        },
        // 加载数据
        loadTemplate1: function (tpl) {
            var me = this;
            zrender.util.each(tpl, function (value, key) {
                if (key === "series") {
                    me.tpl.series = me.mergeSeries(me.tpl.series, value);
                } else {
                    me.tpl[key] = zrender.util.merge(me.tpl[key], value, true)
                }
            })
        },
        loadTemplate: function (template) {
            var me = this;
            me.tpl = clone(me.defaultOption)
            each(template, function (value, key) {
                if (isObject(value)) {
                    me.tpl[key] = me.tpl[key] || {}
                    merge(me.tpl[key], value, true)
                }
                if (isArray(value)) {
                    each(value, function (item, index) {
                        merge(me.tpl[key][index], item, true)
                    })
                }
            })
            me.handelTpl();
            // me.chart.setOption(me.tpl, true)
        },

        handelTpl: function () {
            var me = this;
            var tpl = me.tpl;
        },
        /**
         * 井类型
         * 11：直井   |
         * 23：水平井 L
         * 25：斜直井 丿
         * 28：侧钻井 丿|
         * 29: 侧钻水平井 |L
         * 90：根据轨迹生成的井
         */
        setWellType: function (wellType) {
            this.tpl.trajectory[0].wellType = wellType;
        },
        setPadding: function (padding) {
            this.tpl.trajectory[0].padding = padding;
        },
        //设置井轨迹数据，侧钻井或斜井时需要井口（head）、造斜点(kop)、靶点(targetA、targetB)、尾点(tail)的数据
        setTraceData: function (data) {
            this.tpl.trajectory[0].data = data;
        },

        dispose: function () {
            this.chart.dispose();
        },

        setLayerStyle: function (style) {
            this.tpl.series[0].layer = zrender.util.merge(style, this.tpl.series[0].layer);
        },

        setCasingStyle: function (style) {
            this.tpl.series[0].casing = zrender.util.merge(style, this.tpl.series[0].casing);
        },

        setDrillStyle: function (style) {
            this.tpl.series[0].drill = zrender.util.merge(style, this.tpl.series[0].drill);
        },

        setRodStyle: function (style) {
            this.tpl.series[0].rod = zrender.util.merge(style, this.tpl.series[0].rod);
        },

        setTubingStyle: function (style) {
            this.tpl.series[0].tubing = zrender.util.merge(style, this.tpl.series[0].tubing);
        },

        registerConfigs: function (configs) {
            hwcharts.registerConfigs(configs);
        },

        setAnnotationStyle: function (style) {
            this.tpl.series[0].annotation = zrender.util.merge(style, this.tpl.series[0].annotation);
        },

        hiddenAnnotationByType: function (types) {
            this.tpl.series[0].annotation.hiddens.types = types;
        },

        hiddenAnnotationById: function (ids) {
            this.tpl.series[0].annotation.hiddens.ids = ids;
        },

        loadData: function (data) {
            // this.DataParse.parseWellGraphDsData(data, this.tpl);
            var me = this;
            if(me.tpl.series){
                me.tpl.series[0].data = data;
                this.chart.setOption(this.tpl);
            }

        },

        render: function () {
            this.chart.setOption(this.tpl, true);
        },

        mergeSeries: function (target, source,) {
            var me = this;
            zrender.util.each(source, function (value, key) {
                if (key == "children") {
                    zrender.util.each(value, function (item, index) {
                        target[key][index] = zrender.util.merge(target[key][index], item, true)
                    })
                } else {
                    target[key] = zrender.util.merge(target[key], value, true)
                }
            })
            return target;
        }
    }
    zrUtil.mixin(Structure, Eventful);
    if (window.hwchart.commonAPI) {
        zrUtil.mixin(Structure, window.hwchart.commonAPI());
    }
    return Structure;
}))
