import React,{Component} from "react";
import HttpPost, {UploadProps} from "../../../utils/request";
import * as ui from 'antd'
import SmsLayout from "../SmsLayout"
import * as load from "../../../utils/loading";

const {Option} = ui.Select
const {TextArea} =ui.Input

export default class Buckets extends Component{
    constructor() {
        super();
        this.state = {
            tableData: [],
            tablePage: {total: 0,currPage:1},
            tableLoad: false,
            searchKey: {},
            editShow: false,
            editCurr: {},
            endpoints: []
        }
    }
    componentDidMount() {
        this.loadEndpoints()
        this.GetTable()
    }

    /**
     * 数据提交
     * @param values
     */
    handle=(values)=>{
        let that = this;
        if (Object.keys(that.state.editCurr).length > 0) {
            values.id = that.state.editCurr.id;
        }
        load.Loading();
        HttpPost("/service/storagebucketcreate",values).then(resp=>{
            load.HasLoaded();
            if (resp.data.code===200){
                if(resp.data.data.code === 200){
                    ui.message.success("存储节点信息提交成功")
                    this.setState({
                        editShow: false,
                        editCurr: {}
                    })
                    this.GetTable(1)
                } else {
                    ui.message.warning(resp.data.data.msg)
                }
            }else {
                ui.message.error(resp.data.msg)
            }
        })
    }
    /**
     * 发起搜索
     * @param params
     * @constructor
     */
    MakeSearch=(params)=>{
        console.log(params)
        this.setState({
            searchKey: params
        })
        var that = this
        setTimeout(function () {
            that.GetTable()
        },200)
    }
    /**
     * 签名列表
     * @param pageNumber
     Object.assign(para, that.state.keywords)
     * @param pageSize
     * @constructor
     */
    GetTable=(pageNumber=1,pageSize=20)=>{
        let that = this;
        let para = {};
        para.pageNumber = pageNumber;
        para.pageSize = pageSize;
        that.setState({
            tableLoad: true
        })
        Object.assign(para,that.state.searchKey)
        HttpPost('/service/storagebucketlist',para).then(function (resp) {
            that.setState({
                tableLoad: false
            })
            var curr = {
                total: resp.data.data.total,
                currPage: pageNumber
            }
            that.setState({
                tableData: resp.data.data.data,
                tablePage: curr
            })
        })
    }
    /**
     * 加载节点
     */
    loadEndpoints(){
        let that = this;
        let para = {};
        para.pageNumber = 1;
        para.pageSize = 2000;
        HttpPost('/service/storageendpointpage',para).then(function (resp) {
            that.setState({
                endpoints: resp.data.data.data,
            })
        })
    }
    render() {
        var that = this
        var columns = [
            {
                title: "ID",
                dataIndex: "id"
            },
            {
                title: "存储桶名称",
                dataIndex: "name"
            },
            {
                title: "节点",
                key: "id",
                render: function (value, row, index) {
                    return row.provider.name
                }
            },
            {
                title: "状态",
                key: 'id',
                render: function (value, row, index) {
                    return (
                        <ui.Button type={"primary"} shape={"circle"}>
                            {row.state ? '是' : '否'}
                        </ui.Button>
                    )
                }
            },
            {
                title: "节点管理",
                key: "id",
                align: "right",
                fixed: 'right',
                render: function (value, row, index) {
                    var dd = JSON.parse(JSON.stringify(row))
                    return (
                        <span>
                           <ui.Button type={"link"}>属性</ui.Button>
                       </span>

                    )
                }
            }
        ]
        return (
            <div style={{padding:"26px"}}>
                <ui.PageHeader title="存储桶管理" subTitle="对存储桶进行配置与进行文件管理" extra={[
                    <ui.Button  key="1" type="primary" shape="round" onClick={()=>{
                        that.setState({
                            editCurr: {},
                            editShow: true,
                            currEndpointKey: null
                        })
                    }}>新增存储桶</ui.Button>
                ]}/>
                <div style={{marginTop:'22px'}}>
                    <ui.Form onFinish={that.MakeSearch} layout={"inline"}>
                        <ui.Form.Item label={"存储桶名称"} name={"name__contains"}>
                            <ui.Input placeholder={"请输入存储桶户名称"}/>
                        </ui.Form.Item>
                        <ui.Form.Item>
                            <ui.Button type={"primary"} htmlType={"submit"}>存储桶搜索</ui.Button>
                        </ui.Form.Item>
                    </ui.Form>
                </div>
                <div style={{marginTop:'22px'}}>
                    <ui.Table
                        rowKey="id"
                        dataSource={this.state.tableData}
                        columns={columns}
                        loading={this.state.tableLoad}
                        pagination={{total:this.state.tablePage.total,defaultPageSize:20,defaultCurrent:this.state.tablePage.currPage,onChange:this.getTablePage}}/>
                </div>
                <ui.Modal visible={that.state.editShow} title={'存储桶管理'} onCancel={()=>{
                    that.setState({
                        editCurr: {},
                        editShow: false,
                        currEndpointKey: null
                    })
                }} footer={null} destroyOnClose>
                    <ui.Form onFinish={that.handle} labelCol={{span:24}} labelAlign={"left"}>
                        <ui.Form.Item label={"节点名称"} name={"name"}
                                      help={"必须使用英文,若亚马逊需绑定域名 ,则使用相应绑定域名"}
                                      rules={[{required:true,message:'请输入节点名称'}]}
                                      initialValue={this.state.editCurr.name}>
                            <ui.Input placeholder={"请输入节点名称..."}/>
                        </ui.Form.Item>
                        <ui.Form.Item label={"访问权限"} name={"authority"}
                                      rules={[{required:true,message:'请选择合适的权限'}]}
                                      initialValue={this.state.editCurr.authority}>
                            <ui.Radio.Group defaultValue={this.state.editCurr.authority}>
                                <ui.Radio value={"private"}>私有读写</ui.Radio>
                                <ui.Radio value={"public-read"}>公有读私有写</ui.Radio>
                                <ui.Radio value={"public-read-write"}>公有读写</ui.Radio>
                            </ui.Radio.Group>
                        </ui.Form.Item>
                        <ui.Form.Item label={"节点"} name={"provider"} rules={[{required:true,message:'请选择相应的节点'}]} initialValue={that.state.editCurr.provider ? that.state.editCurr.provider.id : null}>
                            <ui.Select placeholder={"请选择相应的节点"}>
                                {that.state.endpoints.map(gp=>{
                                    return (
                                        <Option key={gp.id} value={gp.id}>{gp.name}</Option>
                                    )
                                })}
                            </ui.Select>
                        </ui.Form.Item>
                        <ui.Form.Item>
                            <ui.Button htmlType={"submit"} type={"primary"} block>提交存储桶信息</ui.Button>
                        </ui.Form.Item>
                    </ui.Form>
                </ui.Modal>
            </div>
        );
    }
}