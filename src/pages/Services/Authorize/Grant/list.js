import React from "react";
import * as UI from 'antd'
import { PageHeader } from '@ant-design/pro-layout'
import "./group.css"
import HttpPost from "../../../../utils/request";
import { Loading, HasLoaded, LoadingStart, LoadingEnded } from '../../../../utils/loading'
import {DateFormat} from "../../../../utils/tools"
import apis from "../../../../utils/apis";

const {Search,TextArea} =UI.Input;
export default class GrantList extends React.Component{
    constructor(props) {
        super(props);
        this.state={
            tableData: [],
            tablePage: {total: 0,currPage:1},
            tableLoad: false,
            searchKey: {},
            group: [],
            grant: [],
            editGrantCurr: {},
            editGrantShow: false,
            grantFields: [],
            property: {},
            selectGrant: {},
            companys: [],
            companySearching: null,
            refGrant: [],
            populateTimer: null
        }
        this.formRef = React.createRef();
    }
    componentDidMount() {
        this.GetGrantGroups();
        this.GetGrants();
        this.getTablePage(1);
        this.companySync()
    }

    componentDidUpdate(prevProps, prevState) {
        if (!prevState.editGrantShow && this.state.editGrantShow && this.state.editGrantCurr && this.state.editGrantCurr.id !== undefined) {
            this.populateEditForm(this.state.editGrantCurr);
        }
    }

    populateEditForm = (row) => {
        if (this.state.populateTimer) {
            clearInterval(this.state.populateTimer);
        }
        const coreFields = ['id', 'grant', 'group', 'name', 'company', 'ref_primary_key'];
        const values = {
            name: row.name,
            grant: row.grant,
            group: row.group,
        };
        if (row.company) {
            values.company = row.company;
        }
        if (row.ref_primary_key) {
            values.ref_primary_key = row.ref_primary_key;
        }
        if (row.property) {
            try {
                const property = JSON.parse(row.property);
                Object.keys(property).forEach(key => {
                    if (!coreFields.includes(key)) {
                        values[key] = property[key];
                    }
                });
            } catch (e) {}
        }
        const maxWait = 500;
        const interval = 40;
        let waited = 0;
        const timer = setInterval(() => {
            if (this.formRef.current || waited >= maxWait) {
                clearInterval(timer);
                this.setState({ populateTimer: null });
                if (this.formRef.current) {
                    this.formRef.current.setFieldsValue(values);
                }
            }
            waited += interval;
        }, interval);
        this.setState({ populateTimer: timer });
    }

    handleGrantChange = (grantId) => {
        let id = typeof grantId === 'string' ? parseInt(grantId, 10) : grantId;
        let currentGrant = (this.state.grant || []).filter(item => item.id === id)[0];
        this.setState({
            selectGrant: currentGrant || {},
            grantFields: [],
            refGrant: []
        });
        if (currentGrant) {
            if (currentGrant.ref_channel && currentGrant.ref_channel.id) {
                this.getRefAuthorize(currentGrant.ref_channel.id);
            }
            this.GetGrantFields(id);
        }
    }

    companySync = (name=null) => {
        var params = {
            pageNumber: 1,
            pageSize: 100
        }
        if (name) {
            params.name__icontains = name
        }
        var that = this
        apis.companyFiletr(params).then((resp) => {
            that.setState({
                companys: (resp.data && resp.data.data && resp.data.data.data) || []
            })
        })
    }

