import React from "react";
import RouterView from "../routes/router";
import { RouterProvider } from 'react-router-dom'

export default class SideLayout extends React.Component {
    render() {
        return (
            <div id="showcontains">
                <RouterProvider router={RouterView}></RouterProvider>
            </div>
        )
    }
}
