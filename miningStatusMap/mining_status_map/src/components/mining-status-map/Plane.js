/******************************************************************
 ** 文件名:Plane.js  平面图代理类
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
 ;(function(root,factory) {
    if(typeof define==="function"&&define.amd) {
        define([],factory);
    } else if(typeof exports==="object") {
        module.exports=factory();
    } else {
        root.hwchart=root.hwchart||{};
        root.hwchart.toolkit=root.hwchart.toolkit||{};
        root.hwchart.toolkit.Plane=factory();
    }
}(this,function() {
    var VERSION="1.0.0";
    var zrUtil=zrender.util;
    var Eventful=zrender.Eventful;
    var isString=zrUtil.isString;
    var isObject=zrUtil.isObject;
    var isArray=zrUtil.isArray;
    var each=zrUtil.each;
    var merge=zrUtil.merge;
    var clone=zrUtil.clone;

    var DataParse=hwchart.util.DataParse;
    var TemplateParse=hwchart.util.TemplateParse;

    function Plane(dom,theme,opt) {
        Eventful.call(this);
        var me=this;
        me.fetchConfig={};
        me.mapping={};
        this.dom=isString(dom)? document.getElementById(dom):dom;
        this.chart=hwcharts.init(this.dom,theme,opt);
        this.chart.on('fetchData',function(params) {
            me.fetchConfig[params.name]=params;
            zrUtil.each(me.tpl.series,function(item) {
                if(item.name===params.name) {
                    if(me.mapping[params.name]) {
                        me.mapping[params.name].mapping.fetchData=false;
                        me.loadData(me.mapping[params.name].mapping,me.mapping[params.name].data)
                    }
                }
            })
            if(me.tpl.seriesMapping&&me.tpl.dataset) {
                me.DataParse.parse(params,function(tplData) {
                    me.TemplateParse.parseTpl(params,tplData)
                })
            }
        });

        this.chart.on('georoam',function(params) {
            me.emit('georoam',params)
        });
        this.chart.on('chartregionselected',function(area,select,option) {
            me.emit('chartregionselected',area,select,option)
        })
        this.chart.on('click','series.wellSymbol',function(params) {
            //井间距
            // if(me._isInterWell) {
            //     if(params.value){
            //         me._InterWell.coords.push(params.value);
            //     }else{
            //         me.chart.getOption().series[params.seriesIndex].data.forEach(function (item){
            //             if(item.name === params.name){
            //                 me._InterWell.coords.push(item.value);
            //             }
            //         })
            //     }
            //     if(me._InterWell.coords.length === 2 && me._InterWell.coords[0] && me._InterWell.coords[1]) {
            //         //返回井间距
            //         var len = me.getInterwellRange(me._InterWell.coords[0],me._InterWell.coords[1]);
            //         var startName = me._InterWell.startName;
            //         me._InterWell = {
            //             coords: []
            //         };
            //         //井间距
            //         me.emit('interWell',{
            //             interval: len,
            //             startName:startName,
            //             endName:params.name
            //         });
            //     } else {
            //         me._InterWell.startName = params.name;
            //     }
            // }
            me.emit('wellClick',params)
        });
        //井位移
        this.chart.on("movewell",function (params){
            me.emit("movewell", params);
        });
        this.chart.on('contextmenu',function(params) {
            me.emit('contextmenu',params);
            if(params.seriesType === "faultLine"){
                me.faultContextMenu(params);
            }else if(params.seriesType === "symbolLine"){
                me.symbolLineContextMenu(params);
            }else if(params.seriesType === "isoLine"){
                me.isoLineContextMenu(params);
            }
        })
        //请求地震剖面
        this.chart.on('sectionajax',function(url,dataSend,callBack) {
            if(url){
                var dataSend=JSON.stringify(dataSend);
                var _url=url+'/DataParser/3DSegyParser/CreatSgy';
                $.ajax({
                    url: _url,
                    type: "post",
                    data: dataSend,
                    dataType: 'json',
                    contentType: 'application/json',
                    success: function(data) {
                        if(data.result) {
                            if(data.info){
                                var res=JSON.parse(data.info);
                                me.emit('section',res);
                                if(callBack){
                                    callBack(data.info);
                                }
                            }else{
                                console.warn("数据错误");
                                if(callBack){
                                    callBack();
                                }
                            }
                        }else{
                            console.warn("数据错误");
                            if(callBack){
                                callBack();
                            }
                        }
                    },
                    error: function(returndata) {
                        alert(JSON.stringify(returndata));
                    }
                });
            }else{
                var res=JSON.parse(dataSend);
                me.emit('section',res);
            }
        })

        this.init();
    }

    Plane.prototype={
        constructor: Plane,

        defaultOption: {
            toolbox: {
                "show": false,
                padding: 0,
                "feature": {
                    "brush": {
                        "isWellMode": true,
                        "type": ["rect","polygon","clear"],
                        "zoom": false
                    },
                    clickBrush: {
                        show: true,
                        type: ["clickRect","clear"]
                    },
                    "zoom": {
                        "show": true
                    },
                    "wellFind": {
                        "show": true
                    },
                    "Connect": {
                        "show": true
                    },
                    annotation: {
                        type: ["nota",'rect','text','image']
                    },
                    "manage": {
                        "show": true
                    },
                    "restore": {},
                    "saveAsImage": {},
                    "define": {
                        "show": true,
                        "tabs": [
                            {"seriesName": "baseProperty","text": "基本属性","active": true},
                            {"seriesName": "wellSymbol","text": "井位","active": false},
                            {"seriesName": "miningIndex","text": "开采指标","active": false},
                            {"seriesName": "isoArea","text": "等值区设置","active": true}
                        ]
                    },
                    "fullscreen": {}
                },
                "items": {
                    "manage": {
                        "tabs": [
                            {
                                "id": "LayerManage",
                                "text": "图层",
                                "active": "true"
                            }
                        ]
                    }
                }
            },
            title: {
                "text": "",
                "textAlign": "center"
            },
            frameNew: {
                "show": true,
                "scale": 0.3,
                "z": 2,
                "margin": [60,60,60,60],
                "padding": 5,
                "followZoom": true,
            },
            legend: {
                show: false
            },
            scale: {
                "z": 100,
                "show": false,
                "left": "left",
                "top": "top",
                "alignToFrame": "inner",
                "scale": 0.3,
                "margin": [5,0,0,5]
            },
            compass: {
                "z": 100000,
                "show": false,
                "left": "right",
                "top": "top",
                "alignToFrame": "inner",
                "scale": 0.3,
                "margin": [5,5,0,0]
            },
            geo: [
                {
                    "map": "testMap",
                    "roam": true,
                    "zoom": 1,
                    "scaleLimit": {
                        "min": 0.5,
                        "max": 500
                    },
                    aspectScale: 1,
                    "aspectRatio": 1.618,       //宽高比
                    "lockAspectRatio": false,
                    "itemStyle": {
                        "normal": {
                            "borderColor": "rgba(26,82,231, 1)",
                            "borderWidth": 1,
                            "areaColor": "transparent",         //背景颜色
                            "shadowColor": "rgba(255, 255, 255, 0)",
                            "shadowOffsetX": -2,
                            "shadowOffsetY": 2,
                            "shadowBlur": 10
                        },
                        "emphasis": {
                            "areaColor": "transparent"          //鼠标移入背景颜色变化
                        }
                    }
                }
            ]
        },

        init: function() {
            this.template=clone(this.defaultOption);
            this.width=this.dom.clientWidth;
            this.height=this.dom.clientHeight;
            this.TemplateParse=new TemplateParse();
            this.TemplateParse.chart=this.chart;
            this.TemplateParse.geoScope={};
            this.DataParse=new DataParse(null,null,this.chart);
            this.DataParse.option={};
        },
        setGeologyAlgorithmHost: function(host) {
            this.DataParse.option=this.DataParse.option||{};
            this.DataParse.option.GeologyAlgorithmHost=host;
        },
        setDataHost: function(host) {
            this.DataParse.option=this.DataParse.option||{};
            this.DataParse.option.dataHost=host;
        },
        // 设置文件读取地址
        setCatchDataPath: function(host) {
            this.DataParse.option=this.DataParse.option||{};
            this.DataParse.option.catchDataPath=host;
        },
        setToken: function(token) {
            this.token=token;
        },

        loadTemplate: function(template) {
            var me=this;
            if(isString(template)) {
                me.tplPath=template;
            } else {
                me.tpl=clone(me.defaultOption);
                if(template.sourceType=='dfd') {
                    template=me.parseDFDTpl(template)
                }
                if(template.sourceType=='GME'){
                    template=me.parseGXFTpl(template)
                }
                each(template,function(value,key) {
                    if(!me.tpl[key]) {
                        me.tpl[key]=value;
                        return
                    }
                    if(isObject(value)) {
                        me.tpl[key]=me.tpl[key]||{}
                        merge(me.tpl[key],value,true)
                    }
                    if(isArray(value)) {
                        each(value,function(item,index) {
                            merge(me.tpl[key][index],item,true)
                        })
                    }
                });
                if(me.addTpls) {
                    me.tpl=me.TemplateParse.addTpls(me.addTpls,me.tpl)
                }
                me.chart.tpl=me.tpl;
                this.TemplateParse.initTpl(me.tpl);
                me.DataParse.tpl=zrUtil.clone(me.tpl)
            }
        },
        // 解析dfd模板
        parseDFDTpl: function(tpl) {
            var geo=tpl.geo[0];
            var width=geo.range.right-geo.range.left;
            var height=geo.range.top-geo.range.bottom;
            var geoW=geo.width;
            var _px=geoW/width;
            each(tpl.series,function(item) {
                if(item.type=='wellText') {
                    item.scale=1;
										item.maxZoom = 500;
                }
                parseDFDstyle(item)
            });
            function parseDFDstyle(obj) {
                each(obj,function(value,key) {
                    if(isObject(value)) {
                        parseDFDstyle(value)
                    } else {
                        switch(key) {
                            case 'fontSize':
                                obj[key]=value*_px;
                                break;
                            case 'width':
                                obj[key]=Math.max(value*_px,1);
                                break;
                        }
                    }
                })
            }
            return tpl;
        },
				// 解析gxf模板
				parseGXFTpl: function(tpl) {
				    var geo=tpl.geo[0];
				    var width=geo.range.right-geo.range.left;
				    var height=geo.range.top-geo.range.bottom;
				    var geoW=geo.width;
				    var _px=geoW/width;
				    each(tpl.series,function(item) {
				        if(item.type=='wellText') {
				            item.scale=1;
										item.maxZoom = 500;
				        }
				        parseGXFstyle(item)
				    });
				    function parseGXFstyle(obj) {
				        each(obj,function(value,key) {
				            if(isObject(value)) {
				                parseGXFstyle(value)
				            } else {
				                switch(key) {
				                    case 'fontSize':
				                        obj[key]=mmTopx(value);
				                        break;
				                    case 'width':
				                        //obj[key]=Math.max(mmTopx(value),1);
																obj[key]=Math.max(value,1);
				                        break;
				                }
				            }
				        })
				    }
				    return tpl;
				},
        render: function() {
            var me=this;
            if(me.tplPath) {
                this.TemplateParse.getJSON(me.tplPath,function(tpl) {
                    me.loadTemplate(tpl);
                })
            }
        },
        /**
         *
         * @param {*Object} mapping
         * @param {*Array} data
         */
        loadData: function(mapping,data) {
            var me=this;
            me.mapping=me.mapping||{};
            me.mapping[mapping.seriesName]={
                mapping: mapping,
                data: data
            }
            if(me.tpl&&me.tpl.series) {
                zrUtil.each(me.tpl.series,function(item) {
                    if(item.name==mapping.seriesName) {
                        if(mapping.fetchData) {
                            me.chart.setOption({
                                series: [{
                                    name: mapping.seriesName,
                                    fetchData: true
                                }]
                            })
                        } else {
                            var params=me.fetchConfig[item.name];
                            if(params) {
                                mapping.nameText=params.nameText||params.name;
                                mapping.num=params.seriesIndex;
                                mapping.type=params.subType;
                                mapping.params=params.params||{};
                                if(params.wellType) {
                                    mapping.wellType=params.wellType;
                                }
                                if(params.traceType) {
                                    mapping.traceType=params.traceType;
                                }
                                if(params.nodeType) {
                                    mapping.nodeType=params.nodeType;
                                }
                                if(params.indexs) {
                                    mapping.indexs=params.indexs;
                                }
                                if(params.isWithCoord) {
                                    mapping.isWithCoord=true;
                                }
                                if(params.graphicType) {
                                    mapping.graphicType=params.graphicType;
                                }
                                if(mapping.fields) {
                                    me.DataParse.parseData(mapping,data,function(tplData) {
                                        me.TemplateParse.parseTpl(params,tplData)
                                    })
                                } else if(mapping.dataType==2) {  // 使用图形算法服务
                                    var url='';
                                    var _url;
                                    if(mapping.type=='isoArea') {
                                        url='GeologyAlgorithm/ISOAlgorithm/isoarea';
                                        me.DataParse._parseGeologyAlgorithmServData(url,mapping,{},function(tplData) {
                                            me.TemplateParse.parseTpl(params,tplData)
                                        })
                                    } else if(mapping.type=='isoLine') {
                                        url='GeologyAlgorithm/ISOAlgorithm/isoline';
                                        me.DataParse._parseGeologyAlgorithmServData(url,mapping,{},function(tplData) {
                                            me.TemplateParse.parseTpl(params,tplData)
                                        })
                                    } else if(mapping.type=='seismGrid') {
                                        url='DataParser/3DSegyParser/GetData';
                                        _url='DataParser/3DSegyParser/GetCachData';
                                        mapping.params=mapping.dataSend;
                                        me.DataParse._analysisOfSeismicLineAlgorithmServiceData(url,_url,mapping,2,function(tplData) {
                                            me.TemplateParse.parseTpl(params,tplData)
                                        })
                                    }
                                    // if (!mapping.params._borderdata) {
                                    //     mapping.params._borderdata = clone(mapping.params.borderdata);
                                    // }
                                    // if (mapping.borderdata && mapping.borderdata.length > 0) {
                                    //     mapping.params.borderdata = mapping.borderdata;
                                    // } else {
                                    //     mapping.params.borderdata = mapping.params._borderdata;
                                    // }

                                    // me.DataParse._parseGeologyAlgorithmServData(url, mapping, {}, function (tplData) {
                                    //     me.TemplateParse.parseTpl(params, tplData)
                                    // })
                                } else {
                                    me.TemplateParse.parseTpl(params,{
                                        data: data,
                                        seriesName: item.name,
                                        tpl: me.tpl
                                    })
                                }
                            }
                        }

                    }
                })
            }
        },
        update: function(options) {
            this.chart.setOption(options);
        },

        getOpenlayers: function() {
            var openlayers=this.chart._model.getComponent('openlayers');
            return openlayers? openlayers.coordinateSystem:null;
        },
        /**
         * 添加井位
         * @param  {*Object} wellOption
         * {
         *  type:"wellSymbol",  固定写法
         *  name：'油井井位'  , 序列名称，可作为唯一表示
         *  isSplitGrids: true,  是否启用井位避让算法   true 启用井符号+标签避让，false 不启用 'labelGiveWay'-只有标签避让
         *  symbolSize: 15, 井位符号大小 像素值
         *  label: {    文本标签样式设置
                color: "black",  字体颜色
                show: true,   是否显示
                position: "right" 相对于井位符号的位置
            }
         * }
         */
        addWell: function(wellOption) {
            if(!wellOption.id) {
                wellOption.id=wellOption.name
            }
            this.addTpls=this.addTpl||{};
            this.addTpls.series=this.addTpls.series||[];
            this.addTpls.series.push(wellOption);
            if(this.chart._model) {
                var isHas=this.isHas(wellOption.name,this.chart.tpl.series,'name');
                if(isHas==false) {
                    this.chart.tpl.series.push(wellOption);
                } else {
                    this.chart.tpl.series[isHas]=wellOption
                }
                this.chart.setOption({
                    series: [wellOption]
                })
            }
        },
        addSeries: function(wellOption) {
            if(!wellOption.id) {
                wellOption.id=wellOption.name
            }
            this.addTpls=this.addTpl||{};
            this.addTpls.series=this.addTpls.series||[];
            this.addTpls.series.push(wellOption);
            if(this.chart._model) {
                var isHas=this.isHas(wellOption.name,this.chart.tpl.series,'name');
                if(isHas==false) {
                    this.chart.tpl.series.push(wellOption);
                } else {
                    this.chart.tpl.series[isHas]=wellOption
                }
                this.chart.setOption({
                    series: [wellOption]
                })
            }
        },
        /**
         * 添加开采指标
         * @param  {*Object} indexOption
         * {
         *  type:"miningIndex",  固定写法
         *  name：'生产数据'  , 序列名称，可作为唯一表示
         *  isSplitGrids: true,  是否启用井位避让算法   true 启用井符号+标签避让，false 不启用 'labelGiveWay'-只有标签避让
         *  wellType: '21', 显示方式  '21'——柱形开采现状图  '11'-扇形与柱形结合现状图  'text'-纯文本展示   'lclz'-累采累注图
         *  position: "leftTop",  相对井位位置
         *  tooltip: {   数据提示框样式设置
                show:true,  是否显示
                textStyle: {  文本样式
                    fontSize: 12
                }
            },
            indexs：[{   指标
                id: "cs",  唯一表示
                field: "ls",  数据中对应的字段
                name: "日产水",  显示文本
                color:"rgb(0,100,255)"  显示颜色（柱形图属性）
            }, {
                id: "cy",
                field: "ly",
                name: "日产油",
                color: "rgb(255,73,164)"
            }]
         * }
         */
        addMiningSeries: function(option) {
            if(!option.id) {
                option.id=option.name
            }
            this.addTpls=this.addTpl||{};
            this.addTpls.series=this.addTpls.series||[];
            this.addTpls.series.push(option);
            if(this.chart._model) {
                var isHas=this.isHas(option.name,this.chart.tpl.series,'name');
                if(isHas==false) {
                    this.chart.tpl.series.push(option);
                } else {
                    this.chart.tpl.series[isHas]=option
                }
                this.chart.setOption({
                    series: [option]
                })
            }
        },
        addMiningIndex: function(seriesName,indexOption) {
            if(this.chart._model) {
                var isHas=this.isHas(seriesName,this.chart.tpl.series,'name');
                if(isHas==false) {
                    vmd.alert('不存在'+seriesName+'开此指标图层');
                    return
                }
                var _series=this.chart.tpl.series[isHas];
                var _indexs=_series.indexs;
                if(this.isHas(indexOption.id,_indexs,'id')==false) {
                    _series.indexs.push(indexOption);
                }
                if(this.isHas(indexOption.id,this.fetchConfig[seriesName].indexs,'id')==false) {
                    this.fetchConfig[seriesName].indexs.push(indexOption);
                }
                this.chart.setOption({
                    series: [_series]
                })
            }
        },
        deleteIndex: function(seriesName,indexName) {
            var isHas=this.isHas(seriesName,this.chart.tpl.series,'name');
            if(isHas==false) {
                vmd.alert('不存在'+seriesName+'开此指标图层');
                return
            }
            var _indexs=this.fetchConfig[seriesName].indexs;
            for(var i=0;i<_indexs.length;i++) {
                if(_indexs[i].name==indexName) {
                    _indexs.splice(i,1);
                    i--;
                    break;
                }
            }
        },
        /**
         * 统一接口添加井位或者开采指标序列
         * @param {*Object} options
         * {
         *   series:[wellOption,indexOption]
         * }
         * wellOption,indexOption 具体参数同 addWell、addMiningIndex
         */
        addTpl: function(options) {
            this.addTpls=options;
        },
        isHas: function(taget,data,type) {
            var me=this;
            var isHas=false;
            each(data,function(item,index) {
                if(item[type]==taget) {
                    isHas=index;
                }
            })
            return isHas;
        },
        getGeoCoord: function() {
            return [[this.TemplateParse.geoScope.xMin,this.TemplateParse.geoScope.yMin],[this.TemplateParse.geoScope.xMax,this.TemplateParse.geoScope.yMax]];
        },
        /**
         * 添加井点
         * @param seriesName    需要添加井数据的井序列名称，唯一标识
         * @param data          需要添加的数据
         * data = [
         *  {
         *      well:{
         *          id: "well888",         //虚拟井的id 标识
         *          name: "well888",       //虚拟井名
         *          symbol: "11",          //虚拟井的样式
         *          isVirtual: true,       //标识能否删除,是否为虚拟井
         *          value:[18443084.296740163, 3466754.907012745],    //虚拟井的大地坐标
         *      },
         *       wellData:[
         *         {
         *            id:"well888",
         *            name:'含水',            //虚拟井附属数据的名称
         *            value:35
         *         },
         *         {
         *             id:"well888",
         *             name: "含油",
         *             value:85
         *          }
         *         ]
         *   }
         * ]
         *
         * data = {
         *          id: "well888",         //虚拟井的id 标识
         *          name: "well888",       //虚拟井名
         *          symbol: "11",          //虚拟井的样式
         *          isVirtual: true,       //标识能否删除,是否为虚拟井
         *          value:[18443084.296740163, 3466754.907012745],    //虚拟井的大地坐标
         * }
         *
         * data = {
         *      id:"well888",
         *      name: "含油",
         *      value:85,
         * }
         * @param callBack     回调函数
         */
        addVirtualWell: function(seriesName,data,callBack) {
            var me=this;
            var allWell=[];
            //获取当前实例中维护的 option 对象
            var series=me.chart.getOption();
            var seriesIndex;
            ////获取添加数据的序列下标
            each(series.series,function(_series,index) {
                if(_series.name===seriesName) {
                    seriesIndex=index;
                }
            })
            if(isArray(data)) {
                data.forEach(item => {
                    if(item.well) {
                        allWell.push(item.well);
                    }
                    if(item.wellData) {
                        //井点附属数据的添加
                        each(item.wellData,function(v) {
                            var _seriesIndex;
                            each(series.series,function(k,index) {
                                if(k.name===v.name) {
                                    _seriesIndex=index;
                                }
                            })
                            //井附属数据
                            var value=[{
                                id: v.id,
                                value: v.value
                            }]
                            me.chart.appendData({
                                seriesIndex: _seriesIndex,
                                data: value
                            });
                        })
                    }
                });
            } else {
                allWell.push(data)
            }
            //加载数据
            me.chart.appendData({
                seriesIndex: seriesIndex,
                data: allWell
            });

            if(callBack) {
                callBack()
            }

        },

        /**
         * updateIsoDraw   等值线和等值区的重绘
         * @param dependentName 依赖数据序列的序列名，唯一标识
         * @param seriesName    变更序列的序列名，唯一标识
         */
        updateIsoDraw: function(dependentName,seriesName) {
            var me=this;
            var series=me.chart.getOption();
            var res;
            each(series.series,function(_series) {
                if(_series.name===dependentName) {
                    res=JSON.stringify(_series.data);
                }
            })
            me.update({
                series: [{
                    name: seriesName,
                    _wellData: res,
                    fetchData: true
                }]
            })
        },

        /**
         * 删除虚拟井点
         * @param params    object  获取右键点击的返回数据参数  || param = {
         *                                                                  seriesName
         *                                                                  wellId:["well888","well999"]
         *                                                             }
         * @callBack callBack     回调函数
         */
        deleteVirtualWell: function(params,callBack) {
            var me=this;
            var _series=null;
            var series=me.chart.getOption();
            if(params.wellId) {  //编辑数据删除
                zrender.util.each(series.series,function(v) {
                    if(v.name&&v.name===params.seriesName) {
                        //遍历井id,删除井
                        each(params.wellId,function(id) {
                            var dataIndex=null;
                            each(v.data,function(item,index) {
                                if(item.id===id) {
                                    dataIndex=index;
                                }
                            })
                            if(dataIndex) {
                                //删除井
                                v.data.splice(dataIndex,1);
                            }
                        })
                        _series=v;
                    }
                })
            } else {  //右键点击删除
                //删除井
                series.series[params.seriesIndex].data.splice(params.dataIndex,1);
                _series=series.series[params.seriesIndex];
            }
            if(_series) {
                me.chart.setOption({
                    series: [_series]
                })
            }
            if(callBack) {
                callBack();
            }
        },

        /**
         * 修改井的生产数据(右键点击修改 || 直接编辑)
         * @param params    object  获取右键点击的返回数据参数 || 当param为false|null|""时，直接编辑数据
         * @param typeName   生产数据的名称(序列名称)
         * @param data     number 生产数据 ||  当param为false|null|""时  data = [{id,value}]
         * @param callBack  回调函数
         */
        updateWellData: function(params,typeName,data,callBack) {
            var me=this;
            var _series;
            var series=me.chart.getOption();
            if(params) {
                var allWell=[];
                //获取所有井
                allWell=series.series[params.seriesIndex].data;
                //获取井id
                var id=allWell[params.dataIndex].id;
                each(series.series,function(v) {
                    if(v.name===typeName) {
                        each(v.data,function(item) {
                            if(item.id===id) {
                                item.value=data;
                            }
                        })
                        _series=v;
                    }
                })
            } else {
                zrender.util.each(series.series,function(v) {
                    if(v.name&&v.name===typeName) {
                        each(data,function(item) {
                            each(v.data,function(_item) {
                                if(_item.id===item.id) {
                                    _item.value=item.value;
                                }
                            })
                        })
                        _series=v;
                    }
                })
            }

            if(_series) {
                me.chart.setOption({
                    series: [_series]
                })
            }
            if(callBack) {
                callBack();
            }
        },
        //返回井间距
        getInterWell:function (params){
            var me = this;
            //井间距
            if(me._isInterWell) {
                if(params.value){
                    me._InterWell.coords.push(params.value);
                }else{
                    me.chart.getOption().series[params.seriesIndex].data.forEach(function (item){
                        if(item.name === params.name){
                            me._InterWell.coords.push(item.value);
                        }
                    })
                }
                if(me._InterWell.coords.length === 2 && me._InterWell.coords[0] && me._InterWell.coords[1]) {
                    //返回井间距
                    var len = me.getInterwellRange(me._InterWell.coords[0],me._InterWell.coords[1]);
                    var startName = me._InterWell.startName;
                    me._InterWell = {
                        coords: []
                    };
                    //井间距
                    return {
                        interval: len,
                        startName:startName,
                        endName:params.name
                    }
                } else {
                    me._InterWell.startName = params.name;
                    return;
                }
            }else {
                return;
            }
        },
        //井间距
        getInterwellRange: function(v1,v2) {
            var len=zrender.vector.distance(v1,v2);
            return len
        },
        //是否开启井间距
        setInterWell: function(bool) {
            this._isInterWell=bool;
            this._InterWell={
                coords: []
            };
        },
        //修改井位置
        updateWellPoints: function (name,params,callBack){
            var Series = this.chart.getOption().series;
            var WellSymbol = null;
            Series.forEach(function (item){
                if(item.name === name){
                    WellSymbol = item;
                }
            })
            if(WellSymbol){
                WellSymbol.data.forEach(function (item){
                    if(item.id === params.id && item.name == params.name){
                        item.value = params.value;
                    }
                });
                this.chart.setOption({
                    series:[WellSymbol]
                });
                if(callBack){
                    callBack()
                }
            }
        },

        //断层右键选取 合并 显示锚点 隐藏锚点菜单
        faultContextMenu: function (params){
            var me = this;
            var series = me.chart.getOption().series;
            if(series[[params.seriesIndex]].isContextMenu){
                //存储断层数据
                if(!me.selectFaultData){
                    me.selectFaultData = [];
                }
                var faultSeting = new hwchart.dialog.FaultLineDialog();
                var data = params.data;
                var dataIndex = params.dataIndex;
                //是否可以合并
                var isAdd = false;
                //是否已经选取
                var isSelect = true;
                if(me.selectFaultData.length > 0){isAdd = true;}
                me.selectFaultData.forEach(function (item){
                    if(data.id === item.id && params.seriesIndex === item.seriesIndex){isAdd = false;isSelect = false;}
                })
                faultSeting.contextMenu(data, params.event,isAdd,isSelect,series[[params.seriesIndex]].lineStyle,function (v){
                    if(v.mark === "select"){
                        var bool = true;
                        me.selectFaultData.forEach(function (item){
                            if(item.id === data.id && params.seriesIndex === item.seriesIndex){
                                bool = false;
                            }
                        });
                        if(bool){
                            me.selectFaultData.push({
                                id:data.id,
                                seriesIndex:params.seriesIndex,
                                coords:data.coords
                            })
                        }
                    }else if(v.mark === "add"){
                        //属性设置
                        data.faultType = v.faultType;
                        data.wallType = v.wallType;
                        //合并数据
                        me.selectFaultData.forEach(function (item){
                            //加载坐标
                            each(item.coords,function (t){
                                data.coords.push(t);
                            })
                            //删除选取的断层数据
                            var _dataIndex = null;
                            each(series[item.seriesIndex].data,function (n,i){
                                if(n.id === item.id){
                                    _dataIndex = i;
                                }
                            });
                            if(_dataIndex === 0 || _dataIndex){
                                series[item.seriesIndex].data.splice(_dataIndex,1);
                            }
                        })
                        each(series[params.seriesIndex].data,function (item,index){
                            if(data.id === item.id){
                                dataIndex = index;
                            }
                        });
                        series[params.seriesIndex].data.splice(dataIndex,1,data);
                        series[params.seriesIndex].lineStyle.type = v.lineType;
                        me.chart.setOption({
                            series: series
                        });
                        //选取合并序列
                        var updateSeries = {};
                        me.selectFaultData.push({
                            id:data.id,
                            seriesIndex:params.seriesIndex,
                            coords:data.coords
                        })
                        each(me.selectFaultData,function(t){
                            if(!updateSeries[series[t.seriesIndex].name]){
                                updateSeries[series[t.seriesIndex].name] = {
                                    name:series[t.seriesIndex].name,
                                    data:series[t.seriesIndex].data
                                };
                            }
                        })

                        me.emit("faultcontextmenu", updateSeries);
                        me.selectFaultData = [];

                    }else if(v.mark === "set"){
                        data.faultType = v.faultType;
                        data.wallType = v.wallType;
                        series[params.seriesIndex].data[dataIndex] = data;
                        if(!series[params.seriesIndex].lineStyle){
                            series[params.seriesIndex].lineStyle = {};
                        }
                        if(v.lineType == "upLineStyle" || v.lineType == "antiLineStyle" || v.lineType == "downLineStyle"){
                            series[params.seriesIndex].lineStyle.type = "faultLine";
                        }else {
                            series[params.seriesIndex].lineStyle.type = v.lineType;
                        }
                        me.chart.setOption({
                            series: [series[params.seriesIndex]]
                        })
                        me.emit("faultcontextmenu", {
                            name: series[params.seriesIndex].name,
                            data: series[params.seriesIndex].data
                        })
                    }else if(v.mark === "display"){
                        //显示锚点
                        data.displayAnchor = 1;
                        series[params.seriesIndex].data[dataIndex] = data;
                        me.chart.setOption({
                            series: [series[params.seriesIndex]]
                        })
                    }else if(v.mark === "hide"){
                        //显示锚点
                        data.displayAnchor = 0;
                        series[params.seriesIndex].data[dataIndex] = data;
                        me.chart.setOption({
                            series: [series[params.seriesIndex]]
                        })
                    }
                })
            }
        },
        //符号线右键，变换为断层
        symbolLineContextMenu:function (params){
            var me = this;
            var series = me.chart.getOption().series[params.seriesIndex];
            if(series.isContextMenu){
                if(!series.lineStyle){
                    series.lineStyle = {};
                }
                var faultSeting = new hwchart.dialog.FaultLineDialog();
                faultSeting.lineContextMenu(params.data,params.event,series,"symbolLine",function (v){
                    series.type = 'faultLine';
                    series.data.forEach(function (item,index){
                        item.wallType = v.wallType;
                        item.faultType = v.faultType;
                    });
                    if(v.lineType == "upLineStyle" || v.lineType == "antiLineStyle" || v.lineType == "downLineStyle"){
                        series.lineStyle.type = "faultLine";
                    }else {
                        series.lineStyle.type = v.lineType;
                    }
                    series.fetchData = true;
                    me.chart.setOption({
                        series:[series]
                    });
                    me.emit("faultcontextmenu", {
                        name:series.name,
                        data:series.data
                    });
                })
            }
        },
        //等高线右键，添加断层、断盘
        isoLineContextMenu:function (params){
            var me = this;
            var series = me.chart.getOption().series[params.seriesIndex];
            if(series.isContextMenu){
                var faultSeting = new hwchart.dialog.FaultLineDialog();
                faultSeting.lineContextMenu(params.data,params.event,series,"isoLine",function (v){
                    var data = series.data || [];
                    each(data,function (t){
                         t.faultType = v.faultType;
                         t.wallType = v.wallType;
                    })
                    series.data = data;
                    me.chart.setOption({
                        series:[series]
                    })
                    me.emit("faultcontextmenu", {
                        name:series.name,
                        data:series.data
                    });
                })
            }
        },

        events: [],
        on: function(name,fn) {
            this.events[name]=this.events[name]||[]
            //将回调方法存入数组中
            this.events[name].push(fn)
        },
        emit: function(name,a,b,c,d,e,f) {
            if(this.events[name]) {
                //遍历数组存入的对象
                this.events[name].forEach(function(cb) {
                    cb(a,b,c,d,e,f)
                })
            }
        },
        dataToPoint: function(data) {
            var coordSys=this.chart._api.getCoordinateSystems()[0];
            return coordSys.dataToPoint(data);
        },
        pointToData: function(point) {
            var coordSys=this.chart._api.getCoordinateSystems()[0];
            return coordSys.pointToData(point);
        },

    }
		zrUtil.mixin(Plane,Eventful);
		/*
		 * 毫米转像素
		*/
		function mmTopx(value,ifHori) {
		    var me=this;
		    var inch=value/25.4;
		    var c_value=inch*getDPI()[1];
		    if(ifHori) {
		        c_value=inch*getDPI()[0];
		    }
		    return c_value;
		}
		
		/*
		 * 获取DPI
		*/
		function getDPI() {
		    var arrDPI=new Array();
		    if(window.screen.deviceXDPI!=undefined) {
		        arrDPI[0]=window.screen.deviceXDPI;
		        arrDPI[1]=window.screen.deviceYDPI;
		    } else {
		        var tmpNode=document.createElement("DIV");
		        tmpNode.style.cssText="width:1in;height:1in;position:absolute;left:0px;top:0px;z-index:99;visibility:hidden";
		        document.body.appendChild(tmpNode);
		        arrDPI[0]=parseInt(tmpNode.offsetWidth);
		        arrDPI[1]=parseInt(tmpNode.offsetHeight);
		        tmpNode.parentNode.removeChild(tmpNode);
		    }
		    return arrDPI;
		}
		
    if(window.hwchart.commonAPI) {
        zrUtil.mixin(Plane,window.hwchart.commonAPI());
    }
    window.Plane = Plane;
}))
