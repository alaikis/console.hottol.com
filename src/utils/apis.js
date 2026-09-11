import HttpPost,{GWAPI, HttpPostBlob} from "./request"



var apis = {
     /**
      * 工作流管理
      * @param {*} workflow 
      */
     WorkflowManage: function (workflow) {
        return HttpPost("flow/workflowadmin", workflow)
    },
    /**
     * 重置用户密码
     * @param {*} userId 
     */
    ResetUserPassword: function (userId) {
        return HttpPost("iam/resetuserpassword", {id: userId})
    },
    /**
     * 工作流节点管理
     * @param {*} node 
     */
    WorkflowNodeAdmin: function (node) {
        return HttpPost("flow/nodeadmin", node)
    },
    /**
     * 工作流表单管理
     * @param {*} form 
     */
    WorkflowFormAdmin: function (form) {
        return HttpPost("flow/formadmin", form)
    },
    /**
     * 工作流表单字段管理
     * @param {*} field 
     */
    WorkflowFromFieldAdmin: function (field) {
        return HttpPost("flow/formfieldadmin", field)
    },
    /**
     * 工作流表单字段列表
     * @param {*} formId 
     */
    WorlflowFormFieldList: function (formId) {
        return HttpPost("flow/formfieldlist", {form_id: formId})
    },
    /**
     * 获得工作流表单详情
     * @param {*} formId 
     */
    getWorkflowDetailInfo: function (formId) {
        return HttpPost("flow/formdetail", {id: formId})
    },
    /**
     * 工作流流程设计提交
     * @param {*} line 
     */
    workflowTransitionLineHandle: function (line) {
        return HttpPost("flow/transitionlinehandle", line)
    },
    /**
     * 发送手机短信
     * @param {*} args 
     * @returns 
     */
    sendMmsMessage: function (args) {
        return HttpPost("merchant/smssend", args)
    },
    /**
     * oauth2重新授权
     * @param grantId
     */
    makeOauth: function (grantId) {
        return HttpPost("grant/oauth", {id: grantId})
    },
    /**
     * 执行器注册
     * @param registry
     * @returns {Promise<axios.AxiosResponse<any>> | * | Promise<AxiosResponse<any>>}
     */
    schedulerExecuteRegistry: function (registry) {
        return HttpPost("scheduler/executeregistry", registry)
    },
    /**
     * 已注册执行器列表
     * @param filter
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    schedulerRegistryList: function (filter) {
        return HttpPost("scheduler/registries", filter)
    },
    /**
     * 系统配置
     * @param filter
     * @returns {Promise<axios.AxiosResponse<any>> | * | Promise<AxiosResponse<any>>}
     */
    systemSettings: function (filter) {
        return HttpPost("system/settings", filter)
    },
    /**
     * 计划任选运行组管理
     * @param group
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    schedulerExecuteGroupAdmin: function (group) {
        return HttpPost("scheduler/schedulergroup", group)
    },
    /**
     * 计划任务分组列表
     * @param filter
     * @returns {Promise<axios.AxiosResponse<any>> | * | Promise<AxiosResponse<any>>}
     */
    schedulerGroups: function (filter) {
        return HttpPost("scheduler/group", filter)
    },
    /**
     * 计划任务管理
     * @param job
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    schedulerJobAdmin: function (job) {
        return HttpPost("scheduler/jobadmin", job)
    },
    /**
     * 计划任务列表
     * @param filter
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    schedulerJobList: function (filter) {
        return HttpPost("scheduler/joblist", filter)
    },
    /**
     * 内鸩穿透客户端管理
     * @param client
     * @returns {Promise<axios.AxiosResponse<any>> | * | Promise<AxiosResponse<any>>}
     */
    inpClientAdmin: function (client) {
        return HttpPost("inp/clientadmin", client)
    },
    /**
     * 内网穿透客户端列表
     * @param filter
     * @returns {Promise<axios.AxiosResponse<any>> | * | Promise<AxiosResponse<any>>}
     */
    inpClientList: function (filter) {
        return HttpPost("inp/clientlist", filter)
    },
    /**
     * 内网穿透域名解析管理
     * @param domain
     * @returns {Promise<axios.AxiosResponse<any>> | * | Promise<AxiosResponse<any>>}
     */
    inpDomainAdmin: function (domain) {
        return HttpPost("inp/domainadmin", domain)
    },
    /**
     * 内网穿透域名解析列表
     * @param filter
     * @returns {Promise<axios.AxiosResponse<any>> | * | Promise<AxiosResponse<any>>}
     */
    inpDomainList: function (filter) {
        return HttpPost("inp/domainlist", filter)
    },
    /**
     * 内网穿透隧道管理
     * @param tunnel
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    inpTunnelAdmin: function (tunnel) {
        return HttpPost("inp/tunneladmin", tunnel)
    },
    /**
     * 内网穿透隧道列表
     * @param filter
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    inpTunnelList: function (filter) {
        return HttpPost("inp/tunnellist", filter)
    },
    /**
     * 手动运行任务
     * @param jobId
     * @returns {*}
     */
    manuelTrigger: function (jobId) {
        return HttpPost("scheduler/manualexec", {id: jobId})
    },
    /**
     * 执行参数
     * @param jobId
     * @returns {*}
     */
    schedulerExecutorJobLogs: function (jobId) {
        return HttpPost("scheduler/logs", {id: jobId})
    },
    /**
     * 执行日志详情
     * @param executeId
     * @param logId
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    schedulerExecutorJobLogDetails: function (executeId, logId) {
        return HttpPost("scheduler/logdetails", {id: executeId, logId: logId})
    },
    /**
     * 短信发送记录
     * @param filter
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    getSmsRecord: function (filter) {
        return HttpPost("message/smsrecord", filter)
    },
    /**
     * 查询短信发送状态
     * @param id
     * @returns {*}
     */
    getSmsRecordStatus: function (id) {
        return HttpPost("message/getsmssendstatus", {id: id})
    },
    /**
     * 授权产品管理
     * @param product
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    eiamProductModify: function (product) {
        return HttpPost("eiam/productmodify", product)
    },
    /**
     * 授权产品列表
     * @param filter
     * @returns {*}
     */
    eiamProducts: function (filter) {
        return HttpPost("eiam/productlist", filter)
    },
    /**
     * 授权分组列表
     * @param filter
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    eiamGroups: function (filter) {
        return HttpPost("eiam/grouplist", filter)
    },
    /**
     * 授权分组管理
     * @param group
     * @returns {Promise<axios.AxiosResponse<any>> | * | Promise<AxiosResponse<any>>}
     */
    eiamGroupAdmin: function (group) {
        return HttpPost("eiam/groupmodify", group)
    },
    /**
     * 授权节点
     * @param filter
     * @returns {Promise<axios.AxiosResponse<any>> | * | Promise<AxiosResponse<any>>}
     */
    eiamEndpoints: function (filter) {
        return HttpPost("eiam/endpointlist", filter)
    },
    /**
     * 节点管理
     * @param endpoint
     * @returns {Promise<axios.AxiosResponse<any>> | * | Promise<AxiosResponse<any>>}
     */
    eiamEndpointAdmin: function (endpoint) {
        return HttpPost("eiam/endpointadmin", endpoint)
    },
    /**
     * 搜索列表
     * @param filter
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    getAuths: function (filter) {
        return HttpPost("grant/authorize/list", filter)
    },
    /**
     * 邮件发送记录
     * @param filter
     * @returns {*}
     */
    sesRecord: function (filter) {
        return HttpPost("message/sesrecord", filter)
    },
    /**
     * 系统配置授权列表
     * @param filter
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    systemConfigureAuthorizes: function (filter) {
        return HttpPost("merchant/specuse/auths", filter)
    },

    /**
     * 消息推送渠道管理
     * @param channel
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    messagePushChannelModify: function (channel) {
        return HttpPost("message/push/chanenl/modify", channel)
    },

    /**
     * 消息推送渠道列表
     * @param filter
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    messagePushChannelList: function (filter) {
        return HttpPost("message/push/chanenl/list", filter)
    },
    /**
     * 消息推送渠道管理
     * @param channel
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    messagePushAudienceModify: function (channel) {
        return HttpPost("message/push/audience/modify", channel)
    },

    /**
     * 消息推送渠道列表
     * @param filter
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    messagePushAudienceList: function (filter) {
        return HttpPost("message/push/audience/list", filter)
    },

    /**
     * 消息发送
     * @param argument
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    messagePushSend: function (argument) {
        return HttpPost("message/push/message/send", argument)
    },

    /**
     * 消息重发
     * @param id
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    messagePushResend: function (id) {
        return HttpPost("message/push/message/resend", {id: id})
    },

    /**
     * 消息推送记录
     * @param filter
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    messagePushHistory: function (filter) {
        return HttpPost("message/push/message/record", filter)
    },

    /**
     * 授权数据库列表
     * @param grantId
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    getTargetGrantDatabaseList: function (grantId) {
        return HttpPost("biz/bigdata/database/db/list", {grant_id: grantId})
    },
    /**
     * 提交数据库备份任务
     * @param plan
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    handleDbBackupPlan: function (plan) {
        return HttpPost("biz/bigdata/database/db/backup/plan/modify", plan)
    },

    /**
     * 采集源列表
     * @param filter
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    crawlerSourceList: function (filter) {
        return HttpPost("biz/bigdata/crawler/source/list", filter)
    },

    /**
     * 采集源管理
     * @param source
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    crawlerSourceModify: function (source) {
        return HttpPost("biz/bigdata/crawler/source/modify", source)
    },

    /**
     * 采集类型列表
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    crawlerTypeList: function (filter) {
        return HttpPost("biz/bigdata/crawler/gather/type",filter)
    },

    /**
     * 采集字段类型
     * @param filter
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    crawlerFieldTypes: function (filter) {
        return HttpPost("biz/bigdata/crawler/gather/fields/type", filter)
    },
    /**
     * 数据模型管理
     * @param model
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    crawlerModelModifying: function (model) {
        return HttpPost("biz/bigdata/crawler/model/modify", model)
    },
    /**
     * 数据模型列表
     * @param filter
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    crawlerModelList: function (filter) {
        return HttpPost("biz/bigdata/crawler/model/list", filter)
    },

    /**
     * 数据模型字段管理
     * @param model
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    crawlerModelFieldModifying: function (model) {
        return HttpPost("biz/bigdata/crawler/model/fields/modify", model)
    },

    /**
     * 数据模型字段列表
     * @param filter
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    crawlerModelFieldList: function (filter) {
        return HttpPost("biz/bigdata/crawler/model/fields/list", filter)
    },

    /**
     * 采集规则列表
     * @param filter
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    crawlerFieldList: function(filter){
        return HttpPost("biz/bigdata/crawler/ruler/list",filter)
    },


    /**
     * 采集规则管理
     * @param ruler
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    crawlerFieldModify:function(ruler){
        return HttpPost("biz/bigdata/crawler/ruler/modify",ruler)
    },

    /**
     * 采集对像列表
     * @param filter
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    crawlerObjectList:function(filter){
        return HttpPost("biz/bigdata/crawler/object/list",filter)

    },

    /**
     * 采集快照列表
     * @param filter
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    crawlerSnapshotList:function(filter){
        return HttpPost("biz/bigdata/crawler/snapshot/list",filter)
    },

    /**
     * 采集对像管理
     * @param object
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    crawlerObjectModify:function(object){
        return HttpPost("biz/bigdata/crawler/object/modify",object)
    },

    /**
     * 采集场景管理
     * @param sense
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    crawlerSenseModify:function(sense){
        return HttpPost("biz/bigdata/crawler/scribe/sense/modify",sense)
    },

    /**
     * 采集场景列表
     * @param filter
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    crawlerSenseList:function(filter){
        return HttpPost("biz/bigdata/crawler/scribe/sense/list",filter)
    },

    /**
     * 采集订阅提交
     * @param subscribe
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    crawlerSubscribeSubmit:function(subscribe){
        return HttpPost("biz/bigdata/crawler/subscribe/submit",subscribe)
    },
    /**
     * 采集订阅列表
     * @param filter
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    crawlerSubscribeList:function(filter){
        return HttpPost("biz/bigdata/crawler/subscribe/list",filter)

    },

    /**
     * 模型字段映射管理
     * @param fieldMapping
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    crawlerModelFieldMappingModifier: function(fieldMapping){
        return HttpPost("biz/bigdata/crawler/model-field-mapping/modify", fieldMapping)
    },
    /**
     * 模型字段映射列表
     * @param filter
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    crawlerModelFieldMappingList: function(filter){
        return HttpPost("biz/bigdata/crawler/model-field-mapping/list", filter)

    },

    /**
     * 采集订阅取消
     * @param subscribeId
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    crawlerSubscribeCancel: function(subscribeId){
        return HttpPost("biz/bigdata/crawler/subscribe/cancel", {id: subscribeId})
    },

    /**
     * 采集对像列表
     * @param objectId
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    crawlerObjectDelete: function(objectId){
        return HttpPost("biz/bigdata/crawler/object/cancel", {id: objectId})
    },

    /**
     * 采集场景手动通知
     * @param senseId
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    crawlerSenseManualNotify: function(senseId){
        return HttpPost("biz/bigdata/crawler/sense/manual-notify", {id: senseId})
    },
    /**
     * 数据库备份计划列表
     * @param filter
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    backupTaskList: function(filter){
        return HttpPost("/biz/bigdata/database/db/backup/plan/list", filter)
    },
    /**
     * 文档生成任务列表
     * @param filter
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    fileCloudGenerateTaskList: function(filter){
        return HttpPost("/file-cloud/generate/task/list", filter)
    },
    /**
     * 文件生成任务微服务
     * @param taskId
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    fileCloudGenerateTaskMeshWork: function(taskId,workCode){
        return HttpPost("/file-cloud/generate/task/re-execute", {task_id: taskId, work_code: workCode})
    },
    /**
     * 生成开发者
     * @param args
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    developerGenerator: function(args){
        return HttpPost("/gant/authorize/generator", args)
    },
    /**
     * 采集目标管理
     */
    crawlerTargetModify: function(target){
        return HttpPost("/biz/bigdata/crawler/target/modify", target)
    },
    /**
     * 采集目标列表
     */
    crawlerTargetList: function(filter){
        return HttpPost("/biz/bigdata/crawler/target/list", filter)
    },

    /**
     * 公司列表
     * @param filter
     * @returns {*|Promise<axios.AxiosResponse<any>>}
     */
    companyFiletr: function(filter){
        return HttpPost("/enterprise/company/list", filter)
    },

    /**
     * 报表模板列表
     */
    reportTemplateList: function(filter){
        return HttpPost("/report/template/list", filter)
    },
    reportTemplateParse: function(formData){
        return HttpPost("/report/template/parse", formData)
    },
    /**
     * 创建/更新报表模板
     */
    reportTemplateCreate: function(param){
        return HttpPost("/report/template/create", param)
    },
    /**
     * AI 生成报表模板
     */
    reportTemplateAIGenerate: function(params){
        return HttpPost("/report/template/ai/generate", params)
    },
    /**
     * 删除报表模板
     */
    reportTemplateDelete: function(param){
        return HttpPost("/report/template/delete", param)
    },
    /**
     * 报表数据列表
     */
    reportRecordList: function(filter){
        return HttpPost("/report/record/list", filter)
    },
    /**
     * 创建/更新报表数据
     */
    reportRecordCreate: function(param){
        return HttpPost("/report/record/create", param)
    },
    /**
     * 生成报表Excel
     */
    reportGenerate: function(param){
        return HttpPost("/report/generate", param)
    },
    /**
     * 预览报表Excel（返回文件流）
     */
    reportPreview: function(param){
        return HttpPostBlob("/report/record/preview", param)
    },
    reportTemplateTestGenerate: function(param){
        return HttpPost("/report/template/test_generate", param)
    },
    reportTemplateMockData: function(param){
        return HttpPost("/report/template/mock_data", param)
    },
    reportTemplateAiAnalyze: function(param){
        return HttpPost("/report/template/ai/analyze_cells", param)
    }

}

export default apis