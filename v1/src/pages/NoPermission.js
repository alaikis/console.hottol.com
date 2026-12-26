import React, { Component } from 'react'
import * as UI from 'antd'

/**
 * 无权限页（T6.6）：spec「route permission guard」——未授权访问受保护路由时跳转本页（403）。
 * 与 NotFound（404）页面同构；返回首页用 window.location 全量跳转，避免路由嵌套状态残留。
 */
export default class NoPermission extends Component {
  render() {
    return (
      <div style={{ padding: '40px 0' }}>
        <UI.Result
          status="403"
          title="403"
          subTitle="抱歉，您没有访问该页面的权限，请联系管理员开通。"
          extra={[
            <UI.Button type="primary" key="home" onClick={function () {
              window.location.href = '/'
            }}>返回首页</UI.Button>,
            <UI.Button key="back" onClick={function () {
              window.history.back()
            }}>返回上一页</UI.Button>
          ]}
        />
      </div>
    )
  }
}
