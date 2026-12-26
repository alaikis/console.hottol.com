import React from 'react';
import {
    BrowserRouter,
    Routes,
    Route, createBrowserRouter, Navigate
} from 'react-router-dom'
import Home from "../pages/Home"
import NotFound from '../pages/NotFound'
import NoPermission from '../pages/NoPermission'
import ManagePlaceholder from '../pages/Manage/ManagePlaceholder'
import ProtectedRoute from '../components/ProtectedRoute'
import { asyncComponent } from '../components/AsyncComponentLoad'

// Lazy-loaded page components
const AsyncSSO = asyncComponent(() => import('../pages/SSO'));
const AsyncUsers = asyncComponent(() => import('../pages/Services/Authorize/IAM/Users'));
const AsyncGrantList = asyncComponent(() => import('../pages/Services/Authorize/Grant/list'));
const AsyncGrantGroup = asyncComponent(() => import('../pages/Services/Authorize/Grant/group'));
const AsyncApplications = asyncComponent(() => import('../pages/Services/Authorize/Developer/AppsList'));
const AsyncClientList = asyncComponent(() => import('../pages/Services/Authorize/Developer/ClientList'));
const AsyncAuthorizes = asyncComponent(() => import('../pages/Services/Authorize/Developer/Authorizes'));
const AsyncEIamProduct = asyncComponent(() => import('../pages/Services/Authorize/IAM/eiam/EIamProduct'));
const AsyncEIamGroup = asyncComponent(() => import('../pages/Services/Authorize/IAM/eiam/EIamGroup'));
const AsyncEIamEndpoint = asyncComponent(() => import('../pages/Services/Authorize/IAM/eiam/EIamEndpoint'));
const AsyncRecharge = asyncComponent(() => import('../pages/Self/Order/Recharge'));
const AsyncMerchant = asyncComponent(() => import('../pages/Self/corp/Merchant'));
const AsyncDomains = asyncComponent(() => import('../pages/Services/Network/Inp/Domains'));
const AsyncPortsForwarding = asyncComponent(() => import('../pages/Services/Network/Inp/PortsForwarding'));
const AsyncClient = asyncComponent(() => import('../pages/Services/Network/Inp/Client'));
const AsyncCorpus = asyncComponent(() => import('../pages/Services/Translate/Corpus'));
const AsyncCorpusGroup = asyncComponent(() => import('../pages/Services/Translate/CorpusGroup'));
const AsyncWorkflowManage = asyncComponent(() => import('../pages/Services/Workflow/Workflow'));
const AsyncWorkflowNodes = asyncComponent(() => import('../pages/Services/Workflow/Nodes'));
const AsyncWorkflowForms = asyncComponent(() => import('../pages/Services/Workflow/Forms'));
const AsyncJob = asyncComponent(() => import('../pages/Services/Calc/Scheduler/Job'));
const AsyncRegistry = asyncComponent(() => import('../pages/Services/Calc/Scheduler/Registry'));
const AsyncExecuteGroup = asyncComponent(() => import('../pages/Services/Calc/Scheduler/ExecuteGroup'));
const AsyncDatabaseBackup = asyncComponent(() => import('../pages/Services/Comm/data/Backup'));
const AsyncPortsForwarding2 = asyncComponent(() => import('../pages/Services/Network/Inp/PortsForwarding'));
const AsyncSmsHome = asyncComponent(() => import('../pages/Services/Comm/Resource/Sms/SmsHome'));
const AsyncSignGraph = asyncComponent(() => import('../pages/Services/Comm/Resource/Sms/SignGraph'));
const AsyncSendTemplate = asyncComponent(() => import('../pages/Services/Comm/Resource/Sms/SendTemplate'));
const AsyncSmsApp = asyncComponent(() => import('../pages/Services/Comm/Resource/Sms/SmsApp'));
const AsyncSendSMSMessage = asyncComponent(() => import('../pages/Services/Comm/Resource/Sms/SendSMSMessage'));
const AsyncSmsRecord = asyncComponent(() => import('../pages/Services/Comm/Resource/Sms/SmsRecord'));
const AsyncSesDomains = asyncComponent(() => import('../pages/Services/Comm/Resource/Ses/SesDomains'));
const AsyncSesAccounts = asyncComponent(() => import('../pages/Services/Comm/Resource/Ses/SESAccounts'));
const AsyncSesRecords = asyncComponent(() => import('../pages/Services/Comm/Resource/Ses/SesRecords'));
const AsyncEndpoints = asyncComponent(() => import('../pages/Services/Comm/Resource/Storages/Endpoints'));
const AsyncBuckets = asyncComponent(() => import('../pages/Services/Comm/Resource/Storages/Buckets'));
const AsyncInvoice = asyncComponent(() => import('../pages/Self/Finance/Invs'));
const AsyncOrders = asyncComponent(() => import('../pages/Self/Order/Orders'));
const AsyncChannels = asyncComponent(() => import('../pages/Services/Comm/Push/Channels'));
const AsyncConsumer = asyncComponent(() => import('../pages/Services/Comm/Push/Consumer'));
const AsyncRecord = asyncComponent(() => import('../pages/Services/Comm/Push/Record'));
const AsyncTemplateList = asyncComponent(() => import('../pages/Services/Report/TemplateList'));
const AsyncRecordList = asyncComponent(() => import('../pages/Services/Report/RecordList'));
const AsyncXlsGenerateTask = asyncComponent(() => import('../pages/Services/Generate/XlsGenerateTask'));
const AsyncSystemConfig = asyncComponent(() => import('../pages/Manage/SystemConfig'));
const AsyncTenantList = asyncComponent(() => import('../pages/Manage/TenantList'));
const AsyncOrgDept = asyncComponent(() => import('../pages/Manage/OrgDept'));
const AsyncOrgMember = asyncComponent(() => import('../pages/Manage/OrgMember'));
const AsyncPackageList = asyncComponent(() => import('../pages/Manage/PackageList'));
const AsyncQuotaList = asyncComponent(() => import('../pages/Manage/QuotaList'));
const AsyncUsageList = asyncComponent(() => import('../pages/Manage/UsageList'));
const AsyncAlertList = asyncComponent(() => import('../pages/Manage/AlertList'));
const AsyncBillingList = asyncComponent(() => import('../pages/Manage/BillingList'));
const AsyncStatementList = asyncComponent(() => import('../pages/Manage/StatementList'));
const AsyncDeveloperList = asyncComponent(() => import('../pages/Manage/DeveloperList'));
const AsyncRbacList = asyncComponent(() => import('../pages/Manage/RbacList'));
const AsyncWorkOrder = asyncComponent(() => import('../pages/Case/WorkOrder'));

