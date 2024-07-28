import React, {Component} from "react";
import {Route} from "react-router-dom";

export default class RouterMapping extends Route{
    constructor(props) {
        super(props);
    }
    render() {
        return (
          <>
            {this.props.routers.map((item,index) => {
              if (item.children) {
                return (
                  <Route key={index} path={item.path} component={item.element} exact={item.exact}>
                    <RouterMapping routers={item.children}/>
                  </Route>
                )
              } else {
                return (
                  <Route key={index} path={item.path} component={item.element} exact={item.exact}/>
                )
              }
            })}
          </>
        )
    }
}

