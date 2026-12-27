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
     * 当前用户所属租户列表（T6.5 租户切换下拉数据源）
     * 返回 [{tenantId, tenantName}]（修复轮次：UserTenantItem 无 domain 字段，去掉注释中的 domain）；
     * 存量单租户用户返回 []（前端据此隐藏切换下拉）
     */
    getTenantList: function () {
        return HttpPost("tenant/list", {})
    },
    /**
     * 切换当前租户（T6.5）：校验目标租户归属（防越权），通过后返回 {tenantId, tenantName}
     * @param {number|string} tenantId 目标租户 ID
     */
    switchTenant: function (tenantId) {
        return HttpPost("tenant/switch", {tenantId: tenantId})
    },
    /**
     * 当前生效租户（T6.5 Header 初始化数据源）：返回 {tenantId, tenantName}
     */
    getCurrentTenant: function () {
        return HttpPost("tenant/current", {})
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
     * 内网穿透 CNAME 后缀（读 tb_system_config service=INP code=cname_suffix）
     * @param filter
     * @returns {Promise<AxiosResponse<any>> | Promise<axios.AxiosResponse<any>> | *}
     */
    inpCnameSuffix: function (filter) {
        return HttpPost("inp/cnamesuffix", filter || {})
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
    },

    /**
     * 当前租户配额用量概览（biz 面 /quota/usage，T5.2）
     * 返回固定顺序 sms/email/storage/api_call 的数组，每项 {resource, limit, used, unlimited}
     */
    getTenantQuotaUsage: function () {
        return HttpPost("/quota/usage", {})
    },
    /**
     * 当前租户余额 + 用量/单价概览（biz 面 /billing/balance，T5.5）
     * 返回 {tenantId, balance, resources[]}，resources 每项 {resource, limit, used, remaining, unlimited, unitPrice, billed}
     */
    getTenantBalance: function () {
        return HttpPost("/billing/balance", {})
    },
    /**
     * 工作台首页用量概览组合函数（T6.1）
     * 并发调配额与余额两个接口，Promise.allSettled 保证单端点失败不影响另一端点，
     * 返回 {quota, balance}，失败侧为 null（调用方按 null 做降级展示）
     */
    getDashboardOverview: function () {
        return Promise.allSettled([
            this.getTenantQuotaUsage(),
            this.getTenantBalance()
        ]).then(function (results) {
            function pick(res) {
                if (res.status !== 'fulfilled' || !res.value || !res.value.data || res.value.data.code !== 200) {
                    return null;
                }
                return res.value.data.data || null;
            }
            return { quota: pick(results[0]), balance: pick(results[1]) };
        })
    }
}

// ============================================================
// 管理面 API 封装（T6.3+ 平台管理，AdminPost 走 HMAC 签名）
// 注意：管理面端点统一使用 AdminPost，见 src/utils/request.js
// 以下函数内部直接调 HttpPost，页面层按需改用 AdminPost
// ============================================================

// === Tenant（租户管理）===
export const getAdminTenantList = (params) => HttpPost("/admin/tenant/list", params);
export const createAdminTenant = (params) => HttpPost("/admin/tenant/create", params);
export const updateAdminTenant = (params) => HttpPost("/admin/tenant/update", params);
export const deleteAdminTenant = (params) => HttpPost("/admin/tenant/delete", params);
export const getAdminTenantDetail = (params) => HttpPost("/admin/tenant/detail", params);

// === Organization（组织架构）===
export const getDeptList = (params) => HttpPost("/admin/org/dept/list", params);
export const createDept = (params) => HttpPost("/admin/org/dept/create", params);
export const updateDept = (params) => HttpPost("/admin/org/dept/update", params);
export const deleteDept = (params) => HttpPost("/admin/org/dept/delete", params);
export const getMemberList = (params) => HttpPost("/admin/org/member/list", params);
export const addMember = (params) => HttpPost("/admin/org/member/add", params);
export const moveMember = (params) => HttpPost("/admin/org/member/move", params);
export const disableMember = (params) => HttpPost("/admin/org/member/disable", params);

// === RBAC（角色权限）===
export const getPermissionList = (params) => HttpPost("/admin/rbac/permission/list", params);
export const registerPermission = (params) => HttpPost("/admin/rbac/permission/register", params);
export const getRoleList = (params) => HttpPost("/admin/rbac/role/list", params);
export const createRole = (params) => HttpPost("/admin/rbac/role/create", params);
export const updateRole = (params) => HttpPost("/admin/rbac/role/update", params);
export const deleteRole = (params) => HttpPost("/admin/rbac/role/delete", params);
export const bindRolePermission = (params) => HttpPost("/admin/rbac/role/permission/bind", params);
export const assignUserRole = (params) => HttpPost("/admin/rbac/user/role/assign", params);
export const checkPermission = (params) => HttpPost("/admin/rbac/permission/check", params);