    GetGrantGroups=()=>{
        let that = this;
        let para = {};
        para.pageNumber = 1;
        para.pageSize = 100;
        HttpPost('grant/group/list',para).then(function (resp) {
            var groups = (resp.data && resp.data.data && resp.data.data.data) || [];
            that.setState({
                group: groups,
            }, function() {
                if (that.state.editGrantShow && that.state.editGrantCurr && that.state.editGrantCurr.id !== undefined) {
                    that.populateEditForm(that.state.editGrantCurr);
                }
            });
        })
    }
    GetGrants=()=>{
        let that = this;
        HttpPost("grant/endpoint/list").then(function (resp) {
            var grants = (resp.data && resp.data.data) || [];
            that.setState({
                grant: grants,
            }, function() {
                if (that.state.editGrantShow && that.state.editGrantCurr && that.state.editGrantCurr.id !== undefined) {
                    that.populateEditForm(that.state.editGrantCurr);
                }
            });
        })
    }
    Handle=(values)=>{
        var that = this;
        if (Object.keys(that.state.editGrantCurr).length > 0) {
            values.id = that.state.editGrantCurr.id;
        }
        var para = {property: {}};
        Object.keys(values).map(function (ks) {
            if (ks.indexOf('property')!==-1){
                para.property[ks.replace("property",'').replace('[','').replace(']','')]=values[ks]
            } else {
                para[ks]=values[ks]
            }
        })
        Loading();
        HttpPost('grant/authorize/admin',para).then(function (resp) {
            HasLoaded();
            if(resp.data.code===200){
                that.setState({
                    editGrantShow: false,
                    editGrantCurr: {},
                    refGrant: []
                })
                that.getTablePage(1)
                if (resp.data.data && resp.data.data.url) {
                    setTimeout(() => {
                        const newWindow = window.open(resp.data.data.url, '_blank');
                        if (newWindow) {
                            newWindow.opener = null;
                            newWindow.blur();
                        }
                    }, 1000)
                }
            }else {
                UI.message.error(resp.data.msg)
            }
        }).catch(err => {
            HasLoaded();
            UI.message.error("请求失败: " + (err?.message || '未知错误'))
        })
    }
    GetGrantFields=(gid)=>{
        var that = this;
        var para = {};
        para.Grants = gid;
        Loading()
        HttpPost("grant/endpoint/field",para).then(function (resp) {
            HasLoaded();
            that.setState({
                grantFields: (resp.data && resp.data.data) || []
            })
        }).catch(() => {
            HasLoaded();
            that.setState({ grantFields: [] })
        })
    }

    MakeSearch=(keywords)=>{
        var that = this;
        this.setState({
            searchKey: Object.assign(that.state.searchKey,{name__icontains: keywords})
        })
        that.getTablePage(1)
    }

    getTablePage=(page,pageSize=20)=>{
        let that = this;
        let para = {};
        para.pageNumber = page;
        para.pageSize = pageSize;
        Object.assign(para, that.state.searchKey)
        that.setState({
            tableLoad: true
        })
        HttpPost('grant/authorize/list',para).then(function (resp) {
            that.setState({
                tableLoad: false
            })
            var data = resp.data && resp.data.data ? resp.data.data : {total: 0, data: []}
            var curr = {
                total: data.total || 0,
                currPage: data.currpage || page
            }
            that.setState({
                tableData: Array.isArray(data.data) ? data.data : [],
                tablePage: curr
            })
        }).catch(() => {
            that.setState({
                tableLoad: false,
                tableData: [],
                tablePage: {total: 0, currPage: page}
            })
        })
    }

    getRefAuthorize = (refGrantId) => {
        let that = this;
        let para = {};
        para.pageNumber = 1;
        para.pageSize = 100;
        para.grant_id = refGrantId
        LoadingStart()
        HttpPost('grant/authorize/list',para).then(function (resp) {
            LoadingEnded()
            that.setState({
                refGrant: (resp.data && resp.data.data && resp.data.data.data) || []
            })
        }).catch(() => {
            LoadingEnded()
            that.setState({ refGrant: [] })
        })
    }

