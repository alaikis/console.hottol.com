import React, { Component } from 'react'
import * as UI from 'antd'

export default class NotFound extends Component {
  render() {
    var currPath = window.location.pathname
    return (
      <div style={{ padding: '40px 0' }}>
        <UI.Result
          status="404"
          title="404"
          subTitle={'页面不存在或该功能尚未上线：' + currPath}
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
