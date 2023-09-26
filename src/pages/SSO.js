import React,{Component} from "react";
import HttpPost, {BaseUrl} from "../utils/request";
import {message} from "antd"

export default class SSO extends Component {
    componentDidMount() {
        this.makeSign()
    }
    makeSign () {
        var paraString = this.props.location.search.replace("?",'');
        var params = {};
        paraString.split('&').forEach(function (ks) {
            var KL = ks.split("=");
            params[KL[0]]=KL[1]
        })
        var api = 'graph/exchangetoken';
        if (params.code) {
            HttpPost(api,{code:params.code}).then(function (res) {
                if (res.data.code === 200) {
                    message.success("登陆成功")
                    if (res.data.data.length > 0) {
                        localStorage.setItem("appToken",res.data.data)
                        setTimeout(function () {
                            window.location.href = "/";
                        },3000)
                    } else {
                        message.warning("登陆信息错误，请返回重新登陆");
                        setTimeout(function () {
                            window.location.href=BaseUrl.SSO
                        },5000)
                    }
                }else {
                    message.warning("登陆信息错误，请返回重新登陆");
                    setTimeout(function () {
                        window.location.href=BaseUrl.SSO
                    },5000)
                }
            })
        }else {
            window.location.href=BaseUrl.SSO
        }
    }
    render() {
        return (
            <div id="ssopage"></div>
        )
    }
}
