/**
 * author: Alex Lai
 * Support Website: https://laialex.com
 * Email: alex@laialex.com
 * Create Time: 2023/12/27
 */
import React, {Component} from "react";
import * as UI from "antd";
import { PageHeader } from '@ant-design/pro-layout';
import RouterView from "../routes/router";
import { RouterProvider } from 'react-router-dom'
export default class DefaultLayout extends Component {
    render() {
        return (
            <div id={"dev-primary-layout"} style={{padding: "12px"}}>
                <RouterProvider router={RouterView}></RouterProvider>
            </div>
        )
    }
}