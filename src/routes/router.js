import React from 'react';
import {
    BrowserRouter,
    Routes,
    Route, createBrowserRouter, Navigate
} from 'react-router-dom'
import Home from "../pages/Home"
import NotFound from '../pages/NotFound'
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
const AsyncLogisticsSystemAccount = asyncComponent(() => import('../pages/Services/Saas/Product/4PL/Account'));
const AsyncItemDetail = asyncComponent(() => import('../pages/Self/Order/ItemDetail'));
const AsyncRecharge = asyncComponent(() => import('../pages/Self/Order/Recharge'));
const AsyncWarehouse = asyncComponent(() => import('../pages/Services/Saas/Product/Warehouse/Warehouse'));
const AsyncMarketplace = asyncComponent(() => import('../pages/Services/Marletplace/Marketplace'));
const AsyncMiniPram = asyncComponent(() => import('../pages/Services/Marletplace/Minipram'));
const AsyncMerchant = asyncComponent(() => import('../pages/Self/corp/Merchant'));
const AsyncWxa = asyncComponent(() => import('../pages/Services/Saas/Deposit/Miniprogram'));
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
const AsyncPortsForwarding2 = asyncComponent(() => import('../pages/Services/Network/Inp/PortsForwarding'));
const AsyncSaas = asyncComponent(() => import('../pages/Services/Saas/Portal/Saas'));
const AsyncSaasServices = asyncComponent(() => import('../pages/Services/Saas/Portal/SaasServices'));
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
const AsyncDatabaseBackup = asyncComponent(() => import('../pages/Services/Comm/data/Backup'));
const AsyncCrawlerEngine = asyncComponent(() => import('../pages/Services/Bigdata/crawler/CrawlerEngine'));
const AsyncCrawlerRule = asyncComponent(() => import('../pages/Services/Bigdata/crawler/CrawlerRule'));
const AsyncCrawlerObjects = asyncComponent(() => import('../pages/Services/Bigdata/crawler/CrawlerObjects'));
const AsyncCrawlerModel = asyncComponent(() => import('../pages/Services/Bigdata/crawler/CrawlerModel'));
const AsyncCrawlerSnapshot = asyncComponent(() => import('../pages/Services/Bigdata/crawler/CrawlerSnapshot'));
const AsyncCrawlerSubscribeSense = asyncComponent(() => import('../pages/Services/Bigdata/crawler/CrawlerSubscribeSense'));
const AsyncCrawlerSubscribe = asyncComponent(() => import('../pages/Services/Bigdata/crawler/CrawlerSubscribe'));
const AsyncCrawlerModelMapping = asyncComponent(() => import('../pages/Services/Bigdata/crawler/CrawlerModelMapping'));
const AsyncTemplateList = asyncComponent(() => import('../pages/Services/Report/TemplateList'));
const AsyncRecordList = asyncComponent(() => import('../pages/Services/Report/RecordList'));
const AsyncXlsGenerateTask = asyncComponent(() => import('../pages/Services/Generate/XlsGenerateTask'));
const AsyncCrawlerTarget = asyncComponent(() => import('../pages/Services/Bigdata/crawler/CrawlerTarget'));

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
        path: '/services',
        exact: false,
        children: [
            {
                path: '/services/saas',
                exact:false,
                children: [
                    {
                        path: '/services/saas/home',
                        element: <AsyncSaas />,
                    },
                    {
                        path: '/services/saas/list',
                        element: <AsyncSaasServices />,
                    }
                ]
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
                exact:false,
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
        path: '/deposit',
        exact: false,
        children: [
            {
                path: '/deposit/wxa',
                element: <AsyncWxa/>,
                exact:true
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
        path:  "/suitcase",
        exact: false,
        children: [
            {
                path: "/suitcase/4pl",
                exact: false,
                children: [
                    {
                        path: "/suitcase/4pl/list",
                        exact: false,
                        element: <AsyncLogisticsSystemAccount/>,
                    }
                ]
            },
            {
                path: "/suitcase/wms",
                exact: false,
                element: <AsyncWarehouse/>,
            },
            {
                path: "/suitcase/marketplace",
                exact: false,
                element: <AsyncMarketplace/>,
            },
            {
                path: "/suitcase/minipram",
                exact: false,
                element: <AsyncMiniPram/>,
            }
        ]
    },
    {
        path:  "/purchase",
        exact: false,
        children: [
            {
                path:  "/purchase/item",
                exact: false,
                children: [
                    {
                        path: '/purchase/item/:mpn',
                        element:<AsyncItemDetail />,
                        exact:false
                    }
                ]
            },
            {
                path: '/purchase/recharge/:orderId',
                element: <AsyncRecharge />,
                exact:false
            },
        ]
    },
    {
        path:  "/Bigdata",
        exact: false,
        children: [
            {
                path:  "/Bigdata/crawler",
                exact: false,
                children: [
                    {
                        path: '/Bigdata/crawler/engine',
                        element:<AsyncCrawlerEngine />,
                    },
                    {
                        path: '/Bigdata/crawler/target',
                        element:<AsyncCrawlerTarget />,
                    },
                    {
                        path: '/Bigdata/crawler/ruler',
                        element:<AsyncCrawlerRule />,
                    },
                    {
                        path: '/Bigdata/crawler/model',
                        element:<AsyncCrawlerModel />,
                    },
                    {
                        path: '/Bigdata/crawler/objects',
                        element:<AsyncCrawlerObjects />,
                    },
                    {
                        path: '/Bigdata/crawler/record',
                        element:<AsyncCrawlerSnapshot />,
                    },
                    {
                        path: '/Bigdata/crawler/sense',
                        element:<AsyncCrawlerSubscribeSense />,
                    },
                    {
                        path: '/Bigdata/crawler/subscribe',
                        element:<AsyncCrawlerSubscribe />,
                    },
                    {
                        path: '/Bigdata/crawler/model-mapping',
                        element:<AsyncCrawlerModelMapping />,
                    }
                ]
            }
        ]
    },
    {
        path: '*',
        element: <NotFound />
    }
]

const RouterView = createBrowserRouter(routers)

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
