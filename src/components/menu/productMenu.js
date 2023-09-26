import React from "react"

export default class ProductMenu extends React.Component{
    constructor(props) {
        super(props);
    }
    render() {
        if (this.props.productMenus.length === 0) {
            return (
                <div style={{display:'none'}}></div>
            )
        } else {
            return (
                <div id="service-menu">sdsdsd</div>
            )
        }
    }
}