const routers = [
    {
        path: '/',
        element: <Home />,
        exact: true
    },
    {
        path: '/user',
        exact: false,
        children: [
            {
                path: '/user/manage',
                element: <AsyncUsers />,
                exact:true
            },
            {
                path: '/user/finance',
                exact:false,
                children: [
                    {
                        path: '/user/finance/bills',
                        element: <AsyncInvoice />,
                    },
                    {
                        path: '/user/finance/invoice',
                        element: <AsyncOrders />,
                    },
                    {
                        path: '/user/finance/recharge',
                        element: <Navigate to="/user/finance/invoice" replace />,
                    },
                    {
                        path: '/user/finance/recharge/:orderId',
                        element: <AsyncRecharge />,
                    }
                ]
            },
            {
                path: '/user/eiam',
                exact:false,
                children: [
                    {
                        index: true,
                        element: <Navigate to="/user/eiam/product" replace />,
                    },
                    {
                        path: '/user/eiam/product',
                        element: <AsyncEIamProduct />,
                    },
                    {
                        path: '/user/eiam/group',
                        element: <AsyncEIamGroup />,
                    },
                    {
                        path: '/user/eiam/endpoint',
                        element: <AsyncEIamEndpoint />,
                    }
                ]
            }
        ]
    },
    {
        path: '/case',
        exact: false,
        children: [
            {
                path: '/case/workorder',
                element: <AsyncWorkOrder />,
                exact: true
            }
        ]
    },
    {
        path: '/corp',
        exact: false,
        children: [
            {
                path: '/corp/info',
                element: <AsyncMerchant />,
                exact:true
            }
        ]
    },
    {
        path: '/network',
        exact: false,
        children: [
            {
                path: '/network/inp',
                exact:false,
                children: [
                    {
                        path: '/network/inp/domain',
                        element: <AsyncDomains />,
                        exact:false,
                    },
                    {
                        path: '/network/inp/port',
                        element: <AsyncPortsForwarding />,
                    },
                    {
                        path: '/network/inp/client',
                        element: <AsyncClient />,
                    }
                ]
            }
        ]
    },
    {
        path: '/files',
        exact: false,
        children: [
            {
                path: '/files/generate',
                exact:false,
                children: [
                    {
                        path: '/files/generate/task',
                        element: <AsyncXlsGenerateTask />,
                    }
                ]
            }
        ]
    },
    {
        path: '/report',
        exact: false,
        children: [
            {
                path: '/report/template/list',
                element: <AsyncTemplateList />,
            },
            {
                path: '/report/record/list',
                element: <AsyncRecordList />,
            }
        ]
    },
    {
        path: '/calc',
        exact: false,
        children: [
            {
                path: '/calc/scheduler',
                exact:false,
                children: [
                    {
                        path: '/calc/scheduler/home',
                        element: <AsyncJob />,
                    },
                    {
                        path: '/calc/scheduler/registry',
                        element: <AsyncRegistry />,
                    },
                    {
                        path: '/calc/scheduler/execute_group',
                        element: <AsyncExecuteGroup />,
                    }
                ]
            },
            {
                path: '/calc/backup',
                exact: false,
                children: [
                    {
                        path: '/calc/backup/database',
                        element: <AsyncDatabaseBackup />
                    }
                ]
            }
        ]
    },
    {
        path: '/devops',
        exact: false,
        children: [
            {
                path: '/devops/sms',
                exact:false,
                children: [
                    {
                        path: '/devops/sms/home',
                        element: <AsyncSmsHome />,
                    },
                    {
                        path: '/devops/sms/sign',
                        element: <AsyncSignGraph />,
                    },
                    {
                        path: '/devops/sms/template',
                        element: <AsyncSendTemplate />,
                    },
                    {
                        path: '/devops/sms/application',
                        element: <AsyncSmsApp />,
                    },
                    {
                        path: '/devops/sms/send',
                        element: <AsyncSendSMSMessage />,
                    },
                    {
                        path: '/devops/sms/record',
                        element: <AsyncSmsRecord />,
                    }
                ]
            },
            {
                path: '/devops/ses',
                exact:false,
                children: [
                    {
                        path: '/devops/ses/domain',
                        element: <AsyncSesDomains />,
                    },
                    {
                        path: '/devops/ses/account',
                        element: <AsyncSesAccounts />,
                    },
                    {
                        path: '/devops/ses/records',
                        element: <AsyncSesRecords />,
                    }
                ]
            },
            {
                path: '/devops/storage',
                exact:false,
                children: [
                   {
                        path: '/devops/storage/endpoint',
                        element: <AsyncEndpoints />,
                    },
                   {
                        path: '/devops/storage/buckets',
                        element: <AsyncBuckets />,
                    },
                ]
            }
        ]
    },
    {
        path:  '/biz',
        exact: false,
        children: [
            {
                path: '/biz/flow',
                exact: false,
                children: [
                    {
                        path: '/biz/flow/admin',
                        element: <AsyncWorkflowManage />,
                    },
                    {
                        path: '/biz/flow/nodes',
                        element: <AsyncWorkflowNodes />,
                    },
                    {
                        path: '/biz/flow/forms',
                        element: <AsyncWorkflowForms />,
                    }
                ]
            }
        ]
    },
    {
        path: '/comm',
        exact: false,
        children: [
            {
                path: '/comm/msg-push',
                exact:false,
                children: [
                    {
                        path: '/comm/msg-push/channel',
                        element: <AsyncChannels />,
                    },
                    {
                        path: '/comm/msg-push/consumer',
                        element: <AsyncConsumer />,
                    },
                    {
                        path: '/comm/msg-push/record',
                        element: <AsyncRecord />,
                    }
                ]
            }
        ]
    },
    {
        path: '/ai',
        children:[
            {
                path: '/ai/translate',
                children: [
                    {
                        path: '/ai/translate/list',
                        element: <AsyncCorpus />,
                        exact: false,
                    },
                    {
                        path: '/ai/translate/group',
                        element: <AsyncCorpusGroup />,
                    }
                ]
            }
        ]
    },
    {
        path: '/grant',
        exact: false,
        children: [
            {
                path: '/grant/list',
                element: <AsyncGrantList/>,
                exact:true
            },
            {
                path: '/grant/group',
                element:<AsyncGrantGroup />,
                exact:true
            }
        ]
    },
    {
        path:  "/applications",
        exact: false,
        children: [
            {
                path: '/applications/list',
                element: <AsyncApplications/>,
                exact:true
            },
            {
                path: '/applications/clients',
                element: <AsyncClientList/>,
                exact:true
            },
            {
                path: '/applications/authorizes',
                element: <AsyncAuthorizes/>,
                exact:true
            }
        ]
    },
    {
        // 管理区路由（T6.3）：管理员专属导航，菜单定义见 src/utils/fixmenu.js ADMIN_GROUP_DEFS。
        // 除「系统配置」为真实页面（AsyncSystemConfig）外，其余均为占位页面（ManagePlaceholder，可导航不报错）。
        path: '/manage',
        exact: false,
        children: [
            // 组织与成员
            {
                path: '/manage/org/dept',
                element: <AsyncOrgDept />,
            },
            {
                path: '/manage/org/member',
                element: <AsyncOrgMember />,
            },
            // 套餐与用量
            {
                path: '/manage/package',
                element: <AsyncPackageList />,
            },
            {
                path: '/manage/quota',
                element: <AsyncQuotaList />,
            },
            {
                path: '/manage/usage',
                element: <AsyncUsageList />,
            },
            // 费用中心
            {
                path: '/manage/alert',
                element: <AsyncAlertList />,
            },
            {
                path: '/manage/billing',
                element: <AsyncBillingList />,
            },
            {
                path: '/manage/statement',
                element: <AsyncStatementList />,
            },
            // 开放平台
            {
                path: '/manage/developer',
                element: <AsyncDeveloperList />,
            },
            {
                path: '/manage/rbac',
                element: <AsyncRbacList />,
            },
            // 系统设置
            {
                path: '/manage/system/config',
                element: <AsyncSystemConfig />,
            },
            {
                path: '/manage/system/audit',
                element: <ManagePlaceholder group="系统设置" title="审计日志" description="平台操作审计日志查询" endpoint="/admin/audit/log/list" />,
            },
            {
                path: '/manage/tenant',
                element: <AsyncTenantList />,
            },
        ]
    },
    // 登录入口页（T6.6）：OAuth 凭证交换/登录页。Layout 对 /sso 有专属分支（直接落地时走
    // SSORouter），此处注册保证路由内跳转（如未登录守卫 <Navigate to="/sso">）也能渲染登录页。
    {
        path: '/sso',
        element: <AsyncSSO />,
    },
    // 登录页别名（T6.6）：未登录跳转 /sso 的语义别名（规范兼容）
    {
        path: '/login',
        element: <AsyncSSO />,
    },
    // 无权限页（T6.6）：未授权访问受保护路由时跳转本页（spec：route permission guard → /no-permission）
    {
        path: '/no-permission',
        element: <NoPermission />,
    },
    {
        path: '*',
        element: <NotFound />
    }
]

