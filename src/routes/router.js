import React from 'react';
import Home from "../pages/Home"
import {
    BrowserRouter,
    Routes,
    Route, createBrowserRouter, createHashRouter
} from 'react-router-dom'
import SideLayout from "../layout/SideLayout";
import GrantList from "../pages/Grant/list";
import GrantGroup from "../pages/Grant/group";
import SSO from "../pages/SSO";
import Applications from "../pages/Apps/AppsList"
import LogisticsSystemAccount from "../pages/4PL/Account";
import ItemDetail from "../pages/Order/ItemDetail";
import Recharge from "../pages/Order/Recharge";
import Warehouse from "../pages/Warehouse/Warehouse";
import Marketplace from "../pages/Services/Marketplace";
import ClientList from "../pages/Apps/ClientList";
import MiniPram from "../pages/Services/Minipram";
import Merchant from "../pages/corp/Merchant";
import Wxa from "../pages/Deposit/Miniprogram";
import SmsLayout from "../pages/DevOPS/SmsLayout";
import SesLayout from "../pages/DevOPS/Ses/SesLayout";
import SaasLayout from "../pages/Services/Saas/SaasLayout";
import StorageLayout from "../pages/DevOPS/Storages/StorageLayout";
import Authorizes from '../pages/Apps/Authorizes';
import WorkflowLayout from '../pages/BIZ/Workflow/WorkflowLayout';
import Users from '../pages/IAM/Users';
import FinanceLayout from '../pages/Finance/FinanceLayout';
import SchedulerHomepage from "../pages/BIZ/Calc/Scheduler/SchedulerHomepage";
import InpLayout from "../pages/BIZ/Network/Inp/InpLayout";
import EIamLayout from "../pages/IAM/eiam/EIamLayout";
import Domains from '../pages/BIZ/Network/Inp/Domains'
import Corpus from '../pages/Services/Translate/Corpus'
import WorkflowManage from '../pages/BIZ/Workflow/Workflow'
import Job from '../pages/BIZ/Calc/Scheduler/Job'
import Registry from '../pages/BIZ/Calc/Scheduler/Registry'
import ExecuteGroup from '../pages/BIZ/Calc/Scheduler/ExecuteGroup'
import CorpusGroup from '../pages/Services/Translate/CorpusGroup'
import PortsForwarding from '../pages/BIZ/Network/Inp/PortsForwarding'
import Client from '../pages/BIZ/Network/Inp/Client'
import Saas from '../pages/Services/Saas/Saas'
import SaasServices from '../pages/Services/Saas/SaasServices'
import WorkflowNodes from '../pages/BIZ/Workflow/Nodes'
import WorkflowForms from '../pages/BIZ/Workflow/Forms'
import SmsHome from '../pages/DevOPS/Sms/SmsHome'
import SignGraph from '../pages/DevOPS/Sms/SignGraph'
import SendTemplate from '../pages/DevOPS/Sms/SendTemplate'
import SmsApp from '../pages/DevOPS/Sms/SmsApp'
import SendSMSMessage from '../pages/DevOPS/Sms/SendSMSMessage'
import SmsRecord from '../pages/DevOPS/Sms/SmsRecord'
import SesDomains from '../pages/DevOPS/Ses/SesDomains'
import SesAccounts from '../pages/DevOPS/Ses/SESAccounts'
import SesRecords from '../pages/DevOPS/Ses/SesRecords'
import Endpoints from '../pages/DevOPS/Storages/Endpoints'
import Buckets from '../pages/DevOPS/Storages/Buckets'
import Invoice from '../pages/Finance/Invs'
import Orders from '../pages/Order/Orders'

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
                element: <Users />,
                exact:true
            },
            {
                path: '/user/finance',
                element: <FinanceLayout />,
                exact:false,
                children: [
                    {
                        path: '/user/finance/bills',
                        element: <Invoice />,
                    },
                    {
                        path: '/user/finance/invoice',
                        element: <Orders />,
                    },
                    {
                        path: '/user/finance/recharge',
                        element: <Recharge />,
                    }
                ]
            },
            {
                path: '/user/eiam',
                element: <EIamLayout />,
                exact:false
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
                        element: <Saas />,
                    },
                    {
                        path: '/services/saas/list',
                        element: <SaasServices />,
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
                element: <Merchant />,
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
                        element: <Domains />,
                        exact:false,
                    },
                    {
                        path: '/network/inp/port',
                        element: <PortsForwarding />,
                    },
                    {
                        path: '/network/inp/client',
                        element: <Client />,
                    }
                ]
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
                        element: <Job />,
                    },
                    {
                        path: '/calc/scheduler/registry',
                        element: <Registry />,
                    },
                    {
                        path: '/calc/scheduler/execute_group',
                        element: <ExecuteGroup />,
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
                        element: <SmsHome />,
                    },
                    {
                        path: '/devops/sms/sign',
                        element: <SignGraph />,
                    },
                    {
                        path: '/devops/sms/template',
                        element: <SendTemplate />,
                    },
                    {
                        path: '/devops/sms/application',
                        element: <SmsApp />,
                    },
                    {
                        path: '/devops/sms/send',
                        element: <SendSMSMessage />,
                    },
                    {
                        path: '/devops/sms/record',
                        element: <SmsRecord />,
                    }
                ]
            },
            {
                path: '/devops/ses',
                exact:false,
                children: [
                    {
                        path: '/devops/ses/domain',
                        element: <SesDomains />,
                    },
                    {
                        path: '/devops/ses/account',
                        element: <SesAccounts />,
                    },
                    {
                        path: '/devops/ses/records',
                        element: <SesRecords />,
                    },

                ]
            },
            {
                path: '/devops/storage',
                exact:false,
                children: [
                   {
                        path: '/devops/storage/endpoint',
                        element: <Endpoints />,
                    },
                   {
                        path: '/devops/storage/buckets',
                        element: <Buckets />,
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
                        element: <WorkflowManage />,
                    },
                    {
                        path: '/biz/flow/nodes',
                        element: <WorkflowNodes />,
                    },
                    {
                        path: '/biz/flow/forms',
                        element: <WorkflowForms />,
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
                element: <Wxa/>,
                exact:true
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
                        element: <Corpus />,
                        exact: false,
                    },
                    {
                        path: '/ai/translate/group',
                        element: <CorpusGroup />,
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
                element: <GrantList/>,
                exact:true
            },
            {
                path: '/grant/group',
                element:<GrantGroup />,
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
                element: <Applications/>,
                exact:true
            },
            {
                path: '/applications/clients',
                element: <ClientList/>,
                exact:true
            },
            {
                path: '/applications/authorizes',
                element: <Authorizes/>,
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
                        element: <LogisticsSystemAccount/>,
                    }
                ]
            },
            {
                path: "/suitcase/wms",
                exact: false,
                element: <Warehouse/>,
            },
            {
                path: "/suitcase/marketplace",
                exact: false,
                element: <Marketplace/>,
            },
            {
                path: "/suitcase/minipram",
                exact: false,
                element: <MiniPram/>,
            }
        ]
    },
    {
        path:  "/purchase",
        exact: false,
        children: [
            {
                path: '/purchase/item/:mpn',
                element:<ItemDetail />,
                exact:false
            },
            {
                path: '/purchase/recharge/:orderId',
                element: <Recharge />,
                exact:false
            },
        ]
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
                            <Route path="/sso" element={<SSO />} exact={true}/>
                        </Route>
                    </Routes>
                </BrowserRouter>
            </div>
        )
    }
}

