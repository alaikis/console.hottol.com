// apis.js — 具名 API 封装（路径/请求体与 extract/apis.js 逐条对齐，apigate 端零破坏）
// 管理面 /admin/* 走 AdminPost（HMAC 签名），业务面走 HttpPost
import HttpPost, { AdminPost, HttpPostBlob } from './request';

// ==================== 业务面 API ====================
var apis = {
    WorkflowManage: function (workflow) { return HttpPost("flow/workflowadmin", workflow) },
    getTenantList: function () { return HttpPost("tenant/list", {}) },
    switchTenant: function (tenantId) { return HttpPost("tenant/switch", { tenantId: tenantId }) },
    getCurrentTenant: function () { return HttpPost("tenant/current", {}) },
    ResetUserPassword: function (userId) { return HttpPost("iam/resetuserpassword", { id: userId }) },
    WorkflowNodeAdmin: function (node) { return HttpPost("flow/nodeadmin", node) },
    WorkflowFormAdmin: function (form) { return HttpPost("flow/formadmin", form) },
    WorkflowFromFieldAdmin: function (field) { return HttpPost("flow/formfieldadmin", field) },
    WorlflowFormFieldList: function (formId) { return HttpPost("flow/formfieldlist", { form_id: formId }) },
    getWorkflowDetailInfo: function (formId) { return HttpPost("flow/formdetail", { id: formId }) },
    workflowTransitionLineHandle: function (line) { return HttpPost("flow/transitionlinehandle", line) },
    sendMmsMessage: function (args) { return HttpPost("merchant/smssend", args) },
    makeOauth: function (grantId) { return HttpPost("grant/oauth", { id: grantId }) },
    schedulerExecuteRegistry: function (registry) { return HttpPost("scheduler/executeregistry", registry) },
    schedulerRegistryList: function (filter) { return HttpPost("scheduler/registries", filter) },
    systemSettings: function (filter) { return HttpPost("system/settings", filter) },
    schedulerExecuteGroupAdmin: function (group) { return HttpPost("scheduler/schedulergroup", group) },
    schedulerGroups: function (filter) { return HttpPost("scheduler/group", filter) },
    schedulerJobAdmin: function (job) { return HttpPost("scheduler/jobadmin", job) },
    schedulerJobList: function (filter) { return HttpPost("scheduler/joblist", filter) },
    inpClientAdmin: function (client) { return HttpPost("inp/clientadmin", client) },
    inpClientList: function (filter) { return HttpPost("inp/clientlist", filter) },
    inpDomainAdmin: function (domain) { return HttpPost("inp/domainadmin", domain) },
    inpDomainList: function (filter) { return HttpPost("inp/domainlist", filter) },
    inpTunnelAdmin: function (tunnel) { return HttpPost("inp/tunneladmin", tunnel) },
    inpTunnelList: function (filter) { return HttpPost("inp/tunnellist", filter) },
    inpCnameSuffix: function (filter) { return HttpPost("inp/cnamesuffix", filter || {}) },
    manuelTrigger: function (jobId) { return HttpPost("scheduler/manualexec", { id: jobId }) },
    schedulerExecutorJobLogs: function (jobId) { return HttpPost("scheduler/logs", { id: jobId }) },
    schedulerExecutorJobLogDetails: function (executeId, logId) { return HttpPost("scheduler/logdetails", { id: executeId, logId: logId }) },
    getSmsRecord: function (filter) { return HttpPost("message/smsrecord", filter) },
    getSmsRecordStatus: function (id) { return HttpPost("message/getsmssendstatus", { id: id }) },
    eiamProductModify: function (product) { return HttpPost("eiam/productmodify", product) },
    eiamProducts: function (filter) { return HttpPost("eiam/productlist", filter) },
    eiamGroups: function (filter) { return HttpPost("eiam/grouplist", filter) },
    eiamGroupAdmin: function (group) { return HttpPost("eiam/groupmodify", group) },
    eiamEndpoints: function (filter) { return HttpPost("eiam/endpointlist", filter) },
    eiamEndpointAdmin: function (endpoint) { return HttpPost("eiam/endpointadmin", endpoint) },
    getAuths: function (filter) { return HttpPost("grant/authorize/list", filter) },
    sesRecord: function (filter) { return HttpPost("message/sesrecord", filter) },
    systemConfigureAuthorizes: function (filter) { return HttpPost("merchant/specuse/auths", filter) },
    messagePushChannelModify: function (channel) { return HttpPost("message/push/chanenl/modify", channel) },
    messagePushChannelList: function (filter) { return HttpPost("message/push/chanenl/list", filter) },
    messagePushAudienceModify: function (channel) { return HttpPost("message/push/audience/modify", channel) },
    messagePushAudienceList: function (filter) { return HttpPost("message/push/audience/list", filter) },
    messagePushSend: function (argument) { return HttpPost("message/push/message/send", argument) },
    messagePushResend: function (id) { return HttpPost("message/push/message/resend", { id: id }) },
    messagePushHistory: function (filter) { return HttpPost("message/push/message/record", filter) },
    getTargetGrantDatabaseList: function (grantId) { return HttpPost("biz/bigdata/orm/db/list", { grant_id: grantId }) },
    handleDbBackupPlan: function (plan) { return HttpPost("biz/bigdata/orm/db/backup/plan/modify", plan) },
    backupTaskList: function (filter) { return HttpPost("biz/bigdata/orm/db/backup/plan/list", filter) },
    fileCloudGenerateTaskList: function (filter) { return HttpPost("/file-cloud/generate/task/list", filter) },
    fileCloudGenerateTaskMeshWork: function (taskId, workCode) { return HttpPost("/file-cloud/generate/task/re-execute", { task_id: taskId, work_code: workCode }) },
    developerGenerator: function (args) { return HttpPost("/gant/authorize/generator", args) },
    companyFiletr: function (filter) { return HttpPost("/enterprise/company/list", filter) },
    reportTemplateList: function (filter) { return HttpPost("/report/template/list", filter) },
    reportTemplateParse: function (formData) { return HttpPost("/report/template/parse", formData) },
    reportTemplateCreate: function (param) { return HttpPost("/report/template/create", param) },
    reportTemplateAIGenerate: function (params) { return HttpPost("/report/template/ai/generate", params) },
    reportTemplateDelete: function (param) { return HttpPost("/report/template/delete", param) },
    reportRecordList: function (filter) { return HttpPost("/report/record/list", filter) },
    reportRecordCreate: function (param) { return HttpPost("/report/record/create", param) },
    reportGenerate: function (param) { return HttpPost("/report/generate", param) },
    reportPreview: function (param) { return HttpPostBlob("/report/record/preview", param) },
    reportTemplateTestGenerate: function (param) { return HttpPost("/report/template/test_generate", param) },
    reportTemplateMockData: function (param) { return HttpPost("/report/template/mock_data", param) },
    reportTemplateAiAnalyze: function (param) { return HttpPost("/report/template/ai/analyze_cells", param) },
    getTenantQuotaUsage: function () { return HttpPost("/quota/usage", {}) },
    getTenantBalance: function () { return HttpPost("/billing/balance", {}) },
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
    },
    // ==================== /devops 域（sms/ses/storage） ====================
    // --- SMS ---
    smsAppList: function (filter) { return HttpPost("merchant/smsapplist", filter) },
    smsAppAdmin: function (app) { return HttpPost("merchant/smsappadmin", app) },
    smsSignList: function (filter) { return HttpPost("merchant/smssignlist", filter) },
    smsSignAdmin: function (sign) { return HttpPost("merchant/smssignadmin", sign) },
    smsSignState: function (id) { return HttpPost("merchant/smssignstate", { id: id }) },
    smsTemplateList: function (filter) { return HttpPost("merchant/smstemplatelist", filter) },
    smsTemplateAdmin: function (tpl) { return HttpPost("merchant/smstemplateadmin", tpl) },
    smsTemplateState: function (id) { return HttpPost("merchant/smstemplatestate", { id: id }) },
    // --- SES ---
    sesDomainList: function (filter) { return HttpPost("merchant/sesdomainlist", filter) },
    sesDomainAdmin: function (domain) { return HttpPost("merchant/sesdomainadmin", domain) },
    sesDomainAttributes: function (id) { return HttpPost("merchant/sesdomainattributes", { id: id }) },
    sesDomainState: function (id) { return HttpPost("merchant/sesdomainstate", { id: id }) },
    sesAccountList: function (filter) { return HttpPost("merchant/ses/account/list", filter) },
    sesAccountAdmin: function (acct) { return HttpPost("merchant/sesaccountadmin", acct) },
    sesSend: function (params) { return HttpPost("merchant/sessend", params) },
    // --- Storage ---
    storageEndpointPage: function (filter) { return HttpPost("/service/storageendpointpage", filter) },
    storageEndpointAdmin: function (ep) { return HttpPost("/service/storageendpointadmin", ep) },
    storageBucketList: function (filter) { return HttpPost("/service/storagebucketlist", filter) },
    storageBucketCreate: function (bucket) { return HttpPost("/service/storagebucketcreate", bucket) },
    storageSystemEndpoints: function () { return HttpPost("system/storage/endpoints", {}) },
    formFields: function (filter) { return HttpPost("system/form/fields", filter) },
    specUseAuths: function (filter) { return HttpPost("merchant/specuse/auths", filter) },
    // --- Grant / Developer（/grant + /applications） ---
    grantGroupList: function (filter) { return HttpPost("grant/group/list", filter) },
    grantGroupAdmin: function (group) { return HttpPost("grant/group/admin", group) },
    grantEndpointList: function () { return HttpPost("grant/endpoint/list", {}) },
    grantEndpointField: function (grantId) { return HttpPost("grant/endpoint/field", { Grants: grantId }) },
    grantAuthorizeAdmin: function (authorize) { return HttpPost("grant/authorize/admin", authorize) },
    applicationList: function (filter) { return HttpPost("grant/application/list", filter) },
    applicationModify: function (app) { return HttpPost("grant/application/modify", app) },
    clientList: function (filter) { return HttpPost("grant/clientlist", filter) },
    clientModify: function (client) { return HttpPost("grant/application/client/modify", client) },
    developerList: function (filter) { return HttpPost("grant/developer/list", filter) },
    // 系统配置（/manage/system/config，AdminPost）
    adminSystemConfigList: function (filter) { return AdminPost("admin/system/configure/list", filter) },
    // --- 工单 /case/workorder（业务面 HttpPost） ---
    workOrderList: function (filter) { return HttpPost("case/workorder/list", filter) },
    workOrderCreate: function (order) { return HttpPost("case/workorder/create", order) },
    workOrderDetail: function (id) { return HttpPost("case/workorder/detail", { id: id }) },
    // --- 企业信息 /corp/info（业务面 HttpPost） ---
    userCurrent: function () { return HttpPost("system/user/current", {}) },
    userPassword: function (pw) { return HttpPost("system/user/password", pw) },
    merchantInformation: function () { return HttpPost("merchant/information", {}) },
    merchantUpdate: function (info) { return HttpPost("merchant/update", info) }
}