// === Audit（审计日志）===
export const getAuditLogList = (params) => HttpPost("/admin/audit/log/list", params);
export const getAuditLogStats = (params) => HttpPost("/admin/audit/log/stats", params);

// === Template（消息模板）===
export const getTemplateList = (params) => HttpPost("/admin/template/list", params);
export const createTemplate = (params) => HttpPost("/admin/template/create", params);
export const updateTemplate = (params) => HttpPost("/admin/template/update", params);
export const previewTemplate = (params) => HttpPost("/admin/template/preview", params);
export const activateTemplate = (params) => HttpPost("/admin/template/activate", params);
export const getTemplateVersionList = (params) => HttpPost("/admin/template/version/list", params);

// === Channel（消息通道）===
export const getChannelList = (params) => HttpPost("/admin/channel/list", params);
export const createChannel = (params) => HttpPost("/admin/channel/create", params);
export const updateChannel = (params) => HttpPost("/admin/channel/update", params);
export const deleteChannel = (params) => HttpPost("/admin/channel/delete", params);
export const testChannel = (params) => HttpPost("/admin/channel/test", params);

// === Webhook ===
export const getWebhookList = (params) => HttpPost("/admin/webhook/list", params);
export const subscribeWebhook = (params) => HttpPost("/admin/webhook/subscribe", params);
export const updateWebhook = (params) => HttpPost("/admin/webhook/update", params);
export const deleteWebhook = (params) => HttpPost("/admin/webhook/delete", params);
export const testWebhook = (params) => HttpPost("/admin/webhook/test", params);

// === Message Stats（消息统计）===
export const getMessageRecordList = (params) => HttpPost("/admin/message/record/list", params);

// === Package（套餐管理）===
export const getPackageList = (params) => HttpPost("/admin/package/list", params);
export const createPackage = (params) => HttpPost("/admin/package/create", params);
export const updatePackage = (params) => HttpPost("/admin/package/update", params);
export const deletePackage = (params) => HttpPost("/admin/package/delete", params);
export const assignPackage = (params) => HttpPost("/admin/package/assign", params);
export const getPackageTenantList = (params) => HttpPost("/admin/package/tenant/list", params);

// === Quota（配额管理）===
export const getQuotaList = (params) => HttpPost("/admin/quota/list", params);
export const updateQuotaLimit = (params) => HttpPost("/admin/quota/update", params);
export const resetQuotaUsed = (params) => HttpPost("/admin/quota/reset", params);

// === Usage（用量统计）===
export const getUsageEvents = (params) => HttpPost("/admin/usage/events", params);
export const getUsageAggregate = (params) => HttpPost("/admin/usage/aggregate", params);

// === Alert（告警规则）===
export const getAlertRuleList = (params) => HttpPost("/admin/alert/rule/list", params);
export const createAlertRule = (params) => HttpPost("/admin/alert/rule/create", params);
export const updateAlertRule = (params) => HttpPost("/admin/alert/rule/update", params);
export const deleteAlertRule = (params) => HttpPost("/admin/alert/rule/delete", params);
export const testAlertRule = (params) => HttpPost("/admin/alert/test", params);

// === Billing（计费管理）===
export const getBillingBalanceList = (params) => HttpPost("/admin/billing/balance/list", params);
export const getBillingPriceList = (params) => HttpPost("/admin/billing/price/list", params);
export const updateBillingPrice = (params) => HttpPost("/admin/billing/price/update", params);
export const getTransactionList = (params) => HttpPost("/admin/billing/transaction/list", params);

// === Statement（账单管理）===
export const generateStatement = (params) => HttpPost("/admin/billing/statement/generate", params);
export const getStatementList = (params) => HttpPost("/admin/billing/statement/list", params);
export const getStatementDetail = (params) => HttpPost("/admin/billing/statement/detail", params);
export const updateStatementStatus = (params) => HttpPost("/admin/billing/statement/status", params);
export const exportStatement = (params) => HttpPost("/admin/billing/statement/export", params);

// === Developer（开放平台）===
export const getDeveloperAppList = (params) => HttpPost("/admin/developer/app/list", params);
export const createDeveloperApp = (params) => HttpPost("/admin/developer/app/create", params);
export const rotateDeveloperSecret = (params) => HttpPost("/admin/developer/app/rotate", params);
export const setDeveloperRateLimit = (params) => HttpPost("/admin/developer/app/rate_limit", params);

// === Migration（迁移）===
export const getMigrationPending = (params) => HttpPost("/admin/migration/pending", params);
export const getMigrationReport = (params) => HttpPost("/admin/migration/report", params);

export default apis