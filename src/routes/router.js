import React from 'react';
import RouterMapping from "../components/System/RouterMapping"
import Home from "../pages/Home"
import {BrowserRouter, Switch,Route} from "react-router-dom";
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
import CorpusGroup from "../pages/Services/Translate/CorpusGroup";
import Corpus from "../pages/Services/Translate/Corpus";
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
import DefaultLayout from "../layout/DefaultLayout";
import EiamLayout from "../pages/IAM/eiam/EiamLayout";


const routers = [
    {
        path: '/',
        component: Home,
        exact: true
    },
    {
        path: '/user',
        component: SideLayout,
        exact: false,
        children: [
            {
                path: '/user/manage',
                component: Users,
                exact:true
            },
            {
                path: '/user/finance',
                component: FinanceLayout,
                exact:false
            },
            {
                path: '/user/eiam',
                component: EiamLayout,
                exact:false
            }
        ]
    },
    {
        path: '/services',
        component: DefaultLayout,
        exact: false,
        children: [
            {
                path: '/services/saas',
                component: SaasLayout,
                exact:false
            }
        ]
    },
    {
        path: '/corp',
        component: SideLayout,
        exact: false,
        children: [
            {
                path: '/corp/info',
                component: Merchant,
                exact:true
            }
        ]
    },
    {
        path: '/network',
        component: SideLayout,
        exact: false,
        children: [
            {
                path: '/network/inp',
                component: InpLayout,
                exact:false
            }
        ]
    },
    {
        path: '/calc',
        component: SideLayout,
        exact: false,
        children: [
            {
                path: '/calc/scheduler',
                component: SchedulerHomepage,
                exact:false
            }
        ]
    },
    {
        path: '/devops',
        component: SideLayout,
        exact: false,
        children: [
            {
                path: '/devops/sms',
                component: SmsLayout,
                exact:false
            },
            {
                path: '/devops/ses',
                component: SesLayout,
                exact:false
            },
            {
                path: '/devops/storage',
                component: StorageLayout,
                exact:false
            }
        ]
    },
    {
        path:  '/biz',
        component: SideLayout,
        exact: false,
        children: [
            {
                path: '/biz/flow',
                component: WorkflowLayout,
                exact: false
            }
        ]
    },
    {
        path: '/deposit',
        component: SideLayout,
        exact: false,
        children: [
            {
                path: '/deposit/wxa',
                component: Wxa,
                exact:true
            }
        ]
    },
    {
        path: '/ai',
        component: SideLayout,
        exact: false,
        children:[
            {
                path: '/ai/corpusgroup',
                component: CorpusGroup,
                exact:true
            },
            {
                path: '/ai/corpus',
                component: Corpus,
                exact:true
            }
        ]
    },
    {
        path: '/grant',
        component: DefaultLayout,
        exact: false,
        children: [
            {
                path: '/grant/list',
                component: GrantList,
                exact:true
            },
            {
                path: '/grant/group',
                component:GrantGroup,
                exact:true
            }
        ]
    },
    {
        path:  "/applications",
        component: SideLayout,
        exact: false,
        children: [
            {
                path: '/applications/list',
                component: Applications,
                exact:true
            },
            {
                path: '/applications/clients',
                component: ClientList,
                exact:true
            },
            {
                path: '/applications/authorizes',
                component: Authorizes,
                exact:true
            }
        ]
    },
    {
        path:  "/suitcase",
        component: SideLayout,
        exact: false,
        children: [
            {
                path: "/suitcase/4pl",
                exact: false,
                component: SideLayout,
                children: [
                    {
                        path: "/suitcase/4pl/list",
                        exact: false,
                        component: LogisticsSystemAccount,
                    }
                ]
            },
            {
                path: "/suitcase/wms",
                exact: false,
                component: Warehouse,
            },
            {
                path: "/suitcase/marketplace",
                exact: false,
                component: Marketplace,
            },
            {
                path: "/suitcase/minipram",
                exact: false,
                component: MiniPram,
            }
        ]
    },
    {
        path:  "/purchase",
        component: SideLayout,
        exact: false,
        children: [
            {
                path: '/purchase/item/:mpn',
                component:ItemDetail,
                exact:false
            },
            {
                path: '/purchase/recharge/:orderId',
                component:Recharge,
                exact:false
            },
        ]
    }
]

export default class RouterView extends React.Component{
    render() {
        return (
            <div id="main">
                <BrowserRouter>
                    <Switch>
                        <RouterMapping routers={routers}/>
                    </Switch>
                </BrowserRouter>
            </div>
        )
    }
}
export class SSORouter extends React.Component{
    render() {
        return (
            <div id="main">
                <BrowserRouter>
                    <Switch>
                        <Route path="/sso" component={SSO} exact={true}/>
                    </Switch>
                </BrowserRouter>
            </div>
        )
    }
}