    render() {
        let that = this;
        let tableConfig = [
            {
                title:'ID',
                dataIndex: 'id',
                key: 'id'
            },
            {
                title: '授权名称',
                dataIndex: 'name',
                key: 'name'
            },
            {
                title: "授权渠道",
                dataIndex: 'grant.name',
                key: 'grant.name',
                render: function (v, row, index) {
                    return row.grant && row.grant.name ? row.grant.name : "无"
                }
            },
            {
                title: "渠道分组",
                dataIndex: 'group.name',
                key: 'group.name',
                render: function (v, row, index) {
                    return row.group && row.group.name ? row.group.name : "无"
                }
            },
            {
              title: "系统分类",
              dataIndex: 'grant.systemGroup.name',
              key: "grant.systemGroup.name",
              render: function (v, row, index) {
                  return  row.grant && row.grant.systemGroup ? row.grant.systemGroup.name : "无"
              }
            },
            {
                title: "创建时间",
                dataIndex: 'createAt',
                key: 'createAt',
                render: (v)=>{
                    return (
                        <span>{DateFormat(v)}</span>
                    )
                }
            },
            {
                title: '授权管理',
                dataIndex: 'opt',
                key: 'opt',
                align:'right',
                fixed:'right',
                width: 115,
                render: (vl,row,index)=>{
                    row=JSON.parse(JSON.stringify(row));
                    return (
                        <div className="opt">
                            <UI.Button type="link" onClick={()=>{
                                if(row.property){
                                    try {
                                        const property = JSON.parse(row.property);
                                        const protectedFields = ['id', 'grant', 'group', 'name', 'company', 'ref_primary_key'];
                                        Object.keys(property).forEach(key => {
                                            if (!protectedFields.includes(key)) {
                                                row[key] = property[key];
                                            }
                                        });
                                    } catch (e) {
                                        console.error('解析property失败', e);
                                    }
                                    delete row.property
                                }
                                that.setState({
                                    selectGrant: row.grant
                                })
                                if (row.grant && row.grant.ref_channel && row.grant.ref_channel.id){
                                    that.getRefAuthorize(row.grant.ref_channel.id)
                                }
                                if (row.grant) {
                                    row.grant = row.grant.id
                                }
                                if (row.group) {
                                    row.group = row.group.id
                                }
                                if (row.company && row.company.id) {
                                    row.company = row.company.id
                                }
                                if (row.grant) {
                                    that.GetGrantFields(row.grant)
                                }

                                that.setState({
                                    editGrantCurr:row,
                                    editGrantShow: true,
                                    refGrant: []
                                })
                            }}>编辑</UI.Button>
                            {row.grant && row.grant.oauth &&
                                <UI.Button type="link" onClick={()=>{
                                    Loading()
                                    apis.makeOauth(row.id).then(resp => {
                                        HasLoaded();
                                        if (resp.data.code === 200 && resp.data.data && resp.data.data.url) {
                                            const newWindow = window.open(resp.data.data.url, '_blank');
                                            if (newWindow) {
                                                newWindow.opener = null;
                                                newWindow.blur();
                                            }
                                        } else {
                                            UI.message.error("发起Oauth2.0重新授权失败")
                                        }
                                    }).catch(() => {
                                        HasLoaded();
                                        UI.message.error("请求失败")
                                    })
                                }}>重新授权</UI.Button>
                            }
                        </div>
                    )
                }
            }
        ]
        return (
            <div id="grantApp">
                <PageHeader
                    title="授权集中管理"
                    subTitle="授权集中化分组管理，可通过管理中心统一授权，也可通过API管理授权以方便多系统管理"
                    extra={[
                        <UI.Button key="1" type="primary" shape={"round"} onClick={()=>{
                            that.setState({
                                editGrantShow: true,
                                editGrantCurr: {},
                                grantFields: [],
                                refGrant: []
                            })
                        }}>新增授权</UI.Button>
                    ]}/>
                <div id="tablecontains">
                    <div id="toolbar">
                        <Search placeholder="请输入授权名称关键词..." enterButton="分组搜索" size="large" onSearch={this.MakeSearch}/>
                    </div>
                </div>
                <div style={{marginTop:'22px'}}>
                    <UI.Table
                        rowKey="id"
                        dataSource={this.state.tableData}
                        columns={tableConfig}
                        loading={this.state.tableLoad}
                        pagination={{total:this.state.tablePage.total,defaultPageSize:20,defaultCurrent:this.state.tablePage.currPage,onChange:this.getTablePage}}/>
                </div>
                <UI.Modal title="授权管理" footer={null} open={that.state.editGrantShow} onCancel={()=>{
                    if (that.state.populateTimer) {
                        clearInterval(that.state.populateTimer);
                        that.setState({ populateTimer: null });
                    }
                    that.setState({
                        editGrantShow:false,
                        selectGrant: {},
                        grantFields: [],
                        editGrantCurr: {}
                    })
                }} destroyOnHidden>
                    <UI.Form ref={that.formRef} onFinish={this.Handle} labelCol={{span:24}} labelAlign={"left"}>
                        <UI.Form.Item label="授权名称" name="name" rules={[{required:true,message:"请输入授权名称"}]} >
                            <UI.Input placeholder="请输入授权名称..."/>
                        </UI.Form.Item>
                        <UI.Form.Item label="授权通道" name="grant" rules={[{required:true,message:"请选择授权渠道"}]}  >
                            <UI.Select 
                                placeholder="请选择授权通道..." 
                                showSearch={true} 
                                optionFilterProp="children"
                                disabled={that.state.editGrantCurr.id} 
                                onChange={that.handleGrantChange}
                                options={(this.state.grant || []).map((item,index)=>{ return {value: item.id, label: item.name} })} 
                            />
                        </UI.Form.Item>
                        {that.state.selectGrant && that.state.selectGrant.company_required &&
                          <UI.Form.Item label="锚定公司" name="company" rules={[{required:true,message:"请选择锚定公司"}]}  >
                              <UI.Select 
                                  placeholder="请选择锚定公司..." 
                                  showSearch={true} 
                                  onSearch={ keywords => {
                                      clearTimeout(that.state.companySearching)
                                      that.setState({
                                          companySearching: setTimeout(() => {
                                              that.companySync(keywords)
                                          }, 500)
                                      })
                                  }} 
                                  style={{height:"auto"}} 
                                  options={(this.state.companys || []).map((item,index)=>{ return {value: item.id, label: item.name} })} 
                              />
                          </UI.Form.Item>
                        }
                        {that.state.selectGrant && that.state.selectGrant.ref_channel && that.state.selectGrant.ref_channel.id &&
                        <UI.Form.Item label="关联渠道" name="ref_primary_key" rules={[{required:true,message:"请选择关联渠道"}]}  >
                            <UI.Select 
                                placeholder="请选择关联渠道..." 
                                showSearch={true}
                                disabled={that.state.editGrantCurr.id && that.state.editGrantCurr.ref_primary_key && that.state.refGrant.map(item => item.id.toString()).includes(that.state.editGrantCurr.ref_primary_key)} 
                                options={that.state.refGrant.map((item,index)=>{ return {value: item.id.toString(), label: item.name} })} 
                            />
                        </UI.Form.Item>}
                        {that.state.grantFields && that.state.grantFields.map((fields,index)=>{
                            var fixValues = []
                            try {
                                fixValues = fields && fields.fixValue ? JSON.parse(fields.fixValue) : []
                            } catch (e) {
                                fixValues = []
                            }
                            if (fields.formType === "select") {
                                return (
                                    <UI.Form.Item key={index}
                                                  label={fields.name}
                                                  name={"property["+fields.field+"]"}
                                                  help={fields.help ? fields.help : ""}
                                                  rules={[{required:fields.required,message:fields.placeHolder}]}
                                                  initialValue={this.state.editGrantCurr[fields.field]}>
                                        <UI.Select placeholder={fields.placeHolder} options={fixValues.map((vls,index)=>{ return {value: vls.value, label: vls.key} })} />
                                    </UI.Form.Item>
                                )
                            }else if (fields.formType === "radio"){
                                return (
                                  <UI.Form.Item key={index}
                                                label={fields.name}
                                                name={"property["+fields.field+"]"}
                                                help={fields.help ? fields.help : ""}
                                                rules={[{required:fields.required,message:fields.placeHolder}]}
                                                initialValue={this.state.editGrantCurr[fields.field]}>
                                      <UI.Radio.Group>
                                          {fixValues.map((vls,index)=>{
                                              return (
                                                <UI.Radio key={index} value={vls.value}>{vls.key}</UI.Radio>
                                              )
                                          })}
                                      </UI.Radio.Group>
                                  </UI.Form.Item>
                                )
                            }else if (fields.formType === "boolean" || fields.formType === "bool"){
                                return (
                                  <UI.Form.Item key={index}
                                                label={fields.name}
                                                name={"property["+fields.field+"]"}
                                                help={fields.help ? fields.help : ""}
                                                rules={[{required:fields.required,message:fields.placeHolder}]}
                                                initialValue={this.state.editGrantCurr[fields.field]}>
                                      <UI.Radio.Group>
                                          <UI.Radio value={true}>是</UI.Radio>
                                          <UI.Radio value={false}>否</UI.Radio>
                                      </UI.Radio.Group>
                                  </UI.Form.Item>
                                )
                            } else if (fields.formType === "textarea") {
                                return (
                                    <UI.Form.Item key={index}
                                                  label={fields.name}
                                                  name={"property["+fields.field+"]"}
                                                  help={fields.help ? fields.help : ""}
                                                  rules={[{required:fields.required,message:fields.placeHolder}]}
                                                  initialValue={this.state.editGrantCurr[fields.field]}>
                                        <TextArea rows={fields.rows} placeholder={fields.placeHolder}/>
                                    </UI.Form.Item>
                                )
                            }else {
                                return (
                                    <UI.Form.Item key={index}
                                                  label={fields.name}
                                                  name={"property["+fields.field+"]"}
                                                  help={fields.help ? fields.help : ""}
                                                  rules={[{required:fields.required,message:fields.placeHolder}]}
                                                  initialValue={this.state.editGrantCurr[fields.field]}>
                                        <UI.Input placeholder={fields.placeHolder}/>
                                    </UI.Form.Item>
                                )
                            }
                        })}
                        <UI.Form.Item label="授权分组" name="group" rules={[{required:true,message:"请选择授权组"}]}  >
                            <UI.Select 
                                placeholder="请选择授权分组..." 
                                showSearch={true} 
                                options={(this.state.group || []).map((item,index)=>{ return {value: item.id, label: item.name} })} 
                            />
                        </UI.Form.Item>
                        <UI.Form.Item style={{textAlign:'right'}}>
                            <UI.Button type="primary" shape="round" htmlType="submit">提交授权信息</UI.Button>
                        </UI.Form.Item>
                    </UI.Form>
                </UI.Modal>
            </div>
        )
    }
}
