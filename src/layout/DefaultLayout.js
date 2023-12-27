/**
 * author: Alex Lai
 * Support Website: https://laialex.com
 * Email: alex@laialex.com
 * Create Time: 2023/12/27
 */
import React, {Component} from "react";
import * as ui from "antd";
import RouterView from "../routes/router";
export default class DefaultLayout extends Component {
    render() {
        return (
            <div id={"dev-primary-layout"} style={{padding: "12px"}}>
                <RouterView/>
            </div>
        )
    }
}