/**
 * ==================== 权限路由守卫（T6.6） ====================
 * 遍历路由表，为受保护路由（声明了 element 的叶子/布局路由）包裹 <ProtectedRoute>（方案 C：路由元数据声明所需权限）：
 *   - 管理区（/manage/*）：requiresSuperUser（需 staf.superUser，T6.3 管理区权限同源）
 *   - 其余业务叶子路由：仅登录态校验（ProtectedRoute 默认开启登录守卫）
 *   - 公开路由（/、/sso、/login、/no-permission、* 404）不包裹，保持现有行为
 * key 按守卫类型区分，保证「业务路由 ↔ 管理区路由」切换时组件重新挂载
 * （避免实例复用导致权限数据误判/闪跳）。
 * 说明：权限判断是 UX 层，后端接口鉴权仍然生效（数据安全靠后端）。
 * @param {Array} routes 路由表（与 createBrowserRouter 同构）
 * @returns {Array} 包裹守卫后的路由表
 */
function withRouteGuard(routes) {
    var PUBLIC_PATHS = ['/', '/sso', '/login', '/no-permission', '*']
    function isPublic(path) {
        return PUBLIC_PATHS.indexOf(path) !== -1
    }
    function walk(list) {
        return (Array.isArray(list) ? list : []).map(function (route) {
            var hasChildren = Array.isArray(route.children) && route.children.length > 0
            // 先递归处理子路由：布局路由（既有 element 又有 children）的子路由同样需要守卫
            var next = hasChildren ? { ...route, children: walk(route.children) } : route
            // 声明了 element 的路由（叶子或布局）：非公开路径时包裹守卫
            if (next.element && !isPublic(next.path)) {
                if (next.path && next.path.indexOf('/manage') === 0) {
                    return {
                        ...next,
                        element: <ProtectedRoute key="guard-manage" requiresSuperUser>{next.element}</ProtectedRoute>
                    }
                }
                return {
                    ...next,
                    element: <ProtectedRoute key="guard-auth">{next.element}</ProtectedRoute>
                }
            }
            // 父节点（无 element、隐式 Outlet）：仅递归包裹子路由（next 已含守卫后的 children）
            return next
        })
    }
    return walk(routes)
}

const RouterView = createBrowserRouter(withRouteGuard(routers))

export default RouterView

export class SSORouter extends React.Component {
    render() {
        return (
            <div id="main">
                <BrowserRouter>
                    <Routes>
                        <Route>
                            <Route path="/sso" element={<AsyncSSO />} exact={true}/>
                        </Route>
                    </Routes>
                </BrowserRouter>
            </div>
        )
    }
}
