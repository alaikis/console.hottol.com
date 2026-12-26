import React from "react";
import * as UI from "antd";
import HttpPost from "../../../../utils/request";
import { Loading, HasLoaded } from '../../../../utils/loading';
import apis from "../../../../utils/apis";

const {TextArea} = UI.Input;

export default class GrantFormModal extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            grant: [],
            group: [],
            grantFields: [],
            selectGrant: null,
            companys: [],
            companySearching: null,
            refGrant: []
        };
        this.formRef = React.createRef();
    }

    componentDidMount() {
        this.loadGrants();
        this.loadGroups();
        if (this.props.editData) {
            this.initEditData(this.props.editData);
        }
    }

    componentDidUpdate(prevProps) {
        if (prevProps.editData !== this.props.editData && this.props.editData) {
            this.initEditData(this.props.editData);
        }
    }

    loadGrants = () => {
        HttpPost("grant/endpoint/list").then((resp) => {
            if (resp && resp.data && resp.data.code === 200) {
                this.setState({
                    grant: resp.data.data || []
                });
            }
        }).catch(() => {
            UI.message.error("加载授权通道失败");
        });
    }

    loadGroups = () => {
        let para = {};
        para.pageNumber = 1;
        para.pageSize = 100;
        HttpPost('grant/group/list', para).then((resp) => {
            if (resp && resp.data && resp.data.code === 200) {
                this.setState({
                    group: (resp.data.data && resp.data.data.data) || []
                });
            }
        }).catch(() => {
            UI.message.error("加载授权分组失败");
        });
    }

    initEditData = (editData) => {
        if (editData.grant) {
            this.setState({
                selectGrant: editData.grant
            });
            if (editData.grant.ref_channel && editData.grant.ref_channel.id) {
                this.getRefAuthorize(editData.grant.ref_channel.id);
            }
            this.getGrantFields(editData.grant.id);
        }
        if (editData.property) {
            try {
                const property = JSON.parse(editData.property);
                const initialValues = {
                    name: editData.name,
                    grant: editData.grant ? editData.grant.id : undefined,
                    group: editData.group ? editData.group.id : undefined,
                    ...property
                };
                if (editData.company) {
                    initialValues.company = editData.company.id;
                }
                if (editData.ref_primary_key) {
                    initialValues.ref_primary_key = editData.ref_primary_key;
                }
                setTimeout(() => {
                    if (this.formRef.current) {
                        this.formRef.current.setFieldsValue(initialValues);
                    }
                }, 100);
            } catch (e) {
                console.error('解析property失败', e);
            }
        } else {
            // 没有property时，也要回显基础字段
            setTimeout(() => {
                if (this.formRef.current) {
                    this.formRef.current.setFieldsValue({
                        name: editData.name,
                        grant: editData.grant ? editData.grant.id : undefined,
                        group: editData.group ? editData.group.id : undefined
                    });
                }
            }, 100);
        }
    }

    getGrantFields = (grantId) => {
        let para = {};
        para.Grants = grantId;
        Loading();
        HttpPost("grant/endpoint/field", para).then((resp) => {
            HasLoaded();
            if (resp && resp.data && resp.data.code === 200) {
                this.setState({
                    grantFields: resp.data.data || []
                });
            }
        }).catch(() => {
            HasLoaded();
            this.setState({ grantFields: [] });
        });
    }

    getRefAuthorize = (refGrantId) => {
        let para = {};
        para.pageNumber = 1;
        para.pageSize = 100;
        para.grant_id = refGrantId;
        Loading();
        HttpPost('grant/authorize/list', para).then((resp) => {
            HasLoaded();
            if (resp && resp.data && resp.data.code === 200) {
                this.setState({
                    refGrant: (resp.data.data && resp.data.data.data) || []
                });
            }
        }).catch(() => {
            HasLoaded();
            this.setState({ refGrant: [] });
        });
    }

    companySync = (name = null) => {
        let params = {
            pageNumber: 1,
            pageSize: 100
        };
        if (name) {
            params.name__icontains = name;
        }
        apis.companyFiletr(params).then((resp) => {
            if (resp && resp.data && resp.data.code === 200) {
                this.setState({
                    companys: (resp.data.data && resp.data.data.data) || []
                });
            }
        }).catch(() => {
            this.setState({ companys: [] });
        });
    }

    handleSubmit = (values) => {
        let that = this;
        let editData = that.props.editData || {};
        
        if (editData.id) {
            values.id = editData.id;
        }

        let para = { property: {} };
        Object.keys(values).forEach((ks) => {
            if (ks.indexOf('property') !== -1) {
                let field = ks.replace("property", "").replace("[", "").replace("]", "");
                para.property[field] = values[ks];
            } else {
                para[ks] = values[ks];
            }
        });

        Loading();
        HttpPost('grant/authorize/admin', para).then((resp) => {
            HasLoaded();
            if (resp && resp.data && resp.data.code === 200) {
                UI.message.success(editData.id ? "授权信息更新成功" : "授权信息创建成功");
                if (resp.data.data && resp.data.data.url) {
                    setTimeout(() => {
                        const newWindow = window.open(resp.data.data.url, '_blank');
                        if (newWindow) {
                            newWindow.opener = null;
                            newWindow.blur();
                        }
                    }, 1000);
                }
                that.props.onSuccess && that.props.onSuccess();
                that.props.onClose();
            } else {
                UI.message.error(resp?.data?.msg || "操作失败");
            }
        }).catch((err) => {
            HasLoaded();
            UI.message.error("请求失败: " + (err?.message || '未知错误'));
        });
    }

    handleGrantChange = (grantId) => {
        // 确保grantId是数字类型进行比较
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
            this.getGrantFields(id);
        }
    }

    handleCompanySearch = (keywords) => {
        clearTimeout(this.state.companySearching);
        this.setState({
            companySearching: setTimeout(() => {
                this.companySync(keywords);
            }, 500)
        });
    }

    renderDynamicFields = () => {
        let that = this;
        if (!this.state.grantFields || this.state.grantFields.length === 0) {
            return null;
        }
        
        return this.state.grantFields.map((fields, index) => {
            let fixValues = [];
            try {
                fixValues = fields && fields.fixValue ? JSON.parse(fields.fixValue) : [];
            } catch (e) {
                fixValues = [];
            }

            let fieldName = `property[${fields.field}]`;
            let initialValue = that.props.editData ? 
                (that.props.editData[fields.field] || undefined) : undefined;

            if (fields.formType === "select") {
                return (
                    <UI.Form.Item
                        key={index}
                        label={fields.name}
                        name={fieldName}
                        help={fields.help ? fields.help : ""}
                        rules={[{required: fields.required, message: fields.placeHolder}]}
                        initialValue={initialValue}
                    >
                        <UI.Select 
                            placeholder={fields.placeHolder} 
                            options={fixValues.map((vls, idx) => ({value: vls.value, label: vls.key}))} 
                        />
                    </UI.Form.Item>
                );
            } else if (fields.formType === "radio") {
                return (
                    <UI.Form.Item
                        key={index}
                        label={fields.name}
                        name={fieldName}
                        help={fields.help ? fields.help : ""}
                        rules={[{required: fields.required, message: fields.placeHolder}]}
                        initialValue={initialValue}
                    >
                        <UI.Radio.Group>
                            {fixValues.map((vls, idx) => (
                                <UI.Radio key={idx} value={vls.value}>{vls.key}</UI.Radio>
                            ))}
                        </UI.Radio.Group>
                    </UI.Form.Item>
                );
            } else if (fields.formType === "boolean" || fields.formType === "bool") {
                return (
                    <UI.Form.Item
                        key={index}
                        label={fields.name}
                        name={fieldName}
                        help={fields.help ? fields.help : ""}
                        rules={[{required: fields.required, message: fields.placeHolder}]}
                        initialValue={initialValue}
                    >
                        <UI.Radio.Group>
                            <UI.Radio value={true}>是</UI.Radio>
                            <UI.Radio value={false}>否</UI.Radio>
                        </UI.Radio.Group>
                    </UI.Form.Item>
                );
            } else if (fields.formType === "textarea") {
                return (
                    <UI.Form.Item
                        key={index}
                        label={fields.name}
                        name={fieldName}
                        help={fields.help ? fields.help : ""}
                        rules={[{required: fields.required, message: fields.placeHolder}]}
                        initialValue={initialValue}
                    >
                        <TextArea rows={fields.rows || 4} placeholder={fields.placeHolder} />
                    </UI.Form.Item>
                );
            } else {
                return (
                    <UI.Form.Item
                        key={index}
                        label={fields.name}
                        name={fieldName}
                        help={fields.help ? fields.help : ""}
                        rules={[{required: fields.required, message: fields.placeHolder}]}
                        initialValue={initialValue}
                    >
                        <UI.Input placeholder={fields.placeHolder} />
                    </UI.Form.Item>
                );
            }
        });
    }

    render() {
        let that = this;
        let editData = that.props.editData || {};
        let isEdit = !!editData.id;

        return (
            <UI.Modal
                title={isEdit ? "编辑授权" : "新增授权"}
                open={that.props.open}
                onCancel={that.props.onClose}
                footer={null}
                width={700}
                destroyOnHidden
            >
                <UI.Form
                    ref={that.formRef}
                    onFinish={that.handleSubmit}
                    labelCol={{span: 6}}
                    wrapperCol={{span: 16}}
                    initialValues={{
                        name: editData.name,
                        grant: editData.grant ? editData.grant.id : undefined,
                        group: editData.group ? editData.group.id : undefined
                    }}
                >
                    <UI.Form.Item
                        label="授权名称"
                        name="name"
                        rules={[{required: true, message: "请输入授权名称"}]}
                    >
                        <UI.Input placeholder="请输入授权名称..." />
                    </UI.Form.Item>

                    <UI.Form.Item
                        label="授权通道"
                        name="grant"
                        rules={[{required: true, message: "请选择授权渠道"}]}
                    >
                        <UI.Select
                            placeholder="请选择授权通道..."
                            showSearch
                            optionFilterProp="children"
                            disabled={isEdit}
                            onChange={that.handleGrantChange}
                            options={(this.state.grant || []).map((item) => ({
                                value: item.id,
                                label: item.name
                            }))}
                        />
                    </UI.Form.Item>

                    {that.state.selectGrant && that.state.selectGrant.company_required && (
                        <UI.Form.Item
                            label="锚定公司"
                            name="company"
                            rules={[{required: true, message: "请选择锚定公司"}]}
                        >
                            <UI.Select
                                placeholder="请选择锚定公司..."
                                showSearch
                                onSearch={that.handleCompanySearch}
                                filterOption={(input, option) =>
                                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                                }
                                options={(this.state.companys || []).map((item) => ({
                                    value: item.id,
                                    label: item.name
                                }))}
                            />
                        </UI.Form.Item>
                    )}

                    {that.state.selectGrant && 
                     that.state.selectGrant.ref_channel && 
                     that.state.selectGrant.ref_channel.id && (
                        <UI.Form.Item
                            label="关联渠道"
                            name="ref_primary_key"
                            rules={[{required: true, message: "请选择关联渠道"}]}
                        >
                            <UI.Select
                                placeholder="请选择关联渠道..."
                                showSearch
                                disabled={
                                    isEdit && 
                                    editData.ref_primary_key && 
                                    that.state.refGrant.some(item => item.id.toString() === editData.ref_primary_key)
                                }
                                options={that.state.refGrant.map((item) => ({
                                    value: item.id.toString(),
                                    label: item.name
                                }))}
                            />
                        </UI.Form.Item>
                    )}

                    {that.renderDynamicFields()}

                    <UI.Form.Item
                        label="授权分组"
                        name="group"
                        rules={[{required: true, message: "请选择授权组"}]}
                    >
                        <UI.Select
                            placeholder="请选择授权分组..."
                            showSearch
                            optionFilterProp="children"
                            options={(this.state.group || []).map((item) => ({
                                value: item.id,
                                label: item.name
                            }))}
                        />
                    </UI.Form.Item>

                    <UI.Form.Item wrapperCol={{offset: 6, span: 16}}>
                        <UI.Button type="primary" htmlType="submit" shape="round">
                            {isEdit ? "更新授权" : "提交授权"}
                        </UI.Button>
                        <UI.Button style={{marginLeft: 10}} onClick={that.props.onClose}>
                            取消
                        </UI.Button>
                    </UI.Form.Item>
                </UI.Form>
            </UI.Modal>
        );
    }
}
