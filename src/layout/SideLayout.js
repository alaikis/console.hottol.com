import React from "react";
import RouterView from "../routes/router";

export default class SideLayout extends React.Component {
    render() {
        return (
            <div id="showcontains">
                <RouterView/>
            </div>
        )
    }
}