// ==================== 管理面 API（AdminPost HMAC 签名） ====================
// Tenant
export const getAdminTenantList = (params) => AdminPost("/admin/tenant/list", params);
export const createAdminTenant = (params) => AdminPost("/admin/tenant/create", params);
export const updateAdminTenant = (params) => AdminPost("/admin/tenant/update", params);
export const deleteAdminTenant = (params) => AdminPost("/admin/tenant/delete", params);
export const getAdminTenantDetail = (params) => AdminPost("/admin/tenant/detail", params);
// Organization
export const getDeptList = (params) => AdminPost("/admin/org/dept/list", params);
export const createDept = (params) => AdminPost("/admin/org/dept/create", params);
export const updateDept = (params) => AdminPost("/admin/org/dept/update", params);
export const deleteDept = (params) => AdminPost("/admin/org/dept/delete", params);
export const getMemberList = (params) => AdminPost("/admin/org/member/list", params);
export const addMember = (params) => AdminPost("/admin/org/member/add", params);
export const moveMember = (params) => AdminPost("/admin/org/member/move", params);
export const disableMember = (params) => AdminPost("/admin/org/member/disable", params);
// RBAC
export const getPermissionList = (params) => AdminPost("/admin/rbac/permission/list", params);
export const registerPermission = (params) => AdminPost("/admin/rbac/permission/register", params);
export const getRoleList = (params) => AdminPost("/admin/rbac/role/list", params);
export const createRole = (params) => AdminPost("/admin/rbac/role/create", params);
export const updateRole = (params) => AdminPost("/admin/rbac/role/update", params);
export const deleteRole = (params) => AdminPost("/admin/rbac/role/delete", params);
export const bindRolePermission = (params) => AdminPost("/admin/rbac/role/permission/bind", params);
export const assignUserRole = (params) => AdminPost("/admin/rbac/user/role/assign", params);
export const checkPermission = (params) => AdminPost("/admin/rbac/permission/check", params);
// Audit（v1 审计页为占位 ManagePlaceholder，无真实 /admin/audit/log/* 端点；
// 真实审计端点待 apigate T7.x 落地后补充，此处保留占位不引入虚假路径）
// Template
export const getTemplateList = (params) => AdminPost("/admin/template/list", params);
export const createTemplate = (params) => AdminPost("/admin/template/create", params);
export const updateTemplate = (params) => AdminPost("/admin/template/update", params);
export const previewTemplate = (params) => AdminPost("/admin/template/preview", params);
export const activateTemplate = (params) => AdminPost("/admin/template/activate", params);
export const getTemplateVersionList = (params) => AdminPost("/admin/template/version/list", params);
// Channel
export const getChannelList = (params) => AdminPost("/admin/channel/list", params);
export const createChannel = (params) => AdminPost("/admin/channel/create", params);
export const updateChannel = (params) => AdminPost("/admin/channel/update", params);
export const deleteChannel = (params) => AdminPost("/admin/channel/delete", params);
export const testChannel = (params) => AdminPost("/admin/channel/test", params);
export const setChannelStatus = (params) => AdminPost("/admin/channel/status", params);
// Webhook
export const getWebhookList = (params) => AdminPost("/admin/webhook/list", params);
export const subscribeWebhook = (params) => AdminPost("/admin/webhook/subscribe", params);
export const updateWebhook = (params) => AdminPost("/admin/webhook/update", params);
export const deleteWebhook = (params) => AdminPost("/admin/webhook/delete", params);
export const testWebhook = (params) => AdminPost("/admin/webhook/test", params);
export const setWebhookStatus = (params) => AdminPost("/admin/webhook/status", params);
// Message Stats
export const getMessageRecordList = (params) => AdminPost("/admin/message/record/list", params);
// Package
export const getPackageList = (params) => AdminPost("/admin/package/list", params);
export const createPackage = (params) => AdminPost("/admin/package/create", params);
export const updatePackage = (params) => AdminPost("/admin/package/update", params);
export const deletePackage = (params) => AdminPost("/admin/package/delete", params);
export const assignPackage = (params) => AdminPost("/admin/package/assign", params);
export const getPackageTenantList = (params) => AdminPost("/admin/package/tenant/list", params);
// Quota
export const getQuotaList = (params) => AdminPost("/admin/quota/list", params);
export const updateQuotaLimit = (params) => AdminPost("/admin/quota/update", params);
export const resetQuotaUsed = (params) => AdminPost("/admin/quota/reset", params);
// Usage
export const getUsageEvents = (params) => AdminPost("/admin/usage/events", params);
export const getUsageAggregate = (params) => AdminPost("/admin/usage/aggregate", params);
// Alert
export const getAlertRuleList = (params) => AdminPost("/admin/alert/rule/list", params);
export const createAlertRule = (params) => AdminPost("/admin/alert/rule/create", params);
export const updateAlertRule = (params) => AdminPost("/admin/alert/rule/update", params);
export const deleteAlertRule = (params) => AdminPost("/admin/alert/rule/delete", params);
export const testAlertRule = (params) => AdminPost("/admin/alert/test", params);
// Billing
export const getBillingBalanceList = (params) => AdminPost("/admin/billing/balance/list", params);
export const getBillingPriceList = (params) => AdminPost("/admin/billing/price/list", params);
export const updateBillingPrice = (params) => AdminPost("/admin/billing/price/update", params);
export const getTransactionList = (params) => AdminPost("/admin/billing/transaction/list", params);
// Statement
export const generateStatement = (params) => AdminPost("/admin/billing/statement/generate", params);
export const getStatementList = (params) => AdminPost("/admin/billing/statement/list", params);
export const getStatementDetail = (params) => AdminPost("/admin/billing/statement/detail", params);
export const updateStatementStatus = (params) => AdminPost("/admin/billing/statement/status", params);
export const exportStatement = (params) => AdminPost("/admin/billing/statement/export", params);
// Developer
export const getDeveloperAppList = (params) => AdminPost("/admin/developer/app/list", params);
export const createDeveloperApp = (params) => AdminPost("/admin/developer/app/create", params);
export const rotateDeveloperSecret = (params) => AdminPost("/admin/developer/app/rotate", params);
export const setDeveloperRateLimit = (params) => AdminPost("/admin/developer/app/rate_limit", params);
// Migration
export const getMigrationPending = (params) => AdminPost("/admin/migration/pending", params);
export const getMigrationReport = (params) => AdminPost("/admin/migration/report", params);

export default apis;